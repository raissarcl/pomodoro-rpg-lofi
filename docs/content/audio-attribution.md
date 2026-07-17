# Atribuição de áudio ambiente

As faixas em `assets/sounds/lofi/` foram **geradas originalmente** para o projeto Guilda do Foco (`scripts/gen_lofi.py` v2 — síntese limpa, sem white/pink noise contínuo; 3 moods distintos; crossfade de loop; sem samples de terceiros).

**Licença:** CC0 1.0 Universal — domínio público; uso livre sem atribuição obrigatória.

| Arquivo | Título no app | Mood |
|---------|----------------|------|
| `rainy_desk.wav` | Chuva no escritório | Arpeggio piano + pad + pingos senoidais |
| `ember_loop.wav` | Brasa quieta | Acordes warm + bass pulse + kick suave |
| `midnight_pages.wav` | Páginas à meia-noite | Pad escuro + melodia pentatônica (sem bateria) |

Formato: mono 44.1 kHz · ~34–38 s de loop · peak ≈ −6 dBFS.

O beep de alarme (`assets/sounds/alarm.wav`) também é original / CC0.

Regenerar:

```bash
python scripts/gen_lofi.py
```
