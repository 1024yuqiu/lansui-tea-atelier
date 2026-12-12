import { request,expect } from '@playwright/test';
import {base,adminCredentials} from './browser.mjs';
import {createHash} from 'node:crypto';
import Database from 'better-sqlite3';
import {writeFile} from 'node:fs/promises';
const api=await request.newContext({baseURL:base,extraHTTPHeaders:{Origin:base}});
const address=`2001:db8::${Date.now().toString(16).slice(-4)}`;
const results=[];
const db=new Database('data/lansui.db');
const round=process.argv[2] || 'round-3';
try{
 const responses=[];
 for(let i=0;i<9;i++)responses.push((await api.post('/api/auth',{headers:{'x-forwarded-for':address},data:{username:adminCredentials.username,password:'invalid-demo-attempt'}})).status());
 expect(responses).toEqual([401,401,401,401,401,401,401,401,429]);
 results.push({name:'登录失败限制',passed:true,responses});
 expect((await api.post('/api/auth',{data:adminCredentials})).ok()).toBeTruthy();
 const tooLarge=Buffer.alloc(10*1024*1024+1);Buffer.from('%PDF-1.7').copy(tooLarge);
 const upload=await api.post('/api/upload',{multipart:{file:{name:'oversized-demo.pdf',mimeType:'application/pdf',buffer:tooLarge}}});
 expect(upload.status()).toBe(400);
 results.push({name:'10 MB 文件大小边界',passed:true,status:upload.status(),bytes:tooLarge.length});
 const html=await api.post('/api/upload',{multipart:{file:{name:'demo.html',mimeType:'text/html',buffer:Buffer.from('<script>window.demo=1</script>')}}});
 expect(html.status()).toBe(400);
 results.push({name:'拒绝可执行网页上传',passed:true,status:html.status()});
 await api.delete('/api/auth');
}finally{
 db.prepare('DELETE FROM login_attempts WHERE ip=?').run(createHash('sha256').update(address).digest('hex'));
 db.close();await api.dispose();
 await writeFile(`shots/${round}/security-check.json`,JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));
}
console.log(JSON.stringify(results));
