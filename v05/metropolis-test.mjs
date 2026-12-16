import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import sharp from 'sharp';
import assert from 'node:assert/strict';
const root=resolve('metropolis-dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+sep))throw Error('outside');res.setHeader('content-type',types[extname(p)]||'application/octet-stream');res.end(await readFile(p));}catch{console.error('HTTP 404:',req.url);res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(4173,'127.0.0.1',r));
await mkdir('metropolis-results',{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[], networkErrors=[];const page=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true});
page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+(m.location().url||'unknown'));});
page.on('response',r=>{if(r.status()>=400)networkErrors.push({status:r.status(),url:r.url()});});
page.on('requestfailed',r=>networkErrors.push({url:r.url(),error:r.failure()?.errorText}));
try{
 await page.goto('http://127.0.0.1:4173/metropolis-preview.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__flight?.ready||window.__flight?.error,{},{timeout:420000});
 const before=await page.evaluate(()=>window.__flight);assert.equal(before.error,null);assert(before.ready);assert(before.meshes>100);assert(before.shapes>100);assert.equal(before.style,'Metropolis heroic daylight');assert.equal(before.landmarks.length,2,'two rooftop landmarks required');assert(before.landmarks.some(p=>p.name==='Luthor Corp'&&p.top>p.y));assert(before.landmarks.some(p=>p.name==='Daily Planet'&&p.roofHeight>25&&p.top>p.roofHeight&&p.globeRadius>=12));assert(before.frames>0);
 await page.waitForFunction(()=>window.__flight.frames>=2,{},{timeout:120000});
 const png=await page.screenshot({path:'metropolis-results/city-mobile.png',timeout:120000});
 const stats=await sharp(png).extract({left:140,top:65,width:560,height:235}).stats();
 assert(stats.channels.slice(0,3).some(c=>c.stdev>12),'central scene lacks image variation');
 const initial=await page.evaluate(()=>window.__flight.yaw);
 const box=await page.locator('#stick').boundingBox();
 await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.8,box.y+box.height*.5);
 await page.waitForFunction(v=>window.__flight.yaw>v+.015,initial,{timeout:90000});await page.mouse.up();
 const right=await page.evaluate(()=>window.__flight.yaw);
 await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.2,box.y+box.height*.5);
 await page.waitForFunction(v=>window.__flight.yaw<v-.015,right,{timeout:90000});await page.mouse.up();
 await page.locator('#mode').tap();await page.waitForFunction(()=>window.__flight.mode===1,{},{timeout:90000});
 const after=await page.evaluate(()=>window.__flight);assert.equal(after.error,null);assert(after.drawCalls>0);
 await page.locator('#planet').tap();await page.waitForFunction(()=>window.__flight.view==='Daily Planet'&&window.__flight.mode===0,{},{timeout:90000});
 const frame=await page.evaluate(()=>window.__flight.frames);await page.waitForFunction(n=>window.__flight.frames>n+1,frame,{timeout:120000});
 await page.screenshot({path:'metropolis-results/daily-planet.png',timeout:120000});
 console.log('Network errors:',JSON.stringify(networkErrors));assert.deepEqual(networkErrors,[]);assert.deepEqual(errors,[]);await writeFile('metropolis-results/report.json',JSON.stringify({before,after,errors,networkErrors,pixelVariation:stats.channels.slice(0,3).map(c=>c.stdev),browser:'Chromium software WebGL, mobile viewport'},null,2));
}catch(e){console.error('Network diagnostics:',JSON.stringify(networkErrors));await page.screenshot({path:'metropolis-results/failure.png',timeout:30000}).catch(()=>{});await writeFile('metropolis-results/report.json',JSON.stringify({error:String(e),errors,networkErrors,state:await page.evaluate(()=>window.__flight).catch(()=>null)},null,2));throw e;}
finally{await browser.close();server.close();}
