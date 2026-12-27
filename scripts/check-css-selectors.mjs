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
const source = sourcePaths.map((path) => readFileSync(path, 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const tokenPattern = (token) => new RegExp('(^|[^\\w-])' + token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])');
const missing = [];
let rulesChecked = 0;
for (const path of stylesheetPaths) {
  const css = readFileSync(resolve(path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of css.matchAll(/([^{}]+)\{/g)) {
    const selector = match[1].trim();
    if (!selector || selector.startsWith('@')) continue;
    rulesChecked++;
    const classes = [...selector.matchAll(/(?<![\\w-])\.([A-Za-z_][\\w-]*)/g)].map((item) => item[1]);
    const ids = [...selector.matchAll(/(?<![\\w-])#([A-Za-z_][\\w-]*)/g)].map((item) => item[1]);
    for (const token of [...classes, ...ids]) {
      if (!tokenPattern(token).test(source)) {
        const line = css.slice(0, match.index).split('\n').length;
        missing.push({path,line,selector,token});
      }
    }
  }
}
if (missing.length) {
  console.error('CSS selector usage audit failed: unreferenced class or ID selectors remain.');
  for (const item of missing) console.error('- ' + item.path + ':' + item.line + ' ' + item.selector + ' (' + item.token + ')');
  process.exit(1);
}
console.log('CSS selector usage audit passed: ' + rulesChecked + ' rules checked; no unreferenced class or ID selectors.');
