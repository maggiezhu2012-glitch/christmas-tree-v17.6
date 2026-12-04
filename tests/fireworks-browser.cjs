process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {peaceHand,hand}=require('./filming-fixtures.cjs'),root=path.join(__dirname,'..');
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://127.0.0.1:8123/',route=>{
   let html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('            initMediaPipe();','            // No real camera in QA.').replace('            const now=performance.now();','            const now=window.__gestureTime??performance.now();').replace('function animate() {','function animate() {if(window.__freeze)return;');
   html=html.replace('        init();',`window.__fire={feed:processGestures,get mode(){return STATE.mode;},get blossom(){return sakura.group.visible;},resume:()=>{window.__freeze=false;animate();},frame:(age=2)=>{window.__freeze=true;for(let i=0;i<40;i++)particleSystem.forEach(p=>p.update(.05,STATE.mode,null));naturalTree.update(1,clock.elapsedTime,STATE.mode);filmingVisuals.update(1,clock.elapsedTime,STATE.mode);fireworks.trigger(clock.elapsedTime-age);fireworks.update(clock.elapsedTime,STATE.mode);composer.render();const position=fireworks.points.geometry.attributes.position,color=fireworks.points.geometry.attributes.color;let bright=0,visible=0;for(let i=0;i<position.count;i++){if(color.getX(i)+color.getY(i)+color.getZ(i)<.6)continue;bright++;const p=new THREE.Vector3().fromBufferAttribute(position,i).project(camera);if(Math.abs(p.x)<1&&Math.abs(p.y)<1)visible++;}return {bright,visible,active:fireworks.points.visible};}};init();`);
   return route.fulfill({contentType:'text/html',body:html});
  });
  await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});await page.waitForTimeout(300);
  const hands=[-.23,.23].map(dx=>peaceHand().map(p=>({...p,x:p.x+dx})));
  await page.evaluate(hands=>{
   const tilted=hands[1].map(p=>({...p}));tilted[14].y=.72;tilted[16].y=.58;tilted[18].y=.74;tilted[20].y=.58;
   for(let t=0;t<=500;t+=100){window.__gestureTime=t;window.__fire.feed({landmarks:[hands[0]]});if(window.__fire.mode==='BLOSSOM')throw Error('A late second hand must not first bloom');}
   for(let t=600;t<=1300;t+=100){window.__gestureTime=t;window.__fire.feed({landmarks:t%200===0?[hands[0],tilted]:[hands[0]]});if(window.__fire.mode==='BLOSSOM')throw Error('Hand dropout must not bloom');}
  },hands);assert.equal(await page.evaluate(()=>window.__fire.mode),'FIREWORKS');
  const sparks=await page.evaluate(()=>window.__fire.frame());assert.ok(sparks.bright>150,'Fireworks need enough bright sparks');assert.ok(sparks.visible/sparks.bright>.9,'Fireworks must fit the viewport, including portrait');
  const late=await page.evaluate(()=>window.__fire.frame(7.2));assert.ok(late.active&&late.bright>150,'Fireworks must still sparkle near the end of eight seconds');assert.equal((await page.evaluate(()=>window.__fire.frame(8.1))).active,false);await page.evaluate(()=>window.__fire.frame(5.9));await page.screenshot({path:path.join(root,'qa',mobile?'fireworks-mobile.png':'fireworks-desktop.png')});await page.evaluate(()=>window.__fire.resume());await page.waitForTimeout(8300);
  await page.evaluate(hands=>{for(let t=1400;t<=11000;t+=100){window.__gestureTime=t;window.__fire.feed({landmarks:[hands[0]]});if(window.__fire.mode==='BLOSSOM')throw Error('Two-hand session fell back to flowers');}},hands);assert.equal(await page.evaluate(()=>window.__fire.mode),'TREE');assert.equal(await page.evaluate(()=>window.__fire.blossom),false);
  await page.evaluate(hands=>{for(const t of [11100,11500]){window.__gestureTime=t;window.__fire.feed({landmarks:[]});}for(let t=11700;t<=12500;t+=100){window.__gestureTime=t;window.__fire.feed({landmarks:[hands[0]]});}},hands);assert.equal(await page.evaluate(()=>window.__fire.mode),'BLOSSOM');
  await page.evaluate(hands=>{window.__gestureTime=12600;window.__fire.feed({landmarks:hands});},[hands[0],hand('open')]);assert.equal(await page.evaluate(()=>window.__fire.mode),'TREE','Second hand must cancel blossoms immediately');
  await page.evaluate(hands=>{for(let t=12700;t<=13400;t+=100){window.__gestureTime=t;window.__fire.feed({landmarks:hands});}},hands);assert.equal(await page.evaluate(()=>window.__fire.mode),'FIREWORKS');assert.deepEqual(errors,[]);console.log(mobile?'Mobile':'Desktop','visible fireworks passed',sparks);await page.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
