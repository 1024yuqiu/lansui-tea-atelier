import { readFileSync } from 'node:fs';
import path from 'node:path';
const directory=path.resolve('node_modules/@fontsource/noto-serif-sc');
export const fontCSS=readFileSync(path.join(directory,'400.css'),'utf8').replace(/url\(([^)]+)\)/g,(_,ref)=>{
  const file=ref.replace(/["']/g,'');
  return `url(data:font/woff2;base64,${readFileSync(path.resolve(directory,file)).toString('base64')})`;
});
