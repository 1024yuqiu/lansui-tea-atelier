import { launchBrowser, base } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { fontCSS } from './fonts.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const assetBase=pathToFileURL(path.resolve('public')+path.sep).href.replace(/\/$/,'');
const browser = await launchBrowser();
const page = await browser.newPage({viewport:{width:794,height:1123}});
await mkdir('.cache',{recursive:true});
writeFileSync('.cache/print-base.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>本地打印页</title><body></body></html>');
await page.goto(pathToFileURL(path.resolve('.cache/print-base.html')).href);
const style = `<style>${fontCSS}@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#294638;font-family:'Noto Serif SC',serif;background:#f6f6ef;font-size:13px;line-height:1.9}.page{width:210mm;height:297mm;padding:23mm 22mm;page-break-after:always;position:relative;overflow:hidden}.page:last-child{page-break-after:auto}header{font-size:15px;border-bottom:1px solid #cdd5be;padding-bottom:15px;letter-spacing:3px}h1{font-family:'Noto Serif SC',serif;font-weight:400;font-size:36px;line-height:1.7;margin:42px 0 15px}h2{font-family:'Noto Serif SC',serif;font-size:26px;font-weight:400;margin:35px 0 20px}h3{font-size:16px;font-weight:500;margin:18px 0 6px}p{color:#526047;margin:10px 0;max-width:38em}.cover-img{width:100%;height:85mm;object-fit:cover;margin-top:25px;border-radius:50px 0 0 0;filter:saturate(.6)}footer{position:absolute;left:22mm;right:22mm;bottom:15mm;display:flex;justify-content:space-between;border-top:1px solid #d4dbc7;padding-top:12px;font-size:9px;color:#526047}.small{font-size:11px}.products{display:grid;grid-template-columns:1fr 1fr;gap:25px}.product img{height:62mm;width:100%;object-fit:contain;background:#e5e9db}.product p{font-size:11px}.box{background:#e8ebdd;padding:22px;margin:25px 0}.row{display:grid;grid-template-columns:110px 1fr;border-bottom:1px solid #d4dbc7;padding:16px 0;gap:18px}.row b{font-weight:500}.row span{color:#526047}.step{display:grid;grid-template-columns:45px 1fr;gap:15px;padding:20px 0;border-bottom:1px solid #d4dbc7}.step strong{font-family:'Noto Serif SC',serif;font-size:27px;font-weight:400;color:#526047}.step h3{margin:0}.step p{font-size:12px}.notice{font-size:10px;color:#526047;margin-top:30px}</style>`;
const footer = (i,total) => `<footer><span>本站为作品集演示，品牌、产品与数据均为虚构，与任何真实企业无关。</span><span>${i} / ${total}</span></footer>`;
const productPages = [
 `<h1>原叶茶与茶饮基底<br>产品与风味手册</h1><p>岚穗茶序 · 产品与风味手册</p><img class="cover-img" src="${assetBase}/images/tea-mountains.svg"><div class="box"><h3>原叶茶 / 茶饮基底 / 企业茶礼</h3><p class="small">从认识风味开始，寻找适合日常品饮与商业场景的一款茶。</p></div><p class="notice">本手册为企业官网作品集的配套演示资料，不构成真实产品、产地或供货承诺。图片为氛围示意。</p>`,
 `<h2>四款常备茶</h2><p>罐装茶与独立茶包的规格、风味及冲泡建议（虚构演示）。</p><div class="products">${[['green','云雾绿茶','清鲜 / 豆香 / 回甘','100 g / 罐，建议 80-85℃ 水温'],['oolong','桂花乌龙','花香 / 醇和 / 甘润','80 g / 罐，建议 90℃ 水温'],['black','山野红茶','蜜香 / 温润 / 绵长','100 g / 罐，建议 90-95℃ 水温'],['cold','日常冷泡茶','轻盈 / 清爽 / 便捷','5 g × 12 袋，冷藏浸泡 4-6 小时']].map(([image,name,flavor,description]) => `<div class="product"><img src="${assetBase}/images/product-${image}.svg"><h3>${name}</h3><p>${flavor}<br>${description}</p></div>`).join('')}</div>`,
 `<h2>门店、办公与茶礼应用</h2><div class="row"><b>茶饮门店</b><span>根据清饮、鲜奶茶与果茶场景，沟通茶感、香气与萃取方式，先选样再测试。</span></div><div class="row"><b>企业采购</b><span>围绕办公室、会议与接待场景，讨论规格、预算、数量与交付周期。</span></div><div class="row"><b>企业礼赠</b><span>结合送礼对象与使用场景，整理茶款组合、包装与定制信息。</span></div><h2>咨询前需要的信息</h2><p>沟通前，可以先整理：使用场景、预计数量、风味偏好、预算范围、期望交付时间。对具体风味还没有想法，也可以先从日常饮茶习惯聊起。</p><div class="box"><h3>通过官网联系页开始</h3><p>填写合作想法，体验从前台咨询到后台留言管理的完整流程。无需注册，不提供真实交易。</p></div><p class="notice">网站与本资料均为虚构品牌演示。请勿提交真实敏感资料。所有冲泡参数仅为演示建议，可依个人口味调整。</p>`,
];
const partnerPages = [
 `<h1>选样、规格与交期<br>合作需求沟通清单</h1><p>岚穗茶序 · 企业合作需求沟通清单</p><div class="box"><h3>不用一次准备完所有答案</h3><p class="small">先明确使用场景，再逐步讨论风味与交付。这份清单帮助你把需求整理得更清楚。</p></div>${[['使用场景','茶饮门店 / 办公室 / 接待 / 企业礼赠'],['风味方向','清鲜 / 花香 / 蜜香 / 茶感明显 / 口感柔和'],['数量与预算','预计采购量、单份预算与补货频率'],['交付安排','期望收货日期、地区及包装要求'],['定制需求','品牌标识、外盒文案、规格与组合方式']].map(([name,value]) => `<div class="row"><b>${name}</b><span>${value}</span></div>`).join('')}<p class="notice">本资料为虚构品牌作品集演示，非真实报价、合同或供货承诺。</p>`,
 `<h2>一次合作沟通，可以这样开始。</h2>${[['1','整理需求','用几句话说明业务场景、预算范围与预计交付时间。'],['2','讨论选样','先明确风味，再确认适合测试的茶款与规格。'],['3','记录测试','整理茶水比、水温、设备与出杯表现，减少沟通偏差。'],['4','确认方案','在真实业务中应书面确认规格、价格、交付及售后约定。本演示不提供交易。']].map(([n,title,text]) => `<div class="step"><strong>${n}</strong><div><h3>${title}</h3><p>${text}</p></div></div>`).join('')}<div class="box"><h3>在联系页提交演示需求</h3><p>在官网的“联系与合作”页面填写一条演示需求，即可体验留言如何进入后台并被标记为已处理。</p></div><p class="notice">演示资料，品牌与数据均为虚构。填写表单时请使用虚构测试资料，不要上传真实客户或敏感信息。</p>`,
];
await mkdir('shots/pdfs',{recursive:true});
for (const [name,pages] of [['lansui-product-guide',productPages],['lansui-partner-guide',partnerPages]]) {
  await page.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">${style}</head><body>${pages.map((content,i) => `<section class="page"><header>岚穗茶序 <span style="font-size:9px;float:right;letter-spacing:1px">Lansui Tea Atelier</span></header>${content}${footer(i+1,pages.length)}</section>`).join('')}</body></html>`);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await page.evaluate(()=>document.fonts.ready);
  await page.pdf({path:`public/downloads/${name}.pdf`,printBackground:true,preferCSSPageSize:true});
  console.log(`${name}.pdf: ${pages.length} designed pages`);
}
await browser.close();
