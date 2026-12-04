const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {hand,heartHands}=require('./filming-fixtures.cjs');
function tracker(){const c=vm.createContext({Math});vm.runInContext(fs.readFileSync(path.join(__dirname,'../gestures.js'),'utf8'),c);assert.equal(typeof c.FilmingGestureTracker,'function','Filming tracker must exist');return new c.FilmingGestureTracker();}
function hold(g,hands,start=0,duration=800,step=70){const events=[];for(let t=start;t<=start+duration;t+=step){const r=g.update(hands,t);if(r.action)events.push(r.action);}return events;}
function wave(g,start=0,scale=1,vertical=false){const events=[];for(let i=0;i<5;i++){const r=g.update([hand('open',vertical?0:i*.09,vertical?i*.09:0,scale)],start+i*70);if(r.action)events.push(r.action);}return events;}
test('no hands never invent a scene transition',()=>assert.equal(tracker().update([],0).action,null));
test('a steady fist gathers once and a single noisy frame does not',()=>{const g=tracker();assert.equal(g.update([hand('fist')],0).action,null);assert.deepEqual(hold(g,[hand('fist')],70),['TREE']);});
test('steady open palm gives FLOAT rather than full scatter',()=>assert.deepEqual(hold(tracker(),[hand('open')]),['FLOAT']));
test('fast horizontal wave scatters at near and far scales',()=>{for(const s of [.35,1,1.3])assert.deepEqual(wave(tracker(),0,s),['SCATTER']);});
test('vertical movement and tiny hand jitter do not scatter',()=>{assert.ok(!wave(tracker(),0,1,true).includes('SCATTER'));const g=tracker();for(let i=0;i<20;i++)assert.notEqual(g.update([hand('open',i%2?.005:-.005)],i*70).action,'SCATTER');});
test('holding the palm after a wave does not immediately undo scatter',()=>{const g=tracker();wave(g);assert.deepEqual(hold(g,[hand('open',.36)],350,1800),[]);});
test('a clear two-hand heart triggers once after a stable hold',()=>assert.deepEqual(hold(tracker(),heartHands(),0,3500),['HEART']));
test('heart detection scales with camera distance',()=>{for(const s of [.35,1.2])assert.deepEqual(hold(tracker(),heartHands(s)),['HEART']);});
test('one curved hand or two ordinary palms cannot trigger a heart',()=>{assert.ok(!hold(tracker(),[heartHands()[0]]).includes('HEART'));assert.ok(!hold(tracker(),[hand('open',-.2),hand('open',.2)]).includes('HEART'));});
test('clear fist takes priority during the heart hold',()=>{const g=tracker();hold(g,heartHands());assert.deepEqual(hold(g,[hand('fist')],900),['TREE']);});
test('a wave cannot interrupt the heart finale hold',()=>{const g=tracker();hold(g,heartHands());assert.deepEqual(wave(g,900),[]);});
test('slow mobile-frame-rate input still recognizes a stable heart',()=>assert.deepEqual(hold(tracker(),heartHands(),0,1200,140),['HEART']));
const {peaceHand}=require('./filming-fixtures.cjs');
test('a stable scissors gesture blooms once until the hand changes',()=>assert.deepEqual(hold(tracker(),[peaceHand()],0,4000),['BLOSSOM']));
test('a brief scissors frame cannot bloom',()=>{const g=tracker();assert.equal(g.update([peaceHand()],0).action,null);assert.deepEqual(hold(g,[hand('fist')],100),['TREE']);});
test('scissors recognize at mobile distance',()=>{for(const s of [.35,1.3])assert.deepEqual(hold(tracker(),[peaceHand(s)]),['BLOSSOM']);});
test('two extended fingers touching cannot accidentally bloom',()=>{const lm=peaceHand();lm[8].x=lm[12].x;assert.ok(!hold(tracker(),[lm]).includes('BLOSSOM'));});
test('scissors cannot interrupt the heart hold',()=>{const g=tracker();hold(g,heartHands());assert.deepEqual(hold(g,[peaceHand()],900,1000),[]);});
test('ordinary palm changes cannot cut the three-second blossom finale short',()=>{const g=tracker();hold(g,[peaceHand()]);assert.deepEqual(hold(g,[hand('open')],900,1000),[]);});
test('a deliberate fist can end the blossom finale early',()=>{const g=tracker();hold(g,[peaceHand()]);assert.deepEqual(hold(g,[hand('fist')],900),['TREE']);});
function doublePeace(scale=1){return [-.23,.23].map(dx=>peaceHand(scale).map(p=>({...p,x:p.x+dx})));}
test('both hands making scissors trigger fireworks once',()=>assert.deepEqual(hold(tracker(),doublePeace(),0,5000),['FIREWORKS']));
test('a single scissors and an open palm do not trigger fireworks',()=>assert.ok(!hold(tracker(),[peaceHand(),hand('open',.2)]).includes('FIREWORKS')));
test('adding the second scissors can upgrade the blossom finale',()=>{const g=tracker();hold(g,[peaceHand()]);assert.deepEqual(hold(g,doublePeace(),900),['FIREWORKS']);});
test('a clear fist can stop fireworks',()=>{const g=tracker();hold(g,doublePeace());assert.deepEqual(hold(g,[hand('fist')],900),['TREE']);});
test('both scissors recognize at smaller mobile hand scale',()=>assert.deepEqual(hold(tracker(),doublePeace(.35)),['FIREWORKS']));
function tiltedPeace(){const lm=peaceHand();lm[14].y=.72;lm[16].y=.58;lm[18].y=.74;lm[20].y=.58;return lm;}
test('folded knuckles tilted toward the camera still count as a V sign',()=>assert.deepEqual(hold(tracker(),[peaceHand(),tiltedPeace()]),['FIREWORKS']));
test('the second V can arrive slightly later without first blooming',()=>{const g=tracker();assert.deepEqual([...hold(g,[peaceHand()],0,500,100),...hold(g,doublePeace(),600,800,100)],['FIREWORKS']);});
test('brief alternating loss of the second hand still triggers fireworks',()=>{const g=tracker(),events=[];for(let t=0;t<=1200;t+=100){const r=g.update(t%200===0?doublePeace():[peaceHand()],t);if(r.action)events.push(r.action);}assert.deepEqual(events,['FIREWORKS']);});
test('a two-hand V session cannot turn into flowers when one hand is lost',()=>{const g=tracker();hold(g,doublePeace());assert.ok(!hold(g,[peaceHand()],900,10000).includes('BLOSSOM'));});
test('flowers can be used again after both hands leave the camera',()=>{const g=tracker();hold(g,doublePeace());g.update([],9000);g.update([],9500);assert.deepEqual(hold(g,[peaceHand()],9700),['BLOSSOM']);});
test('one noisy glimpse of two V signs cannot invent a fireworks trigger',()=>{const g=tracker();g.update(doublePeace(),0);assert.deepEqual(hold(g,[peaceHand()],100,1200,100),[]);});
test('both V signs still work with slower mobile detection frames',()=>assert.deepEqual(hold(tracker(),doublePeace(.5),0,1200,300),['FIREWORKS']));
test('V signs also work when curled middle joints overlap their knuckles in the image',()=>{const lm=peaceHand();lm[14].y=.56;lm[18].y=.56;assert.deepEqual(hold(tracker(),[peaceHand(),lm]),['FIREWORKS']);});
test('fireworks keep the full eight-second hold instead of ending at four seconds',()=>{const g=tracker();hold(g,doublePeace());assert.deepEqual(hold(g,[hand('open')],5000,2000),[]);assert.deepEqual(hold(g,[hand('fist')],7200),['TREE']);});
