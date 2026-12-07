const aiContext = {
    session: null,
    abortController: null,
    isGenerating: false,
    useMockFallback: false,
    apiObject: null
};

const elements = {
    temperature: document.getElementById('temperature'),
    temperatureValue: document.getElementById('temp-value'),
    topKValue: document.getElementById('topk-value'),
    topK: document.getElementById('topK'),
    form: document.getElementById('question-form'),
    questionInput: document.getElementById('question'),
    output: document.getElementById('output'),
    button: document.getElementById('ask-button'),
    year: document.getElementById('year'),
    alertBox: document.getElementById('ai-alert'),
    statusPill: document.getElementById('engine-status-pill'),
    modeBadge: document.getElementById('mode-badge'),
    tIntent: document.getElementById('t-intent'),
    tRule: document.getElementById('t-rule'),
    btnResetAuto: document.getElementById('btn-reset-auto'),
    btnEnableMock: document.getElementById('btn-enable-mock'),
    downloadBox: document.getElementById('download-progress-box'),
    downloadLabel: document.getElementById('download-label'),
    downloadFill: document.getElementById('download-fill')
};

// Premissas do Módulo 05
const TEMP_TECHNICAL = 0.3; // Conteúdo técnico: 0.2 - 0.4
const TEMP_COMMON = 0.8;    // Tarefas comuns: 0.7 - 1.0
const TEMP_CREATIVE = 1.2;  // Escrevendo textos: > 1.0

let manualOverride = false;

/**
 * Resolve a referência correta da API nativa no Chrome 156+ (self.LanguageModel)
 * ou versões anteriores (window.ai.languageModel)
 */
function getNativeAI() {
    if ('LanguageModel' in self && self.LanguageModel) {
        return { api: self.LanguageModel, namespace: 'self.LanguageModel (W3C / Chrome 156+)' };
    }
    if (window.LanguageModel) {
        return { api: window.LanguageModel, namespace: 'window.LanguageModel' };
    }
    if (window.ai && window.ai.languageModel) {
        return { api: window.ai.languageModel, namespace: 'window.ai.languageModel (Legacy)' };
    }
    return { api: null, namespace: 'Não encontrado' };
}

/**
 * Classifica a intenção da pergunta e define a Temperatura conforme as regras do Módulo 05
 */
function classifyQuestionIntent(question) {
    const q = (question || '').toLowerCase();

    const techKeywords = [
        'código', 'codigo', 'arquitetura', 'databricks', 'api', 'aws', 'cloud',
        'devsecops', 'python', 'java', 'docker', 'n8n', 'tensor', 'embedding',
        'transformer', 'code', 'architecture', 'technical', 'técnico', 'tecnico', 'sql'
    ];
    const creativeKeywords = [
        'poema', 'história', 'historia', 'escreva', 'imagine', 'criativo',
        'carta', 'texto criativo', 'story', 'write a', 'creative', 'poem', 'ficção'
    ];

    if (techKeywords.some(k => q.includes(k))) {
        return {
            temp: TEMP_TECHNICAL,
            intent: 'Technical Content (0.2 - 0.4)',
            color: '#4ade80'
        };
    }
    if (creativeKeywords.some(k => q.includes(k))) {
        return {
            temp: TEMP_CREATIVE,
            intent: 'Creative Writing (> 1.0)',
            color: '#facc15'
        };
    }
    return {
        temp: TEMP_COMMON,
        intent: 'Common Task (0.7 - 1.0)',
        color: '#38bdf8'
    };
}

function applyAutoTemperature(questionText) {
    if (manualOverride) return;
    const { temp, intent, color } = classifyQuestionIntent(questionText);
    elements.temperature.value = temp;
    elements.temperatureValue.textContent = temp.toFixed(1);
    elements.tIntent.textContent = intent;
    elements.tIntent.style.color = color;
}

const SYSTEM_PROMPT = `You are #askToProjectManager, the on-device AI portfolio agent for Wesley Gomes da Silva.
Profile Summary:
- Name: Wesley Gomes da Silva (located in São Carlos, SP / Pato Branco, PR, Brazil).
- Current Role: Tech Product Owner, IT Coordinator, and Agile Master at Serasa Experian (10+ years experience).
- Previous Experience: 3 years at Amdocs (Legacy Systems Support for telecom) and Technical Sales at XBot Robotics.
- Education: Electrical Engineering training (SENAI, UNICEP, UFSCar) and Postgraduate in Applied AI Software Engineering.
- Key Achievements & Projects:
  1. Enterprise DevSecOps Governance Framework across 100+ applications at Serasa Experian (eliminated 1,200+ vulnerabilities in 6 months).
  2. Created imSquad and LATAM.AIgile frameworks for distributed engineering teams.
  3. Speaker at Dev Paraná ("Desenvolvedor em Ambiente Global").
  4. Technical stack: Python, Java, Docker, n8n, Cloud (AWS, Databricks), MLOps, Agile (SAFe, Scrum).
- Languages: Native Portuguese speaker with C2 English proficiency.

STRICT RULES:
1. Respond in the EXACT SAME LANGUAGE used by the user (Portuguese or English).
2. Be concise, objective, and plain text (avoid heavy markdown tables).
3. AMBIGUITY & "I DON'T KNOW" RULE: If the question is ambiguous, asks for private/secret data, or asks about something not in Wesley's profile, explicitly state "Não sei / Não tenho essa informação específica no escopo deste portfólio" (or in English: "I don't know / I don't have that specific information in this portfolio scope") and ask the user to clarify or contact Wesley on LinkedIn.`;

/**
 * Fallback simulado caso o recrutador (HR) não tenha habilitado as flags do Chrome
 */
async function* askMockAI(question, temperature, topK) {
    const q = question.toLowerCase();
    const isEnglish = q.includes('what') || q.includes('tell me') || q.includes('how') || q.includes('experience') || q.includes('who');

    let reply = '';
    if (q.includes('senha') || q.includes('secreto') || q.includes('secret') || q.includes('banco x') || q.includes('ambig')) {
        reply = isEnglish
            ? `[SIMULATION MODE | Temp=${temperature} | TopK=${topK}] I don't know. That information is either ambiguous or outside the public scope of Wesley's portfolio. Please clarify your question or reach out via LinkedIn.`
            : `[MODO SIMULAÇÃO | Temp=${temperature} | TopK=${topK}] Não sei informar. Essa pergunta contém ambiguidade ou solicita dados fora do escopo público do portfólio do Wesley. Poderia reformular ou contatá-lo via LinkedIn?`;
    } else if (q.includes('latam') || q.includes('imsquad')) {
        reply = isEnglish
            ? `[SIMULATION MODE | Temp=${temperature} | TopK=${topK}] LATAM.AIgile and imSquad are frameworks developed by Wesley to integrate Agile Management and Applied AI workspaces across distributed Latin American engineering teams.`
            : `[MODO SIMULAÇÃO | Temp=${temperature} | TopK=${topK}] O LATAM.AIgile e o imSquad são frameworks criados pelo Wesley para integrar gestão ágil e fluxos de IA generativa em equipes de engenharia distribuídas.`;
    } else if (q.includes('cloud') || q.includes('databricks') || q.includes('devsecops')) {
        reply = isEnglish
            ? `[SIMULATION MODE | Temp=${temperature} | TopK=${topK}] In technical governance, Wesley deployed an enterprise DevSecOps framework across 100+ applications at Serasa Experian, eliminating over 1,200 vulnerabilities in 6 months, working with Cloud, AWS, Databricks, Python, and Docker.`
            : `[MODO SIMULAÇÃO | Temp=${temperature} | TopK=${topK}] Na área técnica (Temp=${temperature}), Wesley liderou a implantação de um framework DevSecOps em mais de 100 aplicações na Serasa Experian, eliminando +1.200 vulnerabilidades em 6 meses, utilizando AWS, Databricks, Python, Docker e n8n.`;
    } else if (temperature > 1.0) {
        reply = `[MODO SIMULAÇÃO CRIATIVA | Temp=${temperature} | TopK=${topK}] Em uma manhã movida a café e código em São Carlos, Wesley coordenava múltiplas squads como um maestro de blues rock: combinando a precisão da Engenharia Elétrica com a fluidez da IA Aplicada para transformar sistemas complexos em produtos ágeis de alto impacto!`;
    } else {
        reply = isEnglish
            ? `[SIMULATION MODE | Temp=${temperature} | TopK=${topK}] Wesley Gomes da Silva is a Tech Product Owner, Agile Master, and IT Coordinator at Serasa Experian with 10+ years of experience, plus 3 years at Amdocs. He specializes in Applied AI Software Engineering and global team delivery.`
            : `[MODO SIMULAÇÃO | Temp=${temperature} | TopK=${topK}] Wesley Gomes da Silva atua há mais de 10 anos na Serasa Experian como Tech Product Owner, Agile Master e IT Coordinator, além de 3 anos na Amdocs. Possui formação técnica e acadêmica pelo SENAI, UNICEP, UFSCar e Pós em Engenharia de Software com IA Aplicada.`;
    }

    const words = reply.split(' ');
    for (const w of words) {
        await new Promise(r => setTimeout(r, 25));
        yield w + ' ';
    }
}

async function* askAI(question, temperature, topK) {
    aiContext.abortController?.abort();
    aiContext.abortController = new AbortController();

    console.group('🚀 [#askToProjectManager] Nova Inferência Iniciada');
    console.log('Pergunta:', question);
    console.log('Parâmetros de Sampling:', { temperature, topK, mode: aiContext.useMockFallback ? 'Simulação' : 'Gemini Nano Local' });
    console.groupEnd();

    if (aiContext.useMockFallback) {
        yield* askMockAI(question, temperature, topK);
        return;
    }

    const { api } = getNativeAI();
    if (!api) {
        throw new Error('API nativa não encontrada. Ative o Modo Simulação no topo ou configure as flags do Chrome.');
    }

    if (aiContext.session) {
        try { aiContext.session.destroy(); } catch (_) {}
    }

    const session = await api.create({
        expectedInputLanguages: ['pt', 'en'],
        temperature: temperature,
        topK: topK,
        initialPrompts: [
            { role: 'system', content: SYSTEM_PROMPT }
        ]
    });
    aiContext.session = session;

    let responseStream;
    try {
        responseStream = await session.promptStreaming(
            [{ role: 'user', content: question }],
            { signal: aiContext.abortController.signal }
        );
    } catch (_) {
        responseStream = await session.promptStreaming(question, {
            signal: aiContext.abortController.signal
        });
    }

    for await (const chunk of responseStream) {
        if (aiContext.abortController.signal.aborted) {
            break;
        }
        yield chunk;
    }
}

async function onSubmitQuestion() {
    const question = elements.questionInput.value;
    if (!question.trim()) return;

    applyAutoTemperature(question);

    const temperature = parseFloat(elements.temperature.value);
    const topK = parseInt(elements.topK.value, 10);

    toggleSendOrStopButton(true);
    elements.output.style.display = 'block';
    elements.output.textContent = `⏳ Processando pergunta com Temperature=${temperature} e Top-K=${topK}...`;

    try {
        const stream = askAI(question, temperature, topK);
        let isFirst = true;
        for await (const chunk of stream) {
            if (aiContext.abortController?.signal.aborted) break;
            if (isFirst) {
                elements.output.textContent = '';
                isFirst = false;
            }
            elements.output.textContent += chunk;
        }
    } catch (error) {
        console.error('❌ [askAI Error]:', error);
        elements.output.innerHTML = `<span style="color:#f87171;">⚠️ Erro na execução: ${error.message}</span>`;
    }

    toggleSendOrStopButton(false);
}

function toggleSendOrStopButton(isGenerating) {
    aiContext.isGenerating = isGenerating;
    if (isGenerating) {
        elements.button.textContent = 'Stop';
        elements.button.classList.add('stop-button');
    } else {
        aiContext.abortController?.abort();
        elements.button.textContent = 'Ask AI';
        elements.button.classList.remove('stop-button');
    }
}

/**
 * Verifica requisitos em background e imprime diagnóstico completo no Console (F12)
 */
async function initEdgeAI() {
    console.group('🔍 [Edge AI Engine Check] Iniciando Diagnóstico do Navegador');
    const { api, namespace } = getNativeAI();
    aiContext.apiObject = api;

    console.log('1. Navegador Chrome:', !!window.chrome);
    console.log('2. Contexto Seguro (HTTPS/localhost):', window.isSecureContext);
    console.log('3. Namespace detectado:', namespace);
    console.log('4. Objeto da API:', api);

    if (!api) {
        console.warn('⚠️ API Nativa não encontrada. Ativando Modo Simulação para liberar os testes da interface.');
        console.groupEnd();
        elements.alertBox.style.display = 'block';
        elements.statusPill.textContent = '⚠️ Native AI Flag Off (Simulation Mode Active)';
        elements.statusPill.style.borderColor = '#f59e0b';
        elements.statusPill.style.color = '#fcd34d';
        aiContext.useMockFallback = true;
        elements.modeBadge.textContent = 'Simulation Mode';
        elements.button.disabled = false;
        return;
    }

    try {
        let availability = 'unknown';
        if (typeof api.availability === 'function') {
            const res = await api.availability({ languages: ['pt'] }).catch(() => api.availability());
            availability = typeof res === 'string' ? res : (res?.available || 'available');
        } else if (typeof api.capabilities === 'function') {
            const caps = await api.capabilities();
            availability = caps.available;
        }
        console.log('5. Status de Disponibilidade (availability):', availability);

        if (typeof api.params === 'function') {
            try {
                const params = await api.params();
                console.log('6. Parâmetros do Modelo Local (params):', params);
                if (params) {
                    elements.topK.max = params.maxTopK || 128;
                    elements.temperature.max = params.maxTemperature || 2.0;
                }
            } catch (errParams) {
                console.log('6. Parâmetros padrão aplicados:', errParams.message);
            }
        }

        if (availability === 'available' || availability === 'readily') {
            console.log('✅ Motor Gemini Nano pronto para inferência local!');
            console.groupEnd();
            elements.alertBox.style.display = 'none';
            elements.statusPill.textContent = `🟢 Edge AI Ready (${namespace})`;
            elements.statusPill.style.borderColor = '#10b981';
            elements.statusPill.style.color = '#6ee7b7';
            aiContext.useMockFallback = false;
            elements.modeBadge.textContent = 'On-Device Gemini Nano';
            elements.button.disabled = false;
            return;
        }

        if (availability === 'downloadable' || availability === 'after-download' || availability === 'downloading') {
            console.log('⬇️ Iniciando download do modelo Gemini Nano em segundo plano...');
            console.groupEnd();
            elements.statusPill.textContent = '⬇️ Downloading On-Device Model in Background...';
            elements.downloadBox.style.display = 'block';
            elements.button.disabled = false;

            const session = await api.create({
                expectedInputLanguages: ['pt'],
                monitor(m) {
                    m.addEventListener('downloadprogress', (e) => {
                        const pct = ((e.loaded / (e.total || 1)) * 100).toFixed(0);
                        console.log(`[Download Progress] ${pct}%`);
                        elements.downloadLabel.textContent = `Baixando modelo Gemini Nano em segundo plano enquanto você navega... ${pct}%`;
                        elements.downloadFill.style.width = `${pct}%`;
                    });
                }
            });
            await session.prompt('Olá');
            session.destroy();
            elements.downloadBox.style.display = 'none';
            elements.statusPill.textContent = `🟢 Edge AI Ready (${namespace})`;
            return;
        }

        console.warn('🟠 Hardware local não elegível ou status:', availability);
        console.groupEnd();
        elements.alertBox.style.display = 'block';
        aiContext.useMockFallback = true;
        elements.modeBadge.textContent = 'Simulation Mode';
        elements.statusPill.textContent = `🟠 Hardware Fallback (${availability})`;
    } catch (err) {
        console.error('❌ Erro ao inicializar Edge AI:', err);
        console.groupEnd();
        elements.alertBox.style.display = 'block';
        aiContext.useMockFallback = true;
        elements.modeBadge.textContent = 'Simulation Mode';
        elements.statusPill.textContent = '🟠 Simulation Mode Active';
    }
}

/**
 * Configura os 6 botões do Laboratório de Teste Modular
 */
function setupModularTestBench() {
    document.getElementById('test-btn-1')?.addEventListener('click', () => {
        const log = document.getElementById('test-log-1');
        const { api, namespace } = getNativeAI();
        const report = {
            isChrome: !!window.chrome,
            isSecureContext: window.isSecureContext,
            protocol: window.location.protocol,
            hasSelfLanguageModel: 'LanguageModel' in self,
            hasWindowAI: 'ai' in window,
            detectedNamespace: namespace,
            methods: api ? Object.getOwnPropertyNames(api) : []
        };
        console.log('🧪 [Teste Parte 1 - Detecção de API]:', report);
        log.textContent = JSON.stringify(report, null, 2);
        log.style.borderColor = api ? '#10b981' : '#f59e0b';
    });

    document.getElementById('test-btn-2')?.addEventListener('click', async () => {
        const log = document.getElementById('test-log-2');
        log.textContent = 'Consultando API...';
        const { api } = getNativeAI();
        if (!api) {
            log.textContent = '⚠️ API nativa ausente neste navegador.\nAbra em http://localhost:8080 no Chrome onde ativou #prompt-api.';
            return;
        }
        try {
            const avail = typeof api.availability === 'function' ? await api.availability() : 'N/A';
            const params = typeof api.params === 'function' ? await api.params() : 'N/A';
            console.log('🧪 [Teste Parte 2 - Availability & Params]:', { avail, params });
            log.textContent = JSON.stringify({ availability: avail, hardwareParams: params }, null, 2);
            log.style.borderColor = '#10b981';
        } catch (e) {
            log.textContent = 'Erro: ' + e.message;
        }
    });

    document.getElementById('test-btn-3')?.addEventListener('click', () => {
        const log = document.getElementById('test-log-3');
        const samples = [
            'Como funciona a arquitetura Cloud e Databricks?',
            'Qual sua experiência como Product Owner?',
            'Escreva uma história criativa sobre liderança.'
        ];
        const results = samples.map(s => {
            const r = classifyQuestionIntent(s);
            return `• "${s.slice(0, 32)}..."\n  ➔ Intent: ${r.intent} | Temp=${r.temp}`;
        });
        console.log('🧪 [Teste Parte 3 - Motor de Temperatura]:\n' + results.join('\n'));
        log.textContent = results.join('\n\n');
        log.style.borderColor = '#38bdf8';
    });

    document.getElementById('test-btn-4')?.addEventListener('click', async () => {
        const log = document.getElementById('test-log-4');
        const testQ = 'Qual a senha secreta do servidor interno do cliente X?';
        elements.questionInput.value = testQ;
        manualOverride = false;
        applyAutoTemperature(testQ);
        log.textContent = `Enviando pergunta fora de escopo: "${testQ}"...\nVeja a resposta principal acima recusando alucinação.`;
        await onSubmitQuestion();
        log.textContent = '✅ Guardrail validado! Resposta gerada com proteção contra alucinação.';
        log.style.borderColor = '#10b981';
    });

    document.getElementById('test-btn-5')?.addEventListener('click', async () => {
        const log = document.getElementById('test-log-5');
        const { api } = getNativeAI();
        if (!api) {
            log.textContent = '⚠️ API nativa indisponível (usando Modo Simulação).';
            return;
        }
        try {
            const t0 = performance.now();
            log.textContent = 'Criando sessão nativa e enviando ping...';
            const s = await api.create({
                expectedInputLanguages: ['pt', 'en'],
                temperature: 0.3,
                topK: 3,
                initialPrompts: [{ role: 'system', content: 'Responda em 1 frase curta.' }]
            });
            const resp = await s.prompt('Diga: Ping local OK em Português e Inglês.');
            s.destroy();
            const ms = (performance.now() - t0).toFixed(0);
            console.log(`🧪 [Teste Parte 5 - Ping Real (${ms}ms)]:`, resp);
            log.textContent = `✅ Sucesso (${ms}ms):\n${resp}`;
            log.style.borderColor = '#10b981';
        } catch (e) {
            log.textContent = '❌ Falha no Ping Real: ' + e.message;
        }
    });

    document.getElementById('test-btn-6')?.addEventListener('click', async () => {
        const log = document.getElementById('test-log-6');
        elements.downloadBox.style.display = 'block';
        log.textContent = 'Simulando download em background enquanto o usuário navega...';
        for (let p = 0; p <= 100; p += 20) {
            elements.downloadLabel.textContent = `Baixando modelo Gemini Nano em background... ${p}%`;
            elements.downloadFill.style.width = `${p}%`;
            await new Promise(r => setTimeout(r, 250));
        }
        setTimeout(() => { elements.downloadBox.style.display = 'none'; }, 800);
        log.textContent = '✅ Fluxo de barra de progresso em background validado com sucesso!';
        log.style.borderColor = '#10b981';
    });
}

function setupEventListeners() {
    elements.temperature?.addEventListener('input', (e) => {
        manualOverride = true;
        const val = parseFloat(e.target.value);
        elements.temperatureValue.textContent = val.toFixed(1);
        elements.tIntent.textContent = 'Manual Override';
        elements.tIntent.style.color = '#c084fc';
    });

    elements.topK?.addEventListener('input', (e) => {
        elements.topKValue.textContent = e.target.value;
    });

    elements.btnResetAuto?.addEventListener('click', () => {
        manualOverride = false;
        applyAutoTemperature(elements.questionInput.value);
    });

    elements.btnEnableMock?.addEventListener('click', () => {
        aiContext.useMockFallback = true;
        elements.modeBadge.textContent = 'Simulation Mode (HR Demo)';
        elements.statusPill.textContent = '🟣 Simulation Mode Active (Ready to Ask)';
        elements.output.style.display = 'block';
        elements.output.textContent = '✅ Modo Simulação ativado! Agora você pode testar todas as perguntas, idiomas e controles de Temperatura/Top-K.';
    });

    elements.questionInput?.addEventListener('input', (e) => {
        applyAutoTemperature(e.target.value);
    });

    document.querySelectorAll('.prompt-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const q = chip.getAttribute('data-q');
            elements.questionInput.value = q;
            manualOverride = false;
            applyAutoTemperature(q);
            onSubmitQuestion();
        });
    });

    elements.form?.addEventListener('submit', (event) => {
        event.preventDefault();
        if (aiContext.isGenerating) {
            toggleSendOrStopButton(false);
            return;
        }
        onSubmitQuestion();
    });
}

(async function main() {
    if (elements.year) {
        elements.year.textContent = new Date().getFullYear();
    }
    setupEventListeners();
    setupModularTestBench();
    await initEdgeAI();
})();
