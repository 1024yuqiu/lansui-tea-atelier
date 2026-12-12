import { launchBrowser,base,adminCredentials } from './browser.mjs';
import { mkdir,writeFile } from 'node:fs/promises';
import { inspectVisuals } from './visual-check.mjs';
const round = process.argv[2] || 'final';
const reduced = process.argv.includes('--reduced-motion');
const browser = await launchBrowser();
await mkdir(`shots/${round}`,{recursive:true});
const findings = [];
const readability = [];
// 完整滚动触发真实的一次性揭示，再回到顶部截取已展开的全页。
async function screenshot(page,options) {
 await page.evaluate(async () => {
  if(document.getElementById('main') && !document.querySelector('dialog[open]')) {
   for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*.7) {
    window.scrollTo({top:y,behavior:'instant'});
    await new Promise(resolve => setTimeout(resolve,80));
   }
   window.scrollTo({top:0,behavior:'instant'});
  }
 });
 await page.waitForTimeout(reduced ? 50 : 800);
 await page.screenshot(options);
}
for (const width of reduced ? [375] : [1440,375]) {
 const page = await browser.newPage({viewport:{width,height:950},deviceScaleFactor:1,reducedMotion:reduced ? 'reduce' : 'no-preference'});
 page.on('pageerror',e => findings.push({width,error:e.message}));
 const routes = [['home','/'],['products','/products'],['product-detail','/products/1'],['news','/news'],['article','/news/1'],['about','/about'],['contact','/contact'],['downloads','/downloads'],['privacy','/privacy'],['terms','/terms'],['login','/admin'],['not-found','/missing-page']];
 for(const id of [2,3,4,5,6]) routes.push([`product-detail-${id}`,`/products/${id}`]);
 for(const id of [2,3]) routes.push([`article-${id}`,`/news/${id}`]);
 for (const [name,route] of routes) {
  const response = await page.goto(`${base}${route}`,{waitUntil:'networkidle'});
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => { for (const img of document.images) img.loading='eager'; await Promise.all([...document.images].map(img => img.decode().catch(() => {}))); });
  await screenshot(page,{path:`shots/${round}/${name}-${width}.png`,fullPage:true});
  const issues = await page.evaluate(() => ({overflow:document.documentElement.scrollWidth > innerWidth,broken:[...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src)}));
  findings.push({route,width,status:response.status(),expectedStatus:name==='not-found'?404:200,...issues});
  readability.push({route,width,...await inspectVisuals(page)});
 }
 if (width === 375) {
  await page.goto(base,{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'打开导航',exact:true}).click();
  await screenshot(page,{path:`shots/${round}/mobile-menu-375.png`,fullPage:false});
  readability.push({route:'mobile-menu',width,...await inspectVisuals(page)});
 }
 await page.goto(`${base}/admin`,{waitUntil:'networkidle'});
 await page.getByLabel('管理账号',{exact:true}).fill(adminCredentials.username);
 await page.locator('input[name=password]').fill(adminCredentials.password);
 await page.getByRole('button',{name:'进入内容管理',exact:true}).click();
 await page.getByRole('heading',{name:'今日岚穗',exact:true}).waitFor();
 await page.waitForLoadState('networkidle');
 for (const section of ['overview','products','news','messages','resources']) {
  await page.goto(`${base}/admin${section === 'overview' ? '' : `?section=${section}`}`,{waitUntil:'networkidle'});
  await screenshot(page,{path:`shots/${round}/admin-${section}-${width}.png`,fullPage:true});
  findings.push({section,width,overflow:await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)});
  readability.push({route:`admin-${section}`,width,...await inspectVisuals(page)});
 }
 await page.goto(`${base}/admin?section=products`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'编辑云雾绿茶',exact:true}).click();
 await page.getByRole('dialog').waitFor();
 await screenshot(page,{path:`shots/${round}/admin-product-editor-${width}.png`,fullPage:false});
 readability.push({route:'admin-product-editor',width,...await inspectVisuals(page)});
 await page.getByRole('button',{name:'关闭编辑',exact:true}).click();
 await page.goto(`${base}/admin?section=news`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'新建记事',exact:true}).click();
 await page.getByRole('textbox',{name:'记事正文',exact:true}).fill('## 云雾绿茶冲泡记录\n\n茶水比 1:50，水温 80–85℃，浸泡 2 分钟。\n\n- 100 g / 罐\n- 虚构产品演示');
 await page.getByRole('button',{name:'阅读预览',exact:true}).click();
 await screenshot(page,{path:`shots/${round}/admin-news-editor-${width}.png`,fullPage:false});
 readability.push({route:'admin-news-editor',width,...await inspectVisuals(page)});
 await page.getByRole('button',{name:'关闭编辑',exact:true}).click();
 await page.goto(`${base}/admin?section=resources`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'上传资料',exact:true}).click();
 await page.getByRole('dialog').waitFor();
 await screenshot(page,{path:`shots/${round}/admin-resource-editor-${width}.png`,fullPage:false});
 readability.push({route:'admin-resource-editor',width,...await inspectVisuals(page)});
 await page.getByRole('button',{name:'关闭编辑',exact:true}).click();
 await page.getByRole('button',{name:'修改登录密码',exact:true}).click();
 await screenshot(page,{path:`shots/${round}/admin-password-${width}.png`,fullPage:false});
 readability.push({route:'admin-password',width,...await inspectVisuals(page)});
 await page.getByRole('button',{name:'关闭编辑',exact:true}).click();
 await page.getByRole('button',{name:'退出登录',exact:true}).click();
 await page.close();
}
await browser.close();
await writeFile(`shots/${round}/findings.json`,JSON.stringify(findings,null,2));
await writeFile(`shots/${round}/readability.json`,JSON.stringify(readability,null,2));
const failures = findings.filter(f=>f.error || f.overflow || f.broken?.length || (f.status && f.status!==(f.expectedStatus || 200)));
for(const item of readability)for(const issue of item.issues)failures.push({route:item.route,width:item.width,...issue});
console.log(JSON.stringify(failures,null,2));
if (failures.length) process.exitCode = 1;
console.log(`Captured ${round} ${reduced ? 'reduced-motion mobile' : 'desktop and mobile'} screenshots.`);
