import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AvatarStack } from '../components/CombatFx';
import { GuildIcon } from '../components/icons/GuildIcon';
import { useGuildModal } from '../components/GuildModal';
import { Screen } from '../components/Screen';
import { ItemGlyph } from '../components/sprites/HeroPortrait';
import { useDatabase } from '../db/DatabaseProvider';
import { equipItem, unequipSlot, equippedIdSet } from '../db/gameActions';
import type { ItemRow, ItemSlot } from '../db/types';
import { formatEquippedTotals, formatItemBonuses, slotLabel, xpToLevel } from '../domain';
import { colors, spacing, typography } from '../theme';

const SLOTS: ItemSlot[] = ['weapon', 'shield', 'cape', 'accessory'];
const SLOT_ICON: Record<ItemSlot, 'weapon' | 'shield' | 'cape' | 'accessory'> = {
  weapon: 'weapon',
  shield: 'shield',
  cape: 'cape',
  accessory: 'accessory',
};

export function CharacterScreen() {
  const { db, player, items, inventory, refresh } = useDatabase();
  const { showAlert } = useGuildModal();
  const ownedIds = new Set(inventory.map((i) => i.itemId));
  const ownedItems = items.filter((i) => ownedIds.has(i.id));
  const byId = new Map(items.map((i) => [i.id, i]));

  const equipped = {
    weapon: player?.equippedWeaponId ? byId.get(player.equippedWeaponId) : undefined,
    shield: player?.equippedShieldId ? byId.get(player.equippedShieldId) : undefined,
    cape: player?.equippedCapeId ? byId.get(player.equippedCapeId) : undefined,
    accessory: player?.equippedAccessoryId
      ? byId.get(player.equippedAccessoryId)
      : undefined,
  };

  const xpNeed = player ? xpToLevel(player.level) : 100;
  const xpPct = player ? Math.min(1, player.xp / xpNeed) : 0;
  const equippedIds = player ? equippedIdSet(player) : new Set<string>();
  const equippedTotals = player
    ? formatEquippedTotals(equippedIds, items)
    : 'Sem bônus numérico';

  const onEquip = async (item: ItemRow) => {
    const res = await equipItem(db, item);
    if (!res.ok) {
      showAlert({ title: 'Equipar', message: res.reason });
      return;
    }
    await refresh();
  };

  const onUnequip = async (slot: ItemSlot) => {
    await unequipSlot(db, slot);
    await refresh();
  };

  return (
    <Screen title="Personagem">
      <View style={styles.heroStage}>
        <AvatarStack name={player?.name ?? 'Aventureiro'} equipped={equipped} size={168} />
        <Text style={styles.heroLevel}>Nível {player?.level ?? 1}</Text>
      </View>

      <View style={styles.stats}>
        <Stat icon="level" label="Nível" value={`${player?.level ?? 1}`} />
        <Stat icon="gold" label="Ouro" value={`${player?.gold ?? 0}`} color={colors.accentGold} />
        <Stat icon="streak" label="Sequência" value={`${player?.streak ?? 0}d`} color={colors.accentCoral} />
      </View>

      <View style={styles.xpBarTrack}>
        <View style={[styles.xpBarFill, { width: `${xpPct * 100}%` }]} />
      </View>
      <Text style={styles.xpText}>
        XP {player?.xp ?? 0} / {xpNeed}
      </Text>
      <Text style={styles.totals}>Equipado agora: {equippedTotals}</Text>

      <Text style={styles.section}>Equipado</Text>
      {SLOTS.map((slot) => {
        const item = equipped[slot];
        return (
          <View key={slot} style={styles.equipRow}>
            {item ? (
              <ItemGlyph slot={item.slot} rarity={item.rarity} size={40} />
            ) : (
              <View style={styles.emptySlot}>
                <GuildIcon name={SLOT_ICON[slot]} size={20} color={colors.inkMuted} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.equipSlot}>{slotLabel(slot)}</Text>
              <Text style={styles.equipName}>{item?.name ?? '—'}</Text>
              {item ? <Text style={styles.meta}>{formatItemBonuses(item)}</Text> : null}
            </View>
            {item ? (
              <Pressable onPress={() => void onUnequip(slot)}>
                <Text style={styles.link}>Tirar</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}

      <Text style={styles.section}>Inventário</Text>
      {ownedItems.length === 0 ? (
        <Text style={styles.empty}>Nada ainda — visite a loja ou farm drops.</Text>
      ) : (
        ownedItems.map((item) => {
          const isEquipped = equippedIds.has(item.id);
          return (
            <View key={item.id} style={styles.invRow}>
              <ItemGlyph slot={item.slot} rarity={item.rarity} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={styles.equipName}>{item.name}</Text>
                <Text style={styles.meta}>
                  {slotLabel(item.slot)} · {formatItemBonuses(item)}
                </Text>
              </View>
              {isEquipped ? (
                <Text style={styles.equippedBadge}>Equipado</Text>
              ) : (
                <Pressable onPress={() => void onEquip(item)} style={styles.equipBtn}>
                  <Text style={styles.equipBtnText}>Equipar</Text>
                </Pressable>
              )}
            </View>
          );
        })
      )}
    </Screen>
  );
}

function Stat({
  icon,
  label,
  value,
  color,
}: {
  icon: 'level' | 'gold' | 'streak';
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.stat}>
      <GuildIcon name={icon} size={16} color={color ?? colors.inkMuted} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroStage: {
    alignItems: 'center',
    backgroundColor: colors.bgPanel,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  heroLevel: {
    ...typography.caption,
    color: colors.accentTeal,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  statLabel: { ...typography.caption, color: colors.inkMuted },
  statValue: {
    ...typography.title,
    fontSize: 18,
    color: colors.accentGold,
  },
  xpBarTrack: {
    height: 10,
    borderRadius: 6,
    backgroundColor: colors.bgPanel,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: colors.accentTeal,
  },
  xpText: { ...typography.caption, color: colors.inkMuted },
  totals: {
    ...typography.caption,
    color: colors.accentTeal,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  section: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
    marginTop: spacing.sm,
  },
  equipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  emptySlot: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.bgRaised,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  equipSlot: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  equipName: {
    ...typography.body,
    color: colors.ink,
  },
  link: {
    ...typography.caption,
    color: colors.accentCoral,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  invRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  meta: { ...typography.caption, color: colors.inkMuted },
  empty: { ...typography.caption, color: colors.inkMuted },
  equipBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.accentTeal,
  },
  equipBtnText: {
    ...typography.caption,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.bgDeep,
  },
  equippedBadge: {
    ...typography.caption,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.accentTeal,
  },
});
