process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),failures=[];
 const check=(name,fn)=>{try{fn();console.log('PASS',name);}catch(e){failures.push(name);console.log('FAIL',name,e.message);}};
 await page.route('http://127.0.0.1:8123/',route=>{
  let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  html=html.replace('            initMediaPipe();','            // QA uses direct input.');
  html=html.replace('count: 1500, dustCount: 2500','count: 300, dustCount: 0').replace('snow: { count: 1500','snow: { count: 0');
  html=html.replace('function animate() {','function animate() { if(window.__freeze)return;');
  html=html.replace('        init();',`window.__feedback={get photos(){return particleSystem.filter(p=>p.type==='PHOTO');},get star(){return treeTopStar;},cycle:()=>{setMode('SCATTER');const ps=particleSystem.filter(p=>p.type==='PHOTO'),sp=ps[0].mesh.getWorldPosition(new THREE.Vector3()).project(camera);triggerPhotoGrab({x:sp.x,y:sp.y});return STATE.focusTarget&&STATE.focusTarget.uuid;},grab:(index)=>{const ps=particleSystem.filter(p=>p.type==='PHOTO');mainGroup.rotation.set(0,0,0);ps.forEach((p,i)=>p.mesh.position.set(i===0?-4:4,1,10));scene.updateMatrixWorld(true);const wanted=ps[index].mesh,sp=wanted.getWorldPosition(new THREE.Vector3()).project(camera);triggerPhotoGrab({x:sp.x,y:sp.y});return {actual:STATE.focusTarget&&STATE.focusTarget.uuid,expected:wanted.uuid};},
    pixelFromBack:()=>{window.__freeze=true;const p=particleSystem.find(p=>p.type==='PHOTO'&&p.photoId!=='default'&&p.texture.image.getContext('2d').getImageData(0,0,1,1).data[0]>200);mainGroup.rotation.set(0,0,0);p.mesh.position.set(0,1,38);p.mesh.scale.setScalar(4);p.mesh.rotation.set(0,Math.PI,0);scene.updateMatrixWorld(true);composer.render();const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const x=c.getContext('2d');x.drawImage(renderer.domElement,0,0);const sp=p.mesh.getWorldPosition(new THREE.Vector3()).project(camera);return Array.from(x.getImageData((sp.x+1)*c.width/2,(1-sp.y)*c.height/2,1,1).data);},
    glowPixels:()=>{window.__freeze=true;particleSystem.filter(p=>p.type==='PHOTO').forEach(p=>p.mesh.visible=false);mainGroup.rotation.set(0,0,0);starLit=true;treeTopStar.visible=true;starSweepStarted=clock.elapsedTime;updateStarMagic(starSweepStarted+.8);const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const x=c.getContext('2d');starSweep.visible=false;composer.render();x.drawImage(renderer.domElement,0,0);const before=x.getImageData(0,0,c.width,c.height).data;starSweep.visible=true;composer.render();x.drawImage(renderer.domElement,0,0);const after=x.getImageData(0,0,c.width,c.height).data;let count=0;for(let i=0;i<before.length;i+=4)if(after[i]+after[i+1]+after[i+2]-before[i]-before[i+1]-before[i+2]>100)count++;return count;}};init();`);
  route.fulfill({contentType:'text/html',body:html});
 });
 await page.goto('http://127.0.0.1:8123/',{waitUntil:'networkidle'});await page.locator('#loader').waitFor({state:'detached'});
 await page.locator('#canvas-container').click({position:{x:1000,y:400}});
 const lit=await page.evaluate(()=>window.__feedback.star.visible);check('screen tap actually reveals the star',()=>assert.equal(lit,true));
 const images=await page.evaluate(()=>['#ee2020','#20bb40'].map(color=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,64,64);return c.toDataURL().split(',')[1];}));
 await page.locator('#file-input').setInputFiles(images.map((b,i)=>({name:`photo-${i}.png`,mimeType:'image/png',buffer:Buffer.from(b,'base64')})));
 await page.waitForFunction(()=>window.__feedback.photos.filter(p=>p.photoId!=='default').length===2);
 const count=await page.evaluate(()=>window.__feedback.photos.length);check('two uploads produce exactly two grabbable photos',()=>assert.equal(count,2));
 for(const index of [0,1]){const selected=await page.evaluate(i=>window.__feedback.grab(i),index);check(`pinch selects uploaded photo ${index+1}`,()=>assert.equal(selected.actual,selected.expected));}
 const expected=await page.evaluate(()=>window.__feedback.photos.map(p=>p.mesh.uuid));const seen=[];for(let i=0;i<4;i++)seen.push(await page.evaluate(()=>window.__feedback.cycle()));check('returning photos advances the next photo at the same pinch position',()=>assert.deepEqual(seen,[expected[0],expected[1],expected[0],expected[1]]));
 const pixel=await page.evaluate(()=>window.__feedback.pixelFromBack());check('photo image is visible from its back',()=>assert.ok(pixel[0]>pixel[1]*2&&pixel[0]>pixel[2]*2,JSON.stringify(pixel)));
 const glow=await page.evaluate(()=>window.__feedback.glowPixels());console.log('Visible glow pixels',glow);check('light sweep remains visible behind the tree',()=>assert.ok(glow>1500,`${glow} brightened pixels`));
 fs.mkdirSync(path.join(root,'qa'),{recursive:true});await page.screenshot({path:path.join(root,'qa/feedback-light.png')});
 assert.deepEqual(failures,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
