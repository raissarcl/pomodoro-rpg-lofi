import { useState } from 'react';
import { Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Screen } from '../components/Screen';
import { PrimaryButton } from '../components/Ui';
import {
  CONTENT_THEME_IDS,
  getFlavorPack,
  type ContentThemeId,
} from '../content/themes';
import { useDatabase } from '../db/DatabaseProvider';
import { getWeekStats } from '../db/gameActions';
import { clampCustomBreak, clampCustomFocus } from '../domain';
import { useSession } from '../session/SessionProvider';
import { colors, spacing, typography } from '../theme';

export function SettingsScreen() {
  const { db, player, enemies, contentThemeId, setContentTheme } = useDatabase();
  const {
    pomodoroType,
    customFocus,
    customShortBreak,
    customLongBreak,
    setCustomFocus,
    setCustomShortBreak,
    setCustomLongBreak,
    setPomodoroType,
    alarmSoundEnabled,
    setAlarmSoundEnabled,
    ambientEnabled,
    setAmbientEnabled,
    previewAmbientSample,
  } = useSession();
  const [previewing, setPreviewing] = useState(false);

  const share = async () => {
    const stats = await getWeekStats(db);
    const hours = (stats.focusedMinutes / 60).toFixed(1);
    const lastEnemy = enemies.find((e) => e.id === stats.lastEnemyId);
    const message = [
      `Guilda do Foco`,
      `Nv. ${player?.level ?? 1} · sequência ${player?.streak ?? 0}d`,
      `${hours}h focadas esta semana`,
      lastEnemy ? `Último inimigo: ${lastEnemy.name}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    await Share.share({ message });
  };

  const onPreview = async () => {
    if (previewing) return;
    setPreviewing(true);
    try {
      await previewAmbientSample();
    } finally {
      setPreviewing(false);
    }
  };

  const onPickTheme = (id: ContentThemeId) => {
    if (id === contentThemeId) return;
    void setContentTheme(id);
  };

  return (
    <Screen title="Ajustes">
      <View style={styles.card}>
        <Text style={styles.heading}>Área de estudo</Text>
        <Text style={styles.hint}>
          Muda nomes de inimigos, itens, magias e eventos. Tema Brasa (visual) fica na Loja.
        </Text>
        <View style={styles.themeList}>
          {CONTENT_THEME_IDS.map((id) => {
            const pack = getFlavorPack(id);
            const selected = id === contentThemeId;
            return (
              <Pressable
                key={id}
                style={[styles.themeChip, selected && styles.themeChipOn]}
                onPress={() => onPickTheme(id)}
              >
                <Text style={[styles.themeChipText, selected && styles.themeChipTextOn]}>
                  {pack.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Personalizado (minutos)</Text>
        <Text style={styles.hint}>
          Ative o tipo Personalizado no timer para usar estes valores.
        </Text>
        <Field
          label="Foco (5–90)"
          value={String(customFocus)}
          onChange={(v) => setCustomFocus(clampCustomFocus(Number(v) || 5))}
        />
        <Field
          label="Pausa curta"
          value={String(customShortBreak)}
          onChange={(v) => setCustomShortBreak(clampCustomBreak(Number(v) || 1))}
        />
        <Field
          label="Pausa longa"
          value={String(customLongBreak)}
          onChange={(v) => setCustomLongBreak(clampCustomBreak(Number(v) || 1))}
        />
        <PrimaryButton
          label={pomodoroType === 'custom' ? 'Personalizado ativo' : 'Usar Personalizado agora'}
          onPress={() => setPomodoroType('custom')}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Alarme</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Som do alarme</Text>
            <Text style={styles.hint}>A vibração continua mesmo com o som desligado.</Text>
          </View>
          <Switch
            value={alarmSoundEnabled}
            onValueChange={setAlarmSoundEnabled}
            trackColor={{ false: colors.bgDeep, true: colors.accentCoral }}
            thumbColor={colors.ink}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Música</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Música ambiente</Text>
            <Text style={styles.hint}>
              Só toca no foco e na pausa. Troque a faixa na barra do timer.
            </Text>
          </View>
          <Switch
            value={ambientEnabled}
            onValueChange={setAmbientEnabled}
            trackColor={{ false: colors.bgDeep, true: colors.accentTeal }}
            thumbColor={colors.ink}
          />
        </View>
        <PrimaryButton
          label={previewing ? 'Tocando amostra…' : 'Ouvir amostra'}
          onPress={() => void onPreview()}
          disabled={previewing}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Compartilhar</Text>
        <PrimaryButton label="Enviar progresso" onPress={() => void share()} />
      </View>

      <Text style={styles.meta}>Guilda do Foco · Android · dados locais SQLite</Text>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="number-pad"
        style={styles.input}
        placeholderTextColor={colors.inkMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgPanel,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
  },
  heading: {
    ...typography.body,
    fontFamily: 'SourceSans3_600SemiBold',
    color: colors.ink,
  },
  hint: { ...typography.caption, color: colors.inkMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowText: { flex: 1, gap: spacing.xs },
  rowLabel: {
    ...typography.body,
    color: colors.ink,
  },
  field: { gap: spacing.xs },
  fieldLabel: { ...typography.caption, color: colors.inkMuted },
  input: {
    backgroundColor: colors.bgDeep,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.ink,
    ...typography.body,
  },
  meta: { ...typography.caption, color: colors.inkMuted },
  themeList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  themeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    backgroundColor: colors.bgDeep,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  themeChipOn: {
    borderColor: colors.accentTeal,
    backgroundColor: colors.bgRaised,
  },
  themeChipText: {
    ...typography.caption,
    color: colors.inkMuted,
    fontFamily: 'SourceSans3_600SemiBold',
  },
  themeChipTextOn: {
    color: colors.accentTeal,
  },
});
