/**
 * config.js — ÚNICO lugar que sabe como falar com o OpenRouter.
 * =====================================================================
 * Toda prática ou projeto lê endereço, chave e modelo daqui. Se o
 * OpenRouter mudar, ou você quiser outro modelo padrão, muda-se SÓ aqui
 * (ou no arquivo .env do projeto que está usando o pacote).
 *
 * Variáveis de ambiente (arquivo .env):
 *   OPENROUTER_API_KEY  → sua chave (nunca vai para o git)
 *   OPENROUTER_MODEL    → modelo padrão, ex.: openai/gpt-4o-mini
 */
import 'dotenv/config'; // carrega o .env para process.env

/** Endereço base da API (formato compatível com a OpenAI). */
export const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

/** Modelo padrão: "provedor/modelo". Lista em https://openrouter.ai/models */
export const modeloPadrao = () => process.env.OPENROUTER_MODEL ?? 'openai/gpt-4o-mini';

/** A chave é lida na hora do uso (e não ao importar), para refletir o .env atual. */
export const chaveApi = () => process.env.OPENROUTER_API_KEY;

/** true se existe uma chave configurada. */
export const temChave = () => Boolean(chaveApi());
