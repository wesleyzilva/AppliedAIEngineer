# Módulo 04 · Recomendação e memória

## Conceitos
- **Grounding:** limitar o modelo a um catálogo dado no prompt.
- **Perfil do usuário:** preferências extraídas em JSON e mescladas a cada mensagem.
- **Memória:** o modelo não lembra; o programa reenvia o histórico. No LangGraph, o *checkpointer* guarda o estado por `thread_id`.
- **Resumo de histórico:** controla custo e janela de contexto.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Criando um recomendador | [`pratica-01-recomendador-de-filmes`](pratica-01-recomendador-de-filmes) |
| 02 | Extraindo preferências do usuário | [`pratica-02-extrair-preferencias`](pratica-02-extrair-preferencias) |
| 03 | Memory: armazenando e obtendo | [`pratica-03-memoria-por-thread`](pratica-03-memoria-por-thread) |
| 04 | Resumindo histórico de mensagens | [`pratica-04-resumir-historico`](pratica-04-resumir-historico) |

A plataforma trunca o título da videoaula 01 (“Criando um recomendador de m…”); usei filmes como domínio. Troque o catálogo se o da aula for outro.

## Para fixar
Troque `MemorySaver` por um checkpointer persistente (SQLite). Ligue a prática 04 à 03 para compactar o histórico automaticamente.
