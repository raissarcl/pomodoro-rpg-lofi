# Animações-chave MVP

Checklist congelado. Payoffs em **Lottie**; idle/UI em **Reanimated**.  
Status: `conceito` → `arte` → `integrado`.

| # | id | Momento | Formato | Duração alvo | Notas | status |
|---|-----|---------|--------|--------------|-------|--------|
| 1 | `anim.encounter` | Inimigo entra + nome/raridade | Lottie | 0.8–1.2s | Slide/pop + gloss de raridade | conceito |
| 2 | `anim.idle_focus` | Loop durante o foco | Reanimated | loop | Bob suave personagem + monstro; não distrair o timer | conceito |
| 3a | `anim.victory` | Foco concluído | Lottie | 1.2–1.8s | Monstro “derrotado” + flash de loot | conceito |
| 3b | `anim.flee` | Cancel / fuga | Lottie | 0.8–1.2s | Personagem corre / monstro zomba (fail cute) | conceito |
| 4 | `anim.level_up` | Ao subir de nível | Lottie | 1.0–1.5s | Burst + número do novo nível | conceito |
| 5 | `anim.equip` | Compra ou equipar item | Reanimated (+ Lottie curto opcional) | 0.4–0.7s | Item “encaixa” na layer do avatar | conceito |
| 6 | `anim.loot_drop` | Drop de item / chuva de ouro | Lottie | 0.6–1.0s | Ícone salta para inventário / contador de ouro | conceito |

## Regras de motion

- No máximo **uma** Lottie full-screen por transição; idle sempre atrás do timer  
- Respeitar `prefers-reduced-motion` / setting do app: pular para frame final  
- Sons curtos opcionais no v2; MVP pode ser só visual  

## Arquivos previstos

```
assets/lottie/encounter.json
assets/lottie/victory.json
assets/lottie/flee.json
assets/lottie/level_up.json
assets/lottie/loot_drop.json
```

Idle e equip: implementação em código (`src/animations/`), sem Lottie obrigatório.
