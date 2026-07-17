# Guilda do Foco — GDD (MVP)

App Android pessoal (React Native + Expo): Pomodoro real + progressão RPG. Sem multiplayer. Sem combate jogável — o foco nunca é um mini-game.

## Fantasia

Você é aventureiro da **Guilda do Foco**. Cada sessão de trabalho é uma expedição:

- Ao **iniciar** o foco, um **inimigo** é revelado (teatro + coleção).
- Durante o timer, personagem e inimigo ficam em **idle** — sem botões de ataque.
- **Concluir** o foco = vitória (XP, ouro, bestiário, chance de drop).
- **Cancelar** ou sair cedo = fuga (loot mínimo ou zero).
- Pausas no tempo = recuperação (bônus leve).

## Loop de sessão

1. Escolher tipo de pomodoro + tag de trabalho  
2. Encounter (inimigo sorteado)  
3. Timer de foco (idle animado)  
4. Sucesso → loot + bestiário + pausa | Falha → fuga  
5. Opcional: loja / equipar  
6. Atualizar streak e estatísticas  

## Tipos de pomodoro

| Tipo | Foco | Pausa curta | Pausa longa (a cada 4 focos) | Mod loot |
|------|------|-------------|------------------------------|----------|
| Clássico | 25 min | 5 min | 15 min | ×1.0 |
| Deep Work | 50 min | 10 min | 30 min | ×1.25 XP/min |
| Sprint | 15 min | 3 min | 10 min | ×0.85 XP/min |
| Custom | 5–90 min | user | user | ×1.0 |

## Regras de sessão válida

| Evento | Status | Loot |
|--------|--------|------|
| Foco 100% até o fim | `completed` | XP + ouro cheios; registra bestiário |
| Pausa imediatamente anterior concluída sem cancelar | — | `disciplineMult = 1.08` no ouro desta vitória |
| Cancelar / sair antes do fim | `cancelled` | 0 ouro; XP = 25% do potencial |
| App em background > 60s durante foco | `suspect` (se ainda concluir) | 50% XP e 50% ouro; ainda conta no bestiário |

**Disciplina (congelado):** só conta a pausa **logo antes** desta vitória. Sem pausa anterior (primeiro foco do dia) → `disciplineMult = 1.0`.

## Fórmulas (congeladas)

Constantes base:

- `XP_PER_MIN = 4`
- `GOLD_PER_MIN = 3`
- `XP_TO_LEVEL(level) = 100 + (level - 1) * 50`  (nível 1→2 precisa 100 XP)

Potencial da sessão (antes de status):

```
xpPotential  = floor(focusMinutes * XP_PER_MIN * typeMod * (1 + itemXpBonus))
goldPotential = floor(focusMinutes * GOLD_PER_MIN * typeMod * enemyGoldMod)
```

- `typeMod`: tabela acima (Deep Work 1.25, Sprint 0.85, demais 1.0)
- `itemXpBonus`: soma dos bônus dos itens equipados, **cap 0.10** (10%)
- `enemyGoldMod`: comum 1.0 | incomum 1.1 | raro 1.25 | épico 1.4

Aplicação por status:

```
completed (limpo):  xp = xpPotential;  gold = floor(goldPotential * disciplineMult)
completed+suspect:  xp = floor(xpPotential * 0.5); gold = floor(goldPotential * 0.5 * disciplineMult)
cancelled:          xp = floor(xpPotential * 0.25); gold = 0
```

- `disciplineMult = 1.08` se pausa anterior concluída; senão `1.0`

Level-up: enquanto `xp >= XP_TO_LEVEL(level)`, subtrai o custo e `level += 1` (pode subir vários de uma vez).

Drop de item (só `completed` limpo ou suspect): 8% chance base; Deep Work +5pp; inimigo raro/épico +5pp. Se inventário já tem o item, converte em ouro = 30% do preço da loja.

## Coleta por toque (loop lúdico)

Ao terminar o foco, **XP / ouro / drop não entram na conta automaticamente**. Aparecem como orbs:

1. Sessão + bestiário (se vitória/suspeita) gravam na hora; streak atualiza na hora.
2. Loot fica em `pending_loot` até o jogador tocar cada orb (ou **Coletar tudo**).
3. Fuga: só orb de XP parcial (sem ouro/drop).
4. “Continuar” (pausa) só após coletar tudo.
5. Se o app fechar no meio, na reabertura os orbs reaparecem.

## Party — mercenários (1 expedição)

Antes do foco, painel opcional **Preparar expedição** (1 slot):

| id | nome | custo | bônus |
|----|------|-------|-------|
| merc_scribe | Escriba do Café | 25 | +8% XP |
| merc_guard | Guarda do Mute | 30 | +10% ouro |
| merc_scout | Batedor de Prazos | 45 | +6% XP; pesos uncommon+ ×1.2 no sorteio |
| merc_bard | Bardo do Streak | 40 | +12% ouro se streak ≥ 3 |

- Ouro debitado na contratação.
- Contrato vale **uma** sessão (vitória ou fuga); depois limpa.
- Sem mercenário = fluxo normal. Não é multiplayer.

Bônus de mercenário entram nas fórmulas **depois** do `itemXpBonus` (XP) / sobre o ouro potencial (ouro), sem alterar o cap de itens.

## Tags de trabalho (MVP)

`estudo`, `codigo`, `leitura`, `trabalho`, `outro` — alimentam gráficos; flavor de território no RPG (sem bônus numérico no MVP).

## Progressão

- **Player:** nome, nível, XP, ouro, streak (dias seguidos com ≥1 `completed`), slots equipados  
- **Streak:** quebra se um dia civil passa sem vitória; timezone do dispositivo  
- **Loja / bestiário:** catálogos no plano de Conteúdo Lúdico (não duplicar listas aqui)

---

# Escopo congelado — Telas e features

## Telas MVP

| # | Tela | Função |
|---|------|--------|
| 1 | Home / Timer | Tipo, tag, encounter, timer, start/cancel, idle |
| 2 | Personagem | Nível, XP, ouro, streak, equipamento, avatar |
| 3 | Loja | Comprar itens com ouro; preview |
| 4 | Bestiário | Inimigos, lore, derrotas; locked = silhueta |
| 5 | Gráficos | Semana: tempo, concluídas vs canceladas, por tag, streak |
| 6 | Ajustes | Presets custom, som alarme, música ambiente, compartilhar |

## Features MVP (sim)

- Timer com 3 presets + custom; tags; notificações de fim de foco/pausa  
- Alarme contínuo (som em loop + vibração) até dismiss no fim do timer 
- Música ambiente lofi opcional no foco/pausa (faixas livres CC0; mute e troca no timer)
- Encounter → idle → vitória/fuga  
- ~12–16 itens; ~8–12 inimigos; bestiário  
- XP / ouro / nível / loja / equipar  
- Gráficos da semana  
- Share sheet (nível, horas da semana, streak, último inimigo)  
- Persistência 100% local (SQLite)
- Coleta por toque (orbs) + mercenários 1-run + painel Preparar  
- Diário de eventos passivos no foco (modulados por gear/merc/magia)  
- Magias preparadas (1/run, sem combate tocável no timer)  
- Itens com bônus secundários (ouro, sorte, magia) além de XP  
- Preparar recomenda magia/merc por tag (soft; não esconde opções)  
- Loja Guilda: packs/temas/modos **finitos** (1× cada, sem gacha)  

## Pias de ouro / coleção finita

Além de equipamento e mercenário 1-run, a loja vende desbloqueios permanentes (tema, modo timer, packs de inimigos/itens). Cada produto compra-se uma vez; o loop de ouro dura até completar a coleção. Sem baús aleatórios / gacha.

## Features v2 (não agora)

- Pets cosméticos  
- Quests / metas diárias  
- Widget Android  
- Backup (arquivo / Drive)  
- Mais sets sazonais de itens/inimigos  
- Conquistas formais (“100 focos”, etc.)  
- Party permanente com nível próprio  

## Fora de escopo

iOS, multiplayer / ranking, conta / nuvem obrigatória, anúncios, IAP, combate por turnos com HP/skills, crafting, gacha pago.
