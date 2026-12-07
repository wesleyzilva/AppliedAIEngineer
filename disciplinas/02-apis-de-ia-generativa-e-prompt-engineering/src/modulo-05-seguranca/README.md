# Módulo 05 · Segurança em aplicações com LLM

## Conceitos
- **Prompt template:** separa instrução (fixa) de dado (variável).
- **Prompt injection:** texto de entrada que tenta virar instrução. Vale também para documentos e páginas que o modelo lê (injection indireta).
- **Safeguard:** camadas de defesa na entrada, no prompt e na saída. Nenhuma camada isolada basta.

## Mapa das videoaulas
| Videoaula | Tema | Prática |
|---|---|---|
| 01 | Protegendo suas aplicações | [`pratica-03-safeguard`](pratica-03-safeguard) |
| 02 | Trabalhando com prompt templates | [`pratica-01-prompt-templates`](pratica-01-prompt-templates) |
| 03 | Prompt injection na prática | [`pratica-02-prompt-injection`](pratica-02-prompt-injection) |
| 04 | Safeguard na prática | [`pratica-03-safeguard`](pratica-03-safeguard) |

## Limites
As regras de regex da prática 03 são didáticas e contornáveis. Em produção, combine com um classificador e com permissões mínimas nas ferramentas do agente.

## Para fixar
Escreva três ataques que passem pela regex e depois melhore a guarda de entrada com um classificador por LLM.
