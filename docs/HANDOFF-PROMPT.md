# 🤝 HANDOFF PROMPT: ipasagot ang brief.md sa ChatGPT, Claude, o Gemini

Kung may ChatGPT, Claude, o Gemini chat na tumulong gumawa ng system ninyo, alam na nito ang features, roles, at paano ito patakbuhin.
Ipasagot dito ang `brief.md` para hindi mo na itype lahat.

🎥 Ipinapakita ito sa [Tutorial #2: Paano sagutan ang brief (5 min)](https://youtu.be/BQm8zafzyNs), sa Option A.

## Paano gamitin

1. Gumawa muna ng project: `npm run new-project -- <slug>`
2. Buksan ang **parehong chat** na tumulong gumawa ng system (o bagong chat kung saan puwede mong i-paste ang mahahalagang files ng code).
3. Kopyahin ang **buong prompt** sa ibaba (nasa loob ng kahon).
4. Sa dulo ng prompt, i-paste ang **buong laman** ng `projects/<slug>/brief.md`, tapos i-send.
5. Kopyahin ang sagot pabalik sa `projects/<slug>/brief.md` at i-save.
6. ⚠️ **Basahin at i-check ang sagot.** Puwedeng magkamali o manghula ang AI (maling URL, feature na wala naman, maling pangalan ng button).
   Ikaw ang may alam ng totoo.
   Ayusin bago ibigay sa AI agent (Claude Code, Codex, at iba pa).
7. Ang **passwords** ay ikaw ang maglalagay sa `accounts.local.md`.
   Huwag itong ibigay sa chat.

## Prompt (kopyahin lahat ng nasa kahon)

```text
Tutulungan mo akong punan ang "brief" para sa isang demo video ng system namin. Gagamitin ito ng isang AI coding agent (sa TZC Video Studio) para patakbuhin ang system, i-record ang demo, at isulat ang Taglish script.

Gamitin ang lahat ng alam mo tungkol sa system namin mula sa usapan natin (features, roles, pages, buttons, tech stack, paano patakbuhin, database).

MGA PATAKARAN:
1. Sundin ang EKSAKTONG format ng template sa ibaba. Huwag baguhin, alisin, o palitan ng pangalan ang mga heading (## at ###) at ang mga field label na naka-bold (hal. **Server:**).
2. Isulat ang sagot sa parehong linya, pagkatapos ng colon ng bawat field. Kung mahaba, puwede ang ilang linya sa ilalim nito na nagsisimula sa "  - ".
3. Burahin ang lahat ng linyang nagsisimula sa "> Hal." (mga halimbawa lang ang mga iyon). Burahin din ang mga <!-- comment -->.
4. Kung hindi ka sigurado o hindi mo alam, isulat ang "HINDI ALAM". HUWAG manghula ng URL, pangalan ng database, button, o feature.
5. HUWAG maglagay ng kahit anong password, API key, token, o laman ng .env na sikreto. Puwede ang pangalan ng role at ang mga sample na email tulad ng admin@test.com, pero walang password.
6. Sa "D. Features na ipapakita": ilista ayon sa priority (pinakamahalaga muna para sa demo). Magdagdag ng "### Feature N:" blocks kung kailangan. Sa "Steps", isulat ang eksaktong pangalan ng mga page, menu, at button na makikita sa screen (English kung English ang nasa UI), hal. "Login → Evacuees → Add Evacuee → Save".
7. Sa "C. Paano patakbuhin": isulat ang eksaktong commands at URL kung alam mo (hal. Laragon + http://elikas.test, o php artisan serve + http://127.0.0.1:8000), pati kung may .sql file o migrations/seeders.
8. Sa "F. Mga termino at pronunciation": ilista ang pangalan ng system at mga acronym, at kung paano bigkasin sa Tagalog na spelling (hal. E-LIKAS = "i-li-kas").
9. Sa "E. Mga dapat iwasan": ilista ang pages na may totoong personal data at ang features na hindi pa tapos o may bug.
10. Ibigay ang sagot bilang ISANG markdown code block na naglalaman ng buong napunang brief.md, mula sa "# Brief:" hanggang sa dulo, para madali kong ma-copy. Pagkatapos ng code block, maglista nang hiwalay ng mga bagay na HINDI ALAM mo para ako ang sumagot.

Ito ang template (brief.md):

[I-PASTE DITO ANG BUONG LAMAN NG projects/<slug>/brief.md]
```

## Pagkatapos

- I-save ang sagot sa `projects/<slug>/brief.md` (palitan ang buong laman).
- Sagutan ang mga "HINDI ALAM", o hayaang itanong ng AI agent.
- Ilagay ang test accounts sa `projects/<slug>/accounts.local.md`.
- Sa AI agent mo (Claude Code, Codex, at iba pa; tingnan ang [AI-AGENTS.md](AI-AGENTS.md)): **"Gawa ng video gamit ang projects/<slug>/brief.md"**
