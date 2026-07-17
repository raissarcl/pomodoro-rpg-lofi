# Guilda do Foco

App Android pessoal: timer Pomodoro + progressão RPG leve. Sem multiplayer, sem combate jogável — o foco nunca vira mini-game.

Cada sessão de trabalho é uma expedição da **Guilda do Foco**: inimigo revelado ao iniciar, idle durante o timer, vitória ou fuga no fim, loot coletado por toque.

## Stack

- Expo SDK 57 + React Native 0.86 + TypeScript
- React Navigation (bottom tabs)
- expo-sqlite (100% local)
- expo-notifications, expo-audio, lottie-react-native, reanimated

## Rodar

```bash
npm install
npm start
# depois: a (Android) no terminal do Expo
```

Atalhos úteis:

```bash
npm run start:clear   # limpa cache do Metro
npm run android       # expo run:android
npm run android:device
```

## Gerar APK local (sem cloud)

```bash
.\build-apk.bat
# ou
npm run build:apk
```

Rebuild mais rápido (pula prebuild se `android/` já existir):

```bash
npm run build:apk:fast
```

O script tenta criar o junction `C:\pr` → pasta do projeto (caminho curto p/ CMake no Windows). APK em:

`android\app\build\outputs\apk\release\app-release.apk`

Instalar no celular (USB + depuração):

```bash
adb install -r android\app\build\outputs\apk\release\app-release.apk
```

Manual equivalente:

```bash
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```

Há também perfil EAS em `eas.json` (preview = APK; production = AAB), se preferir build na nuvem.

## O que o app faz

- **Timer** — Clássico / Deep Work / Sprint / Custom + tags de trabalho + notificações
- **Alarme** — som em loop + vibração até dismiss no fim do timer
- **Ambiente** — lofi opcional no foco/pausa (mute e troca de faixa)
- **Encounter** — inimigo sorteado → idle → vitória/fuga
- **Coleta por toque** — orbs de XP/ouro/drop; “Continuar” só depois de coletar
- **Preparar** — mercenário 1-run + magia preparada (recomendações soft por tag)
- **Eventos de foco** — diário passivo durante a sessão (modulados por gear/merc/magia)
- **Personagem** — nível, XP, ouro, streak, equipamento no avatar
- **Loja** — itens + desbloqueios permanentes da Guilda (temas/modos/packs, 1× cada, sem gacha)
- **Bestiário** — inimigos revelados; locked = silhueta
- **Gráficos** — semana (tempo, concluídas vs canceladas, por tag, streak) + compartilhar progresso
- **Temas de conteúdo** — packs por área (ex.: computação, direito, psicologia…)

Para testar rápido: Ajustes → Custom foco = 5 → Timer → Preparar → Custom → Iniciar → tocar os orbs.

## Documentação

- [Game Design Document (MVP)](docs/GDD.md) — fantasia, loop, fórmulas, escopo
- [Conteúdo lúdico](docs/content/README.md) — arte, itens, inimigos, animações

## Estrutura

```
src/
  screens/       # Timer, Character, Shop, Bestiary, Stats, Settings
  navigation/    # Bottom tabs
  session/       # Estado da sessão ativa (timer, encounter, loot)
  db/            # SQLite schema, seed, actions, provider
  content/       # Catálogos tipados (itens, inimigos, magias, temas…)
  domain/        # Regras puras (rewards, presets, eventos, afinidade)
  components/    # UI compartilhada (Preparar, loot, alarme, ambient…)
  audio/         # Alarme + faixas lofi
  theme/         # Tokens de cor/tipografia
  notifications/
  animations/
```

## Fora de escopo (MVP)

iOS, multiplayer/ranking, conta/nuvem, anúncios, IAP, combate por turnos, crafting, gacha pago.
