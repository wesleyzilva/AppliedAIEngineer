# Módulo 01 · OpenRouter

## Conceitos
- **Gateway de modelos:** o OpenRouter expõe uma única API compatível com a da OpenAI para centenas de modelos. Trocar de modelo é trocar uma string.
- **Anatomia de uma chamada:** `messages` com papéis `system`, `user` e `assistant`; `temperature`; uso de tokens na resposta.
- **Custo e latência** variam por modelo, e comparar é parte do trabalho de quem projeta a aplicação.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Panorama do mercado de IA | (teoria) |
| 02 | Onde estão as oportunidades | (teoria) |
| 03 | OpenRouter na prática (1) | [`pratica-01-chamada-rest`](pratica-01-chamada-rest) |
| 04 | OpenRouter na prática (2) | [`pratica-02-comparando-modelos`](pratica-02-comparando-modelos) |

## Para fixar
Adicione streaming (`stream: true`) à prática 01. Compare um modelo barato e um caro na mesma pergunta e anote a diferença.
