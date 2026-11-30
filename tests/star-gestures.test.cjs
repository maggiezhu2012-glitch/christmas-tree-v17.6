const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function point(x=0,y=0,scale=1){
 const lm=Array.from({length:21},()=>({x:.5,y:.55}));lm[0]={x:.5,y:.8};
 for(const [i,px] of [[5,.4],[9,.49],[13,.58],[17,.67]]){lm[i]={x:px,y:.55};lm[i+1]={x:px,y:.39};lm[i+2]={x:px,y:i===5?.25:.49};lm[i+3]={x:px,y:i===5?.15:.66};}
 lm[4]={x:.42,y:.65};return lm.map(p=>({x:.5+(p.x-.5+x)*scale,y:.5+(p.y-.5+y)*scale,z:0}));
}
function trackers(){const c=vm.createContext({Math});vm.runInContext(fs.readFileSync(path.join(__dirname,'../gestures.js'),'utf8'),c);return c;}
function star(){return new (trackers().StarGestureTracker)();}

test('a quick short downstroke lights the star without a pause',()=>{for(const scale of [.3,1,1.4]){const s=star();s.update(point(0,0,scale),'point',0,false);assert.equal(s.update(point(0,.035,scale),'point',70,false),'TAP');}});
test('downward pull triggers light after the star is already on',()=>{for(const scale of [.3,1,1.4]){const s=star();s.update(point(0,0,scale),'point',0,true);assert.equal(s.update(point(.02,.15,scale),'point',140,true),'PULL');}});
test('one tap cannot also launch light during the same continued stroke',()=>{const s=star();s.update(point(),'point',0,false);assert.equal(s.update(point(0,.035),'point',70,false),'TAP');assert.equal(s.update(point(0,.2),'point',140,true),null);});
test('tap, lift and pull work as a continuous two-step sequence',()=>{const s=star();s.update(point(),'point',0,false);s.update(point(0,.035),'point',70,false);s.update(point(),'point',140,true);assert.equal(s.update(point(.03,.16),'point',280,true),'PULL');});
test('a short tap cannot replace the longer pull after the star is on',()=>{const s=star();s.update(point(),'point',0,true);assert.equal(s.update(point(0,.035),'point',140,true),null);});
test('holding or continuing to pull cannot repeatedly launch light',()=>{const s=star();s.update(point(),'point',0,true);assert.equal(s.update(point(0,.15),'point',140,true),'PULL');for(let t=210;t<2000;t+=70)assert.equal(s.update(point(0,.2),'point',t,true),null);});
test('sideways and upward motion cannot launch light',()=>{for(const [x,y] of [[.2,0],[0,-.2]]){const s=star();s.update(point(),'point',0,true);assert.equal(s.update(point(x,y),'point',140,true),null);}});
test('open palm motion cannot launch light',()=>{const s=star();s.update(point(),'open',0,true);assert.equal(s.update(point(0,.2),'open',140,true),null);});
test('a slow pull still works at mobile detection intervals',()=>{const s=star();s.update(point(),'point',0,true);s.update(point(0,.04),'point',200,true);s.update(point(.02,.08),'point',400,true);assert.equal(s.update(point(.04,.15),'point',600,true),'PULL');});
test('a bent pointing index is not confused with a fist',()=>{const c=trackers(),g=new c.GestureTracker(),lm=point();lm[8].y=.36;assert.equal(g.update(lm,0).name,'point');});
test('losing the hand clears unfinished motion',()=>{const s=star();s.update(point(),'point',0,true);s.update(null,'none',100,true);assert.equal(s.update(point(0,.2),'point',200,true),null);});
