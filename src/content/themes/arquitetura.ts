import type { FlavorPack } from './types';

export const PACK_ARQUITETURA: FlavorPack = {
  id: 'arquitetura',
  label: 'Arquitetura',
  blurb: 'Briefings, plantas e obra — foque como no croqui final.',
  enemies: {
    slime_procrastination: {
      name: 'Slime do Briefing Infinito',
      lore: 'Só mais cinco minutinhos de “entender o cliente”… escorre e cresce.',
    },
    goblin_slack: {
      name: 'Goblin do Cliente',
      lore: 'Pinga no WhatsApp pedindo “só uma coisinha” em horário nobre.',
    },
    imp_inbox: {
      name: 'Diabrete do E-mail da Obra',
      lore: 'Cada mensagem não lida é um chifrinho a mais.',
    },
    rat_context_switch: {
      name: 'Rato do Alt-Tab CAD',
      lore: 'Troca de planta é o banquete dele.',
    },
    specter_deadline: {
      name: 'Espectro do Deadline da Obra',
      lore: 'Aparece quando a entrega se aproxima — e o memorial ainda é rascunho.',
    },
    troll_meeting: {
      name: 'Troll da Reunião de Obra',
      lore: '“Só mais um ponto de pauta” que come a pomodoro inteira.',
    },
    golem_legacy_code: {
      name: 'Golem do Concreto Antigo',
      lore: 'Feito de plantas desatualizadas e revisões mentindo.',
    },
    hydra_backlog: {
      name: 'Hidra do Escopo',
      lore: 'Corta um item, nascem dois no briefing.',
    },
    dragon_weekly_report: {
      name: 'Dragão do Memorial Descritivo',
      lore: 'Sopra slides e exige métricas da obra.',
    },
    mimic_extra_tab: {
      name: 'Mimic da Planta “Quase Final”',
      lore: 'Parecia prancha pronta. Era distração disfarçada.',
    },
    golem_coffee: {
      name: 'Golem do Café do Ateliê',
      lore: 'Recarrega a xícara — e a sua atenção.',
    },
    hydra_meeting: {
      name: 'Hidra da Reunião com o Cliente',
      lore: 'Corta uma cabeça, nasce outro “só mais um ajuste”.',
    },
    swarm_sticky_notes: {
      name: 'Enxame de Post-its do Briefing',
      lore: 'Cada lembrete amarelo é um dardo no foco.',
    },
  },
  items: {
    weapon_pencil_dagger: { name: 'Adaga do Prazo da Entrega' },
    weapon_keyboard_blade: { name: 'Lâmina do CAD' },
    weapon_deep_staff: { name: 'Cajado do Deep Draw' },
    weapon_rubber_duck_mace: { name: 'Clava da Escala 1:100' },
    shield_anti_slack: { name: 'Escudo Anti-WhatsApp da Obra' },
    shield_focus_buckler: { name: 'Broquel do Foco' },
    shield_pr_blocker: { name: 'Muralha da Revisão de Planta' },
    cape_hoodie_apprentice: { name: 'Capuz do Estagiário' },
    cape_streak_cloak: { name: 'Capa da Sequência' },
    cape_night_owl: { name: 'Manto da Noite no Ateliê' },
    cape_guild_regalia: { name: 'Manto da Guilda do Ateliê' },
    acc_coffee_charm: { name: 'Amuleto do Café do Ateliê' },
    acc_four_tomato_ring: { name: 'Anel dos 4 Pomodoros' },
    acc_flow_state_lens: { name: 'Lentes do Flow no Croqui' },
    shield_calendar_block: { name: 'Escudo do Cronograma Blindado' },
    cape_hoodie_focus: { name: 'Moletom do Foco' },
    acc_noise_cancelling: { name: 'Amuleto Anti-Ruído da Obra' },
  },
  mercs: {
    merc_scribe: {
      name: 'Escriba do Memorial',
      lore: 'Anota tudo, inclusive as mudanças do cliente.',
    },
    merc_guard: {
      name: 'Guarda do Modo Silencioso',
      lore: 'Muta o grupo da obra por você.',
    },
    merc_scout: {
      name: 'Batedor de Prazos',
      lore: 'Cheira deadline de entrega de longe.',
    },
    merc_bard: {
      name: 'Bardo da Sequência',
      lore: 'Só rende se você já está quente na rotina.',
    },
    merc_librarian: {
      name: 'Bibliotecária das Referências',
      lore: 'Guarda o silêncio das referências — e o seu foco na leitura.',
    },
  },
  spells: {
    spell_focus_ward: {
      name: 'Guarda do Foco',
      lore: 'Afasta distrações do ateliê.',
    },
    spell_loot_lure: {
      name: 'Isca de Saque',
      lore: 'Atrai ouro dos eventos bons.',
    },
    spell_xp_chant: {
      name: 'Canto do XP',
      lore: 'Amplifica insights e segundo fôlego no croqui.',
    },
    spell_scout_eye: {
      name: 'Olho do Batedor',
      lore: 'Revela atalhos e referências úteis.',
    },
  },
  events: {
    evt_second_wind: { text: 'Segundo fôlego — o croqui ganha ritmo.' },
    evt_insight: { text: 'Insight! Uma ideia boa cai no traço.' },
    evt_merc_assist: { text: 'Seu aliado cobre a retaguarda da prancha.' },
    evt_critorio: { text: 'Crítico — golpe certeiro na composição.' },
    evt_discovery: { text: 'Descoberta: um detalhe construtivo que resolve.' },
    evt_notification: { text: 'Mensagem do cliente tenta roubar o foco.' },
    evt_slack_attack: { text: 'Grupo da obra explode de mensagens!' },
    evt_doubt: { text: 'Dúvida no partido paira — você respira e segue.' },
    evt_ambient: { text: 'O salão da guilda ecoa em silêncio.' },
    evt_stretch: { text: 'Você alonga os ombros sem perder o fio do traço.' },
    evt_tea: { text: 'Um gole de café. A expedição continua.' },
    evt_flow: { text: 'Flow: o tempo some e a planta avança.' },
    evt_checklist: { text: 'Checklist de pranchas — mais um item riscável.' },
    evt_noise: { text: 'Barulho no ateliê tenta puxar sua atenção.' },
    evt_scroll: { text: 'O polegar pede um scroll de referências. Você resiste… quase.' },
    evt_window: { text: 'Você olha pela janela e volta ao croqui.' },
    evt_bookmark: { text: 'Marca a página da referência e segue o traço.' },
  },
  tagLabels: {
    estudo: 'Estudo',
    codigo: 'Projeto',
    leitura: 'Leitura',
    trabalho: 'Trabalho',
    outro: 'Outro',
  },
  prepareTips: {
    codigo: 'Projeto favorece magias de silêncio e o Guarda do Modo Silencioso.',
    estudo: 'Estudo combina com Canto do XP e o Escriba do Memorial.',
    leitura: 'Leitura favorece descobertas — Olho do Batedor e a Bibliotecária brilham aqui.',
    trabalho: 'Trabalho atrai saque e prazos — Isca e Batedor de Prazos.',
    outro: 'Outro: escolha livre; o Bardo da Sequência brilha com sequência.',
  },
  packOffice: {
    name: 'Pack Distrações do Ateliê',
    description: '3 inimigos + 3 itens novos no catálogo de arquitetura.',
  },
};
