const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');

function hand(pose, scale = 1) {
  const lm = Array.from({length:21}, () => ({x:0.5,y:0.55,z:0}));
  lm[0] = {x:0.5,y:0.8};
  [[5,0.40],[9,0.49],[13,0.58],[17,0.67]].forEach(([i,x]) => {
    lm[i] = {x,y:0.55};
    lm[i+1] = {x,y:0.39};
    lm[i+2] = {x,y:pose==='fist'?0.49:0.25};
    lm[i+3] = {x,y:pose==='fist'?0.66:0.15};
  });
  lm[1]={x:0.38,y:0.7}; lm[2]={x:0.3,y:0.6}; lm[3]={x:0.24,y:0.51};
  lm[4]=pose==='fist'?{x:0.41,y:0.65}:{x:0.18,y:0.43};
  if(pose==='pinch') {lm[4]={x:0.4,y:0.38};lm[8]={x:0.41,y:0.38};}
  return lm.map(p=>({x:0.5+(p.x-0.5)*scale,y:0.5+(p.y-0.5)*scale,z:0}));
}

function app(mode='TREE') {
  const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const fn=src.slice(src.indexOf('function processGestures('),src.indexOf('\n\n        window.setupEvents=()=>',src.indexOf('function processGestures(')));
  let now=0,grabs=0;
  const state={mode,hand:{},focusTarget:null};
  const ctx=vm.createContext({STATE:state,starLit:false,performance:{now:()=>now},Math,
    setMode:m=>{state.mode=m;},triggerPhotoGrab:()=>{grabs++;state.mode='FOCUS';},
    updateGestureFeedback:()=>{},triggerHeartEgg:()=>{state.mode='HEART';},revealStar:()=>{}});
  const trackerPath=path.join(root,'gestures.js');
  if(fs.existsSync(trackerPath)) vm.runInContext(fs.readFileSync(trackerPath,'utf8'),ctx);
  vm.runInContext('let handLandmarks=null,starFeedbackUntil=0,starFeedbackName="point"; const filmingGestureTracker=new FilmingGestureTracker();const starGestureTracker=new StarGestureTracker(); const gestureTracker=globalThis.GestureTracker ? new GestureTracker() : null;\n'+fn,ctx);
  return {state,get grabs(){return grabs;}, feed(pose,scale=1,duration=600){
    for(let t=0;t<=duration;t+=50){now+=50;ctx.input={landmarks:pose?[hand(pose,scale)]:[]};vm.runInContext('processGestures(input)',ctx);}
  }};
}

test('open palm preserves a floating tree even when far from camera',()=>{const a=app();a.feed('open',0.3);assert.equal(a.state.mode,'FLOAT');});
test('fist gathers without being mistaken for a pinch',()=>{const a=app('SCATTER');a.feed('fist');assert.equal(a.state.mode,'TREE');assert.equal(a.grabs,0);});
test('pinch grabs a photo at different hand sizes',()=>{for(const s of [0.3,1,1.2]){const a=app('SCATTER');a.feed('pinch',s);assert.equal(a.grabs,1);}});
test('holding a pinch does not repeatedly grab',()=>{const a=app('SCATTER');a.feed('pinch',1,1500);assert.equal(a.grabs,1);});
test('a single noisy open-palm frame does not switch modes',()=>{const a=app();a.feed('open',1,0);assert.equal(a.state.mode,'TREE');});
test('fist can gather the tree while a photo is focused',()=>{const a=app('FOCUS');a.feed('fist');assert.equal(a.state.mode,'TREE');});
test('losing the hand clears detection and preserves the scene',()=>{const a=app('SCATTER');a.feed('open');a.feed(null);assert.equal(a.state.hand.detected,false);assert.equal(a.state.mode,'FLOAT');});
