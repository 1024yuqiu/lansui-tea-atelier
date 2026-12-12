import { chromium } from '@playwright/test';
import { existsSync,readFileSync } from 'node:fs';
export const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const demoLine=readFileSync(new URL('../README.md',import.meta.url),'utf8').split('\n').find(line=>line.startsWith('**默认演示账号：'));
const demo=demoLine?.match(/`([^`]+)`/g)?.map(value=>value.slice(1,-1));
if(!demo || demo.length<2) throw new Error('README 中缺少演示登录说明。');
export const adminCredentials={username:process.env.ADMIN_USERNAME || demo[0],password:process.env.ADMIN_PASSWORD || demo[1]};
export async function launchBrowser() {
  const windowsEdge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || (existsSync(windowsEdge) ? windowsEdge : undefined);
  return chromium.launch({headless:true,...(executablePath ? {executablePath} : {})});
}
