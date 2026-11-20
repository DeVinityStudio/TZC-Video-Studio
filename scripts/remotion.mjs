// Run the Remotion CLI without a shell (safe quoting on Windows). Props are passed via a temp JSON file.
import {spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {refreshTutorialSources} from './tutorial_sources.mjs';

export const remotion = (args, props) => {
  if (props?.project) refreshTutorialSources(props.project);
  const extra = [];
  if (props) {
    mkdirSync('out/.props', {recursive: true});
    const f = path.join('out/.props', `${Object.values(props).join('-').replace(/[^\w-]/g, '_')}.json`);
    writeFileSync(f, JSON.stringify(props));
    extra.push(`--props=${f}`);
  }
  const cli = path.join('node_modules', '@remotion', 'cli', 'remotion-cli.js');
  return spawnSync(process.execPath, [cli, ...args, ...extra], {stdio: 'inherit'});
};
