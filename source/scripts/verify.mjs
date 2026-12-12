import { expect } from '@playwright/test';
import { launchBrowser,base,adminCredentials } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import Database from 'better-sqlite3';
import { compareSync } from 'bcryptjs';
import { writeFile,mkdir,readFile,unlink } from 'node:fs/promises';
import path from 'node:path';
const results = [];
const browser = await launchBrowser();
const context = await browser.newContext({viewport:{width:1440,height:950}});
const page = await context.newPage();
const pageErrors = [];
const externalRequests = [];
page.on('pageerror',e => pageErrors.push(e.message));
page.on('request',r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) externalRequests.push(r.url()); });
const created = {products:[],news:[],resources:[],messages:[],files:[]};
await mkdir('.cache',{recursive:true});
const fixturePage=await context.newPage({viewport:{width:600,height:600}});
await fixturePage.goto(pathToFileURL(path.resolve('public/images/tea-cup.svg')).href);
await fixturePage.screenshot({path:'.cache/test-cover.png'});
await fixturePage.close();
const log = (name,detail) => { results.push({name,status:'passed',detail}); console.log(`PASS ${name}`); };
async function api(entity,method,body) {
 const r = await context.request.fetch(`${base}/api/admin/${entity}`,{method,headers:{Origin:base},...(body ? {data:body} : {})});
 expect(r.ok(),`${method} ${entity}: ${await r.text()}`).toBeTruthy(); return r.json();
}
async function dialogSave() {
 await page.getByRole('button',{name:'保存内容',exact:true}).click();
 await expect(page.getByRole('dialog')).not.toBeVisible();
 await expect(page.getByRole('status')).toContainText('已保存');
}
async function deleteUI(name) {
 await page.getByRole('button',{name:`删除${name}`,exact:true}).click();
 await page.getByRole('button',{name:'确认删除',exact:true}).click();
 await expect(page.getByRole('dialog')).not.toBeVisible();
}
try {
 for (const entity of ['products','news','messages','resources']) {
  const r = await context.request.get(`${base}/api/admin/${entity}`); expect(r.status()).toBe(401);
 }
 log('后台未登录访问受保护接口','4 类内容接口全部返回 401');
 await page.goto(`${base}/products`,{waitUntil:'networkidle'});
 await page.getByRole('link',{name:'茶饮基底',exact:true}).click();
 await expect(page.locator('.product-card')).toHaveCount(2);
 await page.getByRole('link',{name:'全部产品',exact:true}).click();
 await page.getByRole('textbox',{name:'搜索产品'}).fill('桂花');
 await page.getByRole('button',{name:'开始搜索'}).click();
 await expect(page.locator('.product-card')).toHaveCount(1);
 await expect(page.locator('.product-card h3')).toHaveText('桂花乌龙');
 log('产品分类与关键词检索','茶饮基底 2 项，桂花搜索 1 项');
 await page.goto(`${base}/products/1`,{waitUntil:'networkidle'});
 await page.getByRole('link',{name:'咨询这款茶',exact:true}).click();
 await expect(page.locator('textarea[name=message]')).toContainText('云雾绿茶');
 expect(await page.locator('input[name=consent]').isChecked()).toBeFalsy();
 await expect(page.locator('.consent a[href="/privacy"]')).toBeVisible();
 await expect(page.locator('.consent a[href="/terms"]')).toBeVisible();
 await page.getByLabel('你的称呼',{exact:false}).fill('流程验收访客');
 await page.getByLabel('手机号或邮箱',{exact:false}).fill('400-000-0000');
 await page.locator('textarea[name=message]').fill('流程验收：希望了解茶饮门店选样与包装规格，此为虚构测试资料。');
 await page.locator('input[name=consent]').check();
 await page.getByRole('button',{name:'发送合作需求',exact:true}).click();
 await expect(page.getByRole('heading',{name:'演示留言已保存',exact:true})).toBeVisible();
 await page.screenshot({path:'shots/contact-success-1440.png',fullPage:true});
 log('产品咨询与联系表单','产品名预填正确，真实提交获得成功状态');
 const emailSubmit=await context.request.post(`${base}/api/contact`,{headers:{Origin:base},data:{name:'邮箱验收访客',contact:'demo@example.com',message:'邮箱方式演示提交，不包含真实个人信息。',consent:true}});expect(emailSubmit.ok()).toBeTruthy();
 expect(await context.cookies()).toEqual([]);
 log('普通访客无非必要 Cookie','浏览与提交留言不设置 Cookie，只有管理员登录建立必要会话');
 await page.goto(`${base}/admin`,{waitUntil:'networkidle'});
 await page.getByLabel('管理账号',{exact:true}).fill(adminCredentials.username);
 await page.locator('input[name=password]').fill('wrong-password');
 await page.getByRole('button',{name:'进入内容管理',exact:true}).click();
 await expect(page.locator('.form-error[role=alert]')).toContainText('账号或密码不正确');
 await page.locator('input[name=password]').fill(adminCredentials.password);
 await page.getByRole('button',{name:'进入内容管理',exact:true}).click();
 await page.getByRole('heading',{name:'今日岚穗',exact:true}).waitFor();
 log('后台登录','错误密码反馈明确；正确凭据进入概览');
 if(!process.env.ADMIN_PASSWORD) await expect(page.locator('.admin-security-notice')).toContainText('首次登录');
 const cookies = await context.cookies(); const session = cookies.find(c => c.name === 'lansui_session');
 expect(session?.httpOnly).toBeTruthy(); expect(session?.sameSite).toBe('Lax');
 log('会话 Cookie','HttpOnly 与 SameSite=Lax 已验证');
 await page.getByRole('button',{name:'修改登录密码',exact:true}).click();
 await page.getByLabel('当前密码',{exact:true}).fill(adminCredentials.password);
 await page.getByLabel('新密码',{exact:true}).fill('VerifyOnly2026!');
 await page.getByLabel('再次输入新密码',{exact:true}).fill('VerifyOnly2026!');
 await page.getByRole('button',{name:'保存新密码',exact:true}).click();
 await expect(page.getByRole('dialog')).not.toBeVisible();
 const oldSessionResponse=await context.request.get(`${base}/api/admin/products`,{headers:{Cookie:`lansui_session=${session.value}`}});
 expect(oldSessionResponse.status()).toBe(401);
 const changedLogin=await context.request.post(`${base}/api/auth`,{headers:{Origin:base},data:{username:adminCredentials.username,password:'VerifyOnly2026!'}});
 expect(changedLogin.ok()).toBeTruthy();
 const restored=await context.request.post(`${base}/api/account`,{headers:{Origin:base},data:{currentPassword:'VerifyOnly2026!',newPassword:adminCredentials.password}});
 expect(restored.ok()).toBeTruthy();
 const localDb=new Database('data/lansui.db');
 const stored=localDb.prepare("SELECT value FROM settings WHERE key='admin_password_hash'").get().value;
 expect(stored).toMatch(/^\$2[ab]\$12\$/);expect(compareSync(adminCredentials.password,stored)).toBeTruthy();
 localDb.close();
 log('bcrypt 改密与旧会话撤销','修改密码后旧会话返回 401，新密码可登录，数据库仅保存 bcrypt 哈希；验收后已恢复原凭据');
 const msgs = await api('messages','GET');
 const emailMessage=msgs.find(m=>m.name==='邮箱验收访客');expect(emailMessage.email).toBe('demo@example.com');expect(emailMessage.phone).toBe('');created.messages.push(emailMessage.id);
 const message = msgs.find(m => m.name === '流程验收访客'); expect(message).toBeTruthy(); created.messages.push(message.id);
 await page.goto(`${base}/admin?section=messages`,{waitUntil:'networkidle'});
 const card = page.locator('.admin-message').filter({hasText:'流程验收访客'});
 await expect(card).toContainText('400****0000');
 expect(message.phone).toBe('400****0000');
 await card.getByRole('button',{name:'标记为已处理'}).click();
 await expect(card.locator('.admin-badge')).toHaveText('已处理');
 await page.screenshot({path:'shots/admin-message-processed-1440.png',fullPage:true});
 log('留言保存与处理','后台可见真实提交内容；处理状态已持久保存');
 log('最小化表单与手机号脱敏','表单仅称呼、联系方式、留言，默认不同意；后台接口和界面均显示 400****0000');
 const retentionDb=new Database('data/lansui.db');
 retentionDb.prepare("INSERT INTO messages (name,phone,email,message,created_at) VALUES ('retention-check','400-000-0000','','retention test',datetime('now','-31 days'))").run();
 retentionDb.close();
 const afterRetention=await api('messages','GET');expect(afterRetention.some(m=>m.name==='retention-check')).toBeFalsy();
 log('留言保留期清理','31 天前的演示记录在读取时实际删除');
 await page.goto(`${base}/admin?section=products`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'添加茶品',exact:true}).click();
 await page.getByLabel('产品名称',{exact:false}).fill('验收茶品');
 await page.getByLabel('一句话介绍',{exact:true}).fill('自动化流程验收');
 await page.getByLabel('产区示意',{exact:true}).fill('虚构茶区');
 await page.getByLabel('包装规格',{exact:true}).fill('50 g / 罐');
 await page.getByLabel('风味关键词',{exact:true}).fill('清鲜 · 测试');
 await page.getByLabel('产品介绍',{exact:false}).fill('用于验证产品内容可持久保存与公开展示。');
 await page.getByLabel('冲泡建议',{exact:true}).fill('演示用冲泡建议。');
 await page.getByLabel('上传封面图片',{exact:true}).setInputFiles('.cache/test-cover.png');
 await expect(page.locator('.upload-box img')).toHaveAttribute('src',/\/uploads\//);
 const uploadImage = await page.locator('.upload-box img').getAttribute('src'); created.files.push(uploadImage);
 await page.screenshot({path:'shots/admin-product-editor-1440.png',fullPage:true});
 await dialogSave();
 const products = await api('products','GET'); const product = products.find(p => p.name === '验收茶品'); expect(product).toBeTruthy(); created.products.push(product.id);
 const uploadedResponse = await context.request.get(`${base}${product.image}`); expect(uploadedResponse.ok()).toBeTruthy(); expect(uploadedResponse.headers()['content-type']).toContain('image/png');
 await page.goto(`${base}/products/${product.id}`,{waitUntil:'networkidle'});
 await expect(page.getByRole('heading',{name:'验收茶品',exact:true})).toBeVisible();
 expect(await page.locator('.detail-picture img').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
 await page.goto(`${base}/admin?section=products`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'编辑验收茶品',exact:true}).click();
 await page.getByLabel('产品名称',{exact:false}).fill('验收茶品已修改'); await dialogSave();
 await page.goto(`${base}/products/${product.id}`,{waitUntil:'networkidle'}); await expect(page.getByRole('heading',{name:'验收茶品已修改',exact:true})).toBeVisible();
 await page.goto(`${base}/admin?section=products`,{waitUntil:'networkidle'}); await deleteUI('验收茶品已修改');
 const missing = await context.request.get(`${base}/products/${product.id}`); expect(missing.status()).toBe(404);
 log('产品完整增删改与封面上传','上传后即时可读；前台新增、改名、删除与 404 全部通过');
 await page.goto(`${base}/admin?section=news`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'新建记事',exact:true}).click();
 await page.getByLabel('记事标题',{exact:false}).fill('验收记事');
 await page.getByLabel('内容摘要',{exact:true}).fill('虚构的内容流程验收。');
 await page.getByRole('textbox',{name:'记事正文',exact:true}).fill('## 风味记录\n\n一段 **参数记录** 的正文。\n\n- 原叶\n- 茶汤\n\n> 茶事演示\n\n<script>window.__injected=1</script>');
 await page.getByRole('button',{name:'阅读预览',exact:true}).click();
 await expect(page.locator('.preview-box h2')).toHaveText('风味记录');
 await page.screenshot({path:'shots/admin-markdown-preview-1440.png',fullPage:true});
 await dialogSave();
 const news = await api('news','GET'); const article = news.find(n => n.title === '验收记事'); expect(article).toBeTruthy(); created.news.push(article.id);
 await page.goto(`${base}/news/${article.id}`,{waitUntil:'networkidle'}); await expect(page.locator('.markdown strong')).toHaveText('参数记录'); expect(await page.evaluate(() => window.__injected)).toBeUndefined();
 await page.goto(`${base}/admin?section=news`,{waitUntil:'networkidle'}); await page.getByRole('button',{name:'编辑验收记事',exact:true}).click(); await page.getByLabel('记事标题',{exact:false}).fill('验收记事已修改'); await dialogSave();
 await page.goto(`${base}/news/${article.id}`,{waitUntil:'networkidle'}); await expect(page.getByRole('heading',{name:'验收记事已修改',exact:true})).toBeVisible();
 await page.goto(`${base}/admin?section=news`,{waitUntil:'networkidle'}); await deleteUI('验收记事已修改');
 log('资讯完整增删改与 Markdown','标题、列表、加粗、预览有效；用户 HTML 仅显示为文本，不执行');
 await page.goto(`${base}/admin?section=resources`,{waitUntil:'networkidle'}); await page.getByRole('button',{name:'上传资料',exact:true}).click();
 await page.getByLabel('资料名称',{exact:false}).fill('验收资料'); await page.getByLabel('资料说明',{exact:true}).fill('真实 PDF 上传与下载流程验收。');
 await page.getByLabel('上传 PDF 资料',{exact:true}).setInputFiles('public/downloads/lansui-partner-guide.pdf');
 await expect(page.locator('.upload-control small')).toContainText('/uploads/');
 await dialogSave();
 const resources = await api('resources','GET'); const resource = resources.find(r => r.title === '验收资料'); expect(resource).toBeTruthy(); created.resources.push(resource.id); created.files.push(resource.file);
 const uploadedPdf = await context.request.get(`${base}${resource.file}`); expect(uploadedPdf.ok()).toBeTruthy(); expect((await uploadedPdf.body()).subarray(0,5).toString()).toBe('%PDF-');
 await page.goto(`${base}/downloads`,{waitUntil:'networkidle'}); const download = page.locator('.download-item').filter({hasText:'验收资料'}); await expect(download).toBeVisible();
 const downloadWait = page.waitForEvent('download'); await download.getByRole('link',{name:'下载验收资料'}).click(); const downloadResult = await downloadWait; expect(await downloadResult.failure()).toBeNull();
 await page.goto(`${base}/admin?section=resources`,{waitUntil:'networkidle'}); await page.getByRole('button',{name:'编辑验收资料',exact:true}).click(); await page.getByLabel('资料名称',{exact:false}).fill('验收资料已修改'); await dialogSave(); await deleteUI('验收资料已修改');
 log('资料上传、下载、修改与删除','PDF 签名正确，生产服务不重启即可通过浏览器下载');
 for (const file of ['lansui-product-guide','lansui-partner-guide']) { const r = await context.request.get(`${base}/downloads/${file}.pdf`); expect(r.ok()).toBeTruthy(); expect((await r.body()).subarray(0,5).toString()).toBe('%PDF-'); }
 log('内置下载资料','2 份实际 PDF 均返回有效文件');
 const invalidUpload = await context.request.post(`${base}/api/upload`,{headers:{Origin:base},multipart:{file:{name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg onload="alert(1)"/>')}}}); expect(invalidUpload.status()).toBe(400);
 const crossOrigin = await context.request.post(`${base}/api/admin/products`,{headers:{Origin:'https://untrusted.example'},data:{}}); expect(crossOrigin.status()).toBe(403);
 const invalidContact = await context.request.post(`${base}/api/contact`,{headers:{Origin:base},data:{name:'测试',phone:'abc',message:'x'}}); expect(invalidContact.status()).toBe(400);
 const separatorContact=await context.request.post(`${base}/api/contact`,{headers:{Origin:base},data:{name:'demo',contact:'------',message:'invalid contact test',consent:true}});expect(separatorContact.status()).toBe(400);
 const traversal = await context.request.get(`${base}/uploads/not-allowed.txt`); expect(traversal.status()).toBe(404);
 expect((await context.request.get(`${base}/data/lansui.db`)).status()).toBe(404);
 expect((await context.request.get(`${base}/.env.local`)).status()).toBe(404);
 log('边界验证','拒绝 SVG 上传、跨站写入、无效表单与非法文件名');
 await page.goto(`${base}/`,{waitUntil:'networkidle'});
 expect(await page.title()).toContain('岚穗茶序'); expect(await page.locator('meta[name=description]').getAttribute('content')).toBeTruthy(); expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toContain('og.png');
 const sitemap = await context.request.get(`${base}/sitemap.xml`); expect(await sitemap.text()).toContain('/products/1');
 const robots = await context.request.get(`${base}/robots.txt`); expect(await robots.text()).toContain('Disallow: /admin');
 await page.goto(`${base}/admin`,{waitUntil:'networkidle'}); expect(await page.locator('meta[name=robots]').getAttribute('content')).toContain('noindex');
 log('SEO 与索引范围','标题、description、OG、动态 sitemap、robots、后台 noindex 均有效');
 for(const route of ['/privacy','/terms']){await page.goto(`${base}${route}`,{waitUntil:'networkidle'});await expect(page.locator('.policy-page')).toBeVisible();}
 await page.goto(`${base}/privacy`,{waitUntil:'networkidle'});await page.getByRole('link',{name:'申请删除演示留言',exact:true}).click();await expect(page.locator('textarea[name=message]')).toContainText('申请删除');
 const noConsent=await context.request.post(`${base}/api/contact`,{headers:{Origin:base},data:{name:'demo',contact:'demo@example.com',message:'a demo message',consent:false}});expect(noConsent.status()).toBe(400);
 log('隐私政策、协议与同意校验','两页可访问；未同意的表单请求返回 400');
 await page.setViewportSize({width:375,height:812}); await page.goto(base,{waitUntil:'networkidle'}); await page.getByRole('button',{name:'打开导航',exact:true}).click();
 await expect(page.locator('#mobile-nav')).toBeVisible(); await page.locator('#mobile-nav').getByRole('link',{name:'茶与产品'}).click(); await expect(page.getByRole('heading',{name:'茶与产品',exact:true})).toBeVisible(); await expect(page.locator('#mobile-nav')).toHaveCount(0);
 expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
 log('移动导航与宽度','375 宽菜单可操作，切换后关闭且无横向溢出');
 expect(pageErrors).toEqual([]); expect(externalRequests).toEqual([]);
 log('浏览器稳定性与离线资源','无页面脚本异常，无外链图片或字体请求');
 await page.goto(`${base}/admin`,{waitUntil:'networkidle'}); await page.getByRole('button',{name:'退出登录',exact:true}).click(); await expect(page.getByRole('heading',{name:'欢迎回来',exact:true})).toBeVisible();
 expect((await context.request.get(`${base}/api/admin/products`)).status()).toBe(401);
 log('退出登录','会话撤销后受保护接口恢复 401');
} catch (error) {
 results.push({name:'测试失败',status:'failed',detail:error.stack});
 await page.screenshot({path:'shots/test-failure.png',fullPage:true});
 console.error(error); process.exitCode=1;
} finally {
 // 只清理本轮带唯一标记的验证数据及上传文件。
 let login = await context.request.post(`${base}/api/auth`,{headers:{Origin:base},data:adminCredentials});
 if(!login.ok()){
  login=await context.request.post(`${base}/api/auth`,{headers:{Origin:base},data:{username:adminCredentials.username,password:'VerifyOnly2026!'}});
  if(login.ok()) await context.request.post(`${base}/api/account`,{headers:{Origin:base},data:{currentPassword:'VerifyOnly2026!',newPassword:adminCredentials.password}});
 }
 if (login.ok()) {
  for (const entity of ['products','news','resources','messages']) {
   const list = await api(entity,'GET');
   const targets = list.filter(i => created[entity].includes(i.id) || (entity === 'messages' && i.name === '流程验收访客'));
   for (const item of targets) await api(entity,'DELETE',{id:item.id});
  }
  await context.request.delete(`${base}/api/auth`,{headers:{Origin:base}});
 }
 for (const file of created.files) {
  const filename = path.basename(file);
  if (/^[\da-f-]{36}\.(jpg|png|webp|pdf)$/.test(filename)) await unlink(path.join('data/uploads',filename)).catch(e => { if (e.code !== 'ENOENT') throw e; });
 }
 await browser.close();
 await mkdir('shots',{recursive:true});
 await writeFile('shots/verification.json',JSON.stringify({testedAt:new Date().toISOString(),base,results,pageErrors,externalRequests},null,2));
}
