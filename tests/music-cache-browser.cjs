const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),root=path.join(__dirname,'..');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage();
 await page.addInitScript(()=>{const Original=window.Audio;window.Audio=function(...args){const audio=new Original(...args);window.__music=audio;return audio;};});
 await page.route('http://127.0.0.1:8123/',route=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('            initMediaPipe();','            // Cache QA uses no camera.').replace('            initDraggableTitle();','            initDraggableTitle();window.__ready=true;');return route.fulfill({contentType:'text/html',body:html});});
 const ready=()=>page.waitForFunction(()=>window.__ready&&window.__music.readyState>=1);
 await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await ready();assert.match(await page.evaluate(()=>window.__music.src),/jingle-bells\.mp3/);
 await page.evaluate(()=>new Promise((resolve,reject)=>{const q=indexedDB.open('GrandTreeDB_v17_Clean',1);q.onsuccess=()=>{const db=q.result,tx=db.transaction('music','readwrite');tx.objectStore('music').put({id:'bgm',data:new Blob(['legacy music'],{type:'audio/wav'})});tx.oncomplete=()=>{db.close();resolve();};tx.onerror=reject;};}));
 await page.reload({waitUntil:'networkidle'});await ready();assert.match(await page.evaluate(()=>window.__music.src),/jingle-bells\.mp3/,'Old browser music must not override the supplied track');
 await page.locator('#music-input').setInputFiles(path.join(root,'assets/jingle-bells.mp3'));await page.waitForFunction(()=>window.__music.src.startsWith('blob:')&&window.__music.readyState>=1);
 await page.reload({waitUntil:'networkidle'});await ready();assert.ok((await page.evaluate(()=>window.__music.src)).startsWith('blob:'),'New custom uploads must still persist');assert.ok(Math.abs((await page.evaluate(()=>window.__music.duration))-102.06)<1);
 console.log('Default music, old-cache override and new-upload persistence passed');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
