process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
function point(x=0,y=0){
 const lm=Array.from({length:21},()=>({x:.5,y:.55}));lm[0]={x:.5,y:.8};
 for(const [i,px] of [[5,.4],[9,.49],[13,.58],[17,.67]]){lm[i]={x:px,y:.55};lm[i+1]={x:px,y:.39};lm[i+2]={x:px,y:i===5?.25:.49};lm[i+3]={x:px,y:i===5?.15:.66};}
 lm[4]={x:.42,y:.65};return lm.map(p=>({x:p.x+x,y:p.y+y,z:0}));
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});page.setDefaultTimeout(20000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://127.0.0.1:8123/',route=>{
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  html=html.replace('            initMediaPipe();','            // QA supplies landmark fixtures instead of the camera model.');
  html=html.replace('const now=performance.now();\n            const result','const now=window.__gestureTime ?? performance.now();\n            const result');
  html=html.replace('function animate() {','function animate() { if(window.__freeze)return;');
  html=html.replace('        init();','        window.__starCheck={feed:processGestures,get star(){return treeTopStar;},get trail(){return starSweep;},get camera(){return camera;},frameAt:(seconds)=>{window.__freeze=true;starSweep.visible=true;starSweepStarted=clock.elapsedTime;updateStarMagic(starSweepStarted+seconds);composer.render();renderInteraction(clock.elapsedTime);},resume:()=>{window.__freeze=false;animate();}}; init();');
  route.fulfill({contentType:'text/html',body:html});
 });
 await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});
 await page.locator('#loader').waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>window.__starCheck.star.visible),false);
 const feed=async(lm,time)=>page.evaluate(({lm,time})=>{window.__gestureTime=time;window.__starCheck.feed({landmarks:[lm]});},{lm,time});
 await feed(point(),0);await feed(point(),250);await feed(point(0,.1),350);await feed(point(),500);
 assert.equal(await page.evaluate(()=>window.__starCheck.star.visible),true);
 await page.waitForTimeout(1600);
 const spacing=await page.evaluate(()=>{const {star,camera}=window.__starCheck;star.geometry.computeBoundingBox();const tip=star.localToWorld(star.geometry.boundingBox.max.clone()).project(camera);return {textBottom:document.querySelector('#display-line2').getBoundingClientRect().bottom,starTop:(1-tip.y)*innerHeight/2};});
 console.log('Desktop spacing',spacing);assert.ok(spacing.textBottom+6<spacing.starTop,'Title must remain above the star');
 fs.mkdirSync(path.join(root,'qa'),{recursive:true});await page.screenshot({path:path.join(root,'qa/star-tap.png')});
 const launched=await page.evaluate(({up,down})=>{window.__gestureTime=800;window.__starCheck.feed({landmarks:[up]});window.__gestureTime=940;window.__starCheck.feed({landmarks:[down]});return window.__starCheck.trail.visible;},{up:point(),down:point(0,.16)});assert.equal(launched,true);
 const turns=await page.evaluate(()=>{const points=window.__starCheck.trail.userData.curve.points;let angle=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];angle+=Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);}return {angle,top:points[0].y,bottom:points.at(-1).y};});
 assert.ok(Math.abs(turns.angle-2*Math.PI)<.001);assert.ok(turns.top>turns.bottom);
 const spread=await page.evaluate(()=>{const sample=t=>{window.__starCheck.frameAt(t);const a=window.__starCheck.trail.children[0].geometry.getAttribute('position');const xs=Array.from({length:a.count},(_,i)=>a.getX(i));return Math.max(...xs)-Math.min(...xs);};return [sample(1.42),sample(1.56)];});assert.ok(spread[1]>spread[0]*2,'The end flash must scatter outward');
 await page.evaluate(()=>window.__starCheck.frameAt(1.8));assert.equal(await page.evaluate(()=>window.__starCheck.trail.visible),false,'Light must vanish after the quick burst');
 await page.evaluate(()=>window.__starCheck.frameAt(.85));await page.waitForTimeout(220);await page.screenshot({path:path.join(root,'qa/star-light-sweep.png')});
 await page.evaluate(()=>window.__starCheck.resume());await page.waitForTimeout(2100);assert.equal(await page.evaluate(()=>window.__starCheck.trail.visible),false);
 await page.setViewportSize({width:390,height:844});await page.reload({waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});
 await feed(point(),0);await feed(point(),250);await feed(point(0,.1),350);await feed(point(),500);await page.waitForTimeout(1500);
 const mobileSpacing=await page.evaluate(()=>{const {star,camera}=window.__starCheck;star.geometry.computeBoundingBox();const tip=star.localToWorld(star.geometry.boundingBox.max.clone()).project(camera);return {bottom:document.querySelector('#display-line2').getBoundingClientRect().bottom,top:(1-tip.y)*innerHeight/2};});console.log('Mobile spacing',mobileSpacing);assert.ok(mobileSpacing.bottom+4<mobileSpacing.top);await page.screenshot({path:path.join(root,'qa/star-mobile.png')});assert.equal(await page.locator('.gesture-card').count(),5);
 assert.deepEqual(errors,[]);console.log('Star gesture integration passed',turns);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
