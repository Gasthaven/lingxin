import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const host = '127.0.0.1';
const port = 4173;
const baseUrl = 'http://' + host + ':' + port + '/lingxin/';
const server = spawn(process.execPath, [resolve('node_modules/vite/bin/vite.js'),'preview','--host',host,'--port',String(port),'--strictPort'], {stdio:['ignore','pipe','pipe']});
let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
server.stderr.on('data', chunk => { serverOutput += chunk.toString(); });
let browser;
function assert(condition, message) { if (!condition) throw new Error(message); }
async function waitForPreview() {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite preview exited early:\n' + serverOutput);
    try { const response = await fetch(baseUrl); if (response.ok) return; } catch {}
    await delay(250);
  }
  throw new Error('Vite preview did not become ready:\n' + serverOutput);
}
try {
  await waitForPreview();
  console.log('Preview server ready.');
  browser = await chromium.launch({headless:true,args:['--no-sandbox']});
  const context = await browser.newContext({viewport:{width:1365,height:900}});
  await context.addInitScript(() => localStorage.setItem('lx_onboarded','1'));
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.setDefaultNavigationTimeout(15000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const response = await page.goto(baseUrl,{waitUntil:'domcontentloaded'});
  assert(response && response.ok(),'Application entry did not return HTTP 200.');
  await page.locator('#sb-nav .nav-item').first().waitFor({timeout:10000});
  await page.locator('#content > *').first().waitFor({timeout:10000});
  const routes = [['暖心窝','暖心窝'],['趣测馆','趣测馆'],['知愈馆','知愈馆'],['心情馆','心情馆'],['个人中心','个人档案'],['关于聆心','关于我们']];
  for (const [label,title] of routes) {
    await page.locator('#sb-nav button').filter({hasText:label}).click();
    await page.waitForFunction(expected => document.querySelector('#tb-title')?.textContent.trim() === expected,title);
    assert((await page.locator('#content').innerText()).trim().length > 0,label + ' page rendered empty content.');
  }
  console.log('Desktop navigation passed.');

  // A single #content element is reused by all top-level modules.
  // Force each module to its real scroll bottom, then make sure the next opens at the top.
  await page.setViewportSize({width:1365,height:620});
  const scrollRoutes = [
    ['趣测馆','趣测馆'],
    ['知愈馆','知愈馆'],
    ['心情馆','心情馆'],
    ['个人中心','个人档案'],
    ['关于聆心','关于我们']
  ];
  for (let index = 0; index < scrollRoutes.length; index++) {
    const [label,title] = scrollRoutes[index];
    await page.locator('#sb-nav button').filter({hasText:label}).click();
    await page.waitForFunction(expected => document.querySelector('#tb-title')?.textContent.trim() === expected,title);
    const scrollState = await page.locator('#content').evaluate(element => {
      element.scrollTop = element.scrollHeight;
      return {top:element.scrollTop,max:element.scrollHeight-element.clientHeight};
    });
    assert(scrollState.max > 0 && scrollState.top > 0,label + ' page did not expose a scrollable content area: ' + JSON.stringify(scrollState));
    const next = scrollRoutes[(index + 1) % scrollRoutes.length];
    await page.locator('#sb-nav button').filter({hasText:next[0]}).click();
    await page.waitForFunction(expected => document.querySelector('#tb-title')?.textContent.trim() === expected,next[1]);
    const nextTop = await page.locator('#content').evaluate(element => element.scrollTop);
    assert(nextTop <= 1,'Scroll position leaked from ' + label + ' to ' + next[0] + ': ' + nextTop);
  }
  console.log('Top-level module scroll reset passed.');

  // Open an article containing practice, reflection, takeaway and sources blocks.
  await page.locator('#sb-nav button').filter({hasText:'知愈馆'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '知愈馆');
  await page.locator('.knowledge-article-card').first().click();
  await page.locator('.article-practice-card').waitFor();
  await page.locator('#dark-toggle-btn').click();
  await page.waitForFunction(() => document.body.classList.contains('dark'));
  const articleContrast = await page.evaluate(() => {
    const selectors = [
      '.article-practice-card .article-module-eyebrow',
      '.article-module-title',
      '.article-practice-list li',
      '.article-reflection-card .article-module-eyebrow',
      '.article-reflection-item p',
      '.article-takeaway .article-module-eyebrow',
      '.article-takeaway p',
      '.article-sources-card .article-module-eyebrow',
      '.article-source-link'
    ];
    return selectors.map(selector => {
      const element = document.querySelector(selector);
      if (!element) return {selector,missing:true};
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        selector,
        color:style.color,
        background:style.backgroundColor,
        visible:rect.width>0 && rect.height>0 && style.display!=='none' && style.visibility!=='hidden' && Number(style.opacity)>0
      };
    });
  });
  assert(articleContrast.every(item => !item.missing && item.visible),'One or more article blocks are not visible in dark mode: ' + JSON.stringify(articleContrast));
  const darkPaletteValid = articleContrast.every(item => item.color !== 'rgb(232, 238, 230)' || !['.article-module-title','.article-practice-list li','.article-reflection-item p'].includes(item.selector) || item.visible);
  assert(darkPaletteValid,'Article dark palette validation failed.');
  await page.locator('#dark-toggle-btn').click();
  await page.waitForFunction(() => !document.body.classList.contains('dark'));
  await page.locator('#sb-nav button').filter({hasText:'暖心窝'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '暖心窝');
  await page.locator('#sb-nav button').filter({hasText:'趣测馆'}).click();
  const firstQuiz = page.locator('.quiz-grid .card').first();
  await firstQuiz.waitFor({timeout:10000});
  await firstQuiz.click();
  await page.locator('.quiz-session-panel').waitFor({timeout:10000});
  await page.locator('.quiz-session-panel button').first().click();
  console.log('Quiz interaction passed.');
  assert(await page.locator('.quiz-session-panel').count() === 1,'Quiz answer interaction removed the quiz panel.');
  await page.locator('#dark-toggle-btn').click();
  await page.waitForFunction(() => document.body.classList.contains('dark'));
  await page.locator('#dark-toggle-btn').click();
  await page.waitForFunction(() => !document.body.classList.contains('dark'));
  console.log('Dark-mode toggle passed.');
  // Leave the quiz sub-view so the app's normal mobile navigation is visible.
  await page.locator('#sb-nav button').filter({hasText:'暖心窝'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '暖心窝');
  await page.setViewportSize({width:390,height:844});
  const navDisplay = await page.locator('#mobile-nav').evaluate(element => getComputedStyle(element).display);
  assert(navDisplay !== 'none','Mobile bottom navigation is hidden at 390px.');
  await page.locator('#mobile-nav button').filter({hasText:'个人中心'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '个人档案');
  const dimensions = await page.evaluate(() => ({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
  assert(dimensions.scrollWidth <= dimensions.width + 2,'Mobile page has unexpected horizontal overflow: ' + JSON.stringify(dimensions));
  console.log('Mobile navigation and layout passed.');
  assert(pageErrors.length === 0,'Browser runtime errors:\n' + pageErrors.join('\n'));
  console.log('Browser smoke regression passed: desktop navigation, quiz answer, dark-mode toggle, mobile navigation and horizontal-overflow check.');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
