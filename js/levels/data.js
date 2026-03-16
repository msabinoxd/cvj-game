/* ═══════════════════════════════════════════════
   CVJ GAME — LEVELS/DATA.JS
   8 fases da Jornada de Valor do Cliente
   Cada fase: platforms, enemies, coins, powerups,
   dialogues, theme colors, portal position
═══════════════════════════════════════════════ */

const LEVELS = [
    // ═══════════════════════════════════════════
    // FASE 1 — AWARE (Consciência)
    // Cidade noturna, o lead descobre que existe
    // ═══════════════════════════════════════════
    {
        id: 1,
        name: 'AWARE',
        namePT: 'Consciência',
        width: 2400,
        height: 600,
        bgTop: '#020510',
        bgBottom: '#0a0520',
        accentColor: '#9d00ff',
        enemyType: 'bat',
        tip: 'O primeiro passo é fazer o lead saber que você EXISTE. Sem consciência, não há jornada.',
        dialogues: [
            { x: 200, text: ['SISTEMA CVJ // ETAPA 1: AWARE', 'Você é um LEAD em potencial.', 'O mundo digital é vasto... mas poucos te veem.', 'Sua missão: atravessar o ruído e alcançar a consciência.'] },
            { x: 800, text: ['MARKETING ORGÂNICO e PAGO', 'Anúncios, SEO, conteúdo viral...', 'São as ferramentas para gerar CONSCIÊNCIA de marca.', 'Cada moeda coletada = um lead alcançado.'] },
            { x: 1600, text: ['PORTAL À VISTA!', 'Ao chegar no portal, o lead sabe quem você é.', 'Isso é o começo da jornada. Avance!'] },
        ],
        platforms: [
            // Chão
            { x: 0, y: 520, w: 2400, h: 80, color: '#0d0820', solid: true },
            // Plataformas
            { x: 200, y: 420, w: 120, h: 16, color: '#1a0a30', solid: false },
            { x: 380, y: 360, w: 100, h: 16, color: '#1a0a30', solid: false },
            { x: 550, y: 440, w: 140, h: 16, color: '#1a0a30', solid: false },
            { x: 750, y: 380, w: 120, h: 16, color: '#1a0a30', solid: false },
            { x: 920, y: 440, w: 160, h: 16, color: '#1a0a30', solid: false },
            { x: 1100, y: 360, w: 120, h: 16, color: '#1a0a30', solid: false },
            { x: 1300, y: 430, w: 100, h: 16, color: '#1a0a30', solid: false },
            { x: 1500, y: 380, w: 140, h: 16, color: '#1a0a30', solid: false },
            { x: 1700, y: 450, w: 120, h: 16, color: '#1a0a30', solid: false },
            { x: 1900, y: 390, w: 160, h: 16, color: '#1a0a30', solid: false },
            { x: 2100, y: 440, w: 120, h: 16, color: '#1a0a30', solid: false },
            // Muros
            { x: 0, y: 0, w: 20, h: 600, color: '#050210', solid: true },
        ],
        enemies: [
            { x: 500, y: 470, type: 'bat', patrol: 150 },
            { x: 850, y: 470, type: 'bat', patrol: 120 },
            { x: 1200, y: 350, type: 'bat', patrol: 180 },
            { x: 1600, y: 470, type: 'bat', patrol: 130 },
            { x: 1950, y: 380, type: 'bat', patrol: 140 },
        ],
        coins: [
            { x: 230, y: 390 }, { x: 415, y: 330 }, { x: 600, y: 410 },
            { x: 800, y: 350 }, { x: 970, y: 410 }, { x: 1150, y: 330 },
            { x: 1340, y: 400 }, { x: 1550, y: 350 }, { x: 1740, y: 420 },
            { x: 1940, y: 360 }, { x: 2140, y: 410 },
        ],
        props: [
            { type: 'lamp', x: 250, y: 520, color: '#9d00ff' },
            { type: 'lamp', x: 800, y: 520, color: '#9d00ff' },
            { type: 'lamp', x: 1500, y: 520, color: '#9d00ff' },
            { type: 'lamp', x: 2000, y: 520, color: '#9d00ff' },
            { type: 'trash', x: 450, y: 520 },
            { type: 'trash', x: 1200, y: 520 },
            { type: 'trash', x: 1850, y: 520 },
            { type: 'billboard', x: 600, y: 360, text: 'AWARE', color: '#ff00aa' },
            { type: 'billboard', x: 1700, y: 340, text: 'LEADS', color: '#00f5ff' },
            { type: 'wire', x: 250, y: 400, w: 550, drop: 80 },
            { type: 'wire', x: 800, y: 400, w: 700, drop: 120 },
            { type: 'wire', x: 1500, y: 400, w: 500, drop: 70 }
        ],
        powerups: [{ x: 700, y: 500, kind: 'heal' }],
        portal: { x: 2300, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 2 — ENGAGE (Engajamento)
    // Feed de redes sociais, conteúdo, interação
    // ═══════════════════════════════════════════
    {
        id: 2,
        name: 'ENGAGE',
        namePT: 'Engajamento',
        width: 2600,
        height: 600,
        bgTop: '#020a10',
        bgBottom: '#051520',
        accentColor: '#00a8ff',
        enemyType: 'bot',
        tip: 'Engajamento é quando o lead interage com seu conteúdo. Faça ele QUERER se conectar com você.',
        dialogues: [
            { x: 200, text: ['ETAPA 2: ENGAGE', 'O lead te encontrou. E agora?', 'Você precisa que ele ENGAJE com seu conteúdo.', 'Posts, vídeos, lives — crie conexão real.'] },
            { x: 900, text: ['CONTEÚDO É COMBUSTÍVEL', 'Cada like, comentário e compartilhamento', 'é um sinal de que o lead se interessa.', 'Mas cuidado com os BOTS — eles são ruído sem valor!'] },
            { x: 1800, text: ['DERROTE A INDIFERENÇA', 'O maior inimigo do engajamento é ser ignorado.', 'Seja relevante, seja consistente.', 'O portal representa o lead CONECTADO à sua marca.'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 2600, h: 80, color: '#03101a', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#020810', solid: true },
            { x: 180, y: 430, w: 130, h: 16, color: '#0a1a2a', solid: false },
            { x: 380, y: 370, w: 110, h: 16, color: '#0a1a2a', solid: false },
            { x: 560, y: 440, w: 150, h: 16, color: '#0a1a2a', solid: false },
            { x: 780, y: 380, w: 120, h: 16, color: '#0a1a2a', solid: false },
            { x: 980, y: 450, w: 140, h: 16, color: '#0a1a2a', solid: false },
            { x: 1160, y: 370, w: 130, h: 16, color: '#0a1a2a', solid: false },
            { x: 1380, y: 440, w: 110, h: 16, color: '#0a1a2a', solid: false },
            { x: 1560, y: 380, w: 150, h: 16, color: '#0a1a2a', solid: false },
            { x: 1780, y: 450, w: 120, h: 16, color: '#0a1a2a', solid: false },
            { x: 1960, y: 380, w: 140, h: 16, color: '#0a1a2a', solid: false },
            { x: 2180, y: 440, w: 130, h: 16, color: '#0a1a2a', solid: false },
            { x: 2380, y: 380, w: 120, h: 16, color: '#0a1a2a', solid: false },
        ],
        enemies: [
            { x: 450, y: 480, type: 'bot', patrol: 140 },
            { x: 800, y: 480, type: 'bat', patrol: 110 },
            { x: 1100, y: 480, type: 'bot', patrol: 160 },
            { x: 1450, y: 480, type: 'bat', patrol: 120 },
            { x: 1750, y: 480, type: 'bot', patrol: 150 },
            { x: 2100, y: 480, type: 'bot', patrol: 130 },
        ],
        coins: [
            { x: 210, y: 400 }, { x: 410, y: 340 }, { x: 610, y: 410 },
            { x: 820, y: 350 }, { x: 1020, y: 420 }, { x: 1200, y: 340 },
            { x: 1420, y: 410 }, { x: 1600, y: 350 }, { x: 1820, y: 420 },
            { x: 2000, y: 350 }, { x: 2220, y: 410 }, { x: 2420, y: 350 },
        ],
        powerups: [{ x: 950, y: 500, kind: 'boost' }, { x: 1800, y: 490, kind: 'heal' }],
        portal: { x: 2520, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 3 — SUBSCRIBE (Inscrição)
    // Landing page, captura de lead
    // ═══════════════════════════════════════════
    {
        id: 3,
        name: 'SUBSCRIBE',
        namePT: 'Inscrição',
        width: 2200,
        height: 600,
        bgTop: '#08030a',
        bgBottom: '#150620',
        accentColor: '#ff00aa',
        enemyType: 'spam',
        tip: 'Subscribe é o lead dando permissão para você falar com ele. É o e-mail, o WhatsApp, o contato direto.',
        dialogues: [
            { x: 200, text: ['ETAPA 3: SUBSCRIBE', 'O lead está interessado.', 'Agora ele precisa te dar permissão de contato.', 'Uma landing page eficaz captura o e-mail ou telefone.'] },
            { x: 900, text: ['ISCA DIGITAL', 'E-books, webinars, descontos exclusivos...', 'Uma oferta irresistível faz o lead CLICAR.', 'Derrotar spams = eliminar obstáculos de conversão.'] },
            { x: 1700, text: ['LISTA É UM ATIVO', 'Cada inscrito na sua lista vale ouro.', 'Aliste-os com respeito e entregue valor real.', 'O portal = formulário preenchido. Avance!'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 2200, h: 80, color: '#0b0315', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#060112', solid: true },
            { x: 160, y: 420, w: 110, h: 16, color: '#18042a', solid: false },
            { x: 350, y: 360, w: 120, h: 16, color: '#18042a', solid: false },
            { x: 540, y: 440, w: 140, h: 16, color: '#18042a', solid: false },
            { x: 750, y: 370, w: 110, h: 16, color: '#18042a', solid: false },
            { x: 940, y: 450, w: 130, h: 16, color: '#18042a', solid: false },
            { x: 1120, y: 380, w: 120, h: 16, color: '#18042a', solid: false },
            { x: 1310, y: 440, w: 140, h: 16, color: '#18042a', solid: false },
            { x: 1510, y: 370, w: 115, h: 16, color: '#18042a', solid: false },
            { x: 1700, y: 440, w: 130, h: 16, color: '#18042a', solid: false },
            { x: 1900, y: 380, w: 120, h: 16, color: '#18042a', solid: false },
        ],
        enemies: [
            { x: 400, y: 480, type: 'spam', patrol: 120 },
            { x: 700, y: 480, type: 'bat', patrol: 100 },
            { x: 1000, y: 480, type: 'spam', patrol: 150 },
            { x: 1300, y: 480, type: 'spam', patrol: 130 },
            { x: 1600, y: 480, type: 'bot', patrol: 120 },
            { x: 1900, y: 480, type: 'spam', patrol: 110 },
        ],
        coins: [
            { x: 190, y: 390 }, { x: 380, y: 330 }, { x: 580, y: 410 },
            { x: 790, y: 340 }, { x: 980, y: 420 }, { x: 1160, y: 350 },
            { x: 1360, y: 410 }, { x: 1560, y: 340 }, { x: 1750, y: 410 },
            { x: 1950, y: 350 },
        ],
        powerups: [{ x: 680, y: 490, kind: 'heal' }, { x: 1500, y: 490, kind: 'key' }],
        portal: { x: 2120, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 4 — CONVERT (Conversão)
    // Primeira venda, objeções, checkout
    // ═══════════════════════════════════════════
    {
        id: 4,
        name: 'CONVERT',
        namePT: 'Conversão',
        width: 2800,
        height: 600,
        bgTop: '#06080a',
        bgBottom: '#0e1a0a',
        accentColor: '#00ff8c',
        enemyType: 'objection',
        tip: 'Convert é a primeira compra. Pode ser pequena, mas marca uma virada. O lead virou CLIENTE.',
        dialogues: [
            { x: 200, text: ['ETAPA 4: CONVERT', 'O lead está na página de vendas.', 'Objeções surgem: "É caro?", "Posso confiar?"', 'Seu trabalho: quebrar cada barreira com PROVA.'] },
            { x: 1000, text: ['OFERTA DE ENTRADA', 'Tripwire, produto de baixo custo, consulta grátis...', 'A primeira venda é a mais difícil.', 'Mas quando acontece, tudo muda.'] },
            { x: 2000, text: ['VOCÊ CONVERTEU!', 'Um cliente que comprou UMA VEZ', 'tem muito mais chance de comprar novamente.', 'O funil continua. O portal é a confirmação de compra!'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 2800, h: 80, color: '#060c05', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#030802', solid: true },
            { x: 200, y: 420, w: 140, h: 20, color: '#0a1509', solid: false },
            { x: 420, y: 350, w: 120, h: 20, color: '#0a1509', solid: false },
            { x: 620, y: 440, w: 160, h: 20, color: '#0a1509', solid: false },
            { x: 860, y: 370, w: 130, h: 20, color: '#0a1509', solid: false },
            { x: 1070, y: 450, w: 150, h: 20, color: '#0a1509', solid: false },
            { x: 1290, y: 380, w: 120, h: 20, color: '#0a1509', solid: false },
            { x: 1490, y: 450, w: 140, h: 20, color: '#0a1509', solid: false },
            { x: 1700, y: 370, w: 130, h: 20, color: '#0a1509', solid: false },
            { x: 1910, y: 450, w: 150, h: 20, color: '#0a1509', solid: false },
            { x: 2130, y: 380, w: 120, h: 20, color: '#0a1509', solid: false },
            { x: 2330, y: 440, w: 140, h: 20, color: '#0a1509', solid: false },
            { x: 2540, y: 380, w: 130, h: 20, color: '#0a1509', solid: false },
        ],
        enemies: [
            { x: 500, y: 480, type: 'objection', patrol: 150 },
            { x: 800, y: 480, type: 'spam', patrol: 100 },
            { x: 1100, y: 480, type: 'objection', patrol: 130 },
            { x: 1400, y: 480, type: 'objection', patrol: 120 },
            { x: 1700, y: 480, type: 'bot', patrol: 110 },
            { x: 2000, y: 480, type: 'objection', patrol: 140 },
            { x: 2350, y: 480, type: 'objection', patrol: 130 },
        ],
        coins: [
            { x: 250, y: 390 }, { x: 460, y: 320 }, { x: 680, y: 410 },
            { x: 910, y: 340 }, { x: 1120, y: 420 }, { x: 1340, y: 350 },
            { x: 1540, y: 420 }, { x: 1760, y: 340 }, { x: 1970, y: 420 },
            { x: 2190, y: 350 }, { x: 2400, y: 410 }, { x: 2600, y: 350 },
        ],
        powerups: [
            { x: 700, y: 490, kind: 'heal' },
            { x: 1600, y: 490, kind: 'boost' },
            { x: 2400, y: 490, kind: 'heal' }
        ],
        portal: { x: 2720, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 5 — EXCITE (Encantamento)
    // Onboarding, entrega de valor, WOW moment
    // ═══════════════════════════════════════════
    {
        id: 5,
        name: 'EXCITE',
        namePT: 'Encantamento',
        width: 2400,
        height: 600,
        bgTop: '#050a06',
        bgBottom: '#0f1a10',
        accentColor: '#aaff00',
        enemyType: 'bat',
        tip: 'Excite é entregar mais do que o prometido. O WOW moment transforma cliente em fã.',
        dialogues: [
            { x: 200, text: ['ETAPA 5: EXCITE', 'Primeiro, o cliente comprou.', 'Agora você precisa ENCANTAR.', 'Onboarding, bônus surpresa, suporte rápido...'] },
            { x: 1000, text: ['O MOMENTO WOW', 'A primeira experiência com o produto', 'define se o cliente volta ou vai embora.', 'Supere expectativas SEMPRE.'] },
            { x: 1900, text: ['SATISFAÇÃO = RETENÇÃO', 'Um cliente encantado compra de novo.', 'E fala bem da sua marca para os outros.', 'O portal = cliente sorrindo!'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 2400, h: 80, color: '#060e06', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#040a04', solid: true },
            { x: 180, y: 430, w: 130, h: 16, color: '#0d1a0d', solid: false },
            { x: 380, y: 360, w: 120, h: 16, color: '#0d1a0d', solid: false },
            { x: 570, y: 440, w: 150, h: 16, color: '#0d1a0d', solid: false },
            { x: 790, y: 370, w: 130, h: 16, color: '#0d1a0d', solid: false },
            { x: 1000, y: 450, w: 140, h: 16, color: '#0d1a0d', solid: false },
            { x: 1210, y: 380, w: 120, h: 16, color: '#0d1a0d', solid: false },
            { x: 1410, y: 440, w: 140, h: 16, color: '#0d1a0d', solid: false },
            { x: 1630, y: 370, w: 120, h: 16, color: '#0d1a0d', solid: false },
            { x: 1820, y: 450, w: 150, h: 16, color: '#0d1a0d', solid: false },
            { x: 2050, y: 380, w: 130, h: 16, color: '#0d1a0d', solid: false },
            { x: 2250, y: 440, w: 120, h: 16, color: '#0d1a0d', solid: false },
        ],
        enemies: [
            { x: 450, y: 470, type: 'bat', patrol: 130 },
            { x: 750, y: 470, type: 'bot', patrol: 120 },
            { x: 1050, y: 470, type: 'bat', patrol: 150 },
            { x: 1380, y: 470, type: 'bat', patrol: 110 },
            { x: 1700, y: 470, type: 'bot', patrol: 130 },
            { x: 2000, y: 470, type: 'bat', patrol: 120 },
        ],
        coins: [
            { x: 210, y: 400 }, { x: 415, y: 330 }, { x: 615, y: 410 },
            { x: 835, y: 340 }, { x: 1050, y: 420 }, { x: 1260, y: 350 },
            { x: 1460, y: 410 }, { x: 1680, y: 340 }, { x: 1880, y: 420 },
            { x: 2110, y: 350 }, { x: 2310, y: 410 },
        ],
        powerups: [{ x: 800, y: 500, kind: 'heal' }, { x: 1700, y: 500, kind: 'boost' }],
        portal: { x: 2320, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 6 — ASCEND (Ascensão)
    // Upsell, planos premium, recorrência
    // ═══════════════════════════════════════════
    {
        id: 6,
        name: 'ASCEND',
        namePT: 'Ascensão',
        width: 3000,
        height: 600,
        bgTop: '#050208',
        bgBottom: '#10052a',
        accentColor: '#ffd700',
        enemyType: 'rival',
        tip: 'Ascend é o cliente escalando para ofertas maiores. Upsell, premium, VIP — o LTV cresce aqui.',
        dialogues: [
            { x: 200, text: ['ETAPA 6: ASCEND', 'O cliente está satisfeito.', 'Hora de oferecer o próximo nível.', 'Upsell, planos premium, acesso VIP...'] },
            { x: 1100, text: ['VALOR VITALÍCIO DO CLIENTE', 'LTV = Lifetime Value.', 'Um cliente que ascende vale 5-10x mais.', 'Invista em quem já confia em você.'] },
            { x: 2200, text: ['A ESCADA DE VALOR', 'Cada degrau é um produto mais completo.', 'Core Offer → Upsell → Continuidade.', 'O portal é a sala VIP. Você chegou lá!'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 3000, h: 80, color: '#08030f', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#050115', solid: true },
            // Escada ascendente
            { x: 200, y: 480, w: 150, h: 16, color: '#120520', solid: false },
            { x: 430, y: 440, w: 130, h: 16, color: '#120520', solid: false },
            { x: 640, y: 400, w: 140, h: 16, color: '#120520', solid: false },
            { x: 860, y: 360, w: 130, h: 16, color: '#120520', solid: false },
            { x: 1070, y: 420, w: 150, h: 16, color: '#120520', solid: false },
            { x: 1300, y: 380, w: 130, h: 16, color: '#120520', solid: false },
            { x: 1510, y: 440, w: 140, h: 16, color: '#120520', solid: false },
            { x: 1730, y: 400, w: 130, h: 16, color: '#120520', solid: false },
            { x: 1940, y: 460, w: 150, h: 16, color: '#120520', solid: false },
            { x: 2170, y: 400, w: 130, h: 16, color: '#120520', solid: false },
            { x: 2380, y: 440, w: 140, h: 16, color: '#120520', solid: false },
            { x: 2600, y: 380, w: 150, h: 16, color: '#120520', solid: false },
            { x: 2820, y: 440, w: 130, h: 16, color: '#120520', solid: false },
        ],
        enemies: [
            { x: 500, y: 480, type: 'rival', patrol: 130 },
            { x: 800, y: 480, type: 'objection', patrol: 110 },
            { x: 1150, y: 480, type: 'rival', patrol: 150 },
            { x: 1500, y: 480, type: 'rival', patrol: 120 },
            { x: 1850, y: 480, type: 'objection', patrol: 130 },
            { x: 2200, y: 480, type: 'rival', patrol: 140 },
            { x: 2600, y: 480, type: 'rival', patrol: 120 },
        ],
        coins: [
            { x: 240, y: 450 }, { x: 470, y: 410 }, { x: 690, y: 370 },
            { x: 910, y: 330 }, { x: 1120, y: 390 }, { x: 1360, y: 350 },
            { x: 1570, y: 410 }, { x: 1790, y: 370 }, { x: 2010, y: 430 },
            { x: 2240, y: 370 }, { x: 2450, y: 410 }, { x: 2680, y: 350 },
            { x: 2890, y: 410 },
        ],
        powerups: [
            { x: 700, y: 490, kind: 'heal' },
            { x: 1500, y: 490, kind: 'boost' },
            { x: 2400, y: 490, kind: 'heal' }
        ],
        portal: { x: 2920, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 7 — ADVOCATE (Defensor)
    // Testemunhos, reviews, indicações
    // ═══════════════════════════════════════════
    {
        id: 7,
        name: 'ADVOCATE',
        namePT: 'Defensor',
        width: 2600,
        height: 600,
        bgTop: '#040710',
        bgBottom: '#081220',
        accentColor: '#00c8ff',
        enemyType: 'doubt',
        tip: 'Advocate é o cliente que fala bem de você. Reviews, depoimentos e indicações orgânicas.',
        dialogues: [
            { x: 200, text: ['ETAPA 7: ADVOCATE', 'O cliente está encantado e escalou.', 'Agora ele pode se tornar um DEFENSOR.', 'Pede reviews, facilita depoimentos, recompense indicações.'] },
            { x: 1000, text: ['PROVA SOCIAL É OURO', 'Um cliente falando bem da sua marca', 'vale mais que qualquer anúncio.', 'Mas a DÚVIDA pode bloquear o testemunho.'] },
            { x: 1900, text: ['INCENTIVE O COMPARTILHAMENTO', 'Programas de indicação, selos VIP, reconhecimento...', 'Facilite ao máximo o cliente te recomendar.', 'O portal = depoimento publicado!'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 2600, h: 80, color: '#060a12', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#020510', solid: true },
            { x: 180, y: 430, w: 130, h: 16, color: '#0a1222', solid: false },
            { x: 380, y: 370, w: 120, h: 16, color: '#0a1222', solid: false },
            { x: 570, y: 440, w: 140, h: 16, color: '#0a1222', solid: false },
            { x: 790, y: 380, w: 120, h: 16, color: '#0a1222', solid: false },
            { x: 990, y: 450, w: 140, h: 16, color: '#0a1222', solid: false },
            { x: 1200, y: 380, w: 130, h: 16, color: '#0a1222', solid: false },
            { x: 1410, y: 440, w: 120, h: 16, color: '#0a1222', solid: false },
            { x: 1610, y: 370, w: 140, h: 16, color: '#0a1222', solid: false },
            { x: 1830, y: 440, w: 130, h: 16, color: '#0a1222', solid: false },
            { x: 2040, y: 380, w: 120, h: 16, color: '#0a1222', solid: false },
            { x: 2240, y: 440, w: 140, h: 16, color: '#0a1222', solid: false },
            { x: 2440, y: 380, w: 130, h: 16, color: '#0a1222', solid: false },
        ],
        enemies: [
            { x: 450, y: 480, type: 'doubt', patrol: 130 },
            { x: 750, y: 480, type: 'bat', patrol: 110 },
            { x: 1050, y: 480, type: 'doubt', patrol: 150 },
            { x: 1380, y: 480, type: 'doubt', patrol: 120 },
            { x: 1700, y: 480, type: 'rival', patrol: 130 },
            { x: 2020, y: 480, type: 'doubt', patrol: 110 },
            { x: 2320, y: 480, type: 'doubt', patrol: 140 },
        ],
        coins: [
            { x: 210, y: 400 }, { x: 412, y: 340 }, { x: 614, y: 410 },
            { x: 835, y: 350 }, { x: 1038, y: 420 }, { x: 1250, y: 350 },
            { x: 1460, y: 410 }, { x: 1670, y: 340 }, { x: 1890, y: 410 },
            { x: 2100, y: 350 }, { x: 2310, y: 410 }, { x: 2510, y: 350 },
        ],
        powerups: [{ x: 800, y: 500, kind: 'heal' }, { x: 1900, y: 500, kind: 'boost' }],
        portal: { x: 2540, y: 456 },
        spawnX: 40, spawnY: 460,
    },

    // ═══════════════════════════════════════════
    // FASE 8 — PROMOTE (Promotor) — BOSS FINAL
    // Afiliados, parceiros, embaixadores de marca
    // ═══════════════════════════════════════════
    {
        id: 8,
        name: 'PROMOTE',
        namePT: 'Promotor',
        width: 3200,
        height: 600,
        bgTop: '#080402',
        bgBottom: '#1a0a00',
        accentColor: '#ffd700',
        enemyType: 'boss',
        tip: 'Promote é o nível máximo: o cliente torna-se AFILIADO, EMBAIXADOR ou PARCEIRO da marca.',
        dialogues: [
            { x: 200, text: ['ETAPA 8: PROMOTE — FASE FINAL', 'Você chegou ao topo da jornada.', 'O promotor vende POR VOCÊ.', 'Afiliados, parceiros, embaixadores...'] },
            { x: 1000, text: ['O PODER DO PROMOTOR', 'Um promotor ativo pode trazer dezenas de novos leads.', 'É marketing orgânico de alto impacto.', 'Mas o BOSS quer te impedir de chegar lá!'] },
            { x: 1800, text: ['PREPARE-SE PARA O BOSS!', 'O único obstáculo entre você e o topo.', 'Use tudo que aprendeu nas etapas anteriores.', 'ATAQUE, ESQUIVE e VENÇA!'] },
        ],
        platforms: [
            { x: 0, y: 520, w: 3200, h: 80, color: '#0c0602', solid: true },
            { x: 0, y: 0, w: 20, h: 600, color: '#060300', solid: true },
            { x: 180, y: 430, w: 130, h: 20, color: '#1a0c02', solid: false },
            { x: 400, y: 360, w: 140, h: 20, color: '#1a0c02', solid: false },
            { x: 620, y: 440, w: 150, h: 20, color: '#1a0c02', solid: false },
            { x: 850, y: 370, w: 130, h: 20, color: '#1a0c02', solid: false },
            { x: 1060, y: 450, w: 150, h: 20, color: '#1a0c02', solid: false },
            { x: 1290, y: 380, w: 130, h: 20, color: '#1a0c02', solid: false },
            { x: 1510, y: 450, w: 140, h: 20, color: '#1a0c02', solid: false },
            // Boss arena
            { x: 1800, y: 520, w: 1200, h: 80, color: '#150800', solid: true }, // arena floor
            { x: 1800, y: 380, w: 200, h: 20, color: '#1a0c02', solid: false },
            { x: 2100, y: 320, w: 200, h: 20, color: '#1a0c02', solid: false },
            { x: 2400, y: 380, w: 200, h: 20, color: '#1a0c02', solid: false },
            { x: 2700, y: 320, w: 200, h: 20, color: '#1a0c02', solid: false },
            { x: 2980, y: 440, w: 180, h: 20, color: '#1a0c02', solid: false },
        ],
        enemies: [
            { x: 500, y: 480, type: 'rival', patrol: 120 },
            { x: 900, y: 480, type: 'objection', patrol: 130 },
            { x: 1300, y: 480, type: 'rival', patrol: 110 },
            // BOSS
            { x: 2200, y: 450, type: 'boss', patrol: 200 },
        ],
        coins: [
            { x: 220, y: 400 }, { x: 450, y: 330 }, { x: 680, y: 410 },
            { x: 910, y: 340 }, { x: 1120, y: 420 }, { x: 1360, y: 350 },
            { x: 1570, y: 420 },
            // Arena coins
            { x: 1900, y: 350 }, { x: 2150, y: 290 }, { x: 2460, y: 350 },
            { x: 2760, y: 290 }, { x: 3060, y: 410 },
        ],
        powerups: [
            { x: 700, y: 490, kind: 'heal' },
            { x: 1400, y: 490, kind: 'boost' },
            { x: 1850, y: 490, kind: 'heal' },
            { x: 2600, y: 490, kind: 'heal' },
        ],
        portal: { x: 3120, y: 456 },
        spawnX: 40, spawnY: 460,
        isBossLevel: true,
    },
];
