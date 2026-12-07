# Módulo 03 · Intenção e JSON estruturado

## Conceitos
- **Classificação de intenção:** converter texto livre em uma categoria de uma lista fechada.
- **JSON estruturado:** pedir o formato no prompt e validar com Zod. Campos ausentes viram `null`, nunca inventados.
- **Separar decisão de ação:** o modelo classifica; o código valida e executa.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Identificando a intenção | [`pratica-01-classificar-intencao`](pratica-01-classificar-intencao) |
| 02 | Structured JSON + JSON prompting | [`pratica-01-classificar-intencao`](pratica-01-classificar-intencao) e [`pratica-02-intencao-para-consulta`](pratica-02-intencao-para-consulta) |
| 03 | Transformando intenção do usuário em consulta | [`pratica-02-intencao-para-consulta`](pratica-02-intencao-para-consulta) |
| 04 | Cancelando consultas a partir da conversa | [`pratica-03-cancelar-consulta`](pratica-03-cancelar-consulta) |

## Para fixar
Adicione a intenção `remarcar`. Faça o fluxo pedir ao usuário os campos faltantes em vez de só listá-los.
