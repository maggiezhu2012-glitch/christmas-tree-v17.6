process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {hand,heartHands,peaceHand}=require('./filming-fixtures.cjs');
const root=path.join(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://127.0.0.1:8123/',route=>{
   let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
   html=html.replace('            initMediaPipe();','            // QA uses landmark fixtures, never the real camera.');
   html=html.replace('            const now=performance.now();','            const now=window.__gestureTime ?? performance.now();');
   html=html.replace('function animate() {','function animate() { if(window.__freeze)return;');
   html=html.replace('        init();',`window.__film={feed:processGestures,get mode(){return STATE.mode;},get heart(){return filmingVisuals.heartGroup.visible;},get blossom(){return sakura.group.visible;},get fireworks(){return fireworks.points.visible;},fireworkCover:()=>{window.__freeze=true;fireworks.trigger(clock.elapsedTime-1.7);fireworks.update(clock.elapsedTime,STATE.mode);composer.render();return Array.from(fireworks.points.geometry.attributes.color.array).reduce((a,b)=>a+b,0);},blossomGrowth:()=>{const sample=t=>{sakura.trigger(clock.elapsedTime-t);sakura.update(clock.elapsedTime,STATE.mode);return sakura.group.children[0].scale.x;};return [sample(.1),sample(.7)];},backdrop:()=>({texture:scene.background.isTexture,repeat:scene.background.repeat.x}),blossomCover:()=>{window.__freeze=true;sakura.trigger(clock.elapsedTime-1.3);sakura.update(clock.elapsedTime,STATE.mode);composer.render();},metrics:()=>({error:particleSystem.filter(p=>!p.isDust&&p.type!=='PHOTO').reduce((a,p)=>a+p.mesh.position.distanceTo(p.posTree),0)/CONFIG.particles.count,snow:snowInstancedMesh.visible,count:CONFIG.particles.count,dust:CONFIG.particles.dustCount,snowCount:CONFIG.snow.count}),cover:()=>{window.__freeze=true;for(let i=0;i<60;i++)particleSystem.forEach(p=>p.update(.05,'HEART',null));filmingVisuals.triggerHeart(clock.elapsedTime-.6);filmingVisuals.update(1,clock.elapsedTime,'HEART');composer.render();},resume:()=>{window.__freeze=false;animate();}};init();`);
   route.fulfill({contentType:'text/html',body:html});
  });
  await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});
  const mode=()=>page.evaluate(()=>window.__film.mode);
  const feed=async(hands,t)=>page.evaluate(({hands,t})=>{window.__gestureTime=t;window.__film.feed({landmarks:hands});},{hands,t});
  const pose=async(hands,t,duration)=>{for(let dt=0;dt<=duration;dt+=100)await feed(hands,t+dt);};
  assert.ok((await page.evaluate(()=>window.__film.backdrop())).texture,'Photographic background must be part of WebGL');assert.equal(await mode(),'SCATTER');assert.ok((await page.evaluate(()=>window.__film.metrics())).error>8);
  await pose([hand('fist')],0,400);assert.equal(await mode(),'TREE');await page.waitForFunction(()=>window.__film.metrics().error<1.5,{},{timeout:30000});fs.mkdirSync(path.join(root,'qa'),{recursive:true});await page.screenshot({path:path.join(root,'qa',mobile?'sophia-tree-mobile.png':'sophia-tree-desktop.png')});
  await pose([hand('open')],600,500);assert.equal(await mode(),'FLOAT');await page.waitForTimeout(1200);await page.waitForFunction(()=>window.__film.metrics().error<2,{},{timeout:30000});const floating=await page.evaluate(()=>window.__film.metrics());assert.ok(floating.error<2&&floating.error>.15);assert.ok(floating.snow);
  await feed([hand('open',.12)],1200);await feed([hand('open',.3)],1300);assert.equal(await mode(),'SCATTER');await page.waitForFunction(()=>window.__film.metrics().error>8,{},{timeout:30000});
  await feed([],1400);await pose(heartHands(),1600,700);assert.equal(await mode(),'HEART');await page.waitForTimeout(450);assert.equal(await page.evaluate(()=>window.__film.heart),true);
  await page.evaluate(()=>window.__film.cover());fs.mkdirSync(path.join(root,'qa'),{recursive:true});await page.screenshot({path:path.join(root,'qa',mobile?'filming-heart-mobile.png':'filming-heart-desktop.png')});await page.evaluate(()=>window.__film.resume());
  await page.waitForTimeout(2700);assert.equal(await mode(),'TREE');assert.equal(await page.evaluate(()=>window.__film.heart),false);
  await feed([],4900);await pose([peaceHand()],5000,900);assert.equal(await mode(),'BLOSSOM');await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.__film.blossom),true);
  const growth=await page.evaluate(()=>window.__film.blossomGrowth());assert.ok(growth[1]>growth[0]*2,'Flowers must open gradually');
  await page.evaluate(()=>window.__film.blossomCover());await page.screenshot({path:path.join(root,'qa',mobile?'sophia-sakura-mobile.png':'sophia-sakura-desktop.png')});await page.evaluate(()=>window.__film.resume());await page.waitForTimeout(3200);assert.equal(await mode(),'TREE');assert.equal(await page.evaluate(()=>window.__film.blossom),false);
  await pose([peaceHand()],8600,800);assert.equal(await mode(),'TREE','Holding scissors must not retrigger');
  await feed([],9600);await pose([peaceHand()],9700,900);assert.equal(await mode(),'BLOSSOM');await pose([hand('fist')],10800,400);assert.equal(await mode(),'TREE','Fist must return from blossoms');
  await feed([],11200);const both=[-.23,.23].map(dx=>peaceHand().map(p=>({...p,x:p.x+dx})));await pose(both,11400,600);assert.equal(await mode(),'FIREWORKS');await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>window.__film.fireworks),true);
  const light=await page.evaluate(()=>window.__film.fireworkCover());assert.ok(light>100,'Firework bursts must contain bright visible sparks');await page.screenshot({path:path.join(root,'qa',mobile?'fireworks-mobile.png':'fireworks-desktop.png')});await page.evaluate(()=>window.__film.resume());await page.waitForTimeout(4300);assert.equal(await mode(),'TREE');assert.equal(await page.evaluate(()=>window.__film.fireworks),false);
  assert.equal(await page.locator('.gesture-card').count(),4);assert.deepEqual(errors,[]);console.log(mobile?'Mobile':'Desktop','filming sequence passed',floating);await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
