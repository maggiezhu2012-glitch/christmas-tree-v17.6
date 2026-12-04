// Small overlays only; the existing tree particle system owns its own geometry.
export function createFilmingVisuals(THREE,scene,mainGroup,config){
    const mobile=!!window.IS_MOBILE,count=mobile?160:280;
    const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;
    const gc=glowCanvas.getContext('2d'),radial=gc.createRadialGradient(32,32,0,32,32,32);
    radial.addColorStop(0,'rgba(255,255,255,1)');radial.addColorStop(.25,'rgba(255,255,255,.45)');radial.addColorStop(1,'rgba(255,255,255,0)');
    gc.fillStyle=radial;gc.fillRect(0,0,64,64);const glow=new THREE.CanvasTexture(glowCanvas);
    const geometry=new THREE.BufferGeometry(),positions=new Float32Array(count*3),colors=new Float32Array(count*3),seeds=[];
    const h=config.particles.treeHeight,r=config.particles.treeRadius;
    for(let i=0;i<count;i++){
        const a=i*2.399963,b=Math.acos(1-2*(i+.5)/count),radius=13+(i%13)*.65;
        const scatter=new THREE.Vector3(Math.cos(a)*Math.sin(b)*radius,Math.cos(b)*radius,Math.sin(a)*Math.sin(b)*radius);
        positions.set(scatter.toArray(),i*3);seeds.push(scatter);
    }
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const strand=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xf4cf85,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    const lights=new THREE.Points(geometry,new THREE.PointsMaterial({map:glow,size:.32,vertexColors:true,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
    lights.frustumCulled=false;strand.frustumCulled=false;const group=new THREE.Group();group.name='filming-light-strand';group.add(strand,lights);mainGroup.add(group);
    const heartCanvas=document.createElement('canvas');heartCanvas.width=256;heartCanvas.height=256;
    const ctx=heartCanvas.getContext('2d'),warm=ctx.createLinearGradient(0,38,0,225);
    warm.addColorStop(0,'#ffe3a1');warm.addColorStop(.3,'#ffb4be');warm.addColorStop(.7,'#ef79a7');warm.addColorStop(1,'#c54d87');
    ctx.shadowColor='#ffcfab';ctx.shadowBlur=19;ctx.fillStyle=warm;ctx.beginPath();ctx.moveTo(128,76);
    ctx.bezierCurveTo(102,28,38,37,35,89);ctx.bezierCurveTo(31,145,88,184,128,218);
    ctx.bezierCurveTo(167,184,225,144,221,88);ctx.bezierCurveTo(218,37,154,27,128,76);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,221,160,.85)';ctx.lineWidth=2.5;ctx.stroke();
    const heartTexture=new THREE.CanvasTexture(heartCanvas);heartTexture.colorSpace=THREE.SRGBColorSpace;
    const heart=new THREE.Sprite(new THREE.SpriteMaterial({map:heartTexture,color:new THREE.Color(1,1,1),transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xffb4c0,transparent:true,opacity:.27,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,toneMapped:false}));
    const heartGroup=new THREE.Group();heartGroup.name='heart-finale';heartGroup.position.set(0,2,13);heartGroup.renderOrder=20;halo.scale.setScalar(9);heartGroup.add(halo,heart);heartGroup.visible=false;scene.add(heartGroup);
    let heartStart=-Infinity;
    return {
        group,heartGroup,
        triggerHeart(time){heartStart=time;},
        update(dt,time,mode){
            const formed=mode==='TREE'||mode==='FLOAT'||mode==='HEART'||mode==='BLOSSOM'||mode==='FIREWORKS';
            const weight=1-Math.exp(-dt*2.8),position=geometry.getAttribute('position'),color=geometry.getAttribute('color');
            for(let i=0;i<count;i++){
                const t=i/(count-1),angle=t*Math.PI*5.2+time*.2;
                let x,y,z;
                if(formed){
                    const radius=(r*(1-t)+.35)*(mode==='FLOAT'?1.1:1.02);
                    x=Math.cos(angle)*radius;y=-h/2+t*h;z=Math.sin(angle)*radius;
                    if(mode==='FLOAT'){x+=Math.sin(time*.8+i)*.18;y+=Math.sin(time*.65+i)*.14;}
                }else{x=seeds[i].x+Math.sin(time*.22+i)*.5;y=seeds[i].y+Math.cos(time*.2+i)*.5;z=seeds[i].z;}
                position.setXYZ(i,position.getX(i)+(x-position.getX(i))*weight,position.getY(i)+(y-position.getY(i))*weight,position.getZ(i)+(z-position.getZ(i))*weight);
                const pulse=.32+.42*Math.pow(.5+.5*Math.sin(t*16-time*1.1),2);
                const strength=mode==='HEART'?pulse*(1+.12*Math.sin((time-heartStart)*4.1)):pulse;
                const silver=.5+.5*Math.sin(t*Math.PI*4+time*.25);
                color.setXYZ(i,strength*1.35,strength*(.86+.25*silver),strength*(.4+.55*silver));
            }
            position.needsUpdate=true;color.needsUpdate=true;
            const opacity=formed?(mode==='FLOAT'?.12:.21):0;
            strand.material.opacity+=(opacity-strand.material.opacity)*(1-Math.exp(-dt*4));
            strand.visible=strand.material.opacity>.003;
            const age=time-heartStart,visible=mode==='HEART'&&age>=0&&age<2.5;
            heartGroup.visible=visible;
            if(visible){
                const breath=1+.045*Math.sin(age*Math.PI*1.3),fade=Math.min(1,age/.22,Math.max(0,(2.5-age)/.22));
                heart.scale.setScalar(6.5*breath);heart.material.opacity=fade;halo.scale.setScalar(9.2*breath);halo.material.opacity=fade*(.23+.05*Math.sin(age*4.1));
            }
        },
        dispose(){group.removeFromParent();heartGroup.removeFromParent();geometry.dispose();strand.material.dispose();lights.material.dispose();heart.material.dispose();halo.material.dispose();glow.dispose();heartTexture.dispose();}
    };
}
