// 验收截图脚本：连接本地 dev server 自动生成 7 张验收截图
// 运行前提：npm run dev（127.0.0.1:5183），浏览器内核使用系统 Edge（channel: msedge）
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'screenshots');
const BASE = 'http://127.0.0.1:5183';

mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitReady(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__reviewManage && window.__reviewManage.reviews.length > 0);
  await page.waitForSelector('.review-card');
  await sleep(300);
}

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2,
    locale: 'zh-CN',
  });
  const page = await context.newPage();

  // ---- 1. star-distribution.png：初始状态（全部评价，无筛选），截取首屏含统计条形图 ----
  await waitReady(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);
  await page.screenshot({ path: join(OUT, 'star-distribution.png') });
  console.log('saved star-distribution.png');

  // ---- 2. pending-badge.png：待审核页签角标 ----
  const badgeCount = await page.evaluate(() => window.__reviewManage.pendingCount);
  if (!(badgeCount > 0)) throw new Error(`待审核数量为 ${badgeCount}，无法截取角标`);
  await page.locator('.status-tabs').screenshot({ path: join(OUT, 'pending-badge.png') });
  console.log(`saved pending-badge.png（角标数量 ${badgeCount}）`);

  // ---- 3. hide-action.png：隐藏操作（弹窗选原因 → 确认 → 卡片变为已隐藏） ----
  const firstCard = page.locator('.review-card').first();
  await firstCard.locator('button:has-text("隐藏")').first().click();
  await page.waitForSelector('.t-dialog:visible');
  await page.locator('.t-radio:has-text("广告")').first().click();
  await page.locator('.t-dialog textarea').fill('验收测试：该评价内容为广告引流信息');
  await page.screenshot({ path: join(OUT, 'hide-dialog.png') });
  await page.locator('.t-dialog button:has-text("确认隐藏")').click();
  await page.waitForSelector('.t-message:has-text("评价已隐藏")');
  await sleep(400);
  await page.screenshot({ path: join(OUT, 'hide-action.png') });
  console.log('saved hide-action.png');
  await sleep(2500); // 等消息提示消失，避免影响后续截图

  // ---- 4. restore-action.png：切到已隐藏页签，恢复展示一条 ----
  await page.locator('.status-tabs .t-tabs__nav-item:has-text("已隐藏")').click();
  await page.waitForSelector('.review-card');
  await sleep(300);
  const hiddenCard = page.locator('.review-card').first();
  const hiddenTitle = await hiddenCard.locator('.card-course-line').textContent();
  await hiddenCard.locator('button:has-text("恢复展示")').click();
  await page.waitForSelector('.t-popconfirm:visible');
  await page.locator('.t-popconfirm .t-button--theme-primary').first().click();
  await page.waitForSelector('.t-message:has-text("评价已恢复展示")');
  await sleep(400);
  await page.screenshot({ path: join(OUT, 'restore-action.png') });
  console.log(`saved restore-action.png（已恢复：${hiddenTitle.trim()}）`);
  await sleep(2500);

  // ---- 5. reply-action.png：回复一条尚无回复的评价 ----
  await page.locator('.status-tabs .t-tabs__nav-item:has-text("展示中")').click();
  await page.waitForSelector('.review-card');
  const replyCard = page
    .locator('.review-card', { hasNot: page.locator('.reply-block') })
    .filter({ has: page.locator('button:has-text("回复")') })
    .first();
  const replyTitle = await replyCard.locator('.card-course-line').textContent();
  await replyCard.locator('button:has-text("回复")').first().click();
  await page.waitForSelector('.t-dialog:visible');
  const replyText = '感谢您的反馈，本期课程资料包与回放已同步到资料区，祝学习顺利。';
  const visibleDialog = page.locator('.t-dialog:visible').first();
  await visibleDialog.locator('textarea').fill(replyText);
  await page.screenshot({ path: join(OUT, 'reply-dialog.png') });
  await visibleDialog.locator('button:has-text("发布回复")').click();
  await page.waitForSelector('.t-message:has-text("回复已保存")');
  await sleep(400);
  await page.screenshot({ path: join(OUT, 'reply-action.png') });
  console.log(`saved reply-action.png（已回复：${replyTitle.trim()}）`);

  await browser.close();
  console.log('全部截图完成');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
