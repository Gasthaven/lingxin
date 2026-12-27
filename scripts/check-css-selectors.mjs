import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, extname } from 'node:path';

const stylesheetPaths = [
  'src/styles/base.css',
  'src/styles/shell.css',
  'src/styles/components.css',
  'src/styles/responsive.css'
];

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = resolve(directory, name);
    if (statSync(path).isDirectory()) return walk(path);
    return ['.js', '.html'].includes(extname(path)) ? [path] : [];
  });
}

const sourcePaths = [resolve('index.html'), ...walk(resolve('src'))];
const source = sourcePaths.map((path) => readFileSync(path, 'utf8'))
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '');

function findSelectorTokens(selector, marker) {
  const tokens = [];
  for (let index = 0; index < selector.length; index++) {
    if (selector[index] !== marker) continue;
    const previous = selector[index - 1] || '';
    if (/[A-Za-z0-9_-]/.test(previous)) continue;
    let end = index + 1;
    if (!/[A-Za-z_]/.test(selector[end] || '')) continue;
    end++;
    while (/[A-Za-z0-9_-]/.test(selector[end] || '')) end++;
    tokens.push(selector.slice(index + 1, end));
    index = end - 1;
  }
  return tokens;
}

function hasReference(token) {
  let index = source.indexOf(token);
  while (index >= 0) {
    const previous = source[index - 1] || '';
    const next = source[index + token.length] || '';
    if (!/[A-Za-z0-9_-]/.test(previous) && !/[A-Za-z0-9_-]/.test(next)) return true;
    index = source.indexOf(token, index + 1);
  }
  return false;
}

const missing = [];
let rulesChecked = 0;
for (const path of stylesheetPaths) {
  const css = readFileSync(resolve(path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of css.matchAll(/([^{}]+)\{/g)) {
    const selector = match[1].trim();
    if (!selector || selector.startsWith('@')) continue;
    rulesChecked++;
    const tokens = [
      ...findSelectorTokens(selector, '.'),
      ...findSelectorTokens(selector, '#')
    ];
    for (const token of tokens) {
      if (!hasReference(token)) {
        const line = css.slice(0, match.index).split('\n').length;
        missing.push({path,line,selector,token});
      }
    }
  }
}

if (missing.length) {
  console.error('CSS selector usage audit failed: unreferenced class or ID selectors remain.');
  for (const item of missing) {
    console.error('- ' + item.path + ':' + item.line + ' ' + item.selector + ' (' + item.token + ')');
  }
  process.exit(1);
}

console.log('CSS selector usage audit passed: ' + rulesChecked + ' rules checked; no unreferenced class or ID selectors.');
