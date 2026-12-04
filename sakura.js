// A short blossom overlay; the original Christmas-tree particles stay intact.
export function createSakura(THREE,mainGroup,config){
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.translate(64,65);
    for(let i=0;i<5;i++){
        ctx.save();ctx.rotate(i*Math.PI*2/5);
        const fill=ctx.createLinearGradient(0,-44,0,4);fill.addColorStop(0,'#fff0f7');fill.addColorStop(.65,'#ffc7dd');fill.addColorStop(1,'#ed83ac');
        ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(0,5);ctx.bezierCurveTo(-26,-7,-25,-31,-7,-44);ctx.quadraticCurveTo(-3,-43,0,-37);ctx.quadraticCurveTo(3,-43,7,-44);ctx.bezierCurveTo(25,-31,26,-7,0,5);ctx.fill();ctx.restore();
    }
    ctx.strokeStyle='#cf7b79';ctx.lineWidth=1;
    for(let i=0;i<10;i++){const a=i*Math.PI/5,x=Math.cos(a)*10,y=Math.sin(a)*10;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#e8b760';ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill();}
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const group=new THREE.Group();group.name='sakura-bloom';group.visible=false;mainGroup.add(group);
    const flowers=[],petals=[],count=window.IS_MOBILE?24:36;
    const material=new THREE.SpriteMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,toneMapped:false,color:0xeee3e8});
    for(let i=0;i<count;i++){
        const flower=new THREE.Sprite(material.clone());
        for(let attempt=0;attempt<60;attempt++){
            const seed=i*61+attempt+1,noise=n=>{const v=Math.sin(n)*43758.5453;return v-Math.floor(v);};
            const t=.12+.76*noise(seed*12.9898),angle=(noise(seed*78.233)-.5)*Math.PI,r=config.particles.treeRadius*(1-t)+.9;
            flower.position.set(Math.sin(angle)*r,(t-.5)*config.particles.treeHeight,Math.cos(angle)*r+1.1);
            if(flowers.every(f=>f.sprite.position.distanceTo(flower.position)>1.75))break;
        }
        flower.material.rotation=(i%7)*.31;
        const size=2.1+(i%5)*.15;group.add(flower);flowers.push({sprite:flower,size,delay:(i%9)*.045});
    }
    const petalCanvas=document.createElement('canvas');petalCanvas.width=32;petalCanvas.height=48;
    const pc=petalCanvas.getContext('2d'),pink=pc.createLinearGradient(0,0,32,48);pink.addColorStop(0,'#fff1f6');pink.addColorStop(1,'#ee9bbd');pc.fillStyle=pink;pc.beginPath();pc.moveTo(16,44);pc.bezierCurveTo(-7,22,3,-2,13,5);pc.lineTo(16,9);pc.lineTo(20,4);pc.bezierCurveTo(34,-1,39,24,16,44);pc.fill();
    const petalTexture=new THREE.CanvasTexture(petalCanvas);petalTexture.colorSpace=THREE.SRGBColorSpace;
    for(let i=0;i<(window.IS_MOBILE?36:64);i++){
        const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:petalTexture,transparent:true,opacity:0,depthWrite:false,toneMapped:false,color:0xf2dce7}));
        const origin=flowers[i%flowers.length].sprite.position.clone();group.add(sprite);petals.push({sprite,origin,delay:.55+(i%13)*.045,phase:i*2.4});
    }
    let start=-Infinity;
    return {
        group,trigger(time){start=time;},
        update(time,mode){
            const age=time-start;group.visible=mode==='BLOSSOM'&&age>=0&&age<3;
            if(!group.visible)return;
            const fade=Math.min(1,(3-age)/.45);
            flowers.forEach(({sprite,size,delay})=>{const t=Math.max(0,Math.min(1,(age-delay)/.65)),bloom=t*t*(3-2*t);sprite.scale.setScalar(size*bloom*(1+.035*Math.sin(age*2.4+delay)));sprite.material.opacity=bloom*fade;});
            petals.forEach(({sprite,origin,delay,phase})=>{const t=Math.max(0,age-delay);sprite.position.copy(origin);sprite.position.x+=Math.sin(t*1.5+phase)*t*1.1;sprite.position.y-=t*(1.2+(phase%1));sprite.position.z+=Math.cos(phase)*t*.65;sprite.scale.set(.38,.55,1);sprite.material.rotation=phase+t*.8;sprite.material.opacity=(age>delay?Math.min(1,t*3):0)*fade;});
        },
        dispose(){group.removeFromParent();group.children.forEach(s=>s.material.dispose());material.dispose();texture.dispose();petalTexture.dispose();}
    };
}
