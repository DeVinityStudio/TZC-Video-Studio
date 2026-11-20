import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {resolveTutorialScene, readRepoText, resolveFocus} from './tutorial_sources.mjs';

test('editor reloads actual content and heading positions after file edits', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'tzc-tutorial-'));
  try {
    mkdirSync(path.join(root, 'docs'));
    writeFileSync(path.join(root, 'docs/guide.md'), '# Intro\nHello\n## Target\nDetails');
    const scene = {visual: {type: 'editor', file: 'docs/guide.md', focus: {heading: 'Target'}}, lines: [{focus: {lines: [3, 4]}}]};
    const first = resolveTutorialScene(scene, root);
    assert.deepEqual(first.visual._focus, [3, 3]);
    writeFileSync(path.join(root, 'docs/guide.md'), '# New intro\nNew details\n# Intro\nHello\n## Target\nUpdated');
    const second = resolveTutorialScene(first, root);
    assert.deepEqual(second.visual._focus, [5, 5]);
    assert.match(second.visual._content, /Updated/);
    assert.throws(() => readRepoText('../outside.md', root), /traversal/);
    writeFileSync(path.join(root, '.env'), 'DEMO');
    writeFileSync(path.join(root, 'accounts.local.md'), 'DEMO');
    assert.throws(() => readRepoText('.env', root), /private/);
    assert.throws(() => readRepoText('accounts.local.md', root), /secret/);
  } finally {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(tmpdir()));
    assert.ok(path.basename(root).startsWith('tzc-tutorial-'));
    rmSync(root, {recursive: true, force: true});
  }
});
test('focus rejects missing/ambiguous headings, reversed or out-of-range lines', () => {
  assert.throws(() => resolveFocus('# A\n# A', {heading: 'A'}), /ambiguous/);
  assert.throws(() => resolveFocus('# A', {heading: 'B'}), /missing/);
  for (const lines of [[0, 1], [2, 1], [1, 3], [1.5, 2]]) assert.throws(() => resolveFocus('one\ntwo', {lines}));
  assert.deepEqual(resolveFocus('one\ntwo', {lines: [1, 2]}), [1, 2]);
});
test('chat focus follows active message and validates controls', () => {
  const scene = {visual: {type: 'chat', messages: [{role: 'user', text: 'Question'}, {role: 'assistant', text: '# Answer\nDemo', code: true}]}, lines: [{message: 1, focus: {heading: 'Answer'}, copy: true}]};
  assert.deepEqual(resolveTutorialScene(scene).lines[0]._focus, [1, 1]);
  assert.throws(() => resolveTutorialScene({...scene, lines: [{message: 9}]}), /outside/);
  assert.throws(() => resolveTutorialScene({visual: {type: 'agent-panel', prompt: 'test'}, lines: [{copy: true}]}), /chat-only/);
});

test('refresh preserves voice word timings and dialogue controls', () => {
  const words = [{text: 'Demo', start: 0, end: 0.4}];
  const scene = {visual: {type: 'chat', messages: [{role: 'assistant', text: 'Demo'}]}, lines: [{text: 'Demo', words, wordTiming: 'edge', startFrame: 30, durationInFrames: 15, message: 0, copy: true}]};
  const refreshed = resolveTutorialScene(scene);
  assert.deepEqual(refreshed.lines[0], scene.lines[0]);
  assert.notEqual(refreshed.lines[0].words, words);
});
