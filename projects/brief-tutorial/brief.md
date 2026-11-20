# Brief: brief-tutorial

## A. Tungkol sa video
- **Uri ng video:** tutorial
- **Layunin:** Ituro ang Brief at Handoff bilang kasunod ng projects/studio-tutorial; malinaw na plano para sa lahat, may AI agent man o wala.
- **Audience (sino ang manonood):** Lahat ng bagong user; karamihan hindi programmer. Claude Code, Codex, OpenCode, ibang agents, libre o may subscription, at walang AI.
- **Format:** horizontal (16:9)
- **Haba:** target 3–4 minuto; actual duration pagkatapos ng aprubadong voice over.
- **Characters:** kodi (teacher, left) + isko (bagong user, right)
- **Boses:** Edge TTS, existing character settings gaya ng studio-tutorial. Script review muna bago voice over.
- **Tono:** Friendly, malinaw, conversational Tagalog, neutral sa AI brand. Dark-purple background, yellow accents, Terminal cards, virtual screens at recap.

## B. Tungkol sa system (kung meron)
- **Pangalan ng system:** TZC Video Studio
- **Maikling paliwanag (1–2 sentence):** Workspace para sa chibi explainer videos. Ang brief ay plano; ang handoff ay paglilipat ng impormasyon mula sa AI chat papunta sa brief.
- **Problemang sinosolusyunan:** Paulit-ulit at kulang na instructions; pagkalito ng bagong user sa pagsisimula.
- **Users at roles:** Kodi ang nagtuturo; Isko ang nagtatanong. Walang login role sa tutorial.
- **Tech stack:** Remotion/React, Node.js commands, Python TTS; hindi kailangang ipaliwanag sa video.

## C. Paano patakbuhin
- **Nasaan ang code:** Studio root; docs/HANDOFF-PROMPT.md, docs/AI-AGENTS.md, docs/MANUAL.md, projects/_template/brief.md.
- **Server:** Wala; file-based editor, generic chat/agent, file-tree at native video cards.
- **URL kapag tumatakbo:** Wala.
- **Database:** Wala; walang database operation.
- **.env notes:** Huwag buksan o ipakita. Walang API keys sa tutorial.
- **Iba pang kailangan bago tumakbo:** Script approved kasama ang revisions. Authorized ang engine changes, silent test clip/stills, visual inspection, Edge voice at full-quality render. Walang user screenshots.

## D. Features na ipapakita (ayon sa priority, pinakamahalaga muna)
### Feature 1:
- **Role na gagamit:** Bagong user
- **Steps (pages at buttons na kiklikin):** Brief purpose → npm run new-project -- <slug> → brief.md A–G.
- **Dapat makita sa dulo:** Brief = plano; script.json = dialogue at scenes. Alam saan sasagot.
### Feature 2:
- **Role na gagamit:** May AI chat / may AI agent / walang AI agent
- **Steps (pages at buttons na kiklikin):** A: buong Handoff prompt + buong brief sa chat, ibalik at i-check ang sagot. B: ipabasa ang project code para punan ang brief. C: sariling brief + docs/MANUAL.md + bagong project mula sa sample + edit script + validate.
- **Dapat makita sa dulo:** Tatlong malinaw na pagpipilian. --from ay sa BAGONG project, hindi rerun sa existing folder.
### Feature 3:
- **Role na gagamit:** Bagong user
- **Steps (pages at buttons na kiklikin):** accounts.local.md → AGENTS.md fallback → isahang video prompt → recap.
- **Dapat makita sa dulo:** Local test accounts; neutral na prompt para sa anumang agent. Walang pangakong zero follow-up questions.

## E. Mga dapat iwasan
- **Pages na may totoong data (huwag ipakita):** Passwords, API keys, .env, private chats, personal accounts. Blank o masked account fields lang.
- **Features na hindi pa tapos:** Wala. Hindi kasama ang auto-demo, installs, database changes o setup repetition.
- **Mga salitang hindi dapat gamitin:** Claude-only instructions; subscription requirement para sa lahat; claim na awtomatikong nagiging video ang brief sa manual workflow.

## F. Mga termino at pronunciation
- **Mga pangalan o acronym at kung paano bigkasin:** TZC = ti-zi-si; AI = ey-ay; npm = en-pi-em; VS Code = vi-es code; brief.md = brif dot em-di; accounts.local.md = accounts dot local dot em-di. Commands ipapakita nang eksakto; conversational ang spoken explanation.

## G. Assets at references
- **Logo:** Wala; native title card.
- **Screenshots o recordings na meron na:** Hindi na kailangan. Real files: projects/unang-video/brief.md, docs/HANDOFF-PROMPT.md, docs/MANUAL.md, docs/AI-AGENTS.md at blank accounts template. Demo answer: assets/inventory-brief.md; demo user message: assets/handoff-message.md.
- **Mga video na gustong gayahin ang style:** projects/studio-tutorial/script.json at out/stills/studio-tutorial-4631.png (natingnan). Parehong theme, cast placement, maikling usapan at screenshots/Terminal cards.
- **Iba pang notes:** Pinayagan ang commit sa codex/brief-tutorial-wip; walang merge o push sa main nang walang OK. Huwag i-commit ang MP4. Approved dialogue preserved; split scenes for file/chat transitions. Generic chat marked DEMO; agent prompt remains unsent. Render reads current source files automatically. Kasalukuyang review: libreng Edge draft preview at limang inspected stills.
