# Reusable tutorial visuals

These visuals render real text and generic interfaces directly in Remotion.
No screenshots, browser automation, AI request, or image-generation service is needed.

All support `title` and `fontSize` (18–40).
Editor/chat text wraps without shrinking and scrolls to the requested focus.
Heading names are exact and unique, with optional Markdown `#`; line ranges are inclusive and start at 1.
Line numbers refer to original source lines, even when text wraps.
A focus stays active until the next cue.
File-tree paths may end with `/` for folders.
Optional `showAs` (editor, file-tree, agent-panel) changes only the shown text, e.g. `"showAs": {"unang-video": "aking-video"}`: the real file is still read, but its name, paths and content are displayed with the replacement. Focus headings use the shown text.

### editor

- **Source:** `file`: repo-relative UTF-8 file; optional `paths` sidebar
- **Dialogue controls:** `focus: {heading}` or `focus: {lines: [start,end]}`

### chat

- **Source:** `messages`: role, text/file, optional `code: true`
- **Dialogue controls:** `message` (0-based), `focus`, `copy: true`

### agent-panel

- **Source:** exactly one of `prompt` or `file`
- **Dialogue controls:** `focus` if needed; always unsent

### file-tree

- **Source:** explicit `paths` list of real files/folders
- **Dialogue controls:** `selectedPath`

## Editor

```json
{
  "visual": {
    "type": "editor",
    "file": "docs/MANUAL.md",
    "paths": ["docs/MANUAL.md", "docs/HANDOFF-PROMPT.md"],
    "focus": {"heading": "Ang 5 hakbang"},
    "fontSize": 26
  },
  "lines": [
    {"who": "kodi", "text": "Buksan ang gabay.", "focus": {"heading": "1. Kopyahin ang sample na pinakamalapit sa gusto mo"}}
  ]
}
```

`file` and `paths` are relative to the **repository root**, unlike media `src`.
Changing the file only requires running render or still again: their shared Remotion launcher refreshes the document and recomputes heading locations.
Voice audio and word timings are unchanged.
Changing dialogue or scene structure requires `npm run voice -- <slug>` to rebuild timing (unchanged audio is cached).

For live Studio or a direct Remotion CLI command, run `node scripts/tutorial_sources.mjs <slug>` first and reload.
The generated `_content` and `_focus` fields belong to the timeline; do not author these fields in script.json.

## Generic chat and agent

```json
{"type":"chat","title":"Halimbawang usapan","messages":[
  {"role":"user","text":"Punan ang brief na ito:","file":"projects/unang-video/brief.md"},
  {"role":"assistant","file":"projects/brief-tutorial/assets/inventory-brief.md","code":true}
],"message":1,"focus":{"heading":"A. Tungkol sa video"}}
```

Set dialogue `message: 1` to show the answer and `copy: true` to animate the visual Copy button.
This is a labeled demo, not an actual conversation or clipboard operation.
If both text and file are present, text precedes file contents.

```json
{"type":"agent-panel","prompt":"Basahin mo muna ang AGENTS.md\nPunan ang brief.","title":"AI agent mo"}
```

The prompt types in and stays unsent.
Generic shapes, colors and labels carry no vendor logo or copied UI.

## File tree

```json
{"type":"file-tree","paths":["projects/unang-video/brief.md","projects/unang-video/assets/"],"selectedPath":"projects/unang-video/"}
```

Only named paths are inspected; the engine never recursively inventories the repo.
Source files must stay inside the repo (including symlink resolution), be text, and be at most 500 KB.
`.env*`, private/config directories and local credential files are blocked. Only the blank accounts template is exempt; keep it blank. Use clearly marked fictional fixtures for filled examples.

## Check and render

```text
node --test scripts/tutorial_sources.test.mjs
npx tsc -p .
npm run validate -- <slug>
npm run voice -- <slug> --provider silent
npm run render -- <slug> --frames=0-149 --preview
npm run still -- <slug> auto --scale=1
# After inspecting the test clip and stills:
npm run make -- <slug> --draft --preview
# Full-resolution render with the already generated draft voice:
npm run render -- <slug>
```

Frame-range renders write `out/<slug>-test.mp4`, previews write `-preview.mp4`, and full renders write `out/<slug>.mp4`.
Render forwards Remotion flags such as `--concurrency=2`.
Check both horizontal and vertical layouts when changing components.
Do not commit generated videos or user projects without approval.
