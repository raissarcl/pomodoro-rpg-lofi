import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme';
import type { ItemRow, ItemSlot, Rarity } from '../../db/types';

type Equipped = Partial<Record<ItemSlot, ItemRow | undefined>>;

function rarityFill(rarity?: Rarity, fallback: string = colors.bgRaised) {
  return rarity ? colors.rarity[rarity] : fallback;
}

export function HeroPortrait({
  size = 140,
  equipped,
}: {
  size?: number;
  equipped?: Equipped;
}) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 120 140">
      {/* cape behind */}
      {equipped?.cape ? (
        <Path
          d="M28 52 C20 90 22 128 36 132 L84 132 C98 128 100 90 92 52 Z"
          fill={rarityFill(equipped.cape.rarity, colors.bgPanel)}
          stroke={colors.bgDeep}
          strokeWidth={2.5}
        />
      ) : null}
      {/* body */}
      <Rect
        x={42}
        y={58}
        width={36}
        height={52}
        rx={10}
        fill={colors.bgRaised}
        stroke={colors.inkMuted}
        strokeWidth={2.5}
      />
      {/* head */}
      <Circle cx={60} cy={42} r={18} fill="#C4D4C8" stroke={colors.bgDeep} strokeWidth={2.5} />
      <Circle cx={54} cy={40} r={2.2} fill={colors.bgDeep} />
      <Circle cx={66} cy={40} r={2.2} fill={colors.bgDeep} />
      <Path d="M54 48 Q60 52 66 48" stroke={colors.bgDeep} strokeWidth={2} fill="none" />
      {/* shield */}
      {equipped?.shield ? (
        <Path
          d="M22 70 L38 66 L42 96 L30 108 L18 96 Z"
          fill={colors.bgPanel}
          stroke={rarityFill(equipped.shield.rarity)}
          strokeWidth={3}
        />
      ) : null}
      {/* weapon */}
      {equipped?.weapon ? (
        <Rect
          x={88}
          y={54}
          width={8}
          height={48}
          rx={3}
          fill={rarityFill(equipped.weapon.rarity)}
          stroke={colors.bgDeep}
          strokeWidth={2}
        />
      ) : null}
      {/* accessory */}
      {equipped?.accessory ? (
        <Circle
          cx={60}
          cy={28}
          r={5}
          fill={rarityFill(equipped.accessory.rarity)}
          stroke={colors.bgDeep}
          strokeWidth={2}
        />
      ) : null}
    </Svg>
  );
}

export function ItemGlyph({
  slot,
  rarity,
  size = 48,
}: {
  slot: ItemSlot;
  rarity: Rarity;
  size?: number;
}) {
  const stroke = colors.rarity[rarity];
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect
        x={2}
        y={2}
        width={44}
        height={44}
        rx={10}
        fill={colors.bgDeep}
        stroke={stroke}
        strokeWidth={2.5}
      />
      {slot === 'weapon' ? (
        <Rect x={22} y={10} width={5} height={28} rx={2} fill={stroke} />
      ) : null}
      {slot === 'shield' ? (
        <Path
          d="M24 10 L36 14 L34 30 L24 38 L14 30 L12 14 Z"
          fill={colors.bgPanel}
          stroke={stroke}
          strokeWidth={2.5}
        />
      ) : null}
      {slot === 'cape' ? (
        <Path
          d="M14 14 C14 14 24 10 34 14 L38 36 C30 40 18 40 10 36 Z"
          fill={colors.bgPanel}
          stroke={stroke}
          strokeWidth={2.5}
        />
      ) : null}
      {slot === 'accessory' ? (
        <Circle cx={24} cy={24} r={10} fill="none" stroke={stroke} strokeWidth={3} />
      ) : null}
    </Svg>
  );
}

/** Distinct silhouette per enemy id (flat fantasy, rarity stroke). */
export function EnemyGlyph({
  enemyId,
  rarity,
  locked,
  size = 48,
}: {
  enemyId: string;
  rarity: Rarity;
  locked?: boolean;
  size?: number;
}) {
  const stroke = locked ? colors.bgRaised : colors.rarity[rarity];
  const fill = locked ? colors.bgPanel : colors.bgDeep;
  const ink = colors.bgDeep;

  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect x={2} y={2} width={44} height={44} rx={10} fill={fill} stroke={stroke} strokeWidth={2.5} />
      {locked ? (
        <Path
          d="M18 22 H30 V34 H18 Z M20 22 V18 A4 4 0 0 1 28 18 V22"
          fill="none"
          stroke={colors.inkMuted}
          strokeWidth={2.5}
        />
      ) : (
        <EnemyShape id={enemyId} stroke={stroke} ink={ink} />
      )}
    </Svg>
  );
}

function EnemyShape({
  id,
  stroke,
  ink,
}: {
  id: string;
  stroke: string;
  ink: string;
}) {
  switch (id) {
    case 'slime_procrastination':
      return (
        <>
          <Ellipse cx={24} cy={28} rx={14} ry={10} fill={stroke} opacity={0.9} />
          <Ellipse cx={24} cy={22} rx={10} ry={7} fill={stroke} opacity={0.75} />
          <Circle cx={20} cy={24} r={1.8} fill={ink} />
          <Circle cx={28} cy={24} r={1.8} fill={ink} />
        </>
      );
    case 'goblin_slack':
      return (
        <>
          <Ellipse cx={24} cy={26} rx={11} ry={9} fill={stroke} opacity={0.9} />
          <Path d="M14 18 L18 12 L20 18" fill={stroke} />
          <Path d="M28 18 L30 12 L34 18" fill={stroke} />
          <Circle cx={20} cy={25} r={1.6} fill={ink} />
          <Circle cx={28} cy={25} r={1.6} fill={ink} />
          <Path d="M20 30 Q24 33 28 30" stroke={ink} strokeWidth={1.5} fill="none" />
        </>
      );
    case 'imp_inbox':
      return (
        <>
          <Path d="M12 16 H36 V34 H12 Z" fill={stroke} opacity={0.85} stroke={ink} strokeWidth={1.2} />
          <Path d="M12 16 L24 26 L36 16" fill="none" stroke={ink} strokeWidth={2} />
          <Circle cx={18} cy={12} r={3} fill={stroke} />
          <Circle cx={30} cy={12} r={3} fill={stroke} />
        </>
      );
    case 'rat_context_switch':
      return (
        <>
          <Ellipse cx={24} cy={26} rx={13} ry={8} fill={stroke} opacity={0.9} />
          <Ellipse cx={34} cy={22} rx={5} ry={4} fill={stroke} />
          <Circle cx={36} cy={21} r={1.2} fill={ink} />
          <Path d="M12 28 Q8 20 14 18" stroke={stroke} strokeWidth={2.5} fill="none" />
        </>
      );
    case 'specter_deadline':
      return (
        <>
          <Path
            d="M24 10 C16 10 12 18 12 24 C12 34 18 38 24 40 C30 38 36 34 36 24 C36 18 32 10 24 10 Z"
            fill={stroke}
            opacity={0.55}
          />
          <Circle cx={20} cy={22} r={2} fill={ink} />
          <Circle cx={28} cy={22} r={2} fill={ink} />
          <Path d="M20 30 H28" stroke={ink} strokeWidth={1.5} />
        </>
      );
    case 'troll_meeting':
      return (
        <>
          <Circle cx={24} cy={20} r={9} fill={stroke} opacity={0.9} />
          <Rect x={16} y={28} width={16} height={10} rx={3} fill={stroke} opacity={0.85} />
          <Path d="M14 14 L18 18 M30 18 L34 14" stroke={ink} strokeWidth={2} />
          <Circle cx={21} cy={20} r={1.5} fill={ink} />
          <Circle cx={27} cy={20} r={1.5} fill={ink} />
        </>
      );
    case 'golem_legacy_code':
      return (
        <>
          <Rect x={15} y={14} width={18} height={22} rx={3} fill={stroke} opacity={0.9} stroke={ink} strokeWidth={1.5} />
          <Rect x={18} y={18} width={12} height={3} fill={ink} opacity={0.5} />
          <Rect x={18} y={24} width={8} height={3} fill={ink} opacity={0.5} />
          <Circle cx={21} cy={32} r={1.5} fill={ink} />
          <Circle cx={27} cy={32} r={1.5} fill={ink} />
        </>
      );
    case 'golem_coffee':
      return (
        <>
          <Path
            d="M16 16 H30 V34 H16 Z"
            fill={stroke}
            opacity={0.9}
            stroke={ink}
            strokeWidth={1.5}
          />
          <Path d="M30 20 H34 V28 H30" fill="none" stroke={stroke} strokeWidth={2.5} />
          <Path d="M20 12 Q22 8 24 12 Q26 8 28 12" stroke={ink} strokeWidth={1.5} fill="none" />
        </>
      );
    case 'hydra_backlog':
    case 'hydra_meeting':
      return (
        <>
          <Ellipse cx={24} cy={30} rx={12} ry={8} fill={stroke} opacity={0.85} />
          <Circle cx={16} cy={18} r={5} fill={stroke} />
          <Circle cx={24} cy={14} r={5} fill={stroke} />
          <Circle cx={32} cy={18} r={5} fill={stroke} />
          <Circle cx={16} cy={18} r={1.4} fill={ink} />
          <Circle cx={24} cy={14} r={1.4} fill={ink} />
          <Circle cx={32} cy={18} r={1.4} fill={ink} />
        </>
      );
    case 'dragon_weekly_report':
      return (
        <>
          <Path d="M10 30 L24 12 L38 30 L30 34 L24 28 L18 34 Z" fill={stroke} opacity={0.9} stroke={ink} strokeWidth={1.5} />
          <Path d="M8 22 Q4 18 10 16" stroke={stroke} strokeWidth={2.5} fill="none" />
          <Path d="M40 22 Q44 18 38 16" stroke={stroke} strokeWidth={2.5} fill="none" />
          <Circle cx={20} cy={24} r={1.5} fill={ink} />
          <Circle cx={28} cy={24} r={1.5} fill={ink} />
        </>
      );
    case 'mimic_extra_tab':
      return (
        <>
          <Path d="M12 14 H36 V34 H12 Z" fill={stroke} opacity={0.85} stroke={ink} strokeWidth={1.5} />
          <Path d="M12 14 L24 24 L36 14" fill={colors.bgPanel} stroke={ink} strokeWidth={1.5} />
          <Path d="M18 28 Q24 34 30 28" stroke={ink} strokeWidth={2} fill="none" />
          <Circle cx={19} cy={22} r={1.5} fill={ink} />
          <Circle cx={29} cy={22} r={1.5} fill={ink} />
        </>
      );
    case 'swarm_sticky_notes':
      return (
        <>
          <Path d="M11 16 L23 13 L26 25 L14 28 Z" fill={stroke} opacity={0.7} />
          <Path d="M22 18 L34 21 L31 33 L19 30 Z" fill={stroke} opacity={0.85} />
          <Rect x={16} y={26} width={12} height={12} rx={1} fill={stroke} opacity={0.95} />
        </>
      );
    default: {
      const n = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
      if (n === 0) {
        return <Ellipse cx={24} cy={24} rx={12} ry={10} fill={stroke} opacity={0.85} />;
      }
      if (n === 1) {
        return <Path d="M12 32 L24 10 L36 32 Z" fill={stroke} opacity={0.85} stroke={ink} strokeWidth={1.5} />;
      }
      return (
        <Rect x={14} y={14} width={20} height={20} rx={4} fill={stroke} opacity={0.85} stroke={ink} strokeWidth={1.5} />
      );
    }
  }
}
