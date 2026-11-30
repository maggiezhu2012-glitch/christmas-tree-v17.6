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
