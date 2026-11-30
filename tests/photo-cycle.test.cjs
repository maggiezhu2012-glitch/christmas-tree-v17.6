const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function app(names){
 const state={mode:'SCATTER',focusTarget:null};
 const photos=names.map((name,i)=>({type:'PHOTO',mesh:{name,updateMatrixWorld(){},getWorldPosition(v){v.x=[.05,.8,-.8][i]??3;v.y=0;v.z=0;return v;}}}));
 class Vector3{project(){return this;}}
 const ctx=vm.createContext({Math,THREE:{Vector3},camera:{},particleSystem:photos,STATE:state,lastGrabbedPhoto:null,performance:{now:()=>0},updateGestureFeedback:()=>{},setMode:mode=>{state.mode=mode;state.focusTarget=null;}});
 ctx.window=ctx;
 const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 vm.runInContext(src.slice(src.indexOf('        window.triggerPhotoGrab='),src.indexOf('        window.startRotate=')),ctx);
 return {photos,grab(pointer=null){ctx.triggerPhotoGrab(pointer);return state.focusTarget?.name??null;},back(){state.mode='SCATTER';state.focusTarget=null;}};
}
test('two photos alternate after returning each photo even if the pinch stays at the same position',()=>{const a=app(['A','B']),seen=[];for(let i=0;i<4;i++){seen.push(a.grab({x:0,y:0}));a.back();}assert.deepEqual(seen,['A','B','A','B']);});
test('three photos are all shown before the cycle repeats',()=>{const a=app(['A','B','C']),seen=[];for(let i=0;i<4;i++){seen.push(a.grab());a.back();}assert.deepEqual(seen,['A','B','C','A']);});
test('the first grab still respects the pinch position and then advances automatically',()=>{const a=app(['A','B','C']),seen=[];for(let i=0;i<4;i++){seen.push(a.grab({x:.8,y:0}));a.back();}assert.deepEqual(seen,['B','C','A','B']);});
test('deleting the last shown photo leaves a valid cycle through the remaining photos',()=>{const a=app(['A','B','C']);a.grab();a.back();a.grab();a.back();a.photos.splice(1,1);assert.equal(a.grab(),'A');a.back();assert.equal(a.grab(),'C');});
test('one photo can still be shown again',()=>{const a=app(['A']);assert.equal(a.grab(),'A');a.back();assert.equal(a.grab(),'A');});
test('an empty library does not select a nonexistent photo',()=>{assert.equal(app([]).grab(),null);});
