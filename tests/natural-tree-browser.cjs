process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {hand}=require('./filming-fixtures.cjs'),root=path.join(__dirname,'..');
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://127.0.0.1:8123/',route=>{
   let html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('            initMediaPipe();','            // QA never opens a camera.').replace('            const now=performance.now();','            const now=window.__gestureTime??performance.now();');
   html=html.replace('        init();',`window.__natural={feed:processGestures,mode:()=>STATE.mode,visible:()=>naturalTree.group.visible,opacity:()=>naturalTree.needles.material.opacity,contact:()=>{scene.updateMatrixWorld(true);const p=naturalTree.trunk.getWorldPosition(new THREE.Vector3());return {bottom:p.y-1.4,ground:naturalTree.shadow.position.y,lowestLeaf:Math.min(...Array.from({length:naturalTree.needles.count},(_,i)=>{const m=naturalTree.needles.instanceMatrix.array,j=i*16;return m[j+13]-(Math.abs(m[j+1])+Math.abs(m[j+5]))/2;})),foot:naturalTree.shadow.position.clone().project(camera).y};},nightPixels:()=>{composer.render();const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const ctx=c.getContext('2d');ctx.drawImage(renderer.domElement,0,0);const pixel=(x,y)=>Array.from(ctx.getImageData(c.width*x,c.height*y,1,1).data).slice(0,3);return {sky:pixel(.9,.03),church:pixel(.35,.4)};}};init();`);
   return route.fulfill({contentType:'text/html',body:html});
  });
  await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>window.__natural.visible()),false,'Foliage must not leave a tree behind in the opening starfield');
  const feed=async(lm,t)=>page.evaluate(({lm,t})=>{window.__gestureTime=t;window.__natural.feed({landmarks:lm?[lm]:[]});},{lm,t});
  await feed(hand('fist'),0);await feed(hand('fist'),400);await page.waitForFunction(()=>window.__natural.opacity()>.95);
  const contact=await page.evaluate(()=>window.__natural.contact());assert.ok(Math.abs(contact.bottom-contact.ground)<.02,'Trunk must meet the shadow ground');assert.ok(contact.lowestLeaf>=contact.ground-.02,'Foliage must remain above the snow surface');assert.ok(contact.foot>-1&&contact.foot<1,'Tree foot must be visible in the frame');
  const luminance=await page.evaluate(()=>window.__natural.nightPixels());assert.ok(luminance.sky.reduce((a,b)=>a+b)/3<75,'Sky must read as night');assert.ok(luminance.church[0]>luminance.church[2],'Church must retain warm light');
  await page.addStyleTag({content:'#ui-layer,#gesture-guide,#live-hand,#webcam-wrapper,#mobile-bar,#record-controls,#gesture-hint{visibility:hidden!important}'});
  fs.mkdirSync(path.join(root,'qa'),{recursive:true});await page.screenshot({path:path.join(root,'qa',mobile?'natural-tree-mobile.png':'natural-tree-desktop.png')});
  if(!mobile)await page.screenshot({path:path.join(root,'qa/natural-tree-detail.png'),clip:{x:460,y:130,width:520,height:750}});
  await feed(null,600);for(let i=0;i<5;i++)await feed(hand('open',i*.09),700+i*70);
  assert.equal(await page.evaluate(()=>window.__natural.mode()),'SCATTER');await page.waitForFunction(()=>!window.__natural.visible());assert.deepEqual(errors,[]);
  console.log(mobile?'Mobile':'Desktop','natural tree, ground contact, backdrop and scatter checks passed',contact,luminance);await page.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
