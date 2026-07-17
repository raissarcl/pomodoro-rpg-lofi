import type { FlavorPack } from './types';

export const PACK_PSICOLOGIA: FlavorPack = {
  id: 'psicologia',
  label: 'Psicologia',
  blurb: 'Sessões, supervisão e textos — foque como no setting clínico.',
  enemies: {
    slime_procrastination: {
      name: 'Slime da Procrastinação Clínica',
      lore: 'Só mais cinco minutinhos… E o prontuário escorre.',
    },
    goblin_slack: {
      name: 'Goblin do Grupo da Supervisão',
      lore: 'Pinga no grupo em horário nobre e some com seu foco.',
    },
    imp_inbox: {
      name: 'Diabrete da Caixa de Mensagens',
      lore: 'Cada mensagem do paciente não lida é um chifrinho a mais.',
    },
    rat_context_switch: {
      name: 'Rato da Troca de Aba',
      lore: 'Troca de caso/artigo é o banquete dele.',
    },
    specter_deadline: {
      name: 'Espectro do Prazo Acadêmico',
      lore: 'Aparece quando a entrega se aproxima — e o texto ainda é rascunho.',
    },
    troll_meeting: {
      name: 'Troll da Reunião de Equipe',
      lore: '“Só mais um caso” que come a pausa inteira.',
    },
    golem_legacy_code: {
      name: 'Golem do Prontuário Antigo',
      lore: 'Feito de anotações ilegíveis e hipóteses contraditórias.',
    },
    hydra_backlog: {
      name: 'Hidra da Lista de Espera',
      lore: 'Atende um, nascem dois na fila.',
    },
    dragon_weekly_report: {
      name: 'Dragão do Relatório Semanal',
      lore: 'Sopra slides e exige métricas da semana.',
    },
    mimic_extra_tab: {
      name: 'Mimic do Artigo Extra',
      lore: 'Parecia revisão útil. Era distração disfarçada.',
    },
    golem_coffee: {
      name: 'Golem do Café entre Sessões',
      lore: 'Recarrega a xícara — e a sua atenção.',
    },
    hydra_meeting: {
      name: 'Hidra da Supervisão',
      lore: 'Corta um ponto, nasce outro “só rapidinho”.',
    },
    swarm_sticky_notes: {
      name: 'Enxame de Post-its do Setting',
      lore: 'Cada lembrete amarelo é um dardo no foco.',
    },
  },
  items: {
    weapon_pencil_dagger: { name: 'Adaga do Prazo do TCC' },
    weapon_keyboard_blade: { name: 'Lâmina do Prontuário' },
    weapon_deep_staff: { name: 'Cajado da Atenção Plena' },
    weapon_rubber_duck_mace: { name: 'Clava do Divã' },
    shield_anti_slack: { name: 'Escudo Anti-Grupo' },
    shield_focus_buckler: { name: 'Broquel do Foco' },
    shield_pr_blocker: { name: 'Muralha da Revisória Ética' },
    cape_hoodie_apprentice: { name: 'Capuz do Estagiário' },
    cape_streak_cloak: { name: 'Capa da Sequência' },
    cape_night_owl: { name: 'Manto da Leitura Noturna' },
    cape_guild_regalia: { name: 'Manto da Guilda Clínica' },
    acc_coffee_charm: { name: 'Amuleto do Café entre Sessões' },
    acc_four_tomato_ring: { name: 'Anel dos 4 Pomodoros' },
    acc_flow_state_lens: { name: 'Lentes do Flow Clínico' },
    shield_calendar_block: { name: 'Escudo da Agenda Blindada' },
    cape_hoodie_focus: { name: 'Moletom do Foco' },
    acc_noise_cancelling: { name: 'Amuleto Anti-Ruído do Setting' },
  },
  mercs: {
    merc_scribe: {
      name: 'Escriba do Prontuário',
      lore: 'Anota tudo, inclusive as desculpas da sessão.',
    },
    merc_guard: {
      name: 'Guarda do Modo Silencioso',
      lore: 'Muta o grupo da supervisão por você.',
    },
    merc_scout: {
      name: 'Batedor de Prazos',
      lore: 'Cheira deadline acadêmico de longe.',
    },
    merc_bard: {
      name: 'Bardo da Sequência',
      lore: 'Só rende se você já está quente na rotina.',
    },
    merc_librarian: {
      name: 'Bibliotecária das Revisões',
      lore: 'Guarda o silêncio da biblioteca — e o foco na leitura.',
    },
  },
  spells: {
    spell_focus_ward: {
      name: 'Guarda do Foco',
      lore: 'Afasta distrações da expedição clínica.',
    },
    spell_loot_lure: {
      name: 'Isca de Saque',
      lore: 'Atrai ouro dos eventos bons.',
    },
    spell_xp_chant: {
      name: 'Canto do XP',
      lore: 'Amplifica insights e segundo fôlego no texto.',
    },
    spell_scout_eye: {
      name: 'Olho do Batedor',
      lore: 'Revela atalhos e achados na literatura.',
    },
  },
  events: {
    evt_second_wind: { text: 'Segundo fôlego — o texto ganha ritmo.' },
    evt_insight: { text: 'Insight! Uma ideia boa cai no caderno clínico.' },
    evt_merc_assist: { text: 'Seu aliado cobre a retaguarda do setting.' },
    evt_critorio: { text: 'Crítico — golpe certeiro na formulação.' },
    evt_discovery: { text: 'Descoberta: um artigo que encaixa perfeito.' },
    evt_notification: { text: 'Notificação insistente tenta roubar o foco.' },
    evt_slack_attack: { text: 'Grupo da supervisão explode de mensagens!' },
    evt_doubt: { text: 'Dúvida clínica paira — você respira e segue.' },
    evt_ambient: { text: 'O salão da guilda ecoa em silêncio.' },
    evt_stretch: { text: 'Você alonga os ombros sem perder o fio.' },
    evt_tea: { text: 'Um gole de chá. A expedição continua.' },
    evt_flow: { text: 'Flow: o tempo some e a escrita avança.' },
    evt_checklist: { text: 'Checklist do prontuário — mais um item riscável.' },
    evt_noise: { text: 'Barulho no corredor tenta puxar sua atenção.' },
    evt_scroll: { text: 'O polegar pede um scroll. Você resiste… quase.' },
    evt_window: { text: 'Você olha pela janela e volta ao texto.' },
    evt_bookmark: { text: 'Marca a página do paper e segue o parágrafo.' },
  },
  tagLabels: {
    estudo: 'Estudo',
    codigo: 'Prontuário',
    leitura: 'Leitura',
    trabalho: 'Trabalho',
    outro: 'Outro',
  },
  prepareTips: {
    codigo: 'Prontuário favorece magias de silêncio e o Guarda do Modo Silencioso.',
    estudo: 'Estudo combina com Canto do XP e o Escriba do Prontuário.',
    leitura: 'Leitura favorece descobertas — Olho do Batedor e a Bibliotecária brilham aqui.',
    trabalho: 'Trabalho atrai saque e prazos — Isca e Batedor de Prazos.',
    outro: 'Outro: escolha livre; o Bardo da Sequência brilha com sequência.',
  },
  packOffice: {
    name: 'Pack Distrações do Setting',
    description: '3 inimigos + 3 itens novos no catálogo clínico.',
  },
};
