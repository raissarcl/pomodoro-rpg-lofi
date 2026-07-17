import type { FlavorPack } from './types';

export const PACK_DIREITO: FlavorPack = {
  id: 'direito',
  label: 'Direito',
  blurb: 'Prazos, petições e audiências — foque como quem protocola.',
  enemies: {
    slime_procrastination: {
      name: 'Slime da Dilação',
      lore: '“Amanhã protocolamos” — e o prazo escorre.',
    },
    goblin_slack: {
      name: 'Goblin do WhatsApp Jurídico',
      lore: 'Pinga no grupo do escritório em horário nobre.',
    },
    imp_inbox: {
      name: 'Diabrete da Intimação',
      lore: 'Cada citação não lida é um chifrinho a mais.',
    },
    rat_context_switch: {
      name: 'Rato dos Autos',
      lore: 'Troca de processo é o banquete dele.',
    },
    specter_deadline: {
      name: 'Espectro do Prazo Processual',
      lore: 'Aparece quando o dia D se aproxima — e a petição ainda é rascunho.',
    },
    troll_meeting: {
      name: 'Troll da Audiência',
      lore: '“Só mais uma pergunta” que come a tarde inteira.',
    },
    golem_legacy_code: {
      name: 'Golem do Acervo Antigo',
      lore: 'Feito de peças amareladas e ementas contraditórias.',
    },
    hydra_backlog: {
      name: 'Hidra do Acervo',
      lore: 'Arquiva um processo, nascem dois.',
    },
    dragon_weekly_report: {
      name: 'Dragão do Relatório ao Cliente',
      lore: 'Sopra honorários e exige status de cada caso.',
    },
    mimic_extra_tab: {
      name: 'Mimic da Súmula Extra',
      lore: 'Parecia jurisprudência útil. Era distração disfarçada.',
    },
    golem_coffee: {
      name: 'Golem do Café do Fórum',
      lore: 'Recarrega a xícara entre uma carga e outra.',
    },
    hydra_meeting: {
      name: 'Hidra da Reunião de Equipe',
      lore: 'Corta um ponto de pauta, nasce outro “só um minutinho”.',
    },
    swarm_sticky_notes: {
      name: 'Enxame de Post-its do Escritório',
      lore: 'Cada lembrete amarelo é um dardo no foco.',
    },
  },
  items: {
    weapon_pencil_dagger: { name: 'Adaga do Prazo Fatal' },
    weapon_keyboard_blade: { name: 'Lâmina do Teclado Jurídico' },
    weapon_deep_staff: { name: 'Cajado da Peça Bem Feita' },
    weapon_rubber_duck_mace: { name: 'Clava do Código Civil' },
    shield_anti_slack: { name: 'Escudo Anti-Grupo' },
    shield_focus_buckler: { name: 'Broquel do Foco' },
    shield_pr_blocker: { name: 'Muralha da Revisória' },
    cape_hoodie_apprentice: { name: 'Capuz do Estagiário' },
    cape_streak_cloak: { name: 'Capa da Sequência' },
    cape_night_owl: { name: 'Manto da Vigília Noturna' },
    cape_guild_regalia: { name: 'Manto da OAB da Guilda' },
    acc_coffee_charm: { name: 'Amuleto do Café do Fórum' },
    acc_four_tomato_ring: { name: 'Anel dos 4 Pomodoros' },
    acc_flow_state_lens: { name: 'Lentes da Concentração' },
    shield_calendar_block: { name: 'Escudo da Agenda Blindada' },
    cape_hoodie_focus: { name: 'Moletom do Foco' },
    acc_noise_cancelling: { name: 'Amuleto Anti-Ruído do Cartório' },
  },
  mercs: {
    merc_scribe: {
      name: 'Escriba das Petições',
      lore: 'Anota tudo, inclusive as desculpas do cliente.',
    },
    merc_guard: {
      name: 'Guarda do Modo Silencioso',
      lore: 'Muta o grupo do escritório por você.',
    },
    merc_scout: {
      name: 'Batedor de Prazos',
      lore: 'Cheira prazo fatal de longe.',
    },
    merc_bard: {
      name: 'Bardo da Sequência',
      lore: 'Só rende se você já está quente na rotina.',
    },
    merc_librarian: {
      name: 'Bibliotecária dos Doutrinadores',
      lore: 'Guarda o silêncio da biblioteca — e o seu foco na leitura.',
    },
  },
  spells: {
    spell_focus_ward: {
      name: 'Guarda do Foco',
      lore: 'Afasta distrações da expedição forense.',
    },
    spell_loot_lure: {
      name: 'Isca de Saque',
      lore: 'Atrai ouro dos eventos bons.',
    },
    spell_xp_chant: {
      name: 'Canto do XP',
      lore: 'Amplifica insights e segundo fôlego na peça.',
    },
    spell_scout_eye: {
      name: 'Olho do Batedor',
      lore: 'Revela jurisprudência e atalhos úteis.',
    },
  },
  events: {
    evt_second_wind: { text: 'Segundo fôlego — a petição ganha ritmo.' },
    evt_insight: { text: 'Insight! Um argumento bom cai no rascunho.' },
    evt_merc_assist: { text: 'Seu aliado cobre a retaguarda dos autos.' },
    evt_critorio: { text: 'Crítico — golpe certeiro na fundamentação.' },
    evt_discovery: { text: 'Descoberta: uma súmula que encaixa perfeito.' },
    evt_notification: { text: 'Intimação insistente tenta roubar o foco.' },
    evt_slack_attack: { text: 'Grupo do escritório explode de mensagens!' },
    evt_doubt: { text: 'Dúvida jurídica paira — você respira e segue.' },
    evt_ambient: { text: 'O salão da guilda ecoa em silêncio.' },
    evt_stretch: { text: 'Você alonga os ombros sem perder o fio da peça.' },
    evt_tea: { text: 'Um gole de chá. A expedição continua.' },
    evt_flow: { text: 'Flow: o tempo some e a petição avança.' },
    evt_checklist: { text: 'Checklist de documentos — mais um item riscável.' },
    evt_noise: { text: 'Barulho no corredor do fórum tenta puxar sua atenção.' },
    evt_scroll: { text: 'O polegar pede um scroll no feed. Você resiste… quase.' },
    evt_window: { text: 'Você olha pela janela e volta aos autos.' },
    evt_bookmark: { text: 'Marca a página da doutrina e segue o parágrafo.' },
  },
  tagLabels: {
    estudo: 'Estudo',
    codigo: 'Peças',
    leitura: 'Leitura',
    trabalho: 'Trabalho',
    outro: 'Outro',
  },
  prepareTips: {
    codigo: 'Peças favorece magias de silêncio e o Guarda do Modo Silencioso.',
    estudo: 'Estudo combina com Canto do XP e o Escriba das Petições.',
    leitura: 'Leitura favorece descobertas — Olho do Batedor e a Bibliotecária brilham aqui.',
    trabalho: 'Trabalho atrai saque e prazos — Isca e Batedor de Prazos.',
    outro: 'Outro: escolha livre; o Bardo da Sequência brilha com sequência.',
  },
  packOffice: {
    name: 'Pack Distrações do Escritório',
    description: '3 inimigos + 3 itens novos no catálogo forense.',
  },
};
