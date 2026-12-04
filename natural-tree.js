// Fine evergreen sprays and a grounded trunk sit beneath the existing animated particles.
export function createNaturalTree(THREE,scene,mainGroup,config){
    const h=config.particles.treeHeight,r=config.particles.treeRadius,groundY=-h/2-1.4;
    const texture=new THREE.TextureLoader().load('./assets/fir-spray.png?v=evergreen-ground-1');texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    const group=new THREE.Group();group.name='natural-evergreen';group.visible=false;mainGroup.add(group);
    const trunkMaterial=new THREE.MeshStandardMaterial({color:0x60452f,roughness:1,transparent:true,opacity:0});
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.5,2.8,10),trunkMaterial);trunk.position.y=groundY+1.4;group.add(trunk);
    const tiers=window.IS_MOBILE?15:20,segments=window.IS_MOBILE?2:3,matrices=[],dummy=new THREE.Object3D();
    for(let tier=0;tier<tiers;tier++){
        const t=tier/(tiers-1),radius=r*(1-t*.92),branches=Math.round(16-t*9);
        for(let b=0;b<branches;b++)for(let segment=0;segment<segments;segment++)for(let cross=0;cross<2;cross++){
            const angle=b/branches*Math.PI*2+tier*1.83,u=(segment+.6)/segments,noise=Math.sin(tier*17+b*13+segment*7);
            const length=radius/segments*1.6+.5;
            dummy.position.set(Math.cos(angle)*radius*u,-h/2+.7+t*(h-1.3)-u*.3+noise*.13,Math.sin(angle)*radius*u);
            dummy.rotation.set(cross*Math.PI/2+noise*.15,-angle,-.12);
            dummy.scale.set(length,length*.65,1);dummy.updateMatrix();
            const extent=(Math.abs(dummy.matrix.elements[1])+Math.abs(dummy.matrix.elements[5]))/2;
            dummy.position.y=Math.max(dummy.position.y,groundY+.04+extent);dummy.updateMatrix();matrices.push(dummy.matrix.clone());
        }
    }
    const needleMaterial=new THREE.MeshStandardMaterial({map:texture,side:THREE.DoubleSide,alphaTest:.28,transparent:true,opacity:0,roughness:1,depthWrite:true});
    const needles=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),needleMaterial,matrices.length);
    matrices.forEach((m,i)=>needles.setMatrixAt(i,m));needles.instanceMatrix.needsUpdate=true;group.add(needles);
    const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
    const sc=shadowCanvas.getContext('2d'),fade=sc.createRadialGradient(64,64,4,64,64,64);
    fade.addColorStop(0,'rgba(8,15,22,.85)');fade.addColorStop(.45,'rgba(15,25,36,.55)');fade.addColorStop(.8,'rgba(24,38,49,.18)');fade.addColorStop(1,'rgba(24,38,49,0)');sc.fillStyle=fade;sc.fillRect(0,0,128,128);
    const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(r*2.8,r*2.8),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    shadow.name='tree-contact-shadow';shadow.rotation.x=-Math.PI/2;shadow.position.set(0,groundY,0);scene.add(shadow);
    let visibility=0;
    return {
        group,shadow,trunk,needles,
        update(dt,time,mode){
            const formed=['TREE','FLOAT','HEART','BLOSSOM','FIREWORKS'].includes(mode);
            visibility+=((formed?1:0)-visibility)*(1-Math.exp(-dt*4));
            group.visible=shadow.visible=visibility>.01;
            trunkMaterial.opacity=needleMaterial.opacity=visibility;
            shadow.material.opacity=visibility*.72;
            group.scale.setScalar(mode==='FLOAT'?1.012+Math.sin(time*.7)*.004:1);
        },
        dispose(){group.removeFromParent();shadow.removeFromParent();group.traverse(o=>{if(o.geometry)o.geometry.dispose();});trunkMaterial.dispose();needleMaterial.dispose();texture.dispose();shadow.geometry.dispose();shadow.material.dispose();shadowTexture.dispose();}
    };
}
