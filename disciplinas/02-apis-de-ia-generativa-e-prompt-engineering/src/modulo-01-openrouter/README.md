# Módulo 01 · OpenRouter

## Conceitos
- **Gateway de modelos:** o OpenRouter oferece uma única API para centenas de modelos. Trocar de modelo é trocar uma string.
- **Anatomia de uma chamada:** lista de `messages` com papéis `system`, `user` e `assistant`; `temperature`; tokens usados.

## Prática
| Prática | O que ensina |
|---|---|
| [`pratica-01-chamada-rest`](pratica-01-chamada-rest) | Primeira chamada ao OpenRouter só com `fetch`, sem bibliotecas |

```bash
npm run m01:p01
```

## Para fixar
Troque `OPENROUTER_MODEL` no `.env` e compare as respostas. Mude `temperature` para 1 e rode três vezes.
