import type { FlavorPack } from './types';

/** Pack padrão — sabor atual (computação / produtividade digital). */
export const PACK_COMPUTACAO: FlavorPack = {
  id: 'computacao',
  label: 'Computação',
  blurb: 'Bugs, Slack e deep work — o salão clássico da guilda.',
  enemies: {
    slime_procrastination: {
      name: 'Slime da Procrastinação',
      lore: 'Só mais cinco minutinhos… escorre e cresce.',
    },
    goblin_slack: {
      name: 'Goblin do Slack',
      lore: 'Pinga em horário nobre e some com seu foco.',
    },
    imp_inbox: {
      name: 'Diabrete da Inbox',
      lore: 'Cada e-mail não lido é um chifrinho a mais.',
    },
    rat_context_switch: {
      name: 'Rato do Alt-Tab',
      lore: 'Troca de janela é o banquete dele.',
    },
    specter_deadline: {
      name: 'Espectro do Deadline',
      lore: 'Aparece quando a data se aproxima — e você ainda não começou.',
    },
    troll_meeting: {
      name: 'Troll da Reunião',
      lore: 'Quick sync que come a pomodoro inteira.',
    },
    golem_legacy_code: {
      name: 'Golem do Legado',
      lore: 'Feito de TODO e comentários mentindo.',
    },
    hydra_backlog: {
      name: 'Hidra do Backlog',
      lore: 'Corta um card, nascem dois.',
    },
    dragon_weekly_report: {
      name: 'Dragão do Relatório Semanal',
      lore: 'Sopra slides e exige métricas.',
    },
    mimic_extra_tab: {
      name: 'Mimic da Aba Extra',
      lore: 'Parecia documentação. Era distração disfarçada.',
    },
    golem_coffee: {
      name: 'Golem do Café',
      lore: 'Recarrega a xícara — e a sua atenção.',
    },
    hydra_meeting: {
      name: 'Hidra da Reunião',
      lore: 'Corta uma cabeça, nasce outro “só mais um ponto”.',
    },
    swarm_sticky_notes: {
      name: 'Enxame de Post-its',
      lore: 'Cada lembrete amarelo é um dardo no foco.',
    },
  },
  items: {
    weapon_pencil_dagger: { name: 'Adaga do Deadline' },
    weapon_keyboard_blade: { name: 'Lâmina do Teclado' },
    weapon_deep_staff: { name: 'Cajado do Deep Work' },
    weapon_rubber_duck_mace: { name: 'Clava do Pato de Borracha' },
    shield_anti_slack: { name: 'Escudo Anti-Slack' },
    shield_focus_buckler: { name: 'Broquel do Foco' },
    shield_pr_blocker: { name: 'Muralha do Code Review' },
    cape_hoodie_apprentice: { name: 'Capuz do Aprendiz' },
    cape_streak_cloak: { name: 'Capa da Sequência' },
    cape_night_owl: { name: 'Manto da Coruja Noturna' },
    cape_guild_regalia: { name: 'Manto da Guilda' },
    acc_coffee_charm: { name: 'Amuleto do Café' },
    acc_four_tomato_ring: { name: 'Anel dos 4 Pomodoros' },
    acc_flow_state_lens: { name: 'Lentes do Flow' },
    shield_calendar_block: { name: 'Escudo do Bloqueio' },
    cape_hoodie_focus: { name: 'Moletom do Foco' },
    acc_noise_cancelling: { name: 'Amuleto Cancelador' },
  },
  mercs: {
    merc_scribe: {
      name: 'Escriba do Café',
      lore: 'Anota tudo, inclusive desculpas.',
    },
    merc_guard: {
      name: 'Guarda do Mute',
      lore: 'Silencia o Slack por você.',
    },
    merc_scout: {
      name: 'Batedor de Prazos',
      lore: 'Cheira deadline de longe.',
    },
    merc_bard: {
      name: 'Bardo da Sequência',
      lore: 'Só rende se você já está quente.',
    },
    merc_librarian: {
      name: 'Bibliotecária do Silêncio',
      lore: 'Guarda a quietude das páginas — e o seu foco na leitura.',
    },
  },
  spells: {
    spell_focus_ward: {
      name: 'Guarda do Foco',
      lore: 'Afasta distrações da expedição.',
    },
    spell_loot_lure: {
      name: 'Isca de Saque',
      lore: 'Atrai ouro dos eventos bons.',
    },
    spell_xp_chant: {
      name: 'Canto do XP',
      lore: 'Amplifica insights e segundo fôlego.',
    },
    spell_scout_eye: {
      name: 'Olho do Batedor',
      lore: 'Revela atalhos e descobertas.',
    },
  },
  events: {
    evt_second_wind: { text: 'Segundo fôlego — o ritmo encaixa.' },
    evt_insight: { text: 'Insight! Uma ideia boa cai no caderno.' },
    evt_merc_assist: { text: 'Seu aliado cobre a retaguarda.' },
    evt_critorio: { text: 'Crítico — golpe certeiro de produtividade.' },
    evt_discovery: { text: 'Descoberta: um atalho no mapa da tarefa.' },
    evt_notification: { text: 'Notificação insistente tenta roubar o foco.' },
    evt_slack_attack: { text: 'Slack Attack! Mensagens se acumulam.' },
    evt_doubt: { text: 'Dúvida paira — você respira e segue.' },
    evt_ambient: { text: 'O salão da guilda ecoa em silêncio.' },
    evt_stretch: { text: 'Você alonga os ombros sem perder o fio.' },
    evt_tea: { text: 'Um gole de chá. A expedição continua.' },
    evt_flow: { text: 'Flow: o tempo some e a tarefa avança.' },
    evt_checklist: { text: 'Checklist riscável — mais um item cai.' },
    evt_noise: { text: 'Barulho no corredor tenta puxar sua atenção.' },
    evt_scroll: { text: 'O polegar pede um scroll. Você resiste… quase.' },
    evt_window: { text: 'Você olha pela janela e volta ao mapa.' },
    evt_bookmark: { text: 'Marca a página mental e segue o parágrafo.' },
  },
  tagLabels: {
    estudo: 'Estudo',
    codigo: 'Código',
    leitura: 'Leitura',
    trabalho: 'Trabalho',
    outro: 'Outro',
  },
  prepareTips: {
    codigo: 'Código favorece magias de silêncio e o Guarda do Mute.',
    estudo: 'Estudo combina com Canto do XP e o Escriba do Café.',
    leitura: 'Leitura favorece descobertas — Olho do Batedor e a Bibliotecária brilham aqui.',
    trabalho: 'Trabalho atrai saque e prazos — Isca e Batedor de Prazos.',
    outro: 'Outro: escolha livre; o Bardo da Sequência brilha com sequência.',
  },
  packOffice: {
    name: 'Pack Distrações de Escritório',
    description: '3 inimigos + 3 itens novos no catálogo.',
  },
};
