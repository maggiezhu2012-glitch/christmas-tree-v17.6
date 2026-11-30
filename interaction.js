const CONNECTIONS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
const POSES=[['open','张开五指','粒子散开'],['fist','握紧拳头','聚成圣诞树'],['pinch','双指捏合','拉近照片'],['tap','食指轻点','或轻触画面'],['pull','食指下拉','或向下滑动']];
const LABELS = { point:'食指轻点即可亮星星', tap:'星星亮起 · 食指向下拉', pull:'光带正沿树身向下绕行', 'pull-ready':'食指向下拉半个手掌', 'photo-empty':'请先在此设备上传照片', 'need-star':'先轻点，点亮星星', none:'把完整手掌放入镜头', neutral:'请张开五指、握拳或捏合', open:'张开 · 粒子散开', fist:'握拳 · 聚成圣诞树', pinch:'捏合 · 拉近照片' };

function demoHand(pose, time) {
    const hand = Array.from({length:21}, () => ({x:0.5,y:0.55}));
    hand[0] = {x:0.5,y:0.94};
    const curl = pose === 'fist' ? (0.92 + Math.sin(time * 2) * 0.08) : 0;
    [[5,.34,.16],[9,.49,.07],[13,.63,.14],[17,.76,.28]].forEach(([i,x,y]) => {
        hand[i]={x,y:.63}; hand[i+1]={x,y:.45};
        hand[i+2]={x,y:y+.12+curl*.4}; hand[i+3]={x,y:y+curl*(.77-y)};
    });
    hand[1]={x:.34,y:.81}; hand[2]={x:.24,y:.68}; hand[3]={x:.15,y:.56}; hand[4]={x:.08,y:.44};
    if (pose === 'fist') {hand[3]={x:.33,y:.62};hand[4]={x:.5,y:.67};}
    if (pose === 'pinch') {
        const gap=.025+(1+Math.sin(time*2.5))*.045;
        hand[3]={x:.23,y:.46};hand[4]={x:.31,y:.36};
        hand[6]={x:.38,y:.4};hand[7]={x:.37,y:.29};hand[8]={x:.31+gap,y:.36};
    }
    if(pose==='tap'||pose==='pull'){
        for(const i of [9,13,17]){hand[i+2].y=.66;hand[i+3].y=.77;}
        hand[3]={x:.33,y:.62};hand[4]={x:.46,y:.67};
        const cycle=(time%2)/2;
        const dy=pose==='pull'?.25*(cycle<.75?cycle/.75:1-(cycle-.75)/.25):.12*Math.pow(Math.max(0,Math.sin(time*3)),4);
        for(const p of hand)p.y=pose==='pull'?(p.y-.05)*.75+dy:p.y+dy;
    }
    return hand;
}

export function drawHandSkeleton(ctx, lm, x, y, w, h, mirror=false, color='#ffe4a3') {
    if (!lm) return;
    const point = i => [x+(mirror?1-lm[i].x:lm[i].x)*w, y+lm[i].y*h];
    ctx.save(); ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(1.5,w/110);ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();
    for (const [a,b] of CONNECTIONS) {ctx.moveTo(...point(a));ctx.lineTo(...point(b));} ctx.stroke();
    for (let i=0;i<lm.length;i++) {ctx.beginPath();ctx.arc(...point(i),Math.max(2,w/95),0,Math.PI*2);ctx.fill();}
    ctx.restore();
}

function drawGestureDemo(ctx,pose,time,x,y,w,h) {
    drawHandSkeleton(ctx,demoHand(pose,time),x,y,w,h);
    if(pose==='pull'){
        ctx.save();ctx.strokeStyle='#ffe4a3';ctx.lineWidth=Math.max(1.5,w/65);ctx.lineCap='round';ctx.beginPath();
        ctx.moveTo(x+w*.93,y+h*.18);ctx.lineTo(x+w*.93,y+h*.8);
        ctx.moveTo(x+w*.85,y+h*.7);ctx.lineTo(x+w*.93,y+h*.8);ctx.lineTo(x+w*1.01,y+h*.7);ctx.stroke();ctx.restore();
    }
}

export function createInteraction(app) {
    let feedback={name:'none',progress:0}, guide, status, button, musicButton, liveCanvas;
    let recorder=null, recordCanvas=null, stream=null, audioContext=null, audioSource=null, audioDestination=null;
    let starting=false, countdown=0, started=0, timer=null, savedRatio=null, resultURL=null, lastFrame=0;
    const $ = id => document.getElementById(id);

    function updateGestureFeedback(value) { feedback=value; }
    function setStatus(text) { status.textContent=text; }
    function setupInteraction() {
        const panel=document.createElement('section'); panel.id='gesture-guide';panel.setAttribute('aria-label','手势操作示范');
        panel.innerHTML=`<div class="guide-heading"><span>跟着线稿做手势</span><button id="guide-toggle" type="button" aria-expanded="true">收起</button></div>
          <div class="gesture-cards">${POSES.map(([pose,title,sub])=>`<div class="gesture-card" data-pose="${pose}"><canvas width="150" height="150" aria-label="${title}示范"></canvas><b>${title}</b><small>${sub}</small></div>`).join('')}</div>
          <div id="gesture-feedback" role="status">把完整手掌放入镜头</div><div class="gesture-progress"><i></i></div>`;
        document.body.appendChild(panel);guide=panel;
        const live=document.createElement('div');live.id='live-hand';
        live.innerHTML='<span>你的手势 · 实时线稿</span><canvas width="320" height="240" aria-label="实时手部骨架"></canvas>';
        document.body.appendChild(live);liveCanvas=live.querySelector('canvas');
        $('guide-toggle').onclick=()=>{const hidden=guide.classList.toggle('collapsed');$('guide-toggle').textContent=hidden?'展开':'收起';$('guide-toggle').setAttribute('aria-expanded',String(!hidden));};
        const controls=document.createElement('div');controls.id='record-controls';
        controls.innerHTML='<button id="music-ready" class="elegant-btn glass-panel">♫ 播放圣诞音乐</button><button id="record-start" class="elegant-btn glass-panel">● 开始录制</button><div id="record-status" role="status">录制包含音乐与手势线稿</div>';
        $('top-right-controls').appendChild(controls);button=$('record-start');status=$('record-status');musicButton=$('music-ready');
        button.onclick=()=>{if(starting){starting=false;return;}if(recorder&&recorder.state==='recording')stopRecording();else startRecording();};
        musicButton.onclick=()=>app.playMusic();
        app.audio.addEventListener('play',()=>{musicButton.textContent='♫ 暂停音乐';});
        app.audio.addEventListener('pause',()=>{musicButton.textContent='♫ 播放圣诞音乐';});
        const dialog=document.createElement('dialog');dialog.id='record-result';
        dialog.innerHTML='<h2>录制已完成</h2><p id="record-details"></p><video controls playsinline></video><div class="result-actions"><a class="elegant-btn" id="record-download">下载视频</a><button class="elegant-btn" id="record-close">返回继续操作</button></div>';
        document.body.appendChild(dialog);$('record-close').onclick=()=>dialog.close();
        dialog.addEventListener('close',()=>dialog.querySelector('video').pause());
        if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){button.disabled=true;setStatus('当前浏览器不支持内置录制，请使用新版 Chrome 或 Edge');}
        document.addEventListener('visibilitychange',()=>{if(document.hidden&&(starting||(recorder&&recorder.state==='recording'))){starting=false;stopRecording();}});
        window.addEventListener('pagehide',()=>{starting=false;stopRecording();});
    }

    function renderInteraction(time) {
        if(!guide)return;
        const lm=app.getLandmarks();
        guide.classList.toggle('effect-running',app.isLightActive());
        guide.querySelectorAll('.gesture-card').forEach(card=>{
            const c=card.querySelector('canvas'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
            drawGestureDemo(ctx,card.dataset.pose,time,12,3,126,134);
            card.classList.toggle('recognized',feedback.name===card.dataset.pose&&feedback.progress===1);
        });
        const ctx=liveCanvas.getContext('2d');ctx.clearRect(0,0,320,240);
        if(lm)drawHandSkeleton(ctx,lm,0,0,320,240,true);
        else {drawHandSkeleton(ctx,demoHand('open',time),70,10,180,210,false,'#655c43');ctx.fillStyle='#b6a98b';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('等待手掌进入镜头',160,230);}
        const text=LABELS[feedback.name];if($('gesture-feedback').textContent!==text)$('gesture-feedback').textContent=text;
        guide.querySelector('.gesture-progress i').style.width=`${feedback.progress*100}%`;
        if(recordCanvas&&(starting||(recorder&&recorder.state==='recording'))&&performance.now()-lastFrame>=1000/30){
            lastFrame=performance.now();composeFrame(time);
        }
    }

    function composeFrame(time) {
        const c=recordCanvas,ctx=c.getContext('2d'),scene=app.getRenderer().domElement;
        const scale=Math.min(c.width/scene.width,c.height/scene.height),w=scene.width*scale,h=scene.height*scale;
        ctx.fillStyle='#050505';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(scene,(c.width-w)/2,(c.height-h)/2,w,h);
        // Titles live outside WebGL; draw them explicitly into the recording.
        const sx=c.width/window.innerWidth,sy=c.height/window.innerHeight;
        for(const el of app.getTitle()) {
            const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
            ctx.save();ctx.translate((rect.x+rect.width/2)*sx,(rect.y+rect.height/2)*sy);ctx.scale(sx,sy);
            ctx.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=style.color;ctx.fillText(el.textContent,0,0);ctx.restore();
        }
        const unit=c.width/1920, bottom=c.height-28*unit, cw=132*unit,ch=192*unit;
        ctx.save();if(app.isLightActive())ctx.globalAlpha=.2;
        POSES.forEach(([pose,title,sub],i)=>{
            const x=c.width/2+(i-2.5)*(cw+12*unit),y=bottom-ch;
            ctx.fillStyle='rgba(12,15,16,.85)';ctx.fillRect(x,y,cw,ch);
            drawGestureDemo(ctx,pose,time,x+20*unit,y+12*unit,cw-40*unit,112*unit);
            ctx.fillStyle='#ffe4a3';ctx.textAlign='center';ctx.font=`${18*unit}px sans-serif`;
            ctx.fillText(title,x+cw/2,y+148*unit);ctx.font=`${14*unit}px sans-serif`;ctx.fillText(sub,x+cw/2,y+172*unit);
        });
        ctx.restore();
        const hw=270*unit,hh=220*unit,hx=c.width-hw-28*unit,hy=bottom-hh;
        ctx.fillStyle='rgba(12,15,16,.9)';ctx.fillRect(hx,hy,hw,hh);
        const lm=app.getLandmarks();drawHandSkeleton(ctx,lm||demoHand('open',time),hx+35*unit,hy+12*unit,hw-70*unit,hh-55*unit,!!lm,lm?'#ffe4a3':'#655c43');
        ctx.fillStyle='#ffe4a3';ctx.font=`${16*unit}px sans-serif`;ctx.textAlign='center';ctx.fillText(LABELS[feedback.name],hx+hw/2,hy+hh-16*unit);
        if(countdown){ctx.fillStyle='#fff1c1';ctx.font=`${130*unit}px sans-serif`;ctx.fillText(String(countdown),c.width/2,c.height/2);}
    }

    async function startRecording() {
        const renderer=app.getRenderer();if(!renderer)return;
        starting=true;button.textContent='取消倒计时';
        try {
            const portrait=window.innerHeight>window.innerWidth;
            recordCanvas=document.createElement('canvas');recordCanvas.width=portrait?1080:1920;recordCanvas.height=portrait?1920:1080;
            savedRatio=renderer.getPixelRatio();
            const ratio=Math.max(recordCanvas.width/window.innerWidth,recordCanvas.height/window.innerHeight);
            renderer.setPixelRatio(Math.max(savedRatio,Math.min(ratio,3)));app.getComposer().setPixelRatio(renderer.getPixelRatio());
            if(!audioContext){audioContext=new (window.AudioContext||window.webkitAudioContext)();audioSource=audioContext.createMediaElementSource(app.audio);audioDestination=audioContext.createMediaStreamDestination();audioSource.connect(audioContext.destination);audioSource.connect(audioDestination);}
            await audioContext.resume();await app.audio.play();
            for(let n=3;n>0&&starting;n--){countdown=n;setStatus(`准备录制 ${n} · 先把手放入镜头`);await new Promise(resolve=>setTimeout(resolve,1000));}
            countdown=0;
            if(!starting){releaseRecording();return;}
            stream=recordCanvas.captureStream(30);
            for(const track of audioDestination.stream.getAudioTracks())stream.addTrack(track.clone());
            const mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
            const chunks=[];
            recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:12000000,audioBitsPerSecond:192000});
            const size=[recordCanvas.width,recordCanvas.height];
            recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
            recorder.onerror=()=>{setStatus('录制中断，请重试');if(recorder.state!=='inactive')recorder.stop();else releaseRecording();};
            recorder.onstop=()=>{
                const type=recorder.mimeType,blob=new Blob(chunks,{type}),seconds=Math.max(1,Math.round((performance.now()-started)/1000));
                releaseRecording();
                if(!blob.size){setStatus('没有生成视频，请重新录制');return;}
                if(resultURL)URL.revokeObjectURL(resultURL);resultURL=URL.createObjectURL(blob);
                const dialog=$('record-result');dialog.querySelector('video').src=resultURL;
                $('record-details').textContent=`${size[0]} × ${size[1]} · ${seconds} 秒 · ${(blob.size/1024/1024).toFixed(1)} MB · 请回放确认画面与声音`;
                const link=$('record-download');link.href=resultURL;link.download=`圣诞树-${new Date().toISOString().replace(/[:.]/g,'-')}.${type.includes('mp4')?'mp4':'webm'}`;
                setStatus('录制完成 · 可回放、下载');dialog.showModal();
            };
            recorder.start(1000);starting=false;started=performance.now();button.textContent='■ 停止并预览';button.classList.add('recording');
            timer=setInterval(()=>{const s=Math.floor((performance.now()-started)/1000);setStatus(`正在录制 ${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')} · 含音乐和线稿`);},250);
        } catch(error) {starting=false;releaseRecording();setStatus(`录制未开始：${error.message}。请检查音乐后重试`);}
    }

    function stopRecording() {if(recorder&&recorder.state==='recording'){button.disabled=true;button.textContent='正在生成视频…';recorder.stop();}}
    function releaseRecording() {
        clearInterval(timer);timer=null;countdown=0;
        if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
        if(savedRatio!==null){app.getRenderer().setPixelRatio(savedRatio);app.getComposer().setPixelRatio(savedRatio);savedRatio=null;}
        recordCanvas=null;button.disabled=false;button.textContent='● 开始录制';button.classList.remove('recording');
        setStatus('录制包含音乐与手势线稿');
    }
    return {setupInteraction,renderInteraction,updateGestureFeedback,drawHandSkeleton};
}
