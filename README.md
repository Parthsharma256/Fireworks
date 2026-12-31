# FIREWORKS
![screenshot](Screenshot/Screenshot_20270101-001507_Chrome.jpg)
PS:See more in screenshot folder!

a retro win95-style rooftop fireworks sandbox built using html, css, canvas n web audio!! put crackers on the ledge, wire them up with fuses for chain reactions, n wake up the whole neighborhood at 2am.

no frameworks, no external assets, no libraries. just pixels n booms.

Try on : https://fireworks-ten-phi.vercel.app

## what u can do

- **place fireworks on the ledge (`CRATE`):**
  - `ROCKET` - shoots up with a whistle n bursts in the sky
  - `ANAR` - classic fountain cone throwing sparks upward
  - `CHAKRI` - spinning ground wheel
  - `CANDLE` - roman candle firing multiple shots
  - `MORTAR` - heavy shell with big booms (spam too many n the neighbors start yelling lol)
- **wire chain reactions (`FUSE`):** drag between fireworks on the ledge to connect them with a burning fuse, then hit one end with `LIGHT`
- **mix powder & sky (`POWDER & SKY`):**
  - 6 color mixes: `MULTI`, `GOLD`, `RED`, `CYAN`, `LIME`, `PINK`
  - 6 burst shapes: `STAR`, `RING`, `WILLOW`, `SMILEY`, `HEART`, `CHAOS`
  - `WIND` slider (`-8` to `8`) to drift sparks n smoke
  - `DUD CHANCE` slider (`0%` to `40%`) - sometimes a firework is a dud, just light it again
- **presets, save & share:**
  - `Starter` n `Finale` ready-made setups + `Wipe`
  - `Save PNG` to snap a screenshot of the night sky
  - `Share` copies a link with ur exact rooftop setup encoded in the URL
  - autosaves ur ledge to `localStorage`
- **retro desktop vibe:**
  - draggable windows (`CRATE`, `FIREWORKS`, `POWDER & SKY`, `NOTES.TXT`) with a reset-desk button
  - SFX (booms, whistles, crackles, fuse hiss) with `SFX:ON/OFF` toggle
  - pigeon chilling on the tv antenna that dips on the first boom!!

## controls

- **Left click / tap:** place firework, draw fuse, or light stuff
- **Right click:** delete firework / fuse
- **`Space`:** light all (`LIGHT ALL!!`)
- **`R`:** re-arm the ledge (`RE-ARM LEDGE`)
- **`C`:** fire a quick shot (`QUICK SHOT`)


## AI declaration 

- ai usage 30-40% (at max)
- ai was used to mostly solve bugs and for html canvas!
- 
**where exactly ai was used**
- shooting alot of crackers at once destroyed the audio, so to fix that ai was used
- after the crackers exploded, loop to remove the particles kept breaking (either ignoring some particles or just straight up crashing) so ai was used to fix that
- biggest ai use , since i don't have a laptop the whole webapp tested on desktop was done by gemini and also adding the keyboard shortcuts!
