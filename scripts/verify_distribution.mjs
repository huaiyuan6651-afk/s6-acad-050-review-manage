// 条形图数字与 mock 数据一致性校验脚本
// 从页面 window.__reviewManage 取原始评价数据，独立重算分布/均分/总数，
// 再与页面顶部统计组件渲染出的 DOM 数字逐项比对。
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const BASE = 'http://127.0.0.1:5183';

function recompute(reviews) {
  const distribution = [0, 0, 0, 0, 0];
  let sum = 0;
  for (const r of reviews) {
    distribution[r.overall - 1] += 1;
    sum += r.overall;
  }
  return { total: reviews.length, avg: reviews.length ? Math.round((sum / reviews.length) * 10) / 10 : 0, distribution };
}

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__reviewManage && window.__reviewManage.reviews.length > 0);

  const snapshot = await page.evaluate(() => ({
    reviews: window.__reviewManage.reviews,
    stats: window.__reviewManage.stats,
    pendingCount: window.__reviewManage.pendingCount,
  }));

  const expected = recompute(snapshot.reviews);
  const rendered = snapshot.stats;

  const failures = [];
  const eq = (name, a, b) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) failures.push(`${name}: 页面=${JSON.stringify(a)} 重算=${JSON.stringify(b)}`);
  };

  eq('评价数', rendered.total, expected.total);
  eq('均分', rendered.avg, expected.avg);
  eq('星级分布', rendered.distribution, expected.distribution);
  eq('待审核数', snapshot.pendingCount, snapshot.reviews.filter((r) => r.status === 'pending').length);

  // DOM 数字比对：条形图每行的计数
  const domCounts = await page.$$eval('.bar-count', (els) =>
    els.map((el) => ({ star: Number(el.getAttribute('data-star')), text: el.textContent.trim() })),
  );
  for (const { star, text } of domCounts) {
    const expectCount = expected.distribution[star - 1];
    if (Number(text) !== expectCount) failures.push(`条形图 ${star} 星 DOM 显示 ${text}，mock 重算应为 ${expectCount}`);
  }

  // 评价总数与列表卡片数量一致
  const cardCount = (await page.$$('.review-card')).length;
  if (cardCount !== expected.total) failures.push(`列表卡片数 ${cardCount} 与评价总数 ${expected.total} 不一致`);

  await browser.close();

  console.log('mock 原始数据重算结果：');
  console.log(`  评价数 ${expected.total}，均分 ${expected.avg}`);
  console.log(`  5星=${expected.distribution[4]} 4星=${expected.distribution[3]} 3星=${expected.distribution[2]} 2星=${expected.distribution[1]} 1星=${expected.distribution[0]}`);
  if (failures.length) {
    console.error('校验失败：');
    for (const f of failures) console.error(' - ' + f);
    process.exit(1);
  }
  console.log('校验通过：条形图数字与 mock 数据一致，角标数量与待审核条数一致。');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
