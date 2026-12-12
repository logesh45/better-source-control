// Nine scroll stops, one continuous world. The counts belong to the illustration.
(async function story(){
  const root=document.querySelector('#journey');
  const get=sel=>root.querySelector(sel);
  const hero=get('.hero'),intro=get('.intro'),chapter=get('.chapter'),nav=get('.story-nav');
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:600px)');
  const sky=get('.sky'),stars=sky.getContext('2d');
  const stage=get('.stage'),ctx=stage.getContext('2d');
  const valley=get('.land'),art=get('.land img'),city=get('.city');
  const pick=get('.pick'),agents=get('.agents');
  const chapters=[
    ['One agent'],
    ['The swarm','Now give them one repo.','Give each agent a Git worktree. They can all edit at once. How do they know who’s working on what?'],
    ['Worktrees','Isolation is only half the job.','Git worktrees separate files. They don’t tell Agent 47 that Agent 12 already built the login guard.'],
    ['Better','Give them a shared memory.','Better sessions record each agent’s task and claims. Pick a robot to see its assignment.'],
    ['Context','Agent 47 finds yesterday’s work.','A search leads back to Agent 12’s checkpoint. After inspecting it, Agent 47 takes the missing tests.','better context --file auth.ts --symbol login'],
    ['Code graph','Two files. One fragile link.','Agent 12 changes login. Agent 83 edits the screen that imports it. Better flags the dependency so they can check the change together.','better --json graph neighborhood --file auth.ts'],
    ['Compose','Which changes fit together?','Two agents claimed the same file. Composition stops until they reconcile their edits and save new checkpoints.','better compose'],
    ['Frontier','100 agents. One frontier.','After tests and review, the team accepts a release. Each contribution still leads back to the session that made it.','better release accept <release-id> --by human:owner'],
    ['Git bridge','Bring Git along.','Import a Git snapshot to start. Export the accepted work as a patch for your usual review process.','better export git frontier --patch /tmp/frontier.patch'],
    ['Your turn','What will your agents build?','Give your coding agent the Better skill. Let it find prior work, start a session and save its first checkpoint.']
  ];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(p,a,b)=>{const u=clamp((p-a)/(b-a));return u*u*(3-2*u)};
  const mix=(a,b,f)=>a+(b-a)*f;
  const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  await art.decode();
  let w,h,dpr,visible=false,frame,last=-100,current=-1,selected=46;
  const points=Array.from({length:100},()=>({}));
  function jump(i){
    window.scrollTo({top:root.offsetTop+(root.offsetHeight-h)*i/(chapters.length-1),behavior:'smooth'});
  }
  const stops=chapters.map(([name],i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',name);
    button.onclick=()=>jump(i);
    nav.append(button);
    return button;
  });
  get('#tour').onclick=e=>{
    if(!motion.matches)return;
    e.preventDefault();
    jump(1);
  };
  function select(i){
    selected=Math.max(0,Math.min(99,i));
    pick.setAttribute('aria-valuenow',selected+1);
    pick.setAttribute('aria-valuetext',agentName(selected));
  }
  function agentName(i){
    const task=({11:'Login guard',46:'Login tests',82:'Login screen'})[i]||
      ['Docs','Payments','Search','Data','Settings'][i%5];
    return '#'+(i+1)+' / '+task;
  }
  pick.onclick=e=>{
    const bounds=hero.getBoundingClientRect();
    let best=Infinity;
    points.forEach(({x,y},i)=>{
      const d=Math.hypot(e.clientX-bounds.left-x,e.clientY-bounds.top-y);
      if(d<best){best=d;select(i)}
    });
  };
  pick.onkeydown=e=>{
    const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:10,ArrowUp:-10}[e.key];
    if(step){e.preventDefault();select(selected+step)}
  };
  function narrate(p,count){
    const i=Math.round(p);
    if(current!==i){
      current=i;
      const [name,title,copy,command]=chapters[i];
      get('.kicker').textContent='Simulation / '+name;
      get('.chapter h2').textContent=title||'';
      get('.chapter p').textContent=copy||'';
      get('.chapter code').textContent=command||'';
      get('.chapter .btn').hidden=i!==9;
      chapter.toggleAttribute('data-compose',i===6);
      intro.inert=i!==0;
      chapter.setAttribute('aria-hidden',String(i===0));
      pick.hidden=i!==3;
      stops.forEach((b,n)=>{
        b.classList.toggle('past',n<i);
        if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      });
      get('output').textContent=i?'0'+i+' / 09':'Scroll ↓';
      hero.toggleAttribute('data-dark',i>=2&&i<=8);
    }
    if(i===1)get('.chapter h2').textContent=count+' agents. One repo.';
    const alpha=1-ease(Math.abs(i-p),.32,.5);
    intro.style.opacity=i===0?alpha:0;
    chapter.style.opacity=i===0?0:alpha;
    chapter.style.translate='0 '+Math.round(12*(i-p))+'px';
    chapter.style.top=(i>=7&&h>740&&w>610?'26%':'28%');
  }

  // Split the painted valley at its ridgeline, and fill in the original walkers' footprints.
  const backdrop=surface(1942,809),base=backdrop.getContext('2d');
  const ridge=new Path2D('M0 280L115 224L173 270L203 284L219 272L250 307L288 299L358 366L407 377L456 404L490 401L503 410L555 386L630 440L695 452L763 440L835 469L884 462L946 475L999 445L1047 440L1047 405L1086 405L1086 445L1159 477L1230 444L1300 468L1390 428L1443 435L1530 395L1573 396L1657 336L1694 349L1750 305L1780 306L1827 273L1875 254L1942 290V810H0Z');
  base.clip(ridge);
  base.drawImage(art,0,0);
  [409,872,1398].forEach((x,i)=>{
    base.save();
    base.translate(x,0);
    base.clip(new Path2D('M38 575H80V602H137L158 622V680H175V730H150L163 740V775H29V742L0 732L-5 650H38Z'));
    base.drawImage(art,[245,650,1568][i],571,154,207,-15,571,202,207);
    base.restore();
  });
  const land=valley.querySelector('canvas').getContext('2d');
  function environment(p,t){
    const dark=ease(p,1.22,1.74)*(1-ease(p,8.28,8.74));
    const dusk=ease(p,.35,1.27)*(1-dark);
    const horizon=ease(p,6.42,6.97);
    const sw=sky.width,sh=sky.height;
    stars.clearRect(0,0,sw,sh);
    stars.globalAlpha=dusk;
    stars.fillStyle='#ffcc91';
    stars.fillRect(0,0,sw,sh);
    stars.globalAlpha=dark;
    const gradient=stars.createLinearGradient(0,0,0,sh);
    gradient.addColorStop(0,'#080e33');
    gradient.addColorStop(.57,horizon>.5?'#120962':'#222961');
    gradient.addColorStop(1,'#a25e9a');
    stars.fillStyle=gradient;
    stars.fillRect(0,0,sw,sh);
    stars.fillStyle='#ffffdf';
    for(let n=1;n<135;n++){
      const x=Math.floor(sw*(n*.618%1)),y=Math.floor(sh*(n*n*.2337%1));
      stars.globalAlpha=dark*(.5+.4*Math.sin(t*2+n))*(y<sh*.44&&Math.abs(x-sw/2)<350?.13:1);
      stars.fillRect(x,y,1,1);
      if(n%12===0){stars.fillRect(x-1,y,3,1);stars.fillRect(x,y-1,1,3)}
    }
    stars.globalAlpha=1;
    city.style.opacity=horizon;
    const sunrise=ease(p,8.29,8.96);
    city.style.filter='brightness('+(.45+.55*ease(p,6.73,7)+.15*sunrise)+')';
    city.style.maskImage='linear-gradient(transparent,#000 '+(10+32*sunrise)+'%)';
    city.style.transform='translateY('+(12*(1-horizon))+'%)';
    const show=1-ease(p,.37,1.2);
    valley.style.opacity=show;
    if(!show)return;
    land.clearRect(0,0,1942,809);
    const drift=18*Math.sin(t*.25);
    land.globalAlpha=1-ease(p,.12,.4);
    land.drawImage(art,0,0,335,224,-30+drift,-20,335,224);
    land.drawImage(art,1620,0,322,251,1640+drift,-16,322,251);
    land.globalAlpha=1;
    land.drawImage(backdrop,0,0);
    land.fillStyle='#ffffff99';
    for(let i=0;i<14;i++)land.fillRect(410+i*7%34,481+Math.floor((i*23+t*99)%61),3,10);
    land.fillStyle='#a3f8f1';
    land.fillRect(1052,403,33,28);
    for(let x=0;x<31;x+=2)land.drawImage(art,1052+x,405,2,22,1052+x,405+Math.round(Math.sin(x*.2-t*5)*x*.13),2,22);
  }

  // Keep the painted hiker for the close-ups. The instanced miniatures take over as we zoom out.
  const hiker=new Path2D('M0 661L10 650H42V627L55 615V604H46V582H73V605H65V615L71 610H123L146 620L151 628V677L139 687H131V696H138L146 690H160L168 699V713L160 722H139L131 716V730H113L108 739H79L70 733H11L5 724V708H1V693H8V686H0Z');
  const boots=[
    new Path2D('M59 726L38 740L36 750L44 767H73V751L86 735L76 726Z'),
    new Path2D('M103 736L122 768H138L157 751L154 738L146 734L137 735L122 723Z')
  ];
  function closeup(p,t){
    const home=p>8;
    const alpha=home?ease(p,8.35,8.94):1-ease(p,.06,.37);
    if(!alpha)return;
    const size=Math.min(w*.21,h*.168);
    const y=h-(w<600?68:80);
    const x=w/2-(home?0:size*.67);
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(x,y);
    if(home)island(0,0,size*1.6);
    else{
      ctx.save();
      ctx.scale(size/32,size/32);
      const built=ease(t,-1,3.5);
      ctx.fillStyle='#413042';
      ctx.fillRect(24,-2,35,3);
      ctx.beginPath();ctx.rect(23,-built*42,38,42);ctx.clip();
      ctx.fillStyle='#68342a';ctx.fillRect(28,-19,26,18);
      ctx.fillStyle='#ffda86';ctx.fillRect(30,-18,22,15);
      ctx.fillStyle='#6e372d';ctx.fillRect(33,-12,7,10);
      ctx.fillStyle='#0a4d61';ctx.fillRect(43,-13,7,7);
      ctx.fillStyle='#a3f8f1';ctx.fillRect(44,-12,5,5);
      for(let j=0;j<8;j++){
        ctx.fillStyle='#632d2f';ctx.fillRect(24+j*2,-19-j*2,34-j*4,4);
        ctx.fillStyle='#ff7137';ctx.fillRect(26+j*2,-19-j*2,30-j*4,2);
      }
      ctx.fillStyle='#213d3d';ctx.fillRect(41,-42,1,10);
      ctx.fillStyle='#d0ff55';ctx.fillRect(42,-42,9,6);
      ctx.restore();
    }
    ctx.scale(size/190,size/190);ctx.translate(-84,-768);
    function part(path){
      ctx.save();ctx.clip(path);ctx.drawImage(art,409,580,169,190,0,580,169,190);ctx.restore();
    }
    const step=Math.sin(t*5);
    boots.forEach((boot,i)=>{
      const hip=i?110:74;
      ctx.save();ctx.translate(hip,727);
      ctx.rotate((i?1:-1)*(.5+.37*step));
      ctx.translate(-hip,-727);part(boot);ctx.restore();
    });
    ctx.translate(0,-Math.round(Math.abs(step)*6));part(hiker);
    ctx.restore();
    points[0].size*=1-alpha;
  }

  // A procedural sprite sheet works with WebGL even on file:// previews.
  const colors=['#ff832c','#fff1d1','#639aff','#61efbb','#ff829a'];
  function sprite(color,step){
    const cell=surface(32,36),c=cell.getContext('2d');
    const ink='#101229',shadow='#4b3857';
    function block(x,y,w,h,fill,border=1){
      c.fillStyle=ink;c.fillRect(x-border,y-border,w+border*2,h+border*2);
      c.fillStyle=fill;c.fillRect(x,y,w,h);
    }
    for(let j=0;j<2;j++){
      const x=10+j*9+(step?1:-1)*(j?2:-2);
      block(x,27,4,5,shadow);
      block(x,31,7,3,'#546483');
      block(x+1,31,4,1,'#b1b8ba',0);
    }
    block(2,18,8,10,'#995840');
    block(3,17,5,6,'#ffd285');
    block(9,20,17,9,color);
    block(14,22,8,5,ink);
    block(15,23,6,3,'#f8fff3',0);
    block(6,21-step,5,6,color);
    block(6,26-step,5,3,shadow);
    block(25,20+step,4,5,color);
    block(27,23+step,4,4,shadow);
    block(10,3,1,6,'#fbe5a5');
    block(9,1,3,3,color);
    block(8,7,19,13,color);
    block(6,9,23,9,color);
    block(8,9,19,10,color,0);
    block(9,7,15,1,'#fff2bf',0);
    block(13,10,15,8,ink);
    block(6,12,3,5,shadow);
    block(17,12,2,4,'#fff7b1',0);
    block(24,12,2,4,'#fff7b1',0);
    return cell;
  }
  const sprites=colors.flatMap(color=>[sprite(color,0),sprite(color,1)]);
  function makeRenderer(){
    const gl=window.THREE&&agents.getContext('webgl2',{alpha:true,antialias:false});
    if(!gl)return null;
    const renderer=new THREE.WebGLRenderer({canvas:agents,context:gl,alpha:true,antialias:false});
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,1,5000);
    const plane=new THREE.PlaneGeometry(1,1),pose=new THREE.Object3D();
    const batches=sprites.map(image=>{
      const texture=new THREE.CanvasTexture(image);
      texture.magFilter=texture.minFilter=THREE.NearestFilter;
      texture.colorSpace=THREE.SRGBColorSpace;
      const material=new THREE.MeshBasicMaterial({map:texture,alphaTest:.5,side:2});
      const batch=new THREE.InstancedMesh(plane,material,100);
      batch.frustumCulled=false;
      scene.add(batch);
      return batch;
    });
    return {
      resize(){
        renderer.setPixelRatio(dpr);
        renderer.setSize(w,h,false);
        camera.aspect=w/h;
        camera.position.z=h/(2*Math.tan(25*Math.PI/180));
        camera.updateProjectionMatrix();
      },
      draw(){
        batches.forEach(b=>b.count=0);
        for(const {x,y,size,face,frame,z} of points){
          if(size<1)continue;
          const batch=batches[frame],ratio=1-z/camera.position.z;
          pose.position.set((x-w/2)*ratio,(h/2-y+size*.5)*ratio,z);
          pose.scale.set(face*size*ratio*32/36,size*ratio,1);
          pose.updateMatrix();
          batch.setMatrixAt(batch.count++,pose.matrix);
        }
        batches.forEach(b=>b.instanceMatrix.needsUpdate=true);
        renderer.render(scene,camera);
      }
    };
  }
  let swarm;
  try{swarm=makeRenderer()}catch(error){console.warn('Using canvas sprites',error)}
  function drawAgents(){
    if(swarm){swarm.draw();return}
    for(const {x,y,size,frame,face} of points){
      if(size<1)continue;
      ctx.save();ctx.translate(x,y);ctx.scale(face,1);
      ctx.drawImage(sprites[frame],-size*4/9,-size,size*8/9,size);
      ctx.restore();
    }
  }
  function label(text,x,y,color='#ffedb0'){
    ctx.font='bold '+(w<600?12:14)+'px monospace';
    const width=ctx.measureText(text).width+20;
    x=Math.min(w-6-width/2,Math.max(width/2+6,x));
    ctx.fillStyle='#0c1430';
    ctx.fillRect(x-width/2,y-16,width,30);
    ctx.strokeStyle=color;ctx.lineWidth=1.5;
    ctx.strokeRect(x-width/2,y-16,width,30);
    ctx.textAlign='center';ctx.fillStyle=color;
    ctx.fillText(text,x,y+4);
  }
  function island(x,y,size){
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    ctx.scale(size/32,size/32);
    for(const [offset,length,fill] of [[0,32,'#142134'],[2,29,'#694456'],[5,24,'#493853'],[8,16,'#382848'],[11,9,'#231d3f']]){
      ctx.fillStyle=fill;
      ctx.fillRect(-length/2,offset,length,4);
    }
    ctx.fillStyle='#589444';ctx.fillRect(-16,-2,32,5);
    ctx.fillStyle='#b8f26a';ctx.fillRect(-14,-3,28,3);
    ctx.fillStyle='#52c779';ctx.fillRect(-10,0,7,2);ctx.fillRect(5,-2,4,5);
    ctx.restore();
  }
  function arc(a,b,bend,color,t,width=2){
    const mid=(a.x+b.x)/2,top=Math.min(a.y,b.y)-bend;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mid,top,b.x,b.y);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    const u=t%1,v=1-u;
    ctx.fillStyle=color;
    const x=a.x*v*v+2*mid*v*u+b.x*u*u,y=a.y*v*v+2*top*v*u+b.y*u*u;
    ctx.fillRect(x-3,y-3,6,6);
    return {x,y};
  }
  function plot(p,t,count){
    const mobile=w<680;
    const fill=ease(p,.08,.97);
    const split=ease(p,1.2,1.92);
    const ordered=ease(p,2.33,2.96);
    const focus=ease(p,3.32,3.94)*(1-ease(p,5.28,5.86));
    const end=ease(p,6.45,6.98);
    const cellW=Math.min(w*.09,h*.117),cellH=h*(mobile?.038:.041);
    const unit=Math.min(cellW*.7,cellH*.68);
    const large=Math.min(w*.19,h*.137);
    const pairY=h*.732;
    const center={x:w/2,y:h*.59};
    for(let i=0;i<100;i++){
      const col=i%10,row=Math.floor(i/10);
      const point=points[i],pair=i===11||i===46||i===82;
      const shift=ease(p,4.3,4.77);
      const special=i===11?1:i===46?1-shift:i===82?shift:0;
      const lane=(i===11?-1:1)*Math.min(w*.232,245);
      const stagger=(i*37%100)/100;
      const appear=i===0?1:ease(p,.13+.68*stagger,.26+.68*stagger);
      const scale=i===0?mix(large,unit,fill):unit*appear;
      const chaos=split*(1-ordered);
      const tx=w/2+(col-4.5+(row%2-.5)*.3)*cellW;
      const ty=h*.692+(row-4.5)*cellH;
      const start=i===0?w/2:(col<5?-80:w+80);
      const x=mix(start,tx,i===0?fill:appear)+Math.sin(t*2+i)*(mobile?1:3);
      const y=mix(h*.906,ty,i===0?fill:appear)+Math.sin(t*2+i)*cellH*.18*chaos;
      const spread=1+focus*.85;
      const converge=ease(p,6.43+stagger*.3,6.93+stagger*.07);
      point.x=mix(mix(w/2+(x-w/2)*spread,w/2+lane,focus*special),center.x,converge);
      point.y=mix(mix(h*.7+(y-h*.7)*spread,pairY,focus*special),center.y,converge);
      point.size=mix(scale*(1-focus),large*special,focus)*(1-converge);
      point.size*=1+.035*Math.sin(t*6+i);
      point.face=i===11?1:pair&&focus>.2?-1:col<5?1:-1;
      point.frame=(i===11?0:i===46?1:i===82?2:i%5)*2+Math.floor(t*5+i)%2;
      point.z=row*2+focus*special*100;
    }
    if(p>=6.99){
      points.forEach(pt=>pt.size=0);
      const home=ease(p,8.28,8.89);
      Object.assign(points[0],{x:w*.5,y:h*.89,size:large*home,face:1});
      return;
    }
    const risk=ease(p,1.65,2.14)*(1-ease(p,2.39,2.74));
    if(risk){
      ctx.globalAlpha=risk;
      for(let i=0;i<80;i++){
        const a=points[i],b=points[(i*23+19)%100];
        arc(a,b,(i%7+1)*cellH*.29,'#ff657485',t*.45+i*.163,1.5);
      }
      ctx.globalAlpha=1;
    }
    const links=ordered*(1-focus)*(1-end);
    if(links>0){
      ctx.globalAlpha=links;
      for(let i=0;i<100;i++){
        const a=points[i],b=points[i%10===0?Math.max(0,i-10):i-1];
        arc(a,b,4,'#65eadc88',t*.48+i*.23,1.5);
      }
      ctx.globalAlpha=1;
    }
    for(const pt of points){
      if(pt.size<2)continue;
      if(p>.22)island(pt.x,pt.y,pt.size*1.18*ease(p,.22,.68));
      else{
        ctx.fillStyle='#49212166';
        ctx.fillRect(pt.x-pt.size*.39,pt.y-3,pt.size*.78,5);
      }
    }
    if(p>.8&&p<1.47)label(count+' workspaces',w/2,h*.442);
    if(p>1.68&&p<2.39)label('4,950 possible pairs',w/2,h*.441,'#ffabaa');
    if(p>2.58&&p<3.4){
      const pt=points[selected];
      ctx.strokeStyle='#dcff76';ctx.lineWidth=3;
      ctx.strokeRect(pt.x-unit*.65,pt.y-unit*1.17,unit*1.3,unit*1.5);
      label(agentName(selected),w/2,h*.439,'#dcff76');
    }
    if(focus>.87){
      const a=points[11],b=points[p<4.5?46:82];
      const path=p<4.5?'Checkpoint found':'Dependency risk';
      const hue=p<4.5?'#ffdc73':'#ffa379';
      const stamp=arc({x:a.x,y:a.y-a.size*.56},{x:b.x,y:b.y-b.size*.56},h*.15,hue,t*.42,3);
      ctx.save();
      ctx.translate(stamp.x,stamp.y);
      ctx.fillStyle='#141635';ctx.fillRect(-14,-14,28,28);
      ctx.fillStyle=hue;
      if(p<4.5){
        ctx.fillRect(-9,-8,18,16);
        ctx.fillStyle='#141635';ctx.fillRect(-6,-8,11,6);ctx.fillRect(-6,2,12,6);
      }else{
        ctx.fillRect(-2,-10,5,12);ctx.fillRect(-2,5,5,5);
      }
      ctx.restore();
      label(path,w/2,h*.539,hue);
      label('#12 / auth.ts',a.x,pairY+large*.48+14);
      label(p<4.5?'#47 / tests':'#83 / view.tsx',b.x,pairY+large*.48+14);
    }
    if(p>5.65&&p<6.93){
      const fixed=p>6.18;
      if(!fixed)arc(points[43],points[46],cellH*2,'#ff6755',t,4);
      const saved=Math.round(mix(100,147,ease(p,5.62,6.38)));
      const caption=fixed?saved+' checkpoints / clear':saved+' checkpoints / 1 overlap';
      label(caption,w/2,h*.458,fixed?'#dcff76':'#ff9d91');
      ctx.fillStyle='#dcff76';
      points.forEach((pt,i)=>{
        if(pt.size>8&&i<100*ease(p,5.68,6.36))ctx.fillRect(pt.x+pt.size*.4,pt.y-pt.size,5,5);
      });
    }
  }
  function reveal(p){
    const opacity=ease(p,2.29,2.49)*(1-ease(p,2.53,2.76));
    if(!opacity)return;
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.fillStyle='#080e33';
    ctx.fillRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    ctx.scale(opacity,opacity);
    ctx.rotate((1-opacity)*Math.PI/2);
    ctx.fillStyle='#dcff76';
    for(let i=0;i<4;i++){ctx.fillRect(-7,-58,14,116);ctx.rotate(Math.PI/4)}
    ctx.restore();
  }

  function arrival(p,t){
    const ch=city.clientHeight;
    const track=h-ch*.5+.034*Math.max(ch,w/3);
    if(p>6.7&&p<7.6){
      for(let i=0;i<6;i++){
        const u=(t*.53+i*.39)%1;
        ctx.globalAlpha=1-u;
        ctx.fillStyle=['#ffc847','#dcff76','#f2d6ff'][i%3];
        const x=w*(i<3?.17:.83)+Math.sin(i)*w*.1,y=h*(.51+i%3*.075);
        for(let j=0;j<20;j++){
          const angle=j*Math.PI/10,r=Math.sqrt(u)*Math.min(84,w*.12);
          ctx.fillRect(x+Math.cos(angle)*r,y+Math.sin(angle)*r+u*u*30,4,4);
        }
      }
      ctx.globalAlpha=1;
    }
    if(p<7.31||p>8.69)return;
    const scale=Math.min(1.6,w/410,ch/210);
    const pos=mix(-70,w+242*scale,ease(p,7.32,8.68));
    ctx.save();ctx.translate(pos,track);ctx.scale(scale,scale);
    function rect(x,y,width,height,color){
      ctx.fillStyle=color;ctx.fillRect(x,y,width,height);
    }
    for(let i=0;i<3;i++){
      const x=-66-i*86;
      rect(x-4,-35,87,30,'#09152e');
      rect(x,-32,79,23,i===0?'#e4492e':i===1?'#4571e0':'#14867f');
      rect(x,-10,79,3,'#ffd14f');
      if(i){
        ctx.font='bold 12px monospace';ctx.fillStyle='#fff';ctx.textAlign='center';
        ctx.fillText(i===2?'Git':p<8?'Import':'Patch',x+40,-17);
      }
      for(let n=0;n<3;n++){
        rect(x+8+24*n,-10,11,10,'#09152e');
        rect(x+11+24*n,-8,5,5,'#c19f81');
      }
    }
    rect(-65,-52,33,36,'#0c2232');
    rect(-59,-46,21,14,'#ffda84');
    rect(-69,-55,41,5,'#ffce51');
    rect(-13,-47,13,17,'#0c2232');
    rect(-16,-49,19,5,'#ffba47');
    rect(12,-30,5,12,'#ffef9c');
    for(let n=0;n<9;n++){
      const u=(t*.57+n/9)%1;
      ctx.globalAlpha=1-u;rect(-10-u*105,-63-u*41,9+16*u,10+12*u,'#fbf3f5');
    }
    ctx.restore();
  }
  function resize(){
    w=hero.clientWidth;h=hero.clientHeight;dpr=Math.min(2,devicePixelRatio);
    sky.width=Math.ceil(w/3);sky.height=Math.ceil(h/3);
    stage.width=w*dpr;stage.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
    swarm?.resize();
  }
  function paint(now){
    if(now-last>=33){
      const p=9*clamp(-root.getBoundingClientRect().top/(root.offsetHeight-h)),t=now/1000;
      const count=1+Math.round(99*ease(p,.14,.94));
      narrate(p,count);
      environment(p,t);
      ctx.clearRect(0,0,w,h);
      plot(p,t,count);
      arrival(p,t);
      closeup(p,t);
      reveal(p);
      agents.style.opacity=1-ease(p,2.29,2.49)*(1-ease(p,2.53,2.76));
      drawAgents();
      last=now;
    }
    frame=requestAnimationFrame(paint);
  }
  function play(){
    cancelAnimationFrame(frame);
    if(motion.matches&&visible&&!document.hidden)frame=requestAnimationFrame(paint);
  }
  function toggle(){
    root.classList.toggle('playing',motion.matches);
    if(motion.matches)resize();
    else{
      intro.style.opacity=1;intro.inert=false;
      valley.style.opacity=1;
      hero.removeAttribute('data-dark');
      valley.querySelector('canvas').getContext('2d').clearRect(0,0,1942,809);
      current=-1;
    }
    play();
  }
  new ResizeObserver(resize).observe(hero);
  motion.addEventListener('change',toggle);
  document.addEventListener('visibilitychange',play);
  toggle();
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(hero);
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
