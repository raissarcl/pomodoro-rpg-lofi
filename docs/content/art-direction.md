# Direção de arte — Guilda do Foco (MVP)

Status: **travado** para o MVP. Mudanças de estilo só com revisão consciente.

## Estilo escolhido

**Flat fantasy com contorno forte** (não pixel-art, não realismo).

- Formas simples, preenchimento chapado, outline escuro (~2–3px em assets @2x)
- Silhuetas legíveis a **48px** (loja, bestiário, notificação)
- Humor visual leve (monstros “de produtividade”), sem gore
- Avatar em **camadas**: corpo base + arma + escudo + capa + acessório

## Paleta (tokens)

| Token | Hex | Uso |
|-------|-----|-----|
| `bg.deep` | `#1B2A24` | Fundo principal (verde-musgo escuro) |
| `bg.panel` | `#243830` | Painéis / cards de UI |
| `bg.raised` | `#2F4A3E` | Superfícies elevadas |
| `ink` | `#E8F0EA` | Texto primário |
| `ink.muted` | `#9BB5A6` | Texto secundário |
| `accent.gold` | `#D4A017` | Ouro, CTAs, highlights de loot |
| `accent.teal` | `#3CB8A0` | XP, foco ativo, links |
| `accent.coral` | `#E07050` | Alerta, cancelar, fuga |
| `accent.sky` | `#7EB6D9` | Pausa, info |
| `rarity.common` | `#A8B5AE` | Comum |
| `rarity.uncommon` | `#5CB87A` | Incomum |
| `rarity.rare` | `#4A8FE0` | Raro |
| `rarity.epic` | `#B07AE0` | Épico |
| `timer.face` | `#F2F7F4` | Números do countdown (máximo contraste) |

**Evitar de propósito:** roxo-neon genérico, cream+#terracotta, glow excessivo, pills arredondadas demais, dashboard SaaS.

## Tipografia

- UI / timer: **Space Grotesk** (display do countdown) + **Source Sans 3** (corpo)
- Nomes de itens/inimigos podem usar o mesmo sans com weight bold; sem serifa “pergaminho” densa

## Composição da Home

- Countdown **dominante** (centro-superior)
- Personagem (esquerda/baixo) + inimigo (direita/baixo), ~30–40% da altura útil, sem tapar dígitos
- Fundo com gradiente suave `bg.deep` → `bg.panel` + textura leve de “sala da guilda” (opcional, baixa opacidade)

## Ícones — regras

- Mesmo outline e peso de traço em todo o set
- Grid 24×24 (UI) e 48×48 (itens/inimigos em lista)
- Cores: monocromáticos em `ink` na chrome; coloridos só em loot/raridade
- Notificações Android: ícone da guilda (elmo + ampulheta estilizada), não relógio genérico

Lista nomeada: ver [icons-v1.md](./icons-v1.md).

## Pipeline de arte

1. Silhueta 48px  
2. Flat + outline  
3. Idle mínimo (2–3 frames ou bob Reanimated)  
4. Polish Lottie só nos payoffs  

Status de cada asset: `conceito` → `arte` → `integrado` (planilha em [catalog-status.md](./catalog-status.md)).
