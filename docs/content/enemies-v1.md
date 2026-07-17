# Catálogo de inimigos v1

10 inimigos. Não jogáveis — teatro da sessão + bestiário.  
`goldMod` alinha ao GDD: common 1.0 | uncommon 1.1 | rare 1.25 | epic 1.4.

## Sorteio

Pesos relativos por contexto. Algoritmo MVP:

1. Filtrar inimigos com `weight > 0` para o `pomodoroType` atual.  
2. Se `focusMinutes >= 45`, multiplicar pesos de `rare`/`epic` por **1.5**.  
3. Se tag bate com `tagBias`, multiplicar peso desse inimigo por **1.35**.  
4. Sorteio ponderado.  
5. `mimic_extra_tab` só entra se a sessão anterior foi `cancelled` ou `suspect` (peso extra).

| id | nome | raridade | goldMod | lore | bias tipo | bias tag |
|----|------|----------|---------|------|-----------|----------|
| `slime_procrastination` | Slime da Procrastinação | common | 1.0 | “Só mais cinco minutinhos…” escorre e cresce. | sprint, classic | — |
| `goblin_slack` | Goblin do Slack | common | 1.0 | Pinga em horário nobre e some com seu foco. | classic, sprint | trabalho |
| `imp_inbox` | Diabrete da Inbox | common | 1.0 | Cada e-mail não lido é um chifrinho a mais. | classic | trabalho |
| `rat_context_switch` | Rato do Alt-Tab | uncommon | 1.1 | Troca de janela é o banquete dele. | sprint, classic | codigo |
| `specter_deadline` | Espectro do Deadline | uncommon | 1.1 | Aparece quando a data se aproxima — e você ainda não começou. | deep, classic | — |
| `troll_meeting` | Troll da Reunião | uncommon | 1.1 | “Quick sync” que come a pomodoro inteira. | classic | trabalho |
| `golem_legacy_code` | Golem do Legado | rare | 1.25 | Feito de `TODO` e comentários mentindo. | deep | codigo |
| `hydra_backlog` | Hidra do Backlog | rare | 1.25 | Corta um card, nascem dois. | deep, classic | trabalho |
| `dragon_weekly_report` | Dragão do Relatório Semanal | epic | 1.4 | Sopra slides e exige métricas. | deep | trabalho |
| `mimic_extra_tab` | Mimic da Aba Extra | epic | 1.4 | Parecia documentação. Era distração disfarçada. | special | — |

## Pesos base (`weightsByType`)

Ver [enemies-v1.json](./enemies-v1.json). Valores típicos: comuns 40–50, incomuns 20–25, raros 10–12, épicos 4–6; Mimic `0` nos tipos normais e `30` no pool especial.
