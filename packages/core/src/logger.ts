/**
 * logger.ts — Logs EXPLICATIVOS para estudar o que o programa está fazendo.
 * =====================================================================
 * Por que não usar só console.log?
 *   - Cada mensagem diz DE ONDE veio (escopo) e QUE TIPO de evento é (ícone).
 *   - O método `why()` imprime uma nota didática: não é só "o que aconteceu",
 *     é "por que isso existe". Ótimo para aprender lendo o terminal.
 *   - Dá para silenciar nos testes com `setLogLevel('silent')`.
 *
 * Níveis (do mais falante ao mais quieto): debug → info → silent
 *   Para mudar sem mexer no código:  LOG_LEVEL=debug  no arquivo .env
 */
export type LogLevel = 'debug' | 'info' | 'silent'

// Ícones facilitam achar o tipo da mensagem com o olho.
const ICONS = {
    step: '🔹', // um passo do fluxo
    info: 'ℹ️ ', // informação geral
    ok: '✅', // deu certo
    warn: '⚠️ ', // atenção: algo fora do ideal
    error: '❌', // falhou
    why: '💡', // nota didática
    debug: '🐛', // detalhe técnico
} as const

let currentLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) ?? 'info'

/** Troca o nível de log em tempo de execução (os testes usam 'silent'). */
export const setLogLevel = (level: LogLevel): void => {
    currentLevel = level
}

const hora = (): string => new Date().toTimeString().slice(0, 8)

export type Logger = ReturnType<typeof createLogger>

/** Cria um logger com um escopo fixo, ex.: createLogger('Router'). */
export function createLogger(scope: string) {
    const print = (icon: string, message: string, detail?: unknown, minLevel: LogLevel = 'info') => {
        if (currentLevel === 'silent') return
        if (minLevel === 'debug' && currentLevel !== 'debug') return
        const line = `[${hora()}] [${scope}] ${icon} ${message}`
        // `detail` opcional: objetos aparecem formatados logo abaixo da linha.
        if (detail === undefined) console.log(line)
        else console.log(line, '\n', detail)
    }

    return {
        step: (msg: string, detail?: unknown) => print(ICONS.step, msg, detail),
        info: (msg: string, detail?: unknown) => print(ICONS.info, msg, detail),
        ok: (msg: string, detail?: unknown) => print(ICONS.ok, msg, detail),
        warn: (msg: string, detail?: unknown) => print(ICONS.warn, msg, detail),
        error: (msg: string, detail?: unknown) => print(ICONS.error, msg, detail),
        /** Nota didática: explica o PORQUÊ de algo. */
        why: (msg: string) => print(ICONS.why, `Por quê: ${msg}`),
        debug: (msg: string, detail?: unknown) => print(ICONS.debug, msg, detail, 'debug'),
    }
}
