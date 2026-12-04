export function createFireworks(THREE,scene){
    const count=window.IS_MOBILE?630:1080,positions=new Float32Array(count*3),colors=new Float32Array(count*3),seeds=[];
    const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;
    const ctx=canvas.getContext('2d'),glow=ctx.createRadialGradient(16,16,0,16,16,16);glow.addColorStop(0,'rgba(255,255,255,1)');glow.addColorStop(.25,'rgba(255,255,255,.7)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,32,32);
    const texture=new THREE.CanvasTexture(canvas),geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const points=new THREE.Points(geometry,new THREE.PointsMaterial({map:texture,size:.38,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));points.name='gesture-fireworks';points.frustumCulled=false;points.visible=false;scene.add(points);
    const centers=window.IS_MOBILE?[[-4.8,9,-6],[4.8,12,-8],[0,18,-16]]:[[-14,16,-10],[14,16,-10],[0,20,-16]],palette=[[3.6,2,.65],[3.8,1,1.6],[2.8,3.2,3.8]];
    for(let i=0;i<count;i++){
        const burst=i%3,n=Math.floor(i/3),ray=Math.floor(n/6),angle=ray*2.399963,up=1-2*((ray+.5)/Math.ceil(count/18)),ring=Math.sqrt(1-up*up),tail=(n%6)/6;
        seeds.push({burst,x:Math.cos(angle)*ring,y:up,z:Math.sin(angle)*ring,tail,speed:(4+(ray%9)*.22)*(window.IS_MOBILE?.6:1)});
    }
    let start=-Infinity;
    return {points,trigger(time){start=time;},update(time,mode){
        const age=time-start;points.visible=mode==='FIREWORKS'&&age>=0&&age<4;if(!points.visible)return;
        for(let i=0;i<count;i++){
            const seed=seeds[i],t=age-(.35+seed.burst*.6),center=centers[seed.burst],color=palette[seed.burst];
            if(t<0){const rise=Math.max(0,Math.min(1,(t+.35)/.35));positions.set([center[0],center[1]-7*(1-rise*rise)-seed.tail*.5,center[2]],i*3);colors.set(color.map(c=>rise*(i<18?1:0)*c*.5),i*3);continue;}
            const travel=seed.speed*(1-Math.exp(-t*1.3))*(1-seed.tail*.24),brightness=Math.pow(Math.max(0,1-t/2.25),.7)*(1-seed.tail*.7)*(.8+.2*Math.sin(i*7+t*21)**2);
            positions.set([center[0]+seed.x*travel,center[1]+seed.y*travel-t*t*.65,center[2]+seed.z*travel],i*3);colors.set(color.map(c=>c*brightness),i*3);
        }
        geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;
    },dispose(){points.removeFromParent();geometry.dispose();points.material.dispose();texture.dispose();}};
}
