export function createFireworks(THREE,scene){
    const mobile=!!window.IS_MOBILE,duration=8,bursts=6,trails=mobile?6:8,rays=mobile?40:60,count=bursts*rays*trails;
    const positions=new Float32Array(count*3),colors=new Float32Array(count*3),seeds=[];
    const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;
    const ctx=canvas.getContext('2d'),glow=ctx.createRadialGradient(16,16,0,16,16,16);glow.addColorStop(0,'rgba(255,255,255,1)');glow.addColorStop(.25,'rgba(255,255,255,.7)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,32,32);
    const texture=new THREE.CanvasTexture(canvas),geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const points=new THREE.Points(geometry,new THREE.PointsMaterial({map:texture,size:.4,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));points.name='gesture-fireworks';points.frustumCulled=false;points.visible=false;scene.add(points);
    const halo=new THREE.Points(geometry,new THREE.PointsMaterial({map:texture,size:.85,vertexColors:true,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));halo.frustumCulled=false;halo.visible=false;scene.add(halo);
    const centers=mobile?[[-4.8,9,-6],[4.8,12,-8],[0,18,-16],[-4.2,14,-10],[4,17,-14],[0,13,-12]]:[[-14,16,-10],[14,16,-10],[0,20,-16],[-10,13,-10],[10,18,-13],[0,17,-14]];
    const palette=[[4.6,2.7,.8],[4.5,1.1,1.8],[1.7,3.6,4.8],[3.7,1.9,4.8],[4.8,2.2,.6],[4.2,3.9,3.2]],launches=[.45,1.15,1.9,3.05,4.2,5];
    for(let i=0;i<count;i++){
        const burst=i%bursts,n=Math.floor(i/bursts),ray=Math.floor(n/trails),angle=ray*2.399963,up=1-2*((Math.floor(ray/2)+.5)/Math.ceil(rays/2)),ring=Math.sqrt(Math.max(0,1-up*up)),tail=(n%trails)/trails,outer=ray%2===0;
        seeds.push({burst,ray,x:Math.cos(angle)*ring,y:up,z:Math.sin(angle)*ring,tail,outer,speed:(4.4+(ray%8)*.22)*(outer?1.08:.7)*(mobile?.58:1)});
    }
    let start=-Infinity;
    return {points,duration,trigger(time){start=time;},update(time,mode){
        const age=time-start;points.visible=halo.visible=mode==='FIREWORKS'&&age>=0&&age<duration;if(!points.visible)return;
        for(let i=0;i<count;i++){
            const seed=seeds[i],t=age-launches[seed.burst],center=centers[seed.burst],color=palette[seed.burst];
            if(t<0){const rise=Math.max(0,Math.min(1,(t+.4)/.4));positions.set([center[0],center[1]-7*(1-rise*rise)-seed.tail*.65,center[2]],i*3);colors.set(color.map(c=>rise*(seed.ray===0?1:0)*c*.6),i*3);continue;}
            const travel=seed.speed*(1-Math.exp(-t*1.2))*(1-seed.tail*.27),twinkle=t>1.2?.65+.6*Math.sin(seed.ray*7+t*24)**2:1;
            const brightness=Math.pow(Math.max(0,1-t/3),.6)*(1-seed.tail*.7)*twinkle;
            positions.set([center[0]+seed.x*travel,center[1]+seed.y*travel-t*t*.42,center[2]+seed.z*travel],i*3);
            colors.set(color.map(c=>(seed.outer?c:c*.55+1.6)*brightness),i*3);
        }
        geometry.attributes.position.needsUpdate=true;geometry.attributes.color.needsUpdate=true;
    },dispose(){points.removeFromParent();halo.removeFromParent();geometry.dispose();points.material.dispose();halo.material.dispose();texture.dispose();}};
}
