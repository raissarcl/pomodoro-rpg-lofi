import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme';

/** Companion silhouette for hired mercenaries — distinct look per merc id. */
export function MercPortrait({
  mercId,
  size = 88,
}: {
  mercId: string;
  size?: number;
}) {
  const s = size;
  const accent =
    mercId === 'merc_guard'
      ? colors.accentTeal
      : mercId === 'merc_scout'
        ? colors.accentCoral
        : mercId === 'merc_bard'
          ? colors.accentGold
          : mercId === 'merc_librarian'
            ? colors.accentSky
            : colors.inkMuted;

  return (
    <Svg width={s} height={s} viewBox="0 0 90 100">
      {/* small cape / cloak */}
      <Path
        d="M28 40 C22 70 24 88 34 92 L56 92 C66 88 68 70 62 40 Z"
        fill={colors.bgPanel}
        stroke={colors.bgDeep}
        strokeWidth={2}
      />
      <Rect
        x={34}
        y={44}
        width={22}
        height={34}
        rx={7}
        fill={colors.bgRaised}
        stroke={accent}
        strokeWidth={2.2}
      />
      <Circle cx={45} cy={34} r={13} fill="#B8C8BC" stroke={colors.bgDeep} strokeWidth={2.2} />
      <Circle cx={41} cy={32} r={1.6} fill={colors.bgDeep} />
      <Circle cx={49} cy={32} r={1.6} fill={colors.bgDeep} />
      {/* role cue */}
      {mercId === 'merc_scribe' ? (
        <Rect x={58} y={50} width={10} height={14} rx={1.5} fill={accent} stroke={colors.bgDeep} strokeWidth={1.5} />
      ) : null}
      {mercId === 'merc_guard' ? (
        <Path
          d="M18 52 L28 48 L30 68 L24 76 L16 68 Z"
          fill={colors.bgPanel}
          stroke={accent}
          strokeWidth={2}
        />
      ) : null}
      {mercId === 'merc_scout' ? (
        <Ellipse cx={68} cy={42} rx={7} ry={5} fill="none" stroke={accent} strokeWidth={2.2} />
      ) : null}
      {mercId === 'merc_bard' ? (
        <Path
          d="M62 55 Q70 48 72 60 Q70 72 62 68 Z"
          fill={accent}
          stroke={colors.bgDeep}
          strokeWidth={1.5}
        />
      ) : null}
      {mercId === 'merc_librarian' ? (
        <Path
          d="M60 48 L74 48 L72 70 L62 70 Z"
          fill={colors.bgPanel}
          stroke={accent}
          strokeWidth={2}
        />
      ) : null}
    </Svg>
  );
}
