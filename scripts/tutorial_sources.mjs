// Resolve tutorial documents at render time. Never publish arbitrary repo files.
import {readFileSync, writeFileSync, realpathSync, statSync, existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TUTORIAL_TYPES = ['editor', 'chat', 'agent-panel', 'file-tree'];
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const text = (v) => typeof v === 'string' && v.trim().length > 0;

export function repoPath(rel, root = ROOT, content = true) {
  assert(text(rel) && !path.isAbsolute(rel) && !/^[A-Za-z]:|\\|(^|\/)\.\.(\/|$)/.test(rel), 'file/path must be repo-relative, with / and no traversal');
  const resolved = realpathSync(path.resolve(root, rel));
  const relative = path.relative(realpathSync(root), resolved).replaceAll('\\', '/');
  assert(relative && !relative.startsWith('../') && !path.isAbsolute(relative), 'source escapes repo');
  const forbidden = (p) => p.split('/').some(x => ['.git', '.aws', '.codex', 'node_modules'].includes(x.toLowerCase()) || /^\.env(?:\.|$)/i.test(x));
  assert(!forbidden(rel) && !forbidden(relative), 'private/config source is not allowed');
  if (content) {
    const allowedLocal = relative === 'projects/_template/accounts.local.md';
    assert(allowedLocal || (!/\.local\./i.test(rel) && !/\.local\./i.test(relative)), 'local account/secret files cannot be rendered; use a blank demo fixture');
    assert(/\.(md|txt|json|tsx?|jsx?|mjs|css|html|py|yaml|yml)$/i.test(relative), 'source must be a text document');
    assert(statSync(resolved).isFile() && statSync(resolved).size <= 512000, 'source must be a text file up to 500 KB');
  }
  return resolved;
}
export function readRepoText(file, root = ROOT) {
  const value = readFileSync(repoPath(file, root), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  assert(!value.includes('\0'), 'binary source is not allowed');
  return value;
}
export function resolveFocus(content, focus) {
  if (focus === undefined) return undefined;
  assert(focus && typeof focus === 'object' && !Array.isArray(focus), 'focus must be {heading} or {lines:[start,end]}');
  assert(Object.keys(focus).every(k => ['heading', 'lines'].includes(k)), 'unknown focus field');
  assert((focus.heading !== undefined) !== (focus.lines !== undefined), 'use exactly one of focus.heading or focus.lines');
  const lines = content.split('\n');
  if (focus.heading !== undefined) {
    assert(text(focus.heading), 'heading must be text');
    const normalize = s => s.replace(/^\s*#+\s*/, '').trim();
    const matches = lines.flatMap((s, i) => /^\s*#+\s/.test(s) && normalize(s) === normalize(focus.heading) ? [i + 1] : []);
    assert(matches.length === 1, `heading missing or ambiguous: ${focus.heading}`);
    return [matches[0], matches[0]];
  }
  const r = focus.lines;
  assert(Array.isArray(r) && r.length === 2 && r.every(Number.isInteger) && r[0] >= 1 && r[0] <= r[1] && r[1] <= lines.length, `line range must be within 1..${lines.length}`);
  return r;
}
function tree(paths, root) {
  assert(Array.isArray(paths) && paths.length > 0 && paths.length <= 100 && paths.every(text), 'paths must contain 1–100 repo paths');
  paths.forEach(p => repoPath(p.replace(/\/$/, ''), root, false));
}
function selection(selected, paths) {
  if (selected !== undefined) assert(text(selected) && paths.some(p => p === selected || p.startsWith(selected.replace(/\/$/, '') + '/')), 'selectedPath must occur in paths or their parent folders');
}
export function resolveTutorialScene(scene, root = ROOT) {
  if (!TUTORIAL_TYPES.includes(scene.visual?.type)) return scene;
  const result = structuredClone(scene), v = result.visual;
  if (v.fontSize !== undefined) assert(Number.isFinite(v.fontSize) && v.fontSize >= 18 && v.fontSize <= 40, 'fontSize must be 18..40');
  if (v.title !== undefined) assert(text(v.title), 'title must be text');
  // showAs: {"unang-video": "aking-video"} = palitan ang ipinapakitang text (file name, paths, laman) habang
  // binabasa pa rin ang totoong file. Para sa demo files na iba ang pangalan sa itinuturo ng video.
  let show = (s) => s;
  if (v.showAs !== undefined) {
    assert(['editor', 'file-tree', 'agent-panel'].includes(v.type), 'showAs is for editor, file-tree, and agent-panel');
    assert(v.showAs && typeof v.showAs === 'object' && !Array.isArray(v.showAs) && Object.entries(v.showAs).every(([a, b]) => text(a) && typeof b === 'string'), 'showAs must be {"shown text": "replacement"}');
    show = (s) => (typeof s === 'string' ? Object.entries(v.showAs).reduce((acc, [a, b]) => acc.split(a).join(b), s) : s);
  }
  if (v.type === 'editor') {
    v._content = show(readRepoText(v.file, root));
    if (v.paths) tree(v.paths, root);
    v._file = show(v.file);
    if (v.paths) v._paths = v.paths.map(show);
    v._focus = resolveFocus(v._content, v.focus);
  } else if (v.type === 'file-tree') {
    tree(v.paths, root);
    selection(v.selectedPath, v.paths);
    v._paths = v.paths.map(show);
    if (v.selectedPath !== undefined) v._selectedPath = show(v.selectedPath);
  } else if (v.type === 'agent-panel') {
    assert(text(v.prompt) !== text(v.file), 'agent-panel needs exactly one of prompt or file');
    v._content = show(v.file ? readRepoText(v.file, root) : v.prompt);
    v._focus = resolveFocus(v._content, v.focus);
  } else {
    assert(Array.isArray(v.messages) && v.messages.length > 0, 'chat requires messages');
    v.messages = v.messages.map(m => {
      assert(m && ['user', 'assistant'].includes(m.role), 'message role must be user or assistant');
      assert(Object.keys(m).every(k => ['role', 'text', 'file', 'code', '_content'].includes(k)), 'unknown chat message field');
      assert(text(m.text) || text(m.file), 'message needs text or file');
      if (m.code !== undefined) assert(typeof m.code === 'boolean', 'message.code must be boolean');
      return {...m, _content: [m.text, m.file ? readRepoText(m.file, root) : null].filter(Boolean).join('\n\n')};
    });
    assert(v.message === undefined || Number.isInteger(v.message) && v.message >= 0 && v.message < v.messages.length, 'chat.message is outside messages');
    v._focus = resolveFocus(v.messages[v.message ?? 0]._content, v.focus);
  }
  let message = v.message ?? 0;
  result.lines = (result.lines ?? []).map(l => {
    if (l.message !== undefined) {
      assert(v.type === 'chat' && Number.isInteger(l.message) && l.message >= 0 && l.message < v.messages.length, 'line.message is outside chat messages');
      message = l.message;
    }
    if (l.copy !== undefined) assert(v.type === 'chat' && typeof l.copy === 'boolean', 'copy is a chat-only boolean');
    if (l.selectedPath !== undefined) { assert(v.type === 'file-tree', 'selectedPath is file-tree only'); selection(l.selectedPath, v.paths); l._selectedPath = show(l.selectedPath); }
    if (l.focus !== undefined) {
      assert(v.type !== 'file-tree', 'file-tree uses selectedPath instead of focus');
      l._focus = resolveFocus(v.type === 'chat' ? v.messages[message]._content : v._content, l.focus);
    }
    return l;
  });
  return result;
}
export function refreshTutorialSources(project) {
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project), 'invalid project slug');
  const file = path.join(ROOT, 'public/projects', project, 'timeline.json');
  if (!existsSync(file)) return;
  const timeline = JSON.parse(readFileSync(file, 'utf8'));
  timeline.scenes = timeline.scenes.map(s => resolveTutorialScene(s));
  writeFileSync(file, JSON.stringify(timeline, null, 2));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) refreshTutorialSources(process.argv[2]);
