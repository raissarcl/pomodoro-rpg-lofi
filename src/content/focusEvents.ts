export type FocusEventKind = 'good' | 'bad' | 'neutral';

export type FocusEventDef = {
  id: string;
  kind: FocusEventKind;
  text: string;
  weight: number;
  /** Additive XP multiplier delta (e.g. 0.04 = +4%) */
  xpMultDelta: number;
  /** Additive gold multiplier delta */
  goldMultDelta: number;
};

export const FOCUS_EVENTS_V1: FocusEventDef[] = [
  {
    id: 'evt_second_wind',
    kind: 'good',
    text: 'Segundo fôlego — o ritmo encaixa.',
    weight: 14,
    xpMultDelta: 0.04,
    goldMultDelta: 0,
  },
  {
    id: 'evt_insight',
    kind: 'good',
    text: 'Insight! Uma ideia boa cai no caderno.',
    weight: 12,
    xpMultDelta: 0.05,
    goldMultDelta: 0.02,
  },
  {
    id: 'evt_merc_assist',
    kind: 'good',
    text: 'Seu aliado cobre a retaguarda.',
    weight: 8,
    xpMultDelta: 0.03,
    goldMultDelta: 0.04,
  },
  {
    id: 'evt_critorio',
    kind: 'good',
    text: 'Crítico — golpe certeiro de produtividade.',
    weight: 6,
    xpMultDelta: 0.06,
    goldMultDelta: 0.04,
  },
  {
    id: 'evt_discovery',
    kind: 'good',
    text: 'Descoberta: um atalho no mapa da tarefa.',
    weight: 7,
    xpMultDelta: 0.03,
    goldMultDelta: 0.05,
  },
  {
    id: 'evt_notification',
    kind: 'bad',
    text: 'Notificação insistente tenta roubar o foco.',
    weight: 12,
    xpMultDelta: -0.03,
    goldMultDelta: 0,
  },
  {
    id: 'evt_slack_attack',
    kind: 'bad',
    text: 'Slack Attack! Mensagens se acumulam.',
    weight: 10,
    xpMultDelta: -0.04,
    goldMultDelta: -0.02,
  },
  {
    id: 'evt_doubt',
    kind: 'bad',
    text: 'Dúvida paira — você respira e segue.',
    weight: 11,
    xpMultDelta: -0.02,
    goldMultDelta: 0,
  },
  {
    id: 'evt_ambient',
    kind: 'neutral',
    text: 'O salão da guilda ecoa em silêncio.',
    weight: 16,
    xpMultDelta: 0,
    goldMultDelta: 0,
  },
  {
    id: 'evt_stretch',
    kind: 'neutral',
    text: 'Você alonga os ombros sem perder o fio.',
    weight: 12,
    xpMultDelta: 0.01,
    goldMultDelta: 0,
  },
  {
    id: 'evt_tea',
    kind: 'neutral',
    text: 'Um gole de chá. A expedição continua.',
    weight: 10,
    xpMultDelta: 0,
    goldMultDelta: 0.01,
  },
  {
    id: 'evt_flow',
    kind: 'good',
    text: 'Flow: o tempo some e a tarefa avança.',
    weight: 9,
    xpMultDelta: 0.05,
    goldMultDelta: 0.02,
  },
  {
    id: 'evt_checklist',
    kind: 'good',
    text: 'Checklist riscável — mais um item cai.',
    weight: 8,
    xpMultDelta: 0.03,
    goldMultDelta: 0.03,
  },
  {
    id: 'evt_noise',
    kind: 'bad',
    text: 'Barulho no corredor tenta puxar sua atenção.',
    weight: 9,
    xpMultDelta: -0.03,
    goldMultDelta: 0,
  },
  {
    id: 'evt_scroll',
    kind: 'bad',
    text: 'O polegar pede um scroll. Você resiste… quase.',
    weight: 8,
    xpMultDelta: -0.04,
    goldMultDelta: -0.01,
  },
  {
    id: 'evt_window',
    kind: 'neutral',
    text: 'Você olha pela janela e volta ao mapa.',
    weight: 11,
    xpMultDelta: 0,
    goldMultDelta: 0,
  },
  {
    id: 'evt_bookmark',
    kind: 'neutral',
    text: 'Marca a página mental e segue o parágrafo.',
    weight: 9,
    xpMultDelta: 0.01,
    goldMultDelta: 0,
  },
];

export type FocusEventInstance = {
  id: string;
  kind: FocusEventKind;
  text: string;
  atSecondsLeft: number;
  xpMultDelta: number;
  goldMultDelta: number;
};

export type SessionEventMods = {
  xpMult: number;
  goldMult: number;
};

export function emptySessionMods(): SessionEventMods {
  return { xpMult: 1, goldMult: 1 };
}

export function applyEventToMods(
  mods: SessionEventMods,
  event: Pick<FocusEventDef, 'xpMultDelta' | 'goldMultDelta'>,
): SessionEventMods {
  return {
    xpMult: Math.max(0.5, mods.xpMult + event.xpMultDelta),
    goldMult: Math.max(0.5, mods.goldMult + event.goldMultDelta),
  };
}

export function eventCountForMinutes(minutes: number): number {
  return Math.min(5, Math.max(1, Math.round(minutes / 12)));
}
