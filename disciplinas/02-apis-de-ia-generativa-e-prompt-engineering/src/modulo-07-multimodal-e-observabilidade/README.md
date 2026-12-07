# Módulo 07 · Multimodal e observabilidade

## Conceitos
- **Multimodal:** `content` vira uma lista de partes (texto, imagem). A imagem vai por URL ou base64.
- **Observabilidade:** medir chamadas, latência, tokens e erros. No LangChain isso é feito por *callbacks*; LangSmith e Langfuse são ouvintes prontos.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Modelos multimodais (texto, imagem…) | [`pratica-01-multimodal`](pratica-01-multimodal) |
| 02 | Monitoramento de apps com LangChain | [`pratica-02-monitoramento`](pratica-02-monitoramento) |

## Para fixar
Envie uma imagem local com `arquivoParaDataUrl`. Conecte o `MonitorDeLLM` à API do módulo 02 e exponha as métricas em `GET /metricas`.
