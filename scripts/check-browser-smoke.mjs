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
  const routes = [['暖心窝','暖心窝'],['趣测馆','趣测馆'],['知愈馆','知愈馆'],['心情馆','心情馆'],['个人中心','个人档案'],['关于我们','关于我们']];
  for (const [label,title] of routes) {
    await page.locator('#sb-nav button').filter({hasText:label}).click();
    await page.waitForFunction(expected => document.querySelector('#tb-title')?.textContent.trim() === expected,title);
    assert((await page.locator('#content').innerText()).trim().length > 0,label + ' page rendered empty content.');
  }
  console.log('Desktop navigation passed.');

  // Growth-tree header and metadata illustrations must retain their authored 20px/12px sizes.
  await page.locator('#sb-nav button').filter({hasText:'个人中心'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '个人档案');
  const growthIcons = await page.locator('.profile-growth-tree-card .custom-lx-icon').evaluateAll(elements => elements.map(element => {
    const rect = element.getBoundingClientRect();
    return {width:rect.width,height:rect.height};
  }));
  assert(growthIcons.length === 2 && growthIcons.every(icon => icon.width <= 24 && icon.height <= 24), 'Growth-tree decorative icons were unexpectedly enlarged: ' + JSON.stringify(growthIcons));
  console.log('Growth-tree icon sizing passed.');

  // Empty-profile card should align with neighboring cards, and AI memory defaults to enabled.
  const profileDefaults = await page.evaluate(() => {
    const card = document.querySelector('.profile-empty-card');
    const content = document.querySelector('#content');
    const memory = document.querySelector('input[aria-label="开启或关闭 AI 长期记忆"]');
    const rect = card?.getBoundingClientRect();
    return {
      cardWidth:rect?.width || 0,
      contentWidth:document.querySelector('.profile-memory-card')?.getBoundingClientRect().width || 0,
      paddingTop:card ? parseFloat(getComputedStyle(card).paddingTop) : -1,
      memoryEnabled:memory?.checked === true,
      memoryLabel:document.querySelector('.profile-memory-card label span')?.textContent || ''
    };
  });
  assert(profileDefaults.cardWidth > 0 && Math.abs(profileDefaults.cardWidth-profileDefaults.contentWidth) <= 2 && profileDefaults.paddingTop <= 26,
    'Empty profile card dimensions are inconsistent: ' + JSON.stringify(profileDefaults));
  assert(profileDefaults.memoryEnabled && profileDefaults.memoryLabel === '长期记忆已开启',
    'AI long-term memory must be enabled by default: ' + JSON.stringify(profileDefaults));
  console.log('Empty-profile card sizing and default-enabled AI memory passed.');

  // About page uses the existing watercolor illustration assets and only the nationwide hotline.
  await page.locator('#sb-nav button').filter({hasText:'关于我们'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '关于我们');
  const aboutText = await page.locator('#content').innerText();
  assert(!aboutText.includes('安徽心理危机热线') && aboutText.includes('全国心理援助热线') && aboutText.includes('12356'),
    'About page hotline content is not region-neutral.');
  const aboutIllustrations = await page.locator('#content .custom-lx-icon').evaluateAll(elements => elements.map(element => element.getAttribute('src') || ''));
  assert(aboutIllustrations.some(src => src.includes('/assets/embedded/')),
    'About page watercolor illustration assets were not rendered.');
  console.log('About-page watercolor assets and nationwide hotline passed.');

  // A single #content element is reused by all top-level modules.
  // Force each module to its real scroll bottom, then make sure the next opens at the top.
  await page.setViewportSize({width:1365,height:620});
  const scrollRoutes = [
    ['趣测馆','趣测馆'],
    ['知愈馆','知愈馆'],
    ['心情馆','心情馆'],
    ['个人中心','个人档案'],
    ['关于我们','关于我们']
  ];
  for (let index = 0; index < scrollRoutes.length; index++) {
    const [label,title] = scrollRoutes[index];
    await page.locator('#sb-nav button').filter({hasText:label}).click();
    await page.waitForFunction(expected => document.querySelector('#tb-title')?.textContent.trim() === expected,title);
    const scrollState = await page.locator('#content').evaluate(element => {
      // Force a consistent overflow fixture so the test does not depend on page content length.
      if (element.firstElementChild) element.firstElementChild.style.minHeight = '900px';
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

  // Verify the mood trend canvas redraws at the real container width and device pixel ratio.
  await page.locator('#sb-nav button').filter({hasText:'心情馆'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '心情馆');
  await page.locator('#trend-canvas').waitFor({state:'visible'});
  const assertTrendCanvasResolution = async (label) => {
    await page.waitForFunction(() => {
      const canvas = document.querySelector('#trend-canvas');
      if (!canvas) return false;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      return Math.abs(canvas.width - Math.round(rect.width * dpr)) <= 1 &&
        Math.abs(canvas.height - Math.round(rect.width / 3 * dpr)) <= 1;
    });
    const metrics = await page.locator('#trend-canvas').evaluate(canvas => ({
      width:canvas.width,height:canvas.height,cssWidth:canvas.getBoundingClientRect().width,
      dpr:window.devicePixelRatio || 1
    }));
    assert(metrics.width > 0 && metrics.height > 0,label + ' trend chart has invalid backing dimensions.');
  };
  await assertTrendCanvasResolution('Desktop');
  await page.setViewportSize({width:390,height:844});
  await assertTrendCanvasResolution('Mobile');
  await page.setViewportSize({width:1365,height:620});
  console.log('Responsive high-DPI mood trend chart passed.');


  // Open an article containing practice, reflection, takeaway and sources blocks.
  await page.locator('#sb-nav button').filter({hasText:'知愈馆'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '知愈馆');
  await page.locator('.knowledge-article-card').first().click();
  await page.locator('.article-practice-card').waitFor();
  await page.locator('#dark-toggle-btn').click();
  await page.waitForFunction(() => document.body.classList.contains('dark'));
  await page.waitForFunction(() => {
    const reflection = document.querySelector('.article-reflection-card');
    const sources = document.querySelector('.article-sources-card');
    return reflection && sources &&
      getComputedStyle(reflection).backgroundColor === 'rgb(41, 51, 43)' &&
      getComputedStyle(sources).backgroundColor === 'rgb(41, 51, 43)';
  });
  const articleContrast = await page.evaluate(() => {
    const checks = [
      ['.article-practice-card .article-module-eyebrow','.article-practice-card'],
      ['.article-module-title','.article-practice-card'],
      ['.article-practice-list li','.article-practice-card'],
      ['.article-reflection-card .article-module-eyebrow','.article-reflection-card'],
      ['.article-reflection-item p','.article-reflection-card'],
      ['.article-takeaway .article-module-eyebrow','.article-takeaway'],
      ['.article-takeaway p','.article-takeaway'],
      ['.article-sources-card .article-module-eyebrow','.article-sources-card'],
      ['.article-source-link','.article-sources-card']
    ];
    const luminance = (color) => {
      const values = color.match(/[\d.]+/g);
      if (!values || values.length < 3) return null;
      const channels = values.slice(0,3).map(value => Number(value)/255).map(value => value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);
      return 0.2126*channels[0] + 0.7152*channels[1] + 0.0722*channels[2];
    };
    const contrast = (foreground,background) => {
      const a=luminance(foreground), b=luminance(background);
      if (a===null || b===null) return 0;
      return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    };
    return checks.map(([selector,panelSelector]) => {
      const element = document.querySelector(selector);
      const panel = document.querySelector(panelSelector);
      if (!element || !panel) return {selector,missing:true};
      const style = getComputedStyle(element);
      const panelStyle = getComputedStyle(panel);
      const rect = element.getBoundingClientRect();
      return {
        selector,
        color:style.color,
        background:panelStyle.backgroundColor,
        contrast:contrast(style.color,panelStyle.backgroundColor),
        visible:rect.width>0 && rect.height>0 && style.display!=='none' && style.visibility!=='hidden' && Number(style.opacity)>0
      };
    });
  });
  assert(articleContrast.every(item => !item.missing && item.visible && item.contrast>=4.5),'Article dark-mode text must be visible with at least 4.5:1 contrast: ' + JSON.stringify(articleContrast));
  await page.locator('#dark-toggle-btn').click();
  await page.waitForFunction(() => !document.body.classList.contains('dark'));
  await page.locator('#sb-nav button').filter({hasText:'暖心窝'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '暖心窝');
  // Simulate a cold/slow AI response and verify the pending assistant bubble is informative.
  await page.route('https://lingxin-server.onrender.com/api/chat', async route => {
    await delay(1400);
    await route.fulfill({
      status:200,
      contentType:'text/event-stream',
      body:'data: {"choices":[{"delta":{"content":"收到，我在。"}}]}\n\ndata: [DONE]\n\n'
    });
  });
  await page.locator('.chat-input').fill('检查加载提示');
  await page.locator('.send-btn').click();
  await page.locator('.chat-loading-bubble').waitFor({state:'visible'});
  assert((await page.locator('.chat-loading-bubble').innerText()).includes('正在用心组织回应'),'Pending AI response must show a friendly loading message.');
  await page.locator('.bubble.ai').filter({hasText:'收到，我在。'}).waitFor({timeout:5000});
  await page.unroute('https://lingxin-server.onrender.com/api/chat');
  console.log('AI response loading indicator passed.');
  await page.locator('#sb-nav button').filter({hasText:'趣测馆'}).click();
  const firstQuiz = page.locator('.quiz-grid .card').first();
  await firstQuiz.waitFor({timeout:10000});
  await firstQuiz.click();
  await page.locator('.quiz-session-panel').waitFor({timeout:10000});
  await page.evaluate(() => {
    window.__lxStableUiNodes = {
      page: document.querySelector('#content > *'),
      sidebar: document.querySelector('#sb-nav .nav-item'),
      mobileNav: document.querySelector('#mobile-nav button'),
      back: document.querySelector('#tb-left .back-btn')
    };
  });
  await page.locator('.quiz-session-panel button').first().click();
  const stableUi = await page.evaluate(() => ({
    page: window.__lxStableUiNodes.page === document.querySelector('#content > *'),
    sidebar: window.__lxStableUiNodes.sidebar === document.querySelector('#sb-nav .nav-item'),
    mobileNav: window.__lxStableUiNodes.mobileNav === document.querySelector('#mobile-nav button'),
    back: window.__lxStableUiNodes.back === document.querySelector('#tb-left .back-btn')
  }));
  assert(Object.values(stableUi).every(Boolean),'Routine quiz interaction recreated global UI DOM nodes: ' + JSON.stringify(stableUi));
  console.log('Quiz interaction and stable global UI nodes passed.');
  assert(await page.locator('.quiz-session-panel').count() === 1,'Quiz answer interaction removed the quiz panel.');

  // Return to the quiz landing page before exercising each featured card.
  await page.locator('.quiz-session-panel button').filter({hasText:'暂时离开'}).click();
  await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '趣测馆');
  await page.getByRole('button',{name:'放弃'}).click();

  // Regression: leaving any of the four featured quizzes must return to the
  // normal quiz landing page and expose a resumable draft, not a blank view.
  for (let index = 0; index < 4; index++) {
    const featuredQuiz = page.locator('.quiz-grid .card').nth(index);
    await featuredQuiz.click();
    await page.locator('.quiz-session-panel').waitFor({timeout:10000});
    await page.locator('.quiz-session-panel button').first().click();
    await page.locator('.quiz-session-panel button').filter({hasText:'暂时离开'}).click();
    await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '趣测馆');
    const resumeButton = page.getByRole('button',{name:/继续测试/});
    await resumeButton.waitFor({timeout:5000});
    await page.getByRole('button',{name:'放弃'}).waitFor({timeout:5000});
    assert((await page.locator('#content').innerText()).includes('热门测试'),'Quiz landing content missing after temporarily leaving featured quiz #' + (index + 1));

    await resumeButton.click();
    await page.locator('.quiz-session-panel').waitFor({timeout:5000});
    assert(await page.locator('.quiz-session-panel button').filter({hasText:'上一题'}).count() === 0,'Previous button must be hidden on the first quiz question');
    await page.locator('.quiz-session-panel button').filter({hasText:'暂时离开'}).click();
    await page.waitForFunction(() => document.querySelector('#tb-title')?.textContent.trim() === '趣测馆');
    await page.getByRole('button',{name:'放弃'}).click();
  }
  console.log('Four featured-quiz leave/resume regressions passed.');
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
