---
name: studio-setup
description: First-time setup o pagbabago ng settings ng video studio (TTS provider, boses, characters, format, theme, custom chibi art). Use when the user says setup, i-configure, palitan ang boses/character/kulay, or is new to the studio.
---
<!-- GENERATED mula sa .claude/skills/studio-setup/SKILL.md ng "npm run sync-skills". Huwag i-edit dito: i-edit ang .claude/skills/studio-setup/SKILL.md, tapos patakbuhin ang npm run sync-skills. -->

# Studio setup

Dalawang paraan:
1. **Terminal wizard:** `npm run setup` (interactive na mga tanong).
2. **Conversational (ikaw):** itanong ang mga ito, tapos i-edit mismo ang `studio.config.json`:
   - Format: vertical o horizontal
   - TTS provider: auto / edge / gtts / elevenlabs (tingnan ang **voice-over** skill)
   - Kada character (`characters/<id>/character.json`): pangalan, personality (`role`), kulay, itsura, boses (Edge voice at/o ElevenLabs: sariling boses o library)
   - Character art: `imageGen.provider` = none (SVG, libre) / openai / gemini
   - Theme: background at accent color (brand colors nila)
   - Watermark o logo text (horizontal lang)

## Install (unang beses)
```bash
npm install
npx playwright install chromium   # para sa auto-demo
pip install -r requirements.txt
```
Kailangan din ang `ffmpeg` sa PATH (para sa durations at gTTS processing).

## Characters
Nasa `characters/<id>/character.json` ang mga ito. Gamitin ang **create-character** skill para gumawa o magbago (SVG, AI art, o sariling drawings).

Isang `left` at isang `right` lang ang naka-display nang sabay (puwede ring isa lang, para sa solo narrator).
