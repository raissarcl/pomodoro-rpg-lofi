import type { FlavorPack } from './types';

export const PACK_BIOMEDICINA: FlavorPack = {
  id: 'biomedicina',
  label: 'Biomedicina',
  blurb: 'Plantões, protocolos e pipetas — foque como no laboratório.',
  enemies: {
    slime_procrastination: {
      name: 'Slime da Contaminação',
      lore: 'Só mais cinco minutinhos… E a amostra já não presta.',
    },
    goblin_slack: {
      name: 'Goblin do Plantão',
      lore: 'Pinga no grupo da equipe em horário nobre.',
    },
    imp_inbox: {
      name: 'Diabrete do Laudo Pendente',
      lore: 'Cada resultado não revisado é um chifrinho a mais.',
    },
    rat_context_switch: {
      name: 'Rato da Bancada',
      lore: 'Troca de ensaio é o banquete dele.',
    },
    specter_deadline: {
      name: 'Espectro do Protocolo',
      lore: 'Aparece quando o prazo do estudo se aproxima — e o paper ainda é rascunho.',
    },
    troll_meeting: {
      name: 'Troll da Passagem de Plantão',
      lore: '“Só mais um caso” que come a pausa inteira.',
    },
    golem_legacy_code: {
      name: 'Golem do Protocolo Antigo',
      lore: 'Feito de SOPs desatualizados e anotações ilegíveis.',
    },
    hydra_backlog: {
      name: 'Hidra das Amostras',
      lore: 'Processa uma, nascem duas na fila.',
    },
    dragon_weekly_report: {
      name: 'Dragão do Relatório Semanal',
      lore: 'Sopra gráficos e exige métricas do lab.',
    },
    mimic_extra_tab: {
      name: 'Mimic do Artigo Extra',
      lore: 'Parecia revisão bibliográfica. Era distração disfarçada.',
    },
    golem_coffee: {
      name: 'Golem do Café do Plantão',
      lore: 'Recarrega a xícara — e a sua atenção.',
    },
    hydra_meeting: {
      name: 'Hidra da Reunião Clínica',
      lore: 'Corta um caso, nasce outro “só rapidinho”.',
    },
    swarm_sticky_notes: {
      name: 'Enxame de Etiquetas',
      lore: 'Cada etiqueta amarela é um dardo no foco.',
    },
  },
  items: {
    weapon_pencil_dagger: { name: 'Adaga do Prazo do Estudo' },
    weapon_keyboard_blade: { name: 'Lâmina do Teclado Clínico' },
    weapon_deep_staff: { name: 'Cajado do Deep Focus' },
    weapon_rubber_duck_mace: { name: 'Clava do Microscópio' },
    shield_anti_slack: { name: 'Escudo Anti-Plantão' },
    shield_focus_buckler: { name: 'Broquel do Foco' },
    shield_pr_blocker: { name: 'Muralha da Revisão de Laudo' },
    cape_hoodie_apprentice: { name: 'Capuz do Interno' },
    cape_streak_cloak: { name: 'Capa da Sequência' },
    cape_night_owl: { name: 'Manto do Plantão Noturno' },
    cape_guild_regalia: { name: 'Manto da Guilda Biomédica' },
    acc_coffee_charm: { name: 'Amuleto do Café do Plantão' },
    acc_four_tomato_ring: { name: 'Anel dos 4 Pomodoros' },
    acc_flow_state_lens: { name: 'Lentes do Microscópio' },
    shield_calendar_block: { name: 'Escudo da Escala Blindada' },
    cape_hoodie_focus: { name: 'Jaleco do Foco' },
    acc_noise_cancelling: { name: 'Amuleto Anti-Ruído do Lab' },
  },
  mercs: {
    merc_scribe: {
      name: 'Escriba do Caderno de Bancada',
      lore: 'Anota tudo, inclusive desculpas do protocolo.',
    },
    merc_guard: {
      name: 'Guarda do Modo Silencioso',
      lore: 'Muta o grupo do plantão por você.',
    },
    merc_scout: {
      name: 'Batedor de Prazos',
      lore: 'Cheira deadline de estudo de longe.',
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
      lore: 'Afasta distrações da bancada.',
    },
    spell_loot_lure: {
      name: 'Isca de Saque',
      lore: 'Atrai ouro dos eventos bons.',
    },
    spell_xp_chant: {
      name: 'Canto do XP',
      lore: 'Amplifica insights e segundo fôlego no protocolo.',
    },
    spell_scout_eye: {
      name: 'Olho do Batedor',
      lore: 'Revela atalhos e achados na literatura.',
    },
  },
  events: {
    evt_second_wind: { text: 'Segundo fôlego — o protocolo encaixa.' },
    evt_insight: { text: 'Insight! Uma hipótese boa cai no caderno.' },
    evt_merc_assist: { text: 'Seu aliado cobre a retaguarda da bancada.' },
    evt_critorio: { text: 'Crítico — golpe certeiro na análise.' },
    evt_discovery: { text: 'Descoberta: um atalho no método que funciona.' },
    evt_notification: { text: 'Alerta do sistema tenta roubar o foco.' },
    evt_slack_attack: { text: 'Grupo do plantão explode de mensagens!' },
    evt_doubt: { text: 'Dúvida no resultado paira — você respira e segue.' },
    evt_ambient: { text: 'O salão da guilda ecoa em silêncio.' },
    evt_stretch: { text: 'Você alonga os ombros sem perder o fio do ensaio.' },
    evt_tea: { text: 'Um gole de chá. A expedição continua.' },
    evt_flow: { text: 'Flow: o tempo some e a análise avança.' },
    evt_checklist: { text: 'Checklist de amostras — mais um item riscável.' },
    evt_noise: { text: 'Barulho no corredor do lab tenta puxar sua atenção.' },
    evt_scroll: { text: 'O polegar pede um scroll. Você resiste… Quase.' },
    evt_window: { text: 'Você olha pela janela e volta à bancada.' },
    evt_bookmark: { text: 'Marca a página do paper e segue o parágrafo.' },
  },
  tagLabels: {
    estudo: 'Estudo',
    codigo: 'Protocolo',
    leitura: 'Leitura',
    trabalho: 'Trabalho',
    outro: 'Outro',
  },
  prepareTips: {
    codigo: 'Protocolo favorece magias de silêncio e o Guarda do Modo Silencioso.',
    estudo: 'Estudo combina com Canto do XP e o Escriba do Caderno.',
    leitura: 'Leitura favorece descobertas — Olho do Batedor e a Bibliotecária brilham aqui.',
    trabalho: 'Trabalho atrai saque e prazos — Isca e Batedor de Prazos.',
    outro: 'Outro: escolha livre; o Bardo da Sequência brilha com sequência.',
  },
  packOffice: {
    name: 'Pack Distrações do Laboratório',
    description: '3 inimigos + 3 itens novos no catálogo biomédico.',
  },
};
