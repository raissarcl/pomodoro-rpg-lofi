import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useMemo, useState } from 'react';
import { GuildIcon } from '../components/icons/GuildIcon';
import { useGuildModal } from '../components/GuildModal';
import { Screen } from '../components/Screen';
import { ItemGlyph } from '../components/sprites/HeroPortrait';
import { PrimaryButton } from '../components/Ui';
import { flavoredGuildProducts } from '../content/themes';
import { isUnlocked, type UnlockProduct } from '../content/unlocks';
import { useDatabase } from '../db/DatabaseProvider';
import { buyItem, buyUnlock } from '../db/gameActions';
import type { ItemRow } from '../db/types';
import { formatItemBonuses, rarityLabel, slotLabel } from '../domain';
import { colors, spacing, typography } from '../theme';

const KIND_PT: Record<string, string> = {
  theme: 'Tema',
  mode: 'Modo',
  pack: 'Pack',
};

export function ShopScreen() {
  const { db, player, items, inventory, unlocks, refresh, setActiveThemeId, contentThemeId } =
    useDatabase();
  const { showAlert } = useGuildModal();
  const owned = new Set(inventory.map((i) => i.itemId));
  const [preview, setPreview] = useState<ItemRow | null>(null);
  const guildProducts = useMemo(
    () => flavoredGuildProducts(contentThemeId),
    [contentThemeId],
  );

  const shopItems = useMemo(
    () => items.filter((i) => isUnlocked(i.id, unlocks)),
    [items, unlocks],
  );

  const onBuy = async (item: ItemRow) => {
    const res = await buyItem(db, player!, item);
    if (!res.ok) {
      showAlert({ title: 'Loja', message: res.reason });
      return;
    }
    await refresh();
    showAlert({ title: 'Comprado!', message: `${item.name} entrou no inventário.` });
  };

  const onBuyUnlock = async (product: UnlockProduct) => {
    if (!player) return;
    const res = await buyUnlock(db, player, product.id);
    if (!res.ok) {
      showAlert({ title: 'Guilda', message: res.reason });
      return;
    }
    await refresh();
    if (product.kind === 'theme') {
      await setActiveThemeId('ember');
    }
    showAlert({ title: 'Desbloqueado!', message: product.name });
  };

  const listHeader = (
    <View style={styles.header}>
      <View style={styles.goldRow}>
        <GuildIcon name="gold" size={20} color={colors.accentGold} />
        <Text style={styles.gold}>Ouro: {player?.gold ?? 0}</Text>
      </View>

      <Text style={styles.section}>Guilda</Text>
      <Text style={styles.sectionHint}>
        Packs e cosméticos finitos — compra 1×, sem gacha.
      </Text>
      {guildProducts.map((product) => {
        const has = unlocks.has(product.id);
        return (
          <View key={product.id} style={styles.guildRow}>
            <View style={styles.meta}>
              <Text style={styles.name}>{product.name}</Text>
              <Text style={styles.sub}>
                {KIND_PT[product.kind] ?? product.kind} · {product.description}
              </Text>
            </View>
            {has ? (
              <OwnedOrActivate kind={product.kind} />
            ) : (
              <View style={{ width: 100 }}>
                <PrimaryButton
                  label={`${product.price}g`}
                  onPress={() => void onBuyUnlock(product)}
                />
              </View>
            )}
          </View>
        );
      })}

      <Text style={styles.section}>Equipamento</Text>
      {preview ? (
        <View style={[styles.preview, { borderColor: colors.rarity[preview.rarity] }]}>
          <ItemGlyph slot={preview.slot} rarity={preview.rarity} size={56} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.previewName}>{preview.name}</Text>
            <Text style={styles.previewMeta}>
              {slotLabel(preview.slot)} · {rarityLabel(preview.rarity)}
            </Text>
            <Text style={styles.previewBonus}>{formatItemBonuses(preview)}</Text>
            <Text style={styles.previewMeta}>{preview.price} ouro</Text>
          </View>
        </View>
      ) : (
        <Text style={styles.sectionHint}>Toque em um item para ver detalhes.</Text>
      )}
    </View>
  );

  return (
    <Screen title="Loja" scroll={false}>
      <FlatList
        style={styles.flex}
        data={shopItems}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const has = owned.has(item.id);
          return (
            <Pressable onPress={() => setPreview(item)} style={styles.row}>
              <ItemGlyph slot={item.slot} rarity={item.rarity} size={44} />
              <View style={styles.meta}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>
                  {slotLabel(item.slot) + ' · ' + formatItemBonuses(item)}
                </Text>
              </View>
              {has ? (
                <Text style={styles.owned}>Possui</Text>
              ) : (
                <View style={{ width: 100 }}>
                  <PrimaryButton label={`${item.price}g`} onPress={() => void onBuy(item)} />
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

function OwnedOrActivate({ kind }: { kind: UnlockProduct['kind'] }) {
  const { activeThemeId, setActiveThemeId, unlocks } = useDatabase();
  if (kind === 'theme' && unlocks.has('theme_ember')) {
    const active = activeThemeId === 'ember';
    return (
      <Pressable
        onPress={() => void setActiveThemeId(active ? 'default' : 'ember')}
        style={styles.activateBtn}
      >
        <Text style={styles.activateText}>{active ? 'Ativo' : 'Ativar'}</Text>
      </Pressable>
    );
  }
  return <Text style={styles.owned}>Possui</Text>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { gap: spacing.md, marginBottom: spacing.sm },
  goldRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  gold: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.accentGold,
  },
  section: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
    marginTop: spacing.xs,
  },
  sectionHint: { ...typography.caption, color: colors.inkMuted },
  guildRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.accentGold,
  },
  preview: {
    backgroundColor: colors.bgRaised,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
  },
  previewName: { ...typography.title, fontSize: 18, color: colors.ink },
  previewMeta: { ...typography.caption, color: colors.inkMuted },
  previewBonus: {
    ...typography.caption,
    color: colors.accentTeal,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  list: { gap: spacing.sm, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  meta: { flex: 1 },
  name: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  sub: { ...typography.caption, color: colors.inkMuted },
  owned: {
    ...typography.caption,
    color: colors.accentTeal,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  activateBtn: {
    backgroundColor: colors.accentTeal,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  activateText: {
    ...typography.caption,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.bgDeep,
  },
});
