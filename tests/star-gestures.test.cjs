const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
function point(x=0,y=0,scale=1){
 const lm=Array.from({length:21},()=>({x:.5,y:.55}));lm[0]={x:.5,y:.8};
 for(const [i,px] of [[5,.4],[9,.49],[13,.58],[17,.67]]){
  lm[i]={x:px,y:.55};lm[i+1]={x:px,y:.39};lm[i+2]={x:px,y:i===5?.25:.49};lm[i+3]={x:px,y:i===5?.15:.66};
 }
 lm[4]={x:.42,y:.65};
 return lm.map(p=>({x:.5+(p.x-.5+x)*scale,y:.5+(p.y-.5+y)*scale,z:0}));
}
function trackers(){const c=vm.createContext({Math});vm.runInContext(fs.readFileSync(path.join(__dirname,'../gestures.js'),'utf8'),c);return c;}
function star(){const c=trackers();assert.equal(typeof c.StarGestureTracker,'function','Star gestures must be available');return new c.StarGestureTracker();}
function circle(tracker,direction=1,pose='point',scale=1,start=300){
 const actions=[];
 for(let i=0;i<=40;i++){const a=i/40*Math.PI*2*direction;const r=tracker.update(point(.1*Math.cos(a),.1*Math.sin(a),scale),pose,start+i*40);if(r)actions.push(r);}
 return actions;
}
test('index finger alone is recognized without scattering or grabbing',()=>{const c=trackers(),g=new c.GestureTracker();g.update(point(),0);const r=g.update(point(),250);assert.equal(r.name,'point');assert.equal(r.action,null);});
test('holding index finger still never lights the star',()=>{const s=star();for(let t=0;t<=2000;t+=50)assert.equal(s.update(point(),'point',t),null);});
test('a quick short downstroke lights the star without a pause or return stroke',()=>{for(const scale of [.3,1,1.4]){const s=star();s.update(point(0,0,scale),'point',0);assert.equal(s.update(point(0,.035,scale),'point',70),'TAP');assert.equal(s.update(point(0,.035,scale),'point',140),null);assert.equal(s.update(point(0,0,scale),'point',210),null);}});
test('a bent but still pointing index finger remains available for tapping',()=>{const c=trackers(),g=new c.GestureTracker(),lm=point();lm[8].y=.36;assert.equal(g.update(lm,0).name,'point');});
test('a full circle triggers one light sweep in either direction',()=>{for(const d of [-1,1]){const s=star();s.update(point(.1,0),'point',0);s.update(point(.1,0),'point',250);assert.deepEqual(circle(s,d).filter(a=>a==='CIRCLE'),['CIRCLE']);}});
test('a small far-away hand can draw a circle',()=>{const s=star();s.update(point(.1,0,.3),'point',0);assert.ok(circle(s,1,'point',.3).includes('CIRCLE'));});
test('a circle works immediately after a tap without waiting for old motion to expire',()=>{const s=star();s.update(point(),'point',0);s.update(point(),'point',250);s.update(point(0,.1),'point',350);s.update(point(),'point',500);assert.ok(circle(s,1,'point',1,800).includes('CIRCLE'));});
test('a semicircle and straight wiggles do not trigger a light sweep',()=>{
 for(const kind of ['half','line']){const s=star(),actions=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI;const r=s.update(point(.1*Math.cos(a),kind==='half'?.1*Math.sin(a):0),'point',i*40);if(r)actions.push(r);}assert.ok(!actions.includes('CIRCLE'));}
});
test('circling with an open palm cannot trigger star gestures',()=>{assert.deepEqual(circle(star(),1,'open'),[]);});
test('losing the hand cancels an unfinished tap',()=>{const s=star();s.update(point(),'point',0);s.update(point(),'point',250);s.update(point(0,.1),'point',350);s.update(null,'none',400);assert.equal(s.update(point(),'point',500),null);});
