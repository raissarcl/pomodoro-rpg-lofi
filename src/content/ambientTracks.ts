export type AmbientTrackId = 'rainy_desk' | 'ember_loop' | 'midnight_pages';

export type AmbientTrack = {
  id: AmbientTrackId;
  title: string;
  source: number;
};

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'rainy_desk',
    title: 'Chuva no escritório',
    source: require('../../assets/sounds/lofi/rainy_desk.wav'),
  },
  {
    id: 'ember_loop',
    title: 'Brasa quieta',
    source: require('../../assets/sounds/lofi/ember_loop.wav'),
  },
  {
    id: 'midnight_pages',
    title: 'Páginas à meia-noite',
    source: require('../../assets/sounds/lofi/midnight_pages.wav'),
  },
];

export const DEFAULT_AMBIENT_TRACK: AmbientTrackId = 'rainy_desk';

export function getAmbientTrack(id: AmbientTrackId | string | null): AmbientTrack {
  return AMBIENT_TRACKS.find((t) => t.id === id) ?? AMBIENT_TRACKS[0];
}

export function nextAmbientTrackId(current: AmbientTrackId): AmbientTrackId {
  const i = AMBIENT_TRACKS.findIndex((t) => t.id === current);
  const next = AMBIENT_TRACKS[(i + 1) % AMBIENT_TRACKS.length];
  return next.id;
}

export function prevAmbientTrackId(current: AmbientTrackId): AmbientTrackId {
  const i = AMBIENT_TRACKS.findIndex((t) => t.id === current);
  const prev = AMBIENT_TRACKS[(i - 1 + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length];
  return prev.id;
}
