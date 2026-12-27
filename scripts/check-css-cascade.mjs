import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const stylesheetPaths = [
  'src/styles/base.css',
  'src/styles/shell.css',
  'src/styles/components.css',
  'src/styles/responsive.css'
];
const stylesheets = stylesheetPaths.map((path) => ({
  path,
  source: readFileSync(resolve(path), 'utf8')
}));

function normalize(value) {
  return value
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*([>+~])\s*/g, '$1');
}

function normalizeAtRule(value) {
  return normalize(value)
    .toLowerCase()
    .replace(/^(@media|@supports|@container)\\s*/, '$1')
    .replace(/\\s*\\(\\s*/g, '(')
    .replace(/\\s*:\\s*/g, ':')
    .replace(/\\s*\\)/g, ')');
}

function skipTrivia(source, index, end) {
  while (index < end) {
    if (/\s/.test(source[index])) {
      index++;
      continue;
    }
    if (source.startsWith('/*', index)) {
      const close = source.indexOf('*/', index + 2);
      index = close < 0 ? end : close + 2;
      continue;
    }
    break;
  }
  return index;
}

function findClosingBrace(source, open, end) {
  let index = open + 1;
  let depth = 1;
  let quote = null;
  let parens = 0;

  while (index < end && depth > 0) {
    const char = source[index];

    if (quote) {
      if (char === '\\') {
        index += 2;
        continue;
      }
      if (char === quote) quote = null;
      index++;
      continue;
    }

    if (source.startsWith('/*', index)) {
      const close = source.indexOf('*/', index + 2);
      index = close < 0 ? end : close + 2;
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      index++;
      continue;
    }
    if (char === '(') {
      parens++;
      index++;
      continue;
    }
    if (char === ')') {
      parens--;
      index++;
      continue;
    }
    if (parens === 0 && char === '{') depth++;
    else if (parens === 0 && char === '}') depth--;
    index++;
  }

  return depth === 0 ? index - 1 : end;
}

function parseDeclarations(source, start, end) {
  const declarations = [];
  let index = start;
  let segment = start;
  let quote = null;
  let parens = 0;

  function push(segmentEnd) {
    const clean = source.slice(segment, segmentEnd)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .trim();
    const colon = clean.indexOf(':');
    if (colon <= 0) return;

    const property = clean.slice(0, colon).trim();
    if (!/^--[a-zA-Z0-9_-]+$/.test(property) &&
        !/^-?[a-zA-Z][a-zA-Z0-9_-]*$/.test(property)) return;

    const value = clean.slice(colon + 1).trim();
    if (!value) return;

    declarations.push({
      property: property.startsWith('--') ? property : property.toLowerCase(),
      value,
      important: /!\s*important\s*$/i.test(value)
    });
  }

  while (index < end) {
    const char = source[index];

    if (quote) {
      if (char === '\\') {
        index += 2;
        continue;
      }
      if (char === quote) quote = null;
      index++;
      continue;
    }

    if (source.startsWith('/*', index)) {
      const close = source.indexOf('*/', index + 2);
      index = close < 0 ? end : close + 2;
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      index++;
      continue;
    }
    if (char === '(') {
      parens++;
      index++;
      continue;
    }
    if (char === ')') {
      parens--;
      index++;
      continue;
    }
    if (char === ';' && parens === 0) {
      push(index);
      index++;
      segment = index;
      continue;
    }
    index++;
  }

  if (segment < end) push(end);
  return declarations;
}

function parseStylesheet(source, path) {
  const rules = [];

  function walk(start, end, context) {
    let index = start;

    while (index < end) {
      index = skipTrivia(source, index, end);
      if (index >= end) break;

      const preludeStart = index;
      let quote = null;
      let parens = 0;

      while (index < end) {
        const char = source[index];

        if (quote) {
          if (char === '\\') {
            index += 2;
            continue;
          }
          if (char === quote) quote = null;
          index++;
          continue;
        }

        if (source.startsWith('/*', index)) {
          const close = source.indexOf('*/', index + 2);
          index = close < 0 ? end : close + 2;
          continue;
        }

        if (char === "'" || char === '"') {
          quote = char;
          index++;
          continue;
        }
        if (char === '(') {
          parens++;
          index++;
          continue;
        }
        if (char === ')') {
          parens--;
          index++;
          continue;
        }
        if (parens === 0 && (char === '{' || char === ';' || char === '}')) break;
        index++;
      }

      const prelude = source.slice(preludeStart, index).trim();
      if (!prelude) {
        index++;
        continue;
      }
      if (source[index] === ';' || source[index] === '}') {
        index++;
        continue;
      }
      if (source[index] !== '{') break;

      const open = index;
      const close = findClosingBrace(source, open, end);
      if (close >= end) break;

      if (prelude.startsWith('@')) {
        walk(
          open + 1,
          close,
          context.concat(normalizeAtRule(prelude))
        );
      } else {
        rules.push({
          path,
          selector: normalize(prelude),
          context: context.join(' >> '),
          declarations: parseDeclarations(source, open + 1, close)
        });
      }

      index = close + 1;
    }
  }

  walk(0, source.length, []);
  return rules;
}

const rules = stylesheets.flatMap(({ path, source }) =>
  parseStylesheet(source, path)
);

const declarationGroups = new Map();
for (const rule of rules) {
  for (const declaration of rule.declarations) {
    const key = [
      rule.context,
      rule.selector,
      declaration.property
    ].join(' :: ');

    if (!declarationGroups.has(key)) declarationGroups.set(key, []);
    declarationGroups.get(key).push({ ...rule, declaration });
  }
}

const duplicates = [...declarationGroups.entries()]
  .filter(([, declarations]) => declarations.length > 1);

const sourceWithoutComments = stylesheets
  .map(({ source }) => source.replace(/\/\*[\s\S]*?\*\//g, ''))
  .join('\n');

const retiredSelectors = [
  /(^|[\s>+~])\.chat-shell(?=[.#:\s>+~]|$)/,
  /\.tb-btn\b/
];
const retiredMatches = retiredSelectors
  .flatMap((pattern) => sourceWithoutComments.match(pattern) ?? []);

function countThemeTokens(selector) {
  const themedRules = rules.filter((rule) =>
    rule.context === '' &&
    rule.selector === selector &&
    rule.declarations.some(({ property }) => property.startsWith('--'))
  );
  const declarations = themedRules.flatMap((rule) =>
    rule.declarations.filter(({ property }) => property.startsWith('--'))
  );

  return {
    blocks: themedRules.length,
    tokens: declarations.length
  };
}

const lightTheme = countThemeTokens(':root');
const darkTheme = countThemeTokens('body.dark');
const errors = [];

if (duplicates.length) {
  errors.push(
    duplicates.length + ' duplicate selector/context/property groups remain'
  );
}
if (retiredMatches.length) {
  errors.push('Retired .chat-shell / .tb-btn selectors remain');
}
if (lightTheme.blocks !== 1 || lightTheme.tokens === 0) {
  errors.push('Expected one authoritative :root theme token block');
}
if (darkTheme.blocks !== 1 || darkTheme.tokens === 0) {
  errors.push('Expected one authoritative body.dark theme token block');
}

if (errors.length) {
  console.error('CSS cascade audit failed:');
  for (const error of errors) console.error('- ' + error);
  if (duplicates.length) {
    for (const [key, declarations] of duplicates.slice(0, 20)) {
      console.error('  ' + key + ' (' + declarations.length + ' declarations)');
    }
  }
  process.exit(1);
}

console.log(
  'CSS cascade audit passed: ' + rules.length + ' rules, ' +
  (lightTheme.tokens + darkTheme.tokens) + ' theme tokens, ' +
  '0 duplicate declarations in identical selector / at-rule scopes, ' +
  '0 retired selectors.'
);
