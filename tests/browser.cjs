process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs');
const watchdog=setTimeout(()=>{console.error('Browser test watchdog');process.exit(1);},180000);
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 page.setDefaultTimeout(15000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')console.log('console:',m.text());});
 try{
 await page.addInitScript(()=>{const AudioClass=window.Audio;window.__audios=[];window.Audio=function(...args){const a=new AudioClass(...args);window.__audios.push(a);return a;};});
 console.log('Loading');await page.goto(process.env.TEST_URL||'http://127.0.0.1:8123/',{waitUntil:'networkidle',timeout:60000});
 await page.locator('#loader').waitFor({state:'detached',timeout:45000});
 await page.waitForFunction(()=>document.querySelector('#canvas-container canvas')?.width>0);
 const out=path.join(__dirname,'../qa');fs.mkdirSync(out,{recursive:true});
 console.log('Scene loaded');await page.evaluate(()=>{document.querySelector('#slider-tree').value=500;document.querySelector('#slider-dust').value=500;document.querySelector('#slider-snow-count').value=0;window.applyParticleSettings();});await page.screenshot({path:path.join(out,'desktop.png')});
 assert.equal(await page.locator('.gesture-card').count(),4);
 await page.locator('#guide-toggle').click();assert.equal(await page.locator('#gesture-guide').getAttribute('class'),'collapsed');await page.locator('#guide-toggle').click();
 console.log('Guide toggles passed');await page.locator('#music-ready').click();console.log('Audio:',await page.evaluate(()=>({button:document.querySelector('#music-ready').textContent,status:document.querySelector('#record-status').textContent,audios:window.__audios.map(a=>({src:a.src,paused:a.paused,ready:a.readyState,error:a.error&&{code:a.error.code,message:a.error.message}}))})));await page.waitForFunction(()=>document.querySelector('#music-ready').textContent.includes('暂停'));
 console.log('Music playing');await page.locator('#record-start').click();await page.waitForFunction(()=>document.querySelector('#record-start').textContent.includes('停止'),{timeout:15000});
 console.log('Recording started');await page.waitForTimeout(3500);await page.locator('#record-start').click();await page.locator('#record-result[open]').waitFor({timeout:30000});
 const details=await page.locator('#record-details').textContent();assert.match(details,/1920 × 1080/);
 console.log('Recording result:',details);const video=page.locator('#record-result video');await video.evaluate(v=>v.play());
 await page.waitForFunction(()=>{const v=document.querySelector('#record-result video');return v.videoWidth===1920&&v.videoHeight===1080&&v.currentTime>0;});
 const pixels=await video.evaluate(v=>{const c=document.createElement('canvas');c.width=192;c.height=108;const x=c.getContext('2d');x.drawImage(v,0,0,192,108);const data=x.getImageData(0,0,192,108).data;let visible=0;for(let i=0;i<data.length;i+=4)if(data[i]+data[i+1]+data[i+2]>80)visible++;const sky=x.getImageData(45,10,1,1).data;return {visible,sky:Array.from(sky),audio:v.webkitAudioDecodedByteCount};});
 assert.ok(pixels.visible>200,'Recorded scene must contain visible content');assert.ok(pixels.audio>0,'Recorded video must decode audio');assert.ok(pixels.sky[2]>pixels.sky[0]&&pixels.sky[2]>35,'Snowy blue-hour backdrop must be visible in the encoded video');
 await page.screenshot({path:path.join(out,'recording-preview.png')});
 const download=page.waitForEvent('download');await page.locator('#record-download').click();const d=await download;const save=path.join(out,d.suggestedFilename());await d.saveAs(save);
 console.log(JSON.stringify({details,video:await video.evaluate(v=>({width:v.videoWidth,height:v.videoHeight,time:v.currentTime,audio:v.webkitAudioDecodedByteCount})),file:save,size:fs.statSync(save).size}));
 await page.locator('#record-close').click();await page.locator('#record-start').click();await page.locator('#record-start').click();await page.waitForFunction(()=>document.querySelector('#record-start').textContent.includes('开始'));
 await page.setViewportSize({width:390,height:844});await page.reload({waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});await page.screenshot({path:path.join(out,'mobile.png')});
 const bounds=await page.locator('#gesture-guide').boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=391);
 assert.deepEqual(errors,[]);console.log('Browser checks passed');
 }finally{clearTimeout(watchdog);await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
