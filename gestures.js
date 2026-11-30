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
    constructor() { this.reset(); this.lastCircle = -Infinity; this.lastTap = -Infinity; }
    reset() { this.origin = null; this.pressed = false; this.path = []; this.entered = 0; }
    update(lm, pose, now) {
        if (!lm || pose !== 'point') { this.reset(); return null; }
        const tip = { x: lm[8].x, y: lm[8].y, t: now };
        const palm = Math.max(Math.hypot(lm[0].x-lm[9].x,lm[0].y-lm[9].y),Math.hypot(lm[5].x-lm[17].x,lm[5].y-lm[17].y),.001);
        if (!this.origin) { this.origin=tip;this.entered=now; }
        let action=null;
        if (this.pressed) {
            if (tip.y-this.origin.y<palm*.05) {this.pressed=false;this.origin=tip;}
        } else if (now-this.entered>=60 && now-this.lastTap>650 && tip.y-this.origin.y>palm*.1 && Math.abs(tip.x-this.origin.x)<palm*.4) {
            action='TAP';this.pressed=true;this.lastTap=now;
        } else if (Math.abs(tip.x-this.origin.x)>palm*.5 || tip.y<this.origin.y-palm*.2 || now-this.entered>800) {
            this.origin=tip;this.entered=now;
        }
        const previous=this.path[this.path.length-1];
        if (!previous || Math.hypot(tip.x-previous.x,tip.y-previous.y)>palm*.025) this.path.push(tip);
        this.path=this.path.filter(p=>now-p.t<4000);
        if (this.path.length>=12 && now-this.lastCircle>1800) {
            // Ignore approach motion before the circular stroke itself.
            for(let skip=0;skip<=this.path.length-12;skip++){
            const path=this.path.slice(skip);
            const xs=path.map(p=>p.x),ys=path.map(p=>p.y);
            const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
            const w=maxX-minX,h=maxY-minY,cx=(minX+maxX)/2,cy=(minY+maxY)/2;
            if (w>palm*.45 && h>palm*.45 && Math.max(w/h,h/w)<2.2) {
                let angle=0;
                for(let i=1;i<path.length;i++) {
                    const a=path[i-1],b=path[i];
                    const ax=a.x-cx,ay=a.y-cy,bx=b.x-cx,by=b.y-cy;
                    angle+=Math.atan2(ax*by-ay*bx,ax*bx+ay*by);
                }
                const first=path[0],radius=(w+h)/4;
                if (Math.abs(angle)>5.5 && Math.hypot(tip.x-first.x,tip.y-first.y)<radius*.65 && now-first.t>500) {
                    action='CIRCLE';this.lastCircle=now;this.path=[tip];this.origin=tip;this.pressed=false;break;
                }
            }
            }
        }
        return action;
    }
};
