#!/usr/bin/env node
// npm run validate -- <slug> [<slug> ...]   → i-check ang projects/<slug>/script.json bago mag-voice at mag-render
// npm run validate -- --all                → lahat ng project na may script.json
//
// Tinitingnan: tamang JSON, kilalang visual types at required fields, umiiral na files (src, image, logo,
// background, music), highlight coordinates na 0–1 at nasa loob ng image, at umiiral na characters.
// Errors (❌) = aayusin muna bago mag-render (exit 1). Warnings (⚠️) = puwedeng ituloy pero tingnan.
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {resolveTutorialScene, TUTORIAL_TYPES} from './tutorial_sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

const VISUALS = {
  editor: [['file'], ['paths', 'title', 'fontSize', 'focus', 'showAs']],
  chat: [['messages'], ['message', 'title', 'fontSize', 'focus']],
  'agent-panel': [[], ['prompt', 'file', 'title', 'fontSize', 'focus', 'showAs']],
  'file-tree': [['paths'], ['selectedPath', 'title', 'fontSize', 'showAs']],
  // type: [required fields, optional fields]
  title: [['title'], ['subtitle', 'emoji']],
  screenshot: [['src'], ['frame', 'fit', 'url', 'zoom', 'highlight', 'cursor', 'caption']],
  video: [['src'], ['frame', 'fit', 'url', 'zoom', 'highlight', 'cursor', 'caption', 'startFrom', 'muted']],
  image: [['src'], ['frame', 'fit', 'url', 'caption']],
  code: [['code'], ['filename', 'highlightLines', 'language']],
  steps: [['steps'], ['title']],
  flow: [['nodes'], ['title']],
  product: [['name'], ['image', 'price', 'oldPrice', 'tagline', 'badges']],
  cta: [['headline'], ['sub', 'contacts', 'button']],
  'logo-intro': [['name'], ['logo', 'tagline']],
  // Style 2.0 components (items appear when mentioned; optional "cue" = word to wait for)
  'pros-cons': [['pros', 'cons'], ['title', 'prosLabel', 'consLabel']],
  ranking: [['items'], ['title']],
  chips: [['chips'], ['title']],
  comparison: [['columns', 'rows'], ['title', 'highlight']],
  checklist: [['items'], ['title']],
  timeline: [['nodes'], ['title']],
  'bar-chart': [['bars'], ['title', 'unit', 'max']],
  strike: [['from', 'to'], ['before', 'after', 'cue', 'title']],
  'cta-button': [['label'], ['sub', 'icon', 'cue']],
  terminal: [['lines'], ['title', 'prompt']],
  // story mode (cinematic): full-frame scene, phone + push, desktop window + sync chip, paper + chat, kinetic text
  story: [['src'], ['label', 'sub', 'walk']],
  phone: [[], ['src', 'appIcon', 'appName', 'time', 'date', 'notification', 'cue', 'layout', 'caption', 'statusBar', 'notch', 'focus', 'tap', 'startFrom', 'recording', 'step', 'label', 'kicker', 'sub', 'url', 'scroll', 'platform', 'browser', 'hero', 'chips', 'camera']],
  'desktop-window': [[], ['src', 'title', 'url', 'states', 'shots', 'noInternet', 'caption']],
  'paper-chat': [['messages'], ['title', 'papers']],
  kinetic: [['lines'], ['sub']],
  none: [[], []],
};
const THEMES = ['tzc-light', 'tzc-dark', 'brand'];
const POSES = ['idle', 'point', 'thumbs-up', 'think', 'explain', 'wave', 'hold'];
const CAPTION_STYLES = ['chunk', 'bubble', 'subtitle'];
const PRESETS = ['tutorial', 'programming-lesson', 'system-demo', 'business-ad'];
const FILE_FIELDS = ['src', 'image', 'logo', 'appIcon'];
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg)$/i;
const VIDEO_EXT = /\.(webm|mp4|mov|m4v)$/i;
const AUDIO_EXT = /\.(mp3|wav|m4a|ogg|aac)$/i;
const EMOTIONS = ['happy', 'excited', 'surprised', 'thinking', 'confused', 'neutral', 'sad'];
const PROVIDERS = ['auto', 'best', 'edge-multilingual', 'edge-switch', 'edge', 'azure', 'elevenlabs', 'mms', 'gtts', 'silent'];
const SCRIPT_KEYS = ['title', 'format', 'tts', 'theme', 'music', 'musicVolume', 'background', 'backgroundDim', 'cast', 'sfx', 'sfxVolume', 'scenes', 'pronunciation', 'pronunciationElevenlabs', 'respell', 'watermark', 'captions', 'mode', 'narrator', 'series', 'preset', 'pacing', 'tags', 'voices', 'watermarkLogo'];
const SCENE_KEYS = ['visual', 'lines', 'seconds', 'background', 'backgroundDim', 'title', 'cast', 'weather', 'ambience'];
const LINE_KEYS = ['who', 'text', 'say', 'emotion', 'highlight', 'click', 'step', 'focus', 'message', 'copy', 'selectedPath', 'pose', 'title'];

const characters = new Set(
  existsSync(join(ROOT, 'characters'))
    ? readdirSync(join(ROOT, 'characters')).filter((d) => existsSync(join(ROOT, 'characters', d, 'character.json')))
    : [],
);

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isStr = (v) => typeof v === 'string' && v.trim() !== '';

// Parehong paghahanap ng file gaya ng scripts/tts.py: projects/<slug>/<rel> muna, tapos public/<rel>.
const findFile = (rel, slug) =>
  [join(ROOT, 'projects', slug, rel), join(ROOT, 'public', rel)].find((p) => existsSync(p)) || null;

function lineCol(text, pos) {
  const before = text.slice(0, pos);
  return {line: before.split('\n').length, col: pos - before.lastIndexOf('\n')};
}

function validate(slug) {
  const errors = [];
  const warnings = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
  const file = join(ROOT, 'projects', slug, 'script.json');
  if (!existsSync(file)) {
    return {errors: [`Walang projects/${slug}/script.json`], warnings};
  }
  const text = readFileSync(file, 'utf8');
  let s;
  try {
    s = JSON.parse(text.replace(/^﻿/, ''));
  } catch (e) {
    const m = String(e.message).match(/position (\d+)/);
    const at = m ? lineCol(text, Number(m[1])) : null;
    return {
      errors: [`Sirang JSON${at ? ` sa line ${at.line}, column ${at.col}` : ''}: ${e.message}. Karaniwang dahilan: kulang o sobrang comma, walang quotes ang key, o comment (bawal ang // sa .json).`],
      warnings,
    };
  }
  if (typeof s !== 'object' || Array.isArray(s) || !s) return {errors: ['Dapat object ang laman ng script.json ({ ... })'], warnings};

  const checkFile = (where, rel, kind) => {
    if (!isStr(rel)) return err(where, 'dapat file path (text)');
    if (/^[a-z]:[\\/]|^\//i.test(rel)) return err(where, `"${rel}": gumamit ng relative path (hal. "assets/logo.png"), hindi buong path`);
    if (rel.includes('\\')) warn(where, `"${rel}": gumamit ng / imbes na \\`);
    if (!findFile(rel, slug)) return err(where, `walang file na "${rel}" (hinanap sa projects/${slug}/${rel} at public/${rel})`);
    if (kind === 'image' && !IMAGE_EXT.test(rel)) warn(where, `"${rel}": hindi mukhang image (png, jpg, webp, svg)`);
    if (kind === 'video' && !VIDEO_EXT.test(rel)) warn(where, `"${rel}": hindi mukhang video (webm, mp4, mov)`);
    if (kind === 'media' && !IMAGE_EXT.test(rel) && !VIDEO_EXT.test(rel)) warn(where, `"${rel}": hindi mukhang image o video`);
    if (kind === 'audio' && !AUDIO_EXT.test(rel)) warn(where, `"${rel}": hindi mukhang audio (mp3, wav)`);
  };
  const checkDim = (where, v) => {
    if (v !== undefined && (!isNum(v) || v < 0 || v > 1)) err(where, `dapat numero mula 0 hanggang 1 (nakita: ${JSON.stringify(v)})`);
  };
  const unknownKeys = (where, obj, allowed) => {
    for (const k of Object.keys(obj)) if (!allowed.includes(k) && !k.startsWith('_')) warn(where, `hindi kilalang field "${k}" (typo ba?)`);
  };
  const checkHighlight = (where, h) => {
    if (typeof h !== 'object' || h === null || Array.isArray(h)) return err(where, 'dapat {"x":..,"y":..,"w":..,"h":..}');
    for (const k of ['x', 'y', 'w', 'h']) {
      if (!isNum(h[k])) err(where, `kulang o hindi numero ang "${k}"`);
      else if (h[k] < 0 || h[k] > 1) err(where, `"${k}": ${h[k]} — dapat fraction mula 0 hanggang 1 (hal. 0.35), hindi pixels. Formula: pixel ÷ lapad o taas ng image.`);
    }
    if (isNum(h.w) && h.w === 0) err(where, '"w" ay 0 (walang lapad)');
    if (isNum(h.h) && h.h === 0) err(where, '"h" ay 0 (walang taas)');
    if (isNum(h.x) && isNum(h.w) && h.x + h.w > 1.001) err(where, `lumalampas sa kanan ng image (x + w = ${(h.x + h.w).toFixed(3)} > 1)`);
    if (isNum(h.y) && isNum(h.h) && h.y + h.h > 1.001) err(where, `lumalampas sa ibaba ng image (y + h = ${(h.y + h.h).toFixed(3)} > 1)`);
    if (h.cursor !== undefined) {
      if (!Array.isArray(h.cursor) || h.cursor.length !== 2 || !h.cursor.every((c) => isNum(c) && c >= 0 && c <= 1))
        err(where, '"cursor" ay dapat [x, y] na fractions (0–1)');
    }
    if (h.label !== undefined && typeof h.label !== 'string') err(where, '"label" ay dapat text');
    unknownKeys(where, h, ['x', 'y', 'w', 'h', 'label', 'cursor']);
  };

  // ---- top level ----
  unknownKeys('script', s, SCRIPT_KEYS);
  if (s.title !== undefined && typeof s.title !== 'string') err('title', 'dapat text');
  if (s.format !== undefined && !['vertical', 'horizontal'].includes(s.format)) err('format', `"${s.format}": dapat "vertical" o "horizontal"`);
  // tts: "edge" (iisang provider) o {"draft": "edge", "final": "azure"}
  if (typeof s.tts === 'string' && !PROVIDERS.includes(s.tts)) err('tts', `"${s.tts}": dapat isa sa ${PROVIDERS.join(', ')}`);
  else if (s.tts !== undefined && typeof s.tts === 'object' && s.tts !== null && !Array.isArray(s.tts)) {
    for (const [k, v] of Object.entries(s.tts)) {
      if (!['draft', 'final'].includes(k)) warn(`tts.${k}`, 'hindi kilala (puwede: "draft", "final")');
      else if (!PROVIDERS.includes(v)) err(`tts.${k}`, `"${v}": dapat isa sa ${PROVIDERS.join(', ')}`);
    }
  } else if (s.tts !== undefined && typeof s.tts !== 'string') err('tts', 'dapat provider (hal. "edge") o {"draft": "edge", "final": "azure"}');
  if (s.respell !== undefined && typeof s.respell !== 'boolean' && (typeof s.respell !== 'object' || Array.isArray(s.respell)))
    err('respell', 'dapat true, false, o {"knownWords": [...], "skipWords": [...]}');
  for (const key of ['pronunciation', 'pronunciationElevenlabs']) {
    if (s[key] === undefined) continue;
    if (typeof s[key] !== 'object' || Array.isArray(s[key])) { err(key, 'dapat object, hal. {"E-LIKAS": "i-li-kas"}'); continue; }
    for (const [k, v] of Object.entries(s[key])) if (!k.startsWith('_') && !isStr(v)) err(`${key}.${k}`, 'dapat text ang bigkas');
  }
  if (s.music) checkFile('music', s.music, 'audio');
  if (s.background && s.background !== 'none') checkFile('background', s.background, 'image');
  checkDim('backgroundDim', s.backgroundDim);
  if (s.sfx !== undefined && typeof s.sfx !== 'boolean') err('sfx', 'dapat true o false');
  if (s.sfxVolume !== undefined && (!isNum(s.sfxVolume) || s.sfxVolume < 0)) err('sfxVolume', 'dapat numero (hal. 0.5)');
  if (s.theme !== undefined) {
    if (typeof s.theme === 'string') {
      if (!THEMES.includes(s.theme)) err('theme', `"${s.theme}": dapat isa sa ${THEMES.join(', ')}, o object na may kulay`);
    } else if (typeof s.theme !== 'object' || Array.isArray(s.theme)) err('theme', 'dapat "tzc-light", "tzc-dark", "brand", o {"name": "brand", "background": "#...", "accent": "#..."}');
    else
      for (const [k, v] of Object.entries(s.theme)) {
        if (k === 'name') { if (!THEMES.includes(v)) err('theme.name', `"${v}": dapat isa sa ${THEMES.join(', ')}`); continue; }
        if (k === 'mode') continue;
        if (typeof v !== 'string' || !/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) warn(`theme.${k}`, `"${v}": hindi mukhang hex color (hal. "#FFD43B")`);
      }
  }
  if (s.captions !== undefined) {
    if (typeof s.captions !== 'object' || Array.isArray(s.captions)) err('captions', 'dapat object, hal. {"style": "chunk"}');
    else {
      if (s.captions.style !== undefined && !CAPTION_STYLES.includes(s.captions.style)) err('captions.style', `"${s.captions.style}": dapat isa sa ${CAPTION_STYLES.join(', ')}`);
      if (s.captions.maxWords !== undefined && (!Number.isInteger(s.captions.maxWords) || s.captions.maxWords < 2 || s.captions.maxWords > 8)) err('captions.maxWords', 'dapat buong numero mula 2 hanggang 8 (default 4)');
    }
  }
  if (s.pacing !== undefined && !['detailed', 'quick'].includes(s.pacing)) err('pacing', `"${s.pacing}": dapat "detailed" (lessons, tutorials) o "quick" (ads, teasers)`);
  if (s.mode !== undefined && !['dialogue', 'narrator'].includes(s.mode)) err('mode', `"${s.mode}": dapat "dialogue" o "narrator"`);
  if (s.narrator !== undefined && !characters.has(s.narrator)) err('narrator', `walang character na "${s.narrator}"`);
  if (s.preset !== undefined && !PRESETS.includes(s.preset)) warn('preset', `"${s.preset}": hindi kilala (puwede: ${PRESETS.join(', ')})`);
  if (s.series !== undefined) {
    if (typeof s.series !== 'object' || Array.isArray(s.series)) err('series', 'dapat object, hal. {"handle": "@tzc", "episode": 2, "next": "..."}');
    else unknownKeys('series', s.series, ['handle', 'brand', 'episode', 'total', 'next']);
  }
  if (s.cast !== undefined) {
    if (typeof s.cast !== 'object' || Array.isArray(s.cast)) err('cast', 'dapat object, hal. {"kodi": "left", "isko": "right"}');
    else for (const [c, side] of Object.entries(s.cast)) {
      if (!characters.has(c)) err(`cast.${c}`, `walang character na "${c}" (characters/${c}/character.json)`);
      if (!['left', 'right'].includes(side)) err(`cast.${c}`, `"${side}": dapat "left" o "right"`);
    }
  }
  if (!Array.isArray(s.scenes) || s.scenes.length === 0) {
    err('scenes', 'kailangan ng "scenes": [ ... ] na may kahit isang scene');
    return {errors, warnings};
  }

  // ---- scenes ----
  const speakers = new Set();
  let totalLines = 0;
  s.scenes.forEach((scene, si) => {
    const W = `scene ${si + 1}`;
    if (typeof scene !== 'object' || scene === null || Array.isArray(scene)) return err(W, 'dapat object');
    unknownKeys(W, scene, SCENE_KEYS);
    if (scene.title !== undefined && !isStr(scene.title)) err(`${W}.title`, 'dapat maikling text (2–4 salita)');
    else if (isStr(scene.title) && scene.title.split(/\s+/).length > 6) warn(`${W}.title`, 'mahaba para sa beat title (2–4 salita ang maganda)');
    if (scene.background && scene.background !== 'none') checkFile(`${W}.background`, scene.background, 'image');
    if (scene.cast !== undefined) {
      if (!scene.cast || typeof scene.cast !== 'object' || Array.isArray(scene.cast)) err(`${W}.cast`, 'dapat {"left": "bok", "right": "nok"}');
      else {
        unknownKeys(`${W}.cast`, scene.cast, ['left', 'right']);
        for (const [slot, id] of Object.entries(scene.cast)) if (id && !characters.has(id)) err(`${W}.cast.${slot}`, `walang character na "${id}"`);
      }
    }
    if (scene.weather !== undefined) {
      unknownKeys(`${W}.weather`, scene.weather, ['rain', 'wind', 'lightning', 'dark', 'signal']);
      for (const k of ['rain', 'wind', 'dark']) checkDim(`${W}.weather.${k}`, scene.weather[k]);
      if (scene.weather.signal !== undefined && !['full', 'fade', 'none', 'back'].includes(scene.weather.signal)) err(`${W}.weather.signal`, 'dapat "full", "fade", "none", o "back"');
    }
    if (scene.ambience !== undefined && !['rain', 'storm', 'none'].includes(scene.ambience)) err(`${W}.ambience`, 'dapat "rain", "storm", o "none"');
    checkDim(`${W}.backgroundDim`, scene.backgroundDim);
    const v = scene.visual ?? {type: 'none'};
    const type = v.type;
    if (TUTORIAL_TYPES.includes(type)) {
      try { resolveTutorialScene(scene); } catch (e) { err(`${W}.visual`, e.message); }
    }
    if (!type) err(`${W}.visual`, 'walang "type"');
    else if (!VISUALS[type]) err(`${W}.visual.type`, `"${type}" ay hindi kilala. Puwede: ${Object.keys(VISUALS).join(', ')}`);
    else {
      const [req, opt] = VISUALS[type];
      for (const f of req) if (v[f] === undefined || v[f] === '' || (Array.isArray(v[f]) && v[f].length === 0)) err(`${W}.visual`, `kulang ang "${f}" (required sa "${type}")`);
      unknownKeys(`${W}.visual`, v, ['type', ...req, ...opt, 'size']);
      for (const f of FILE_FIELDS) {
        if (v[f] === undefined || v[f] === '') continue;
        const kind = type === 'video' ? 'video' : ['image', 'phone', 'desktop-window'].includes(type) && f === 'src' ? 'media' : 'image';
        checkFile(`${W}.visual.${f}`, v[f], kind);
      }
      if (v.frame !== undefined && !['browser', 'window', 'none'].includes(v.frame)) err(`${W}.visual.frame`, `"${v.frame}": dapat "browser", "window", o "none"`);
      if (v.fit !== undefined && !['smart', 'contain'].includes(v.fit)) err(`${W}.visual.fit`, `"${v.fit}": dapat "smart" o "contain"`);
      if (v.zoom !== undefined) {
        if (!isNum(v.zoom) || v.zoom < 1) err(`${W}.visual.zoom`, 'dapat numero na 1 pataas (hal. 1.5)');
        else if (v.zoom > 2.5) warn(`${W}.visual.zoom`, `${v.zoom} ay sobrang laki; karaniwan ay 1.4–1.8`);
      }
      if (v.highlight !== undefined && type !== 'comparison') checkHighlight(`${W}.visual.highlight`, v.highlight);
      if (v.startFrom !== undefined && (!isNum(v.startFrom) || v.startFrom < 0)) err(`${W}.visual.startFrom`, 'dapat frame number (segundo × 30)');
      if (type === 'phone' && v.layout === 'side' && !isStr(v.src)) err(`${W}.visual.src`, 'side layout requires a recording or a page screenshot');
      if (type === 'phone' && v.layout === 'side' && v.scroll?.focus) checkHighlight(`${W}.visual.scroll.focus`, v.scroll.focus);
      if (type === 'phone' && (v.layout === 'demo' || (v.layout === 'side' && VIDEO_EXT.test(v.src ?? '')))) {
        const r=v.recording;
        if (!isStr(v.src) || !VIDEO_EXT.test(v.src)) err(`${W}.visual.src`, 'phone demo requires an actual video recording');
        if (!r || !isNum(r.start) || !isNum(r.end) || r.start<0 || r.end<=r.start) err(`${W}.visual.recording`, 'requires source start/end seconds, with end greater than start');
        else if (r.actions !== undefined && !Array.isArray(r.actions)) err(`${W}.visual.recording.actions`, 'must be an array');
        else (r.actions??[]).forEach((a,ai)=>{
          const A=`${W}.visual.recording.actions[${ai}]`;
          if (!a || !isNum(a.from) || !isNum(a.to) || a.from<r.start || a.to>r.end || a.to<=a.from) return err(A,'action interval must stay inside the source range');
          checkHighlight(`${A}.box`,a.box);
          if(a.at!==undefined && (!isNum(a.at)||a.at<a.from||a.at>=a.to)) err(`${A}.at`,'click must be inside the action interval');
          if(a.point!==undefined && (!Array.isArray(a.point)||a.point.length!==2||a.point.some(v=>!isNum(v)||v<0||v>1))) err(`${A}.point`,'point must contain x,y fractions from 0 to 1');
          if(a.zoom!==undefined && (!isNum(a.zoom)||a.zoom<1||a.zoom>2.5)) err(`${A}.zoom`,'zoom must be 1 to 2.5');
          if(a.cue!==undefined && (!isStr(a.cue)||!scene.lines?.some(l=>l.text.toLowerCase().includes(a.cue.toLowerCase())))) err(`${A}.cue`,'cue must appear in narration');
          if(ai && a.from<r.actions[ai-1].to) err(A,'spotlight intervals must not overlap');
        });
      }
      if ((type === 'steps' || type === 'flow') && Array.isArray(v[type === 'steps' ? 'steps' : 'nodes'])) {
        const items = v[type === 'steps' ? 'steps' : 'nodes'];
        if (!items.every((x) => typeof x === 'string')) err(`${W}.visual`, `ang "${type === 'steps' ? 'steps' : 'nodes'}" ay dapat listahan ng text`);
      } else if (type === 'steps' && v.steps !== undefined && !Array.isArray(v.steps)) err(`${W}.visual.steps`, 'dapat listahan, hal. ["Una", "Pangalawa"]');
      else if (type === 'flow' && v.nodes !== undefined && !Array.isArray(v.nodes)) err(`${W}.visual.nodes`, 'dapat listahan, hal. ["User", "App", "Database"]');
      if (type === 'code' && typeof v.code === 'string' && v.highlightLines !== undefined) {
        const n = v.code.split('\n').length;
        if (!Array.isArray(v.highlightLines)) err(`${W}.visual.highlightLines`, 'dapat listahan ng line numbers, hal. [1, 2]');
        else for (const ln of v.highlightLines) if (!Number.isInteger(ln) || ln < 1 || ln > n) err(`${W}.visual.highlightLines`, `${ln}: wala sa code (1 hanggang ${n} lang)`);
      }
      if (type === 'code' && typeof v.code === 'string' && v.code.split('\n').length > 16) warn(`${W}.visual.code`, `${v.code.split('\n').length} lines: mahirap basahin sa video; mas mabuti ang ≤ 12`);
      if (type === 'product' && v.badges !== undefined && !Array.isArray(v.badges)) err(`${W}.visual.badges`, 'dapat listahan ng text');
      const itemOk = (x) => isStr(x) || (x && typeof x === 'object' && isStr(x.text));
      const listCheck = (field, ok, hint) => {
        if (v[field] === undefined) return;
        if (!Array.isArray(v[field])) return err(`${W}.visual.${field}`, `dapat listahan, hal. ${hint}`);
        v[field].forEach((x, i) => { if (!ok(x)) err(`${W}.visual.${field}[${i}]`, `mali ang anyo, hal. ${hint}`); });
      };
      if (type === 'pros-cons') { listCheck('pros', itemOk, '["Libre", {"text": "Mabilis", "cue": "bilis"}]'); listCheck('cons', itemOk, '["May limit"]'); }
      if (type === 'chips') listCheck('chips', itemOk, '["React", "Laravel"]');
      if (type === 'checklist') listCheck('items', itemOk, '["I-save ang file", "I-validate"]');
      if (type === 'ranking') listCheck('items', (x) => x && isStr(x.name), '[{"name": "VS Code", "icon": "🧠"}]');
      if (type === 'timeline') listCheck('nodes', (x) => x && isStr(x.label), '[{"label": "2024", "text": "..."}]');
      if (type === 'bar-chart') listCheck('bars', (x) => x && isStr(x.label) && isNum(x.value), '[{"label": "Edge", "value": 80}]');
      if (type === 'terminal') listCheck('lines', (x) => x && (isStr(x.cmd) || typeof x.out === 'string'), '[{"cmd": "git restore file.txt", "highlight": "restore"}, {"out": "..."}]');
      if (type === 'terminal' && Array.isArray(v.lines)) v.lines.forEach((x, i) => { if (x && x.highlight && isStr(x.cmd) && !x.cmd.includes(x.highlight)) warn(`${W}.visual.lines[${i}].highlight`, `"${x.highlight}" ay wala sa command`); });
      if (type === 'comparison') {
        if (!Array.isArray(v.columns)) err(`${W}.visual.columns`, 'dapat listahan, hal. ["Edge", "Azure"]');
        listCheck('rows', (x) => x && isStr(x.label) && Array.isArray(x.values), '[{"label": "Presyo", "values": ["Libre", "May free tier"]}]');
        if (Array.isArray(v.columns) && Array.isArray(v.rows)) v.rows.forEach((r, i) => { if (r && Array.isArray(r.values) && r.values.length !== v.columns.length) err(`${W}.visual.rows[${i}]`, `${r.values.length} values pero ${v.columns.length} columns`); });
        if (v.highlight !== undefined && (!Number.isInteger(v.highlight) || v.highlight < 0 || v.highlight >= (v.columns?.length ?? 0))) err(`${W}.visual.highlight`, 'dapat index ng column (0 = una)');
      }
      if (type === 'cta' && v.contacts !== undefined) {
        if (!Array.isArray(v.contacts)) err(`${W}.visual.contacts`, 'dapat listahan, hal. [{"icon": "📍", "text": "Marikina"}]');
        else v.contacts.forEach((c, ci) => { if (!c || !isStr(c.text)) err(`${W}.visual.contacts[${ci}]`, 'kulang ang "text"'); });
      }
    }

    const lines = scene.lines ?? [];
    if (!Array.isArray(lines)) return err(`${W}.lines`, 'dapat listahan [ ... ]');
    if (lines.length === 0 && scene.seconds === undefined) warn(W, 'walang lines at walang "seconds" (2 segundo ang default)');
    if (scene.seconds !== undefined && (!isNum(scene.seconds) || scene.seconds <= 0)) err(`${W}.seconds`, 'dapat numero na lampas 0');
    const itemCount = type === 'steps' && Array.isArray(v.steps) ? v.steps.length : type === 'flow' && Array.isArray(v.nodes) ? v.nodes.length : null;
    let sameSpeakerRun = 0;
    let prevWho = null;
    lines.forEach((l, li) => {
      const L = `${W}, line ${li + 1}`;
      totalLines++;
      if (typeof l !== 'object' || l === null || Array.isArray(l)) return err(L, 'dapat object {"who": ..., "text": ...}');
      unknownKeys(L, l, LINE_KEYS);
      for (const k of ['focus', 'message', 'copy', 'selectedPath']) {
        if (l[k] !== undefined && !TUTORIAL_TYPES.includes(type)) err(`${L}.${k}`, 'requires a tutorial visual');
      }
      if (!isStr(l.who)) err(L, 'kulang ang "who" (pangalan ng character, hal. "kodi")');
      else {
        speakers.add(l.who);
        if (!characters.has(l.who)) err(L, `walang character na "${l.who}". Mayroon: ${[...characters].join(', ')}`);
      }
      if (!isStr(l.text)) err(L, 'kulang o walang laman ang "text"');
      else {
        const words = l.text.replace(/\*/g, '').trim().split(/\s+/).length;
        if (words > 30) warn(L, `${words} salita: mahaba para sa caption (≤ 25 ang mas maganda)`);
        if ((l.text.match(/\*/g) || []).length % 2) warn(L, 'kulang ang isang * (dapat magkapares, hal. *Login*)');
      }
      if (l.say !== undefined && !isStr(l.say)) err(`${L}.say`, 'dapat text');
      if (l.pose !== undefined && !POSES.includes(l.pose)) err(`${L}.pose`, `"${l.pose}": dapat isa sa ${POSES.join(', ')}`);
      if (l.title !== undefined && !isStr(l.title)) err(`${L}.title`, 'dapat maikling text');
      if (l.emotion !== undefined && !EMOTIONS.includes(l.emotion)) warn(`${L}.emotion`, `"${l.emotion}": hindi kilala (puwede: ${EMOTIONS.slice(0, 5).join(', ')})`);
      if (l.click !== undefined && typeof l.click !== 'boolean') err(`${L}.click`, 'dapat true o false');
      if (l.highlight !== undefined) {
        checkHighlight(`${L}.highlight`, l.highlight);
        if (!['screenshot', 'video'].includes(type)) warn(`${L}.highlight`, `walang epekto sa "${type}" (para lang sa screenshot at video)`);
      }
      if (l.click && l.highlight === undefined && v.highlight === undefined) warn(`${L}.click`, 'walang highlight na iki-click');
      if (l.step !== undefined) {
        if (!Number.isInteger(l.step) || l.step < 0) err(`${L}.step`, 'dapat buong numero mula 0 (0 = unang item)');
        else if (itemCount !== null && l.step >= itemCount) err(`${L}.step`, `${l.step} ay wala (${itemCount} items lang, 0 hanggang ${itemCount - 1})`);
        else if (itemCount === null) warn(`${L}.step`, `walang epekto sa "${type}" (para lang sa steps at flow)`);
      }
      sameSpeakerRun = l.who === prevWho ? sameSpeakerRun + 1 : 1;
      prevWho = l.who;
      if (sameSpeakerRun === 4 && type !== 'steps') warn(L, `4+ magkakasunod na linya ni ${l.who}; hatiin para maging usapan`);
    });
  });

  if (totalLines === 0) err('scenes', 'walang kahit isang line ng dialogue');
  if (speakers.size > 2 && !s.scenes.some((sc) => sc && sc.cast)) warn('script', `${speakers.size} characters ang nagsasalita (${[...speakers].join(', ')}); 2 lang ang naka-display nang sabay. Gamitin ang "cast" kada scene.`);
  return {errors, warnings, scenes: s.scenes.length, lines: totalLines};
}

// ---- main ----
let slugs = args.filter((a) => !a.startsWith('--'));
if (args.includes('--all')) {
  slugs = readdirSync(join(ROOT, 'projects')).filter((d) => !d.startsWith('_') && existsSync(join(ROOT, 'projects', d, 'script.json')));
}
if (!slugs.length) {
  console.error('Usage: npm run validate -- <slug> [<slug> ...]   o   npm run validate -- --all');
  process.exit(1);
}
if (!characters.size) console.warn('⚠️  Walang characters sa characters/<id>/character.json');

let failed = 0;
for (const slug of slugs) {
  const {errors, warnings, scenes, lines} = validate(slug);
  const head = errors.length ? '❌' : warnings.length ? '⚠️ ' : '✅';
  console.log(`\n${head} projects/${slug}/script.json${scenes ? ` (${scenes} scenes, ${lines} lines)` : ''}`);
  for (const e of errors) console.log(`   ❌ ${e}`);
  for (const w of warnings) console.log(`   ⚠️  ${w}`);
  if (errors.length) failed++;
}
console.log('');
if (failed) {
  console.log(`❌ ${failed} sa ${slugs.length} script ang may error. Ayusin muna bago ang npm run voice / make / render.\n`);
  process.exit(1);
}
console.log(`✅ Pasado ang ${slugs.length} script. Susunod: npm run make -- <slug> --preview\n`);
