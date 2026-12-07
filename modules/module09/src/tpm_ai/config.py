from __future__ import annotations

import os
from pathlib import Path
from typing import Any

MODULE_ROOT = Path(
    os.getenv("TPM_WORKSPACE", str(Path(__file__).resolve().parents[2]))
).resolve()
WORKSPACE = MODULE_ROOT
DOCS_DIR = MODULE_ROOT / "data" / "docs"
DB_PATH = MODULE_ROOT / "data" / "local_ai_index.sqlite3"
OUTPUT_DIR = MODULE_ROOT / "outputs"
LOG_PATH = Path(os.getenv("TPM_LOG_PATH", str(MODULE_ROOT / "data" / "logs" / "ollama-calls.jsonl")))

DEFAULT_MODEL = os.getenv("TPM_CHAT_MODEL", "qwen3.5:4b")
DEFAULT_EMBED_MODEL = os.getenv("TPM_EMBED_MODEL", "nomic-embed-text")
OLLAMA_BASE_URL = os.getenv("TPM_OLLAMA_URL", "http://localhost:11434")
MAX_CONTEXT_CHARS = 2500
DEFAULT_GENERATION_OPTIONS: dict[str, Any] = {
    "num_predict": 128,
    "temperature": 0.2,
}
RAG_TOPICS: tuple[dict[str, str], ...] = (
    {
        "slug": "trading",
        "label": "Trading, WIN e robôs NTSL/Profit",
        "description": "Estudos de WIN, regras de trading, automação, NTSL e Profit.",
    },
    {
        "slug": "dental-whatsapp",
        "label": "Secretaria odontológica, WhatsApp e n8n",
        "description": "Fluxos de atendimento, WhatsApp, IA e automações n8n para consultório.",
    },
    {
        "slug": "book-menu-transformacao",
        "label": "Livro Menu de Transformação",
        "description": "Pesquisa, capítulos, ideias e materiais do livro.",
    },
    {
        "slug": "professional-profile",
        "label": "Perfil profissional e portfólio",
        "description": "Experiências, competências, projetos e posicionamento profissional.",
    },
    {
        "slug": "agile-methodology",
        "label": "Metodologia ágil",
        "description": "Métodos, práticas, cerimônias, métricas e melhoria contínua.",
    },
    {
        "slug": "technical-product-manager",
        "label": "Technical Product Manager",
        "description": "Produto técnico, estratégia, discovery, delivery e liderança.",
    },
)
MANUAL_HTML_PATH = MODULE_ROOT / "manual-ia-local.html"
