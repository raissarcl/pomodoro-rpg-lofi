import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme';

export type GuildIconName =
  | 'timer'
  | 'hero'
  | 'shop'
  | 'bestiary'
  | 'stats'
  | 'settings'
  | 'gold'
  | 'xp'
  | 'streak'
  | 'level'
  | 'weapon'
  | 'shield'
  | 'cape'
  | 'accessory'
  | 'spell'
  | 'merc'
  | 'chevronLeft'
  | 'chevronRight'
  | 'volumeOn'
  | 'volumeOff'
  | 'flee';

const MAP: Record<GuildIconName, keyof typeof MaterialCommunityIcons.glyphMap> = {
  timer: 'timer-outline',
  hero: 'shield-account',
  shop: 'storefront-outline',
  bestiary: 'book-open-page-variant',
  stats: 'chart-bar',
  settings: 'cog-outline',
  gold: 'currency-usd',
  xp: 'star-four-points',
  streak: 'fire',
  level: 'arrow-up-bold',
  weapon: 'sword',
  shield: 'shield-outline',
  cape: 'tshirt-crew',
  accessory: 'ring',
  spell: 'star-circle',
  merc: 'account-group',
  chevronLeft: 'chevron-left',
  chevronRight: 'chevron-right',
  volumeOn: 'volume-high',
  volumeOff: 'volume-off',
  flee: 'run',
};

export function GuildIcon({
  name,
  size = 22,
  color,
  focused,
}: {
  name: GuildIconName;
  size?: number;
  color?: string;
  focused?: boolean;
}) {
  const tint =
    color ?? (focused === undefined ? colors.ink : focused ? colors.accentGold : colors.inkMuted);
  return <MaterialCommunityIcons name={MAP[name]} size={size} color={tint} />;
}
