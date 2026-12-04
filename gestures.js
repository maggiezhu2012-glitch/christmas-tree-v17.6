// Distances are relative to palm size, so moving toward the camera is harmless.
globalThis.GestureTracker = class GestureTracker {
    constructor() { this.reset(); }
    reset() { this.candidate = null; this.since = 0; this.committed = null; }
    update(lm, now) {
        if (!lm) { this.reset(); return { name: 'none', action: null, progress: 0 }; }
        const distance = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y);
        const palm = Math.max(distance(0, 9), distance(5, 17), 0.001);
        const fingers = [5, 9, 13, 17].map(i => distance(0, i + 3) > distance(0, i + 1) * 1.15);
        const extended = fingers.filter(Boolean).length;
        const pinch = distance(4, 8) / palm;
        let name = 'neutral';
        // A fist wins over fingertip proximity; its thumb often touches its index.
        if (!fingers.slice(1).some(Boolean) && distance(0,8)>distance(0,6)*.8) name = 'point';
        else if (extended === 0) name = 'fist';
        else if (pinch < (this.candidate === 'pinch' ? 0.38 : 0.25) && fingers.slice(1).filter(Boolean).length >= 2) name = 'pinch';
        else if (extended >= 4 && pinch > 0.45) name = 'open';
        if (name !== this.candidate) { this.candidate = name; this.since = now; }
        const progress = Math.min(1, (now - this.since) / 180);
        let action = null;
        if (progress === 1 && this.committed !== name) {
            this.committed = name;
            action = { fist: 'TREE', open: 'SCATTER', pinch: 'GRAB' }[name] || null;
        }
        return { name, action, progress };
    }
};

globalThis.StarGestureTracker = class StarGestureTracker {
    constructor() { this.reset(); this.lastTap=-Infinity; this.lastPull=-Infinity; }
    reset() { this.origin=null; this.pressed=false; this.entered=0; }
    update(lm, pose, now, starLit=false) {
        if(!lm||pose!=='point'){this.reset();return null;}
        const tip={x:lm[8].x,y:lm[8].y};
        const palm=Math.max(Math.hypot(lm[0].x-lm[9].x,lm[0].y-lm[9].y),Math.hypot(lm[5].x-lm[17].x,lm[5].y-lm[17].y),.001);
        if(!this.origin){this.origin=tip;this.entered=now;return null;}
        // Lift between strokes so the first tap cannot also launch the light.
        if(this.pressed){
            if(tip.y<this.origin.y-palm*.1){this.pressed=false;this.origin=tip;this.entered=now;}
            return null;
        }
        const dx=Math.abs(tip.x-this.origin.x),dy=tip.y-this.origin.y;
        const ready=starLit?now-this.lastPull>1000:now-this.lastTap>650;
        const distance=starLit?.45:.1;
        if(now-this.entered>=60&&ready&&dy>palm*distance&&dx<palm*(starLit?.85:.4)){
            this.pressed=true;this.origin=tip;
            if(starLit){this.lastPull=now;return 'PULL';}
            this.lastTap=now;return 'TAP';
        }
        if(tip.y<this.origin.y||dx>palm*.85||now-this.entered>2500){this.origin=tip;this.entered=now;}
        return null;
    }
};

// Primary filming gestures: deliberate poses, directional motion and two-hand heart.
globalThis.FilmingGestureTracker = class FilmingGestureTracker {
    constructor(){this.candidate=null;this.since=0;this.committed=null;this.history=[];this.blockOpen=false;this.cooldownUntil=0;this.heartUntil=0;this.blossomUntil=0;this.fireworksUntil=0;this.lastDoublePeace=-Infinity;this.doublePeaceFrames=0;this.lastTwoHands=-Infinity;this.pairSession=false;this.absentSince=null;}
    profile(lm){
        const d=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y);
        const palm=Math.max(d(0,9),d(5,17),.001);
        const fingers=[5,9,13,17].map(i=>d(0,i+3)>d(0,i+1)*1.15),extended=fingers.filter(Boolean).length;
        const compact=[8,12,16,20].every(i=>d(0,i)/palm<1.3);
        return {lm,palm,fist:compact&&extended<=1&&d(4,8)/palm<.65,open:extended===4&&d(4,8)/palm>.5,peace:d(5,8)>d(5,6)*1.55&&d(9,12)>d(9,10)*1.55&&(!fingers[2]||d(13,16)<d(13,14)*1.4)&&(!fingers[3]||d(17,20)<d(17,18)*1.5)&&d(8,12)/palm>.35};
    }
    isHeart(hands){
        if(hands.length!==2)return false;
        const [a,b]=hands,palm=(a.palm+b.palm)/2;
        const gap=i=>Math.hypot(a.lm[i].x-b.lm[i].x,a.lm[i].y-b.lm[i].y)/palm;
        const top=(a.lm[8].y+b.lm[8].y)/2,bottom=(a.lm[4].y+b.lm[4].y)/2;
        return gap(4)<.42&&gap(8)<.5&&bottom-top>palm*.35&&Math.abs(a.lm[9].x-b.lm[9].x)>palm*.8&&
            hands.every(h=>Math.hypot(h.lm[4].x-h.lm[8].x,h.lm[4].y-h.lm[8].y)>h.palm*.6&&h.lm[8].y>h.lm[6].y+h.palm*.1);
    }
    update(landmarks,now){
        const hands=(landmarks||[]).map(lm=>this.profile(lm));
        if(!hands.length){
            if(this.absentSince===null)this.absentSince=now;
            if(now-this.absentSince>=350)this.pairSession=false;
            this.candidate=null;this.committed=null;this.history=[];this.blockOpen=false;return {name:'none',progress:0,action:null};
        }
        if(this.absentSince!==null&&now-this.absentSince>=350)this.pairSession=false;
        this.absentSince=null;
        // Keep a confirmed pair through short detector dropouts, without falling back to flowers.
        if(hands.length===2){
            this.lastTwoHands=now;this.blossomUntil=0;
            if(hands.some(h=>h.peace))this.pairSession=true;
            if(hands.every(h=>h.peace)){
                if(now-this.lastDoublePeace>350)this.doublePeaceFrames=0;
                this.lastDoublePeace=now;this.doublePeaceFrames++;
            }
        }
        const recentDouble=now-this.lastDoublePeace<=350&&hands.some(h=>h.peace);
        let name='neutral';
        if(hands.some(h=>h.fist)){name='fist';this.blockOpen=false;this.history=[];this.lastDoublePeace=-Infinity;this.doublePeaceFrames=0;}
        else if(now<this.heartUntil)return {name:'heart',progress:1,action:null};
        else if(recentDouble){name='celebrate';this.blockOpen=false;this.history=[];}
        else if(now<this.fireworksUntil)return {name:'celebrate',progress:1,action:null};
        else if(now<this.blossomUntil)return {name:'peace',progress:1,action:null};
        else if(this.isHeart(hands)){name='heart';this.blockOpen=false;this.history=[];}
        else if(hands.some(h=>h.peace)&&(this.pairSession||hands.length===2)){name='pair-wait';this.history=[];}
        else if(hands.length===1&&hands[0].peace&&now-this.lastTwoHands>900){name='peace';this.blockOpen=false;this.history=[];}
        else {
            const open=hands.find(h=>h.open);
            if(open){
                const point={x:open.lm[9].x,y:open.lm[9].y,t:now};
                const previous=this.history.at(-1);
                this.history.push(point);this.history=this.history.filter(p=>now-p.t<=420);
                const first=this.history[0],elapsed=now-first.t,dx=point.x-first.x,dy=point.y-first.y;
                let travel=0;for(let i=1;i<this.history.length;i++)travel+=Math.abs(this.history[i].x-this.history[i-1].x);
                const swipe=hands.length===1&&elapsed>=120&&Math.abs(dx)>open.palm*.9&&Math.abs(dy)<Math.max(open.palm*.4,Math.abs(dx)*.5)&&Math.abs(dx)/Math.max(travel,.001)>.82&&Math.abs(dx)/open.palm/(elapsed/1000)>2;
                if(swipe&&now>=this.cooldownUntil){
                    this.cooldownUntil=now+900;this.blockOpen=true;this.candidate='open';this.committed='open';this.since=now;this.history=[];
                    return {name:'swipe',progress:1,action:'SCATTER'};
                }
                const speed=previous?Math.hypot(point.x-previous.x,point.y-previous.y)/open.palm/Math.max((now-previous.t)/1000,.001):0;
                if(!this.blockOpen&&now>=this.cooldownUntil&&speed<.7)name='open';
            }else {this.history=[];this.blockOpen=false;}
        }
        if(name!==this.candidate){this.candidate=name;this.since=now;}
        const duration={fist:350,open:450,heart:650,peace:650,celebrate:450}[name]||0;
        const progress=duration?Math.min(1,(now-this.since)/duration):0;
        let action=null;
        if(duration&&progress===1&&this.committed!==name&&(name!=='celebrate'||this.doublePeaceFrames>=2)){
            this.committed=name;action={fist:'TREE',open:'FLOAT',heart:'HEART',peace:'BLOSSOM',celebrate:'FIREWORKS'}[name];
            if(action==='HEART')this.heartUntil=now+2500;
            if(action==='BLOSSOM')this.blossomUntil=now+3000;
            if(action==='FIREWORKS'){this.fireworksUntil=now+4000;this.blossomUntil=0;}
            if(action==='TREE'){this.heartUntil=0;this.blossomUntil=0;this.fireworksUntil=0;this.pairSession=false;this.lastTwoHands=-Infinity;}
        }else if(name==='neutral'&&!this.blockOpen)this.committed=null;
        return {name,progress,action};
    }
};
