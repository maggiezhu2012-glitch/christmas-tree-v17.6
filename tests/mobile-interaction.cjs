process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
function point(y=0){const lm=Array.from({length:21},()=>({x:.5,y:.55}));lm[0]={x:.5,y:.8};for(const [i,x] of [[5,.4],[9,.49],[13,.58],[17,.67]]){lm[i]={x,y:.55};lm[i+1]={x,y:.39};lm[i+2]={x,y:i===5?.25:.49};lm[i+3]={x,y:i===5?.15:.66};}lm[4]={x:.42,y:.65};return lm.map(p=>({x:p.x,y:p.y+y,z:0}));}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await context.newPage(),failures=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const check=(name,fn)=>{try{fn();console.log('PASS',name);}catch(e){failures.push(name);console.log('FAIL',name,e.message);}};
 await page.route('http://127.0.0.1:8123/',route=>{
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  html=html.replace('            initMediaPipe();','            // QA supplies camera landmarks.');
  html=html.replace('CONFIG.particles.count = 700;','CONFIG.particles.count = 200;').replace('CONFIG.particles.dustCount = 1000;','CONFIG.particles.dustCount = 0;').replace('CONFIG.snow.count = 600;','CONFIG.snow.count = 0;');
  html=html.replace('const now=performance.now();\n            const result','const now=window.__gestureTime ?? performance.now();\n            const result');
  html=html.replace('function animate() {','function animate() { if(window.__freeze)return;');
  html=html.replace('        init();',`window.__mobileCheck={feed:processGestures,get star(){return treeTopStar;},get trail(){return starSweep;},get photos(){return particleSystem.filter(p=>p.type==='PHOTO');},get state(){return STATE;},get camera(){return camera;},resume:()=>{window.__freeze=false;animate();},placeOutside:()=>{window.__freeze=true;camera.position.z=26;STATE.rotation={x:0,y:0};particleSystem.filter(p=>p.type==='PHOTO').forEach((p,i)=>p.mesh.position.set(i===0?-18:18,0,5));scene.updateMatrixWorld(true);},focused:()=>{if(!STATE.focusTarget)return null;const p=STATE.focusTarget.getWorldPosition(new THREE.Vector3()).project(camera);return {x:p.x,y:p.y,z:p.z};}};init();`);
  route.fulfill({contentType:'text/html',body:html});
 });
 await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});
 await page.locator('#mb-grab').tap();await page.waitForTimeout(100);
 const empty=await page.locator('#gesture-feedback').textContent();check('empty mobile photo library explains upload requirement',()=>assert.match(empty,/上传/));
 const images=await page.evaluate(()=>['#ee2020','#20bb40'].map(color=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,64,64);return c.toDataURL().split(',')[1];}));
 await page.locator('#file-input').setInputFiles(images.map((b,i)=>({name:`mobile-${i}.png`,mimeType:'image/png',buffer:Buffer.from(b,'base64')})));
 await page.waitForFunction(()=>window.__mobileCheck.photos.length===2);
 const sequence=[];for(let i=0;i<4;i++){await page.locator('#mb-scatter').tap();await page.locator('#mb-grab').tap();sequence.push(await page.evaluate(()=>window.__mobileCheck.state.focusTarget&&window.__mobileCheck.state.focusTarget.uuid));}
 check('phone grab advances through both photos before repeating',()=>assert.ok(sequence[0]&&sequence[0]!==sequence[1]&&sequence[0]===sequence[2]&&sequence[1]===sequence[3]));
 await page.evaluate(()=>window.__mobileCheck.placeOutside());await page.locator('#mb-grab').tap();const grabbed=await page.evaluate(()=>!!window.__mobileCheck.state.focusTarget);check('portrait grabs even when every photo is offscreen',()=>assert.equal(grabbed,true));await page.evaluate(()=>window.__mobileCheck.resume());await page.waitForTimeout(1300);
 const focus=await page.evaluate(()=>window.__mobileCheck.focused());check('portrait can grab photos beyond the narrow viewport',()=>assert.ok(focus));check('focused photo stays in front of the zoomed mobile camera',()=>assert.ok(focus&&focus.z>-1&&focus.z<1&&Math.abs(focus.x)<1&&Math.abs(focus.y)<1,JSON.stringify(focus)));
 const feed=async(lm,time)=>page.evaluate(({lm,time})=>{window.__gestureTime=time;window.__mobileCheck.feed({landmarks:[lm]});},{lm,time});
 await feed(point(),0);await feed(point(.035),70);const lit=await page.evaluate(()=>window.__mobileCheck.star.visible);check('star is visible after camera tap',()=>assert.equal(lit,true));
 await feed(point(),140);await feed(point(.16),280);const light=await page.evaluate(()=>window.__mobileCheck.trail.visible);check('mobile camera downward pull launches light',()=>assert.equal(light,true));
 await page.reload({waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});await page.waitForFunction(()=>window.__mobileCheck.photos.length===2);
 await page.touchscreen.tap(195,300);const touched=await page.evaluate(()=>window.__mobileCheck.star.visible);check('phone touch lights star',()=>assert.equal(touched,true));
 const cdp=await context.newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:300}]});
 for(const y of [320,350,390,430])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const swipe=await page.evaluate(()=>window.__mobileCheck.trail.visible);check('phone downward swipe launches light',()=>assert.equal(swipe,true));
 await page.evaluate(()=>{window.__mobileCheck.trail.visible=false;});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:140,y:300},{x:240,y:300}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:120,y:370},{x:260,y:370}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:100,y:410},{x:280,y:410}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const multi=await page.evaluate(()=>({light:window.__mobileCheck.trail.visible,z:window.__mobileCheck.camera.position.z}));
 check('two-finger zoom still works without launching light',()=>assert.ok(!multi.light&&multi.z<50,JSON.stringify(multi)));
 check('mobile page has no script errors',()=>assert.deepEqual(errors,[]));
 fs.mkdirSync(path.join(root,'qa'),{recursive:true});await page.screenshot({path:path.join(root,'qa/mobile-down-pull.png')});assert.deepEqual(failures,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
