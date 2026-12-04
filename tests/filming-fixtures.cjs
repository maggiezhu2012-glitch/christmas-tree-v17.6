function hand(pose='open',dx=0,dy=0,scale=1){
 const lm=Array.from({length:21},()=>({x:.5,y:.55,z:0}));lm[0]={x:.5,y:.8};
 for(const [i,x] of [[5,.4],[9,.49],[13,.58],[17,.67]]){lm[i]={x,y:.55};lm[i+1]={x,y:.39};lm[i+2]={x,y:pose==='fist'?.49:.25};lm[i+3]={x,y:pose==='fist'?.66:.15};}
 lm[4]=pose==='fist'?{x:.41,y:.65}:{x:.18,y:.43};
 return lm.map(p=>({x:.5+(p.x-.5+dx)*scale,y:.5+(p.y-.5+dy)*scale,z:0}));
}
function heartHands(scale=1){
 const a=hand('fist');a[0]={x:.3,y:.8};
 for(const [i,x,y] of [[5,.3,.44],[6,.34,.29],[7,.43,.27],[8,.49,.39],[9,.31,.53],[10,.31,.41],[12,.37,.51],[13,.25,.55],[14,.25,.44],[16,.27,.56],[17,.18,.55],[18,.18,.49],[20,.19,.61],[4,.49,.64]])a[i]={x,y};
 const b=a.map(p=>({x:1-p.x,y:p.y}));
 return [a,b].map(lm=>lm.map(p=>({x:.5+(p.x-.5)*scale,y:.5+(p.y-.5)*scale,z:0})));
}
module.exports={hand,heartHands};
function peaceHand(scale=1){
 const lm=hand('fist');
 for(const i of [5,9]){lm[i+2].y=.25;lm[i+3].y=.15;}
 lm[8].x=.37;lm[12].x=.56;
 return lm.map(p=>({x:.5+(p.x-.5)*scale,y:.5+(p.y-.5)*scale,z:0}));
}
module.exports.peaceHand=peaceHand;
