import type { FlavorPack } from './types';

export const PACK_EDUCACAO_FISICA: FlavorPack = {
  id: 'educacao_fisica',
  label: 'Educação Física',
  blurb: 'Treinos, periodização e recuperação — foque como no pódio.',
  enemies: {
    slime_procrastination: {
      name: 'Slime do Sedentarismo',
      lore: 'Só mais cinco minutinhos no sofá… escorre e cresce.',
    },
    goblin_slack: {
      name: 'Goblin do Grupo da Academia',
      lore: 'Pinga memes de treino em horário nobre.',
    },
    imp_inbox: {
      name: 'Diabrete das Mensagens do Aluno',
      lore: 'Cada “coach, troca o treino?” não lido é um chifrinho a mais.',
    },
    rat_context_switch: {
      name: 'Rato do Circuito Incompleto',
      lore: 'Troca de exercício sem método é o banquete dele.',
    },
    specter_deadline: {
      name: 'Espectro da Competição',
      lore: 'Aparece quando a prova se aproxima — e o plano ainda é rascunho.',
    },
    troll_meeting: {
      name: 'Troll da Reunião Pedagógica',
      lore: '“Só mais um ponto” que come a pausa inteira.',
    },
    golem_legacy_code: {
      name: 'Golem do Método Ultrapassado',
      lore: 'Feito de fichas antigas e mitos de academia.',
    },
    hydra_backlog: {
      name: 'Hidra do Treino Acumulado',
      lore: 'Corta uma sessão, nascem duas na dívida.',
    },
    dragon_weekly_report: {
      name: 'Dragão do Relatório Semanal',
      lore: 'Sopra planilhas e exige métricas de carga.',
    },
    mimic_extra_tab: {
      name: 'Mimic do Vídeo Extra',
      lore: 'Parecia tutorial útil. Era distração disfarçada.',
    },
    golem_coffee: {
      name: 'Golem do Pré-Treino',
      lore: 'Recarrega o ânimo — e a sua atenção.',
    },
    hydra_meeting: {
      name: 'Hidra da Reunião de Equipe',
      lore: 'Corta um tópico, nasce outro “só rapidinho”.',
    },
    swarm_sticky_notes: {
      name: 'Enxame de Post-its do Planejamento',
      lore: 'Cada lembrete amarelo é um dardo no foco.',
    },
  },
  items: {
    weapon_pencil_dagger: { name: 'Adaga do Macrociclo' },
    weapon_keyboard_blade: { name: 'Lâmina do Planejamento' },
    weapon_deep_staff: { name: 'Cajado do Treino Focado' },
    weapon_rubber_duck_mace: { name: 'Clava do Halter' },
    shield_anti_slack: { name: 'Escudo Anti-Grupo' },
    shield_focus_buckler: { name: 'Broquel do Foco' },
    shield_pr_blocker: { name: 'Muralha da Periodização' },
    cape_hoodie_apprentice: { name: 'Capuz do Estagiário' },
    cape_streak_cloak: { name: 'Capa da Sequência' },
    cape_night_owl: { name: 'Manto do Treino Noturno' },
    cape_guild_regalia: { name: 'Manto da Guilda Esportiva' },
    acc_coffee_charm: { name: 'Amuleto do Pré-Treino' },
    acc_four_tomato_ring: { name: 'Anel dos 4 Pomodoros' },
    acc_flow_state_lens: { name: 'Lentes do Flow Atlético' },
    shield_calendar_block: { name: 'Escudo da Agenda de Treino' },
    cape_hoodie_focus: { name: 'Moletom do Foco' },
    acc_noise_cancelling: { name: 'Amuleto Anti-Ruído da Academia' },
  },
  mercs: {
    merc_scribe: {
      name: 'Escriba do Diário de Treino',
      lore: 'Anota tudo, inclusive as desculpas de skip.',
    },
    merc_guard: {
      name: 'Guarda do Modo Silencioso',
      lore: 'Muta o grupo da academia por você.',
    },
    merc_scout: {
      name: 'Batedor de Prazos',
      lore: 'Cheira data de prova e avaliação de longe.',
    },
    merc_bard: {
      name: 'Bardo da Sequência',
      lore: 'Só rende se você já está quente na rotina.',
    },
    merc_librarian: {
      name: 'Bibliotecária das Revisões',
      lore: 'Guarda o silêncio da leitura científica — e o seu foco.',
    },
  },
  spells: {
    spell_focus_ward: {
      name: 'Guarda do Foco',
      lore: 'Afasta distrações do treino mental.',
    },
    spell_loot_lure: {
      name: 'Isca de Saque',
      lore: 'Atrai ouro dos eventos bons.',
    },
    spell_xp_chant: {
      name: 'Canto do XP',
      lore: 'Amplifica insights e segundo fôlego no estudo.',
    },
    spell_scout_eye: {
      name: 'Olho do Batedor',
      lore: 'Revela atalhos e achados na literatura esportiva.',
    },
  },
  events: {
    evt_second_wind: { text: 'Segundo fôlego — o ritmo do estudo encaixa.' },
    evt_insight: { text: 'Insight! Uma ideia boa cai no caderno de treino.' },
    evt_merc_assist: { text: 'Seu aliado cobre a retaguarda do plano.' },
    evt_critorio: { text: 'Crítico — golpe certeiro na periodização.' },
    evt_discovery: { text: 'Descoberta: um ajuste fino no microciclo.' },
    evt_notification: { text: 'Notificação insistente tenta roubar o foco.' },
    evt_slack_attack: { text: 'Grupo da academia explode de mensagens!' },
    evt_doubt: { text: 'Dúvida no método paira — você respira e segue.' },
    evt_ambient: { text: 'O salão da guilda ecoa em silêncio.' },
    evt_stretch: { text: 'Você alonga os ombros sem perder o fio.' },
    evt_tea: { text: 'Um gole de água. A expedição continua.' },
    evt_flow: { text: 'Flow: o tempo some e o estudo avança.' },
    evt_checklist: { text: 'Checklist do treino — mais um item riscável.' },
    evt_noise: { text: 'Barulho no corredor tenta puxar sua atenção.' },
    evt_scroll: { text: 'O polegar pede um scroll de reels. Você resiste… quase.' },
    evt_window: { text: 'Você olha pela janela e volta ao plano.' },
    evt_bookmark: { text: 'Marca a página do paper e segue o parágrafo.' },
  },
  tagLabels: {
    estudo: 'Estudo',
    codigo: 'Treino',
    leitura: 'Leitura',
    trabalho: 'Trabalho',
    outro: 'Outro',
  },
  prepareTips: {
    codigo: 'Treino favorece magias de silêncio e o Guarda do Modo Silencioso.',
    estudo: 'Estudo combina com Canto do XP e o Escriba do Diário.',
    leitura: 'Leitura favorece descobertas — Olho do Batedor e a Bibliotecária brilham aqui.',
    trabalho: 'Trabalho atrai saque e prazos — Isca e Batedor de Prazos.',
    outro: 'Outro: escolha livre; o Bardo da Sequência brilha com sequência.',
  },
  packOffice: {
    name: 'Pack Distrações da Academia',
    description: '3 inimigos + 3 itens novos no catálogo esportivo.',
  },
};
