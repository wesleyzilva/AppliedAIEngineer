from __future__ import annotations

import json
import math
import os
import re
import sqlite3
from pathlib import Path
from typing import Any, Iterable

from .config import DB_PATH, DOCS_DIR, RAG_TOPICS
from .llm import OllamaClient


class RAGIndex:
    def __init__(
        self,
        docs_root: str | Path | None = None,
        db_path: str | Path | None = None,
        llm: OllamaClient | None = None,
        database_url: str | None = None,
    ) -> None:
        self.docs_root = Path(docs_root) if docs_root is not None else DOCS_DIR
        self.db_path = Path(db_path) if db_path is not None else DB_PATH
        self.database_url = database_url or os.getenv("TPM_DATABASE_URL")
        self.llm = llm or OllamaClient()
        if self.database_url is None:
            self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._initialize_db()

    def _topic_catalog(self) -> dict[str, dict[str, str]]:
        topics = {topic["slug"]: topic for topic in RAG_TOPICS}
        topics["general"] = {
            "slug": "general",
            "label": "Geral / não classificado",
            "description": "Documentos sem assunto definido.",
        }
        return topics

    def _topic_label(self, slug: str) -> str:
        topic = self._topic_catalog().get(slug)
        if topic is not None:
            return topic["label"]
        return slug.replace("-", " ").replace("_", " ").title()

    def _initialize_db(self) -> None:
        if self.database_url is not None:
            try:
                import psycopg
                from pgvector.psycopg import register_vector
            except ImportError as error:
                raise RuntimeError(
                    "O backend PostgreSQL requer os extras. Instale com "
                    "`python -m pip install -e \".[postgres]\"`."
                ) from error
            try:
                with psycopg.connect(self.database_url) as conn:
                    conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
                    register_vector(conn)
                    conn.execute(
                        """
                        CREATE TABLE IF NOT EXISTS topics (
                            slug TEXT PRIMARY KEY,
                            label TEXT NOT NULL,
                            description TEXT NOT NULL
                        )
                        """
                    )
                    conn.execute(
                        """
                        CREATE TABLE IF NOT EXISTS chunks (
                            id BIGSERIAL PRIMARY KEY,
                            path TEXT NOT NULL,
                            title TEXT NOT NULL,
                            content TEXT NOT NULL,
                            chunk_index INTEGER NOT NULL,
                            topic TEXT NOT NULL DEFAULT 'general',
                            embedding vector NOT NULL,
                            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
                        )
                        """
                    )
                    conn.execute(
                        "ALTER TABLE chunks ADD COLUMN IF NOT EXISTS topic TEXT NOT NULL DEFAULT 'general'"
                    )
                    conn.execute("CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path)")
                    conn.execute("CREATE INDEX IF NOT EXISTS idx_chunks_topic ON chunks(topic)")
                    self._seed_topics(conn, "%s")
                    self._migrate_legacy_profile_topics(conn, "%s")
            except psycopg.OperationalError as error:
                raise ConnectionError(
                    "Não foi possível conectar ao PostgreSQL. Verifique `docker compose up -d` "
                    "e a variável TPM_DATABASE_URL."
                ) from error
            return

        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS topics (
                    slug TEXT PRIMARY KEY,
                    label TEXT NOT NULL,
                    description TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chunks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    path TEXT NOT NULL,
                    title TEXT NOT NULL,
                    content TEXT NOT NULL,
                    chunk_index INTEGER NOT NULL,
                    topic TEXT NOT NULL DEFAULT 'general',
                    embedding TEXT NOT NULL,
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            columns = {
                row[1] for row in conn.execute("PRAGMA table_info(chunks)").fetchall()
            }
            if "topic" not in columns:
                conn.execute(
                    "ALTER TABLE chunks ADD COLUMN topic TEXT NOT NULL DEFAULT 'general'"
                )
            conn.execute("CREATE INDEX IF NOT EXISTS idx_chunks_path ON chunks(path)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_chunks_topic ON chunks(topic)")
            self._seed_topics(conn, "?")
            self._migrate_legacy_profile_topics(conn, "?")
            conn.commit()

    def ingest(self, directory: str | Path | None = None) -> int:
        root = Path(directory) if directory is not None else self.docs_root
        chunks_to_insert: list[tuple[str, str, str, int, str, list[float]]] = []
        for file_path in self._iter_files(root):
            content = file_path.read_text(encoding="utf-8", errors="ignore")
            chunks = self._chunk_text(content)
            relative_path = file_path.relative_to(root)
            topic = self._topic_for_path(relative_path)
            self._ensure_topic(topic)
            for index, chunk in enumerate(chunks):
                embedding = self.llm.embed(
                    chunk,
                    require_real=self.database_url is not None,
                )
                chunks_to_insert.append(
                    (
                        str(file_path.relative_to(root.parent)),
                        file_path.stem,
                        chunk,
                        index,
                        topic,
                        embedding,
                    )
                )

        if self.database_url is not None:
            from pgvector import Vector

        with self._connect() as conn:
            conn.execute("DELETE FROM chunks")
            for path, title, content, index, topic, embedding in chunks_to_insert:
                if self.database_url is not None:
                    conn.execute(
                        "INSERT INTO chunks(path, title, content, chunk_index, topic, embedding) "
                        "VALUES(%s, %s, %s, %s, %s, %s)",
                        (path, title, content, index, topic, Vector(embedding)),
                    )
                else:
                    conn.execute(
                        "INSERT INTO chunks(path, title, content, chunk_index, topic, embedding) "
                        "VALUES(?, ?, ?, ?, ?, ?)",
                        (path, title, content, index, topic, json.dumps(embedding)),
                    )
        return len(chunks_to_insert)

    def is_empty(self) -> bool:
        with self._connect() as conn:
            row = conn.execute("SELECT 1 FROM chunks LIMIT 1").fetchone()
        return row is None

    def list_documents(self) -> list[dict[str, str]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT path, title, topic FROM chunks GROUP BY path, title, topic ORDER BY path"
            ).fetchall()
        return [
            {
                "path": row[0],
                "title": row[1],
                "topic": row[2],
                "topic_label": self._topic_label(row[2]),
            }
            for row in rows
        ]

    def list_topics(self) -> list[dict[str, str | int]]:
        with self._connect() as conn:
            rows = conn.execute(
                """
                SELECT topics.slug, topics.label, topics.description,
                       COUNT(DISTINCT chunks.path), COUNT(chunks.id)
                FROM topics
                LEFT JOIN chunks ON chunks.topic = topics.slug
                GROUP BY topics.slug, topics.label, topics.description
                ORDER BY topics.label
                """
            ).fetchall()
        return [
            {
                "slug": row[0],
                "label": row[1],
                "description": row[2],
                "documents": row[3],
                "chunks": row[4],
            }
            for row in rows
        ]

    def resolve_topic(self, topic: str | None) -> str | None:
        if topic is None:
            return None
        available = {item["slug"] for item in self.list_topics()}
        if topic not in available:
            raise ValueError(
                f"Assunto desconhecido: {topic}. Consulte os assuntos com "
                "`python -m tpm_ai.cli db topics`."
            )
        return topic

    def database_status(self) -> dict[str, str | int | bool]:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT COUNT(*), COUNT(DISTINCT path) FROM chunks"
            ).fetchone()
            status: dict[str, str | int | bool] = {
                "backend": "postgresql" if self.database_url is not None else "sqlite",
                "status": "connected",
                "documents": row[1],
                "chunks": row[0],
                "pgvector": self.database_url is not None,
            }
            topic_count = conn.execute("SELECT COUNT(*) FROM topics").fetchone()[0]
            status["topics"] = topic_count
            if self.database_url is not None:
                database_name = conn.execute("SELECT current_database()").fetchone()[0]
                status["database"] = database_name
        return status

    def resolve_source_paths(self, source_paths: list[str]) -> list[str]:
        available = {
            self._normalize_source_path(document["path"]): document["path"]
            for document in self.list_documents()
        }
        resolved = []
        unknown = []
        for source_path in source_paths:
            canonical_path = available.get(self._normalize_source_path(source_path))
            if canonical_path is None:
                unknown.append(source_path)
            elif canonical_path not in resolved:
                resolved.append(canonical_path)
        if unknown:
            paths = ", ".join(unknown)
            raise ValueError(
                f"Fonte(s) não encontrada(s) no índice: {paths}. "
                "Adicione os arquivos em data/docs e execute `python -m tpm_ai.cli ingest`."
            )
        return resolved

    def search(
        self,
        query: str,
        top_k: int = 3,
        source_paths: list[str] | None = None,
        topic: str | None = None,
    ) -> list[dict]:
        query_terms = self._tokenize(query)
        if not query_terms:
            query_terms = ["documento", "status"]

        resolved_paths = (
            self.resolve_source_paths(source_paths)
            if source_paths is not None
            else None
        )
        topic = self.resolve_topic(topic)
        query_embedding = self.llm.embed(
            query,
            require_real=self.database_url is not None,
        )
        if self.database_url is not None:
            from pgvector import Vector

            limit = max(top_k * 10, 50)
            filters = []
            filter_parameters: list[Any] = []
            if topic is not None:
                filters.append("topic = %s")
                filter_parameters.append(topic)
            if resolved_paths is not None:
                filters.append("path = ANY(%s)")
                filter_parameters.append(resolved_paths)
            where_clause = f" WHERE {' AND '.join(filters)}" if filters else ""
            query_sql = (
                "SELECT id, path, title, content, topic, embedding FROM chunks"
                f"{where_clause} ORDER BY embedding <=> %s LIMIT %s"
            )
            parameters = (*filter_parameters, Vector(query_embedding), limit)
            with self._connect() as conn:
                rows = conn.execute(query_sql, parameters).fetchall()
        else:
            filters = []
            filter_parameters = []
            if topic is not None:
                filters.append("topic = ?")
                filter_parameters.append(topic)
            if resolved_paths is not None:
                filters.append(f"path IN ({','.join('?' for _ in resolved_paths)})")
                filter_parameters.extend(resolved_paths)
            where_clause = f" WHERE {' AND '.join(filters)}" if filters else ""
            with self._connect() as conn:
                rows = conn.execute(
                    "SELECT id, path, title, content, topic, embedding FROM chunks"
                    f"{where_clause} ORDER BY id",
                    filter_parameters,
                ).fetchall()

        scored = []
        for row in rows:
            _, path, title, content, result_topic, stored_embedding = row
            content_lower = content.lower()
            content_score = sum(content_lower.count(term) for term in query_terms)
            title_score = sum(title.lower().count(term) for term in query_terms)
            if self.database_url is not None:
                stored_embedding = stored_embedding.to_list()
            else:
                stored_embedding = json.loads(stored_embedding)
            embedding_score = self._cosine_similarity(query_embedding, stored_embedding)
            score = content_score * 2 + title_score * 4 + embedding_score
            scored.append({
                "id": row[0],
                "path": path,
                "title": title,
                "topic": result_topic,
                "topic_label": self._topic_label(result_topic),
                "content": content,
                "score": score,
            })

        scored.sort(key=lambda item: item["score"], reverse=True)
        return scored[:top_k]

    def _normalize_source_path(self, path: str) -> str:
        return path.replace("\\", "/").casefold()

    def _topic_for_path(self, relative_path: Path) -> str:
        catalog = self._topic_catalog()
        if len(relative_path.parts) > 1:
            folder_slug = relative_path.parts[0].casefold()
            if folder_slug in catalog:
                return folder_slug
            topic = {
                "slug": folder_slug,
                "label": folder_slug.replace("-", " ").replace("_", " ").title(),
                "description": f"Documentos classificados no assunto {folder_slug}.",
            }
            self._upsert_topic(topic)
            return folder_slug

        filename = relative_path.stem.casefold().replace("_", "-")
        if filename in {"perfil-profissional", "perfil-e-objetivos"}:
            return "professional-profile"
        return "general"

    def _ensure_topic(self, slug: str) -> None:
        catalog = self._topic_catalog()
        if slug in catalog:
            return
        self._upsert_topic({
            "slug": slug,
            "label": slug.replace("-", " ").replace("_", " ").title(),
            "description": f"Documentos classificados no assunto {slug}.",
        })

    def _upsert_topic(self, topic: dict[str, str]) -> None:
        placeholder = "%s" if self.database_url is not None else "?"
        with self._connect() as conn:
            conn.execute(
                "INSERT INTO topics(slug, label, description) "
                f"VALUES({placeholder}, {placeholder}, {placeholder}) "
                "ON CONFLICT(slug) DO UPDATE SET label = excluded.label, description = excluded.description",
                (topic["slug"], topic["label"], topic["description"]),
            )

    def _seed_topics(self, conn: Any, placeholder: str) -> None:
        for topic in RAG_TOPICS:
            conn.execute(
                "INSERT INTO topics(slug, label, description) "
                f"VALUES({placeholder}, {placeholder}, {placeholder}) "
                "ON CONFLICT(slug) DO UPDATE SET label = excluded.label, description = excluded.description",
                (topic["slug"], topic["label"], topic["description"]),
            )
        general = {
            "slug": "general",
            "label": "Geral / não classificado",
            "description": "Documentos sem assunto definido.",
        }
        conn.execute(
            "INSERT INTO topics(slug, label, description) "
            f"VALUES({placeholder}, {placeholder}, {placeholder}) "
            "ON CONFLICT(slug) DO UPDATE SET label = excluded.label, description = excluded.description",
            (general["slug"], general["label"], general["description"]),
        )

    def _migrate_legacy_profile_topics(self, conn: Any, placeholder: str) -> None:
        for filename in ("perfil-profissional.md", "perfil-e-objetivos.md"):
            conn.execute(
                f"UPDATE chunks SET topic = {placeholder} WHERE LOWER(path) LIKE {placeholder}",
                ("professional-profile", f"%{filename}"),
            )

    def _connect(self) -> Any:
        if self.database_url is None:
            return sqlite3.connect(self.db_path)
        try:
            import psycopg
            from pgvector.psycopg import register_vector
        except ImportError as error:
            raise RuntimeError(
                "O backend PostgreSQL requer os extras. Instale com "
                "`python -m pip install -e \".[postgres]\"`."
            ) from error
        try:
            conn = psycopg.connect(self.database_url)
        except psycopg.OperationalError as error:
            raise ConnectionError(
                "Não foi possível conectar ao PostgreSQL. Verifique `docker compose up -d` "
                "e a variável TPM_DATABASE_URL."
            ) from error
        register_vector(conn)
        return conn

    def _iter_files(self, root: Path) -> Iterable[Path]:
        if not root.exists():
            return []
        return sorted(
            [path for path in root.rglob("*") if path.is_file() and path.suffix.lower() in {".md", ".txt", ".csv"}],
            key=lambda item: str(item),
        )

    def _chunk_text(self, text: str, chunk_size: int = 600) -> list[str]:
        normalized = text.replace("\r\n", "\n").strip()
        if not normalized:
            return []

        paragraphs = [part.strip() for part in re.split(r"\n\s*\n+", normalized) if part.strip()]
        chunks: list[str] = []
        current = ""
        for paragraph in paragraphs:
            if len(current) + len(paragraph) < chunk_size:
                current = (current + "\n\n" + paragraph).strip()
            else:
                if current:
                    chunks.append(current)
                current = paragraph
        if current:
            chunks.append(current)
        return chunks or [normalized[:chunk_size]]

    def _tokenize(self, text: str) -> list[str]:
        return [token.lower() for token in re.findall(r"[\wÀ-ÿ]+", text) if token]

    def _cosine_similarity(self, left: list[float], right: list[float]) -> float:
        if not left or not right or len(left) != len(right):
            return 0.0

        dot = sum(a * b for a, b in zip(left, right))
        left_norm = math.sqrt(sum(value * value for value in left))
        right_norm = math.sqrt(sum(value * value for value in right))
        if left_norm == 0 or right_norm == 0:
            return 0.0
        return dot / (left_norm * right_norm)
