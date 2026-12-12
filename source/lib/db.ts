import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { Product, News, Resource, Message } from './types';

mkdirSync(path.join(process.cwd(), 'data'), { recursive: true });
const globalDb = globalThis as typeof globalThis & { lansuiDb?: Database.Database; lansuiRetentionTimer?: ReturnType<typeof setInterval> };
const db = globalDb.lansuiDb || new Database(path.join(process.cwd(), 'data', 'lansui.db'), { timeout: 10000 });
globalDb.lansuiDb = db;
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');
db.exec(`
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, subtitle TEXT NOT NULL DEFAULT '', category TEXT NOT NULL, origin TEXT NOT NULL DEFAULT '', spec TEXT NOT NULL DEFAULT '', flavor TEXT NOT NULL DEFAULT '', description TEXT NOT NULL, brewing TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', color TEXT NOT NULL DEFAULT '#dce2cf', featured INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS news (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, category TEXT NOT NULL, summary TEXT NOT NULL DEFAULT '', content TEXT NOT NULL, image TEXT NOT NULL DEFAULT '', published_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS resources (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', file TEXT NOT NULL, size TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', interest TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, status TEXT NOT NULL DEFAULT '待跟进', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS login_attempts (ip TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0, reset_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

db.transaction(() => {
    if (db.prepare("SELECT key FROM settings WHERE key = 'seeded'").get()) return;
    const insertProduct = db.prepare('INSERT INTO products (name,subtitle,category,origin,spec,flavor,description,brewing,image,color,featured) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    const products = [
      ['云雾绿茶','80–85℃ · 茶水比 1:50','原叶茶','浙江 · 高山茶区（虚构设定）','100 g / 罐','清鲜 · 豆香 · 回甘','嫩芽舒展，茶汤清亮。以温和的杀青与揉捻保留原叶的鲜爽，适合作为清晨的一杯茶。\n\n本款为岚穗茶序的虚构演示产品，包装与产区信息用于呈现企业官网的内容组织方式。','建议茶水比 1:50，80–85℃ 水温，浸泡 2 分钟。可依个人口味调整。','/images/product-green.svg','#dce2cf',1],
      ['桂花乌龙','90℃ · 茶水比 1:40','原叶茶','福建 · 乌龙茶区（虚构设定）','80 g / 罐','花香 · 醇和 · 甘润','乌龙的醇和茶底，遇见桂花的轻盈香气。不刻意浓烈，让花与茶各有余地。热泡香气舒展，冷泡则更清甜。','建议茶水比 1:40，90℃ 水温，浸泡 2–3 分钟。','/images/product-oolong.svg','#e8dfc7',1],
      ['山野红茶','90–95℃ · 茶水比 1:50','原叶茶','云南 · 大叶种茶区（虚构设定）','100 g / 罐','蜜香 · 温润 · 绵长','适度发酵带来柔和的蜜香与琥珀色茶汤。纯饮温润，与牛奶相融也能保留茶的骨架，适合日常与轻餐搭配。','建议茶水比 1:50，90–95℃ 水温，浸泡 3 分钟。','/images/product-black.svg','#e3d4c7',1],
      ['日常冷泡茶','每袋 350 mL · 冷藏 4–6 小时','茶饮基底','拼配 · 定制系列（虚构设定）','5 g × 12 袋','轻盈 · 清爽 · 便捷','以适合低温萃取的原叶配比，照顾忙碌的日常。独立茶包便于办公室与旅途携带，也可作为门店冷泡茶的选品参考。','每袋加入 350 mL 饮用水，冷藏浸泡 4–6 小时；请冷藏并于当日饮用。','/images/product-cold.svg','#d6dfdb',1],
      ['茉莉青茶基底','500 g 袋装 · 门店选样','茶饮基底','福建 · 拼配系列（虚构设定）','500 g / 袋','茉莉花香 · 鲜爽','面向茶饮门店的演示茶底，兼顾清饮、鲜奶与果茶搭配。合作前可通过样品测试确认萃取参数与风味方向。','门店应用建议先做小批次测试，按设备、水质与配方调整萃取参数。','/images/product-jasmine.svg','#dce2cf',0],
      ['岚穗四时礼盒','4 × 40 g · 组合茶礼','企业礼赠','四款原叶 · 组合装','4 × 40 g / 盒','四时风味 · 简约礼赠','以四款原叶组成的季节茶礼，纸质内托与简约外盒适配企业礼赠场景。支持围绕预算、交付周期与包装需求沟通方案。','依各款原叶建议冲泡；礼赠定制请先通过联系页说明数量与预计交付时间。','/images/product-gift.svg','#dddccf',0],
    ];
    products.forEach(row => insertProduct.run(...row));
    const insertNews = db.prepare('INSERT INTO news (title,category,summary,content,image,published_at) VALUES (?,?,?,?,?,?)');
    insertNews.run('桂花乌龙：热泡与冷泡参数记录','茶研手记','以 90℃ 热泡与冷藏浸泡作对照，记录桂花乌龙的茶水比、时间与香气。演示产区：福建乌龙茶区。','# 桂花乌龙冲泡参数\n\n桂花乌龙的风味设计，从一杯不加糖的热茶开始。我们希望香气是轻盈的，入口之后，仍能感受到乌龙茶本身的层次。\n\n## 从热泡到冷泡\n\n热泡演示参数：茶水比 1:40，水温 90℃，浸泡 2–3 分钟。冷泡演示参数：5 g 茶叶加入 200 mL 饮用水，冷藏浸泡 4–6 小时，冷藏并于当日饮用。\n\n- 热泡：适合餐后与午后小憩\n- 冷泡：适合搭配轻食，冷藏后当日饮用\n\n## 器具与记录\n\n使用干净的杯具，记录水温、茶水比与浸泡时间。你可以依口味调整浸泡时间；参数用于虚构产品的演示说明。\n\n> 本文为作品集演示内容，品牌、研发过程与产品信息均为虚构。','/images/journal-osmanthus.svg','2026-10-24');
    insertNews.run('从茶样到出杯，门店选茶可以更有条理','合作动态','把风味偏好、应用场景与出杯方式写清楚，让每一次选样更接近实际需要。','## 先说清楚一杯茶的用途\n\n清饮、奶茶与果茶，对茶底的要求并不一样。沟通时，可以先提供常用设备、单杯容量与预期茶感。\n\n## 再一起讨论适合的样品\n\n- 确定香气方向与预算范围\n- 小批次测试热泡、冷泡或萃取方案\n- 记录茶水比、水温与出杯表现\n\n样品记录可以成为后续采购沟通的依据，减少仅凭名称挑选茶叶带来的偏差。\n\n本文是虚构品牌的合作流程示例，不构成真实供货承诺。','/images/journal-sample-bench.svg','2026-10-16');
    insertNews.run('秋日茶席：三款原叶品饮流程','品牌活动','绿茶、乌龙、红茶分三轮对照，记录干茶香气、水温与浸泡时间。虚构茶席示例，无真实场次。','## 三轮品饮流程\n\n本次演示活动围绕绿茶、乌龙与红茶设置三个品饮环节，介绍不同茶类的香气、茶汤与冲泡方式。\n\n来访者可以自带常用茶杯，交流日常饮茶习惯。\n\n## 预约说明\n\n此为作品集虚构活动，无真实场次或报名。你可以通过联系表单体验活动咨询流程，留言会保存在本项目后台。','/images/journal-autumn-table.svg','2026-10-08');
    const insertResource = db.prepare('INSERT INTO resources (title,description,file,size) VALUES (?,?,?,?)');
    insertResource.run('岚穗茶序 · 产品与风味手册','了解原叶茶、茶饮基底与企业礼赠系列。','/downloads/lansui-product-guide.pdf','PDF · 3 页');
    insertResource.run('企业合作 · 需求沟通清单','从选样到定制，提前整理合作所需的信息。','/downloads/lansui-partner-guide.pdf','PDF · 2 页');
    db.prepare("INSERT INTO settings (key,value) VALUES ('seeded','1')").run();
}).immediate();
export default db;
const clearExpiredMessages=()=>db.prepare("DELETE FROM messages WHERE created_at < datetime('now','-30 days')").run();
clearExpiredMessages();
if(!globalDb.lansuiRetentionTimer){
  globalDb.lansuiRetentionTimer=setInterval(clearExpiredMessages,24*60*60*1000);
  globalDb.lansuiRetentionTimer.unref();
}
export const getProducts = () => db.prepare('SELECT * FROM products ORDER BY featured DESC, id ASC').all() as Product[];
export const getProduct = (id: number) => db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Product | undefined;
export const getNews = () => db.prepare('SELECT * FROM news ORDER BY published_at DESC, id DESC').all() as News[];
export const getArticle = (id: number) => db.prepare('SELECT * FROM news WHERE id = ?').get(id) as News | undefined;
export const getResources = () => db.prepare('SELECT * FROM resources ORDER BY id DESC').all() as Resource[];
export const getMessages = () => db.prepare('SELECT * FROM messages ORDER BY id DESC').all() as Message[];
