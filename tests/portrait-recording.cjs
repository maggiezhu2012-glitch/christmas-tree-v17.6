process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),root=path.join(__dirname,'..');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://127.0.0.1:8123/',route=>{let html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('            initMediaPipe();','            // No camera is needed for recording QA.').replace('            initDraggableTitle();','            initDraggableTitle();window.__ready=true;');return route.fulfill({contentType:'text/html',body:html});});
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.captureStream;HTMLCanvasElement.prototype.captureStream=function(...args){window.__captured=this;return original.apply(this,args);};});
 await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});await page.waitForFunction(()=>window.__ready);
 assert.equal(await page.locator('#left-sidebar').isVisible(),false);await page.touchscreen.tap(180,240);await page.locator('#toggle-ui-btn').tap();assert.equal(await page.locator('#left-sidebar').isVisible(),true);
 await page.locator('#music-input').setInputFiles(path.join(root,'assets/christmas-bells.wav'));await page.locator('#record-start').tap();await page.waitForFunction(()=>document.querySelector('#record-start').textContent.includes('停止'),{timeout:20000});
 assert.equal(await page.locator('#gesture-guide').isVisible(),false);assert.equal(await page.locator('#live-hand').isVisible(),false);assert.equal(await page.locator('#left-sidebar').isVisible(),false);
 const size=await page.evaluate(()=>({width:window.__captured.width,height:window.__captured.height}));assert.deepEqual(size,{width:1080,height:1920});
 await page.waitForTimeout(1800);await page.touchscreen.tap(180,240);await page.locator('#record-start').tap();await page.locator('#record-result[open]').waitFor();
 const video=page.locator('#record-result video');await video.evaluate(v=>{v.muted=true;return v.play();});await page.waitForFunction(()=>{const v=document.querySelector('#record-result video');return v.videoWidth===1080&&v.videoHeight===1920&&v.currentTime>0;});
 assert.deepEqual(errors,[]);console.log('Portrait clean recording decoded',size,await page.locator('#record-details').textContent());
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
