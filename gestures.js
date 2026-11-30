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
        if (extended === 0) name = 'fist';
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
