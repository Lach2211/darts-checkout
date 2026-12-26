(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icons = {
    grid:'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm11 0h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Zm11 0h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z',
    star:'m12 2.2 3.13 6.35 7.03 1.02-5.09 4.96 1.2 7L12 18.22l-6.28 3.31 1.2-7-5.08-4.96 7.02-1.02Z',
    cloud:'M6 19a5 5 0 0 1-.7-9.95 7 7 0 0 1 13.57 1.8A4.1 4.1 0 0 1 18 19Z',
    audio:'M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    mute:'M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5',
    full:'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5',
    exit:'M8 3v5H3m13-5v5h5M8 21v-5H3m13 5v-5h5',
    settings:'M9.6 4.4 10.3 2h3.4l.7 2.4 2.6 1.5 2.45-.5 1.7 3-1.65 1.9v3.4l1.65 1.9-1.7 3-2.45-.5-2.6 1.5-.7 2.4h-3.4l-.7-2.4L7 18.1l-2.45.5-1.7-3 1.65-1.9v-3.4L2.85 8.4l1.7-3 2.45.5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
    timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v3m5.5 2.5L19 6m-7 8 3-3.5',
    parts:'m12 2 10.5 18H1.5Zm-5.25 9h10.5L12 20Z',
    tap:'M8 10a6 6 0 1 1 11-2M11 14V7a1.6 1.6 0 0 1 3.2 0v5l4.8 1.2q2.5.6 1.7 3.8l-1.5 5H10l-5-7q-.9-2 1.5-2L11 16Z',
    drag:'M12 2v20M8 6l4-4 4 4m-8 12 4 4 4-4M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4',
    undo:'m9 4-6 6 6 6m-6-6h10c5 0 8 3 8 9',
    restart:'M3 4v6h6M3.3 10a9 9 0 1 1 1.3 7',
    shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2.6 0 5-3.6m4-5C15.5 7 16 6 19 6h2m-3-3 3 3-3 3',
    ccw:'M3 9a9 9 0 1 1 .8 8M3 3v6h6M12 12v-1',
    cw:'M21 9a9 9 0 1 0-.8 8M21 3v6h-6M12 12v-1',
    hint:'M9 17c0-3.5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5.5-4 9Zm1 3h4m-3 2h2m-1-5v-6l-2-2m2 2 2-2',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2q-2 1-2 2.4m0 3h.01',
    keyboard:'M2 5h20v14H2ZM6 9h.1M10 9h.1m3.9 0h.1m3.9 0h.1M6 12h.1M10 12h.1m3.9 0h.1m3.9 0h.1M8 15h8',
    minus:'M5 12h14', plus:'M5 12h14m-7-7v14', close:'M6 6l12 12M6 18 18 6',
    next:'M4 12h16m-7-7 7 7-7 7',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2'
  };
  function icon(name, cls='') {
    return '<svg class="ico '+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(n => n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)));

  // Draw the sky once per viewport. Only a handful of glints move while idle.
  function sky() {
    const canvas=$('sky'), w=innerWidth, h=innerHeight;
    const d=Math.min(devicePixelRatio,2,Math.sqrt(6000000/(w*h)));
    canvas.width=w*d; canvas.height=h*d;
    const ctx=canvas.getContext('2d');
    ctx.scale(d,d);
    let seed=873;
    function rand(){ seed=seed*16807%2147483647; return seed/2147483647; }
    const noise=Float32Array.from({length:65536},rand);
    function sample(x,y) {
      const i=Math.floor(x), j=Math.floor(y), k=(i+256*j)&65535;
      let a=x-i,b=y-j; a*=a*(3-2*a); b*=b*(3-2*b);
      return (noise[k]*(1-a)+noise[(k+1)&65535]*a)*(1-b)
        + (noise[(k+256)&65535]*(1-a)+noise[(k+257)&65535]*a)*b;
    }
    const cloud=document.createElement('canvas');
    const nx=cloud.width=Math.min(880,Math.round(w*.64)),ny=cloud.height=Math.min(680,Math.round(h*.64));
    const ink=cloud.getContext('2d'), photo=ink.createImageData(nx,ny);
    for(let i=0;i<ny;i++) for(let j=0;j<nx;j++) {
      const x=j/nx,y=i/ny, u=x*5+21, v=y*4+sample(u,5)*1.45+5;
      let s=0;
      for(let f=1;f<=128;f*=2) s+=(sample(u*f,v*f)-.45)/Math.pow(f,.68);
      const left=Math.exp(-Math.pow((x-.04)*3.1,2)-Math.pow((y-.6+.39*x+s*.095)*4,2));
      const right=Math.exp(-Math.pow((x-1)*3.1,2)-Math.pow((y-.81*x+.19+s*.1)*3.9,2));
      const mist=Math.max(.08,s+.6);
      const a=left*mist, b=right*mist;
      const center=Math.exp(-((x-.5)**2*9+(y-.45)**2*5));
      const pos=4*(i*nx+j);
      photo.data[pos]=6+7*center+10*a+58*b+2*s;
      photo.data[pos+1]=10+17*center+46*a+19*b+3*s;
      photo.data[pos+2]=31+35*center+90*a+102*b+8*s;
      photo.data[pos+3]=255;
    }
    ink.putImageData(photo,0,0);
    ctx.drawImage(cloud,0,0,w,h);
    const unit=Math.max(.65,Math.min(w/1400,h/860,2.4));
    function halo(x,y,r,color) {
      const light=ctx.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,color);light.addColorStop(1,'transparent');
      ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    ctx.globalCompositeOperation='lighter';
    for(let n=0;n<Math.min(4200,w*h/940);n++){
      const x=rand()*w,y=rand()*h,r=(.32+Math.pow(rand(),5)*1.06)*unit;
      ctx.globalAlpha=(.16+.76*rand())*(Math.abs(x/w-.5)>.18?1:.64);
      ctx.fillStyle=['#a2b9ee','#e1e4ff','#91c9ef','#a1b3fa'][n%4];
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
      if(r>1.17*unit){
        halo(x,y,r*6,'#74aeff6b');
        if(n%4===0){
          ctx.beginPath();ctx.moveTo(x-r*4,y);ctx.lineTo(x+r*4,y);ctx.moveTo(x,y-r*5);ctx.lineTo(x,y+r*5);
          ctx.strokeStyle='#c1e3ffba'; ctx.lineWidth=.72*unit;ctx.stroke();
        }
      }
    }
    ctx.globalAlpha=1;
    function streak(x,y,len,tilt) {
      ctx.save();ctx.translate(w*x,h*y);ctx.rotate(tilt);
      const grad=ctx.createLinearGradient(0,0,len*unit,0);
      grad.addColorStop(0,'#a2d9ffbd');grad.addColorStop(1,'#568be900');
      ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(0,1.2*unit);ctx.lineTo(len*unit,0);ctx.lineTo(0,-.5*unit);ctx.fill();
      halo(0,0,7*unit,'#8dc6ffc4');ctx.restore();
    }
    streak(.125,.26,182,-.46);streak(.773,.207,92,-.53);streak(.858,.844,155,-.5);
    ctx.globalCompositeOperation='source-over';
    function planet(x,y,r,colors,ring=false) {
      ctx.save();ctx.translate(x*w,y*h);ctx.scale(r,r);ctx.rotate(-.34);
      ctx.globalCompositeOperation='lighter';
      halo(0,0,1.68,colors[0]+'55');ctx.globalCompositeOperation='source-over';
      function orbit(front) {
        for(const [width,rad,alpha] of [[.10,1.65,'4e'],[.02,1.88,'8a'],[.016,1.44,'77'],[.035,1.79,'6e'],[.16,1.56,'2c']]){
          ctx.lineWidth=width;ctx.strokeStyle=colors[0]+alpha;
          ctx.beginPath();ctx.ellipse(0,0,rad,rad*.16,0,front?0:Math.PI,front?Math.PI:2*Math.PI);ctx.stroke();
        }
      }
      if(ring)orbit(false);
      const grad=ctx.createRadialGradient(.22,.38,.1,.24,.41,1.48);
      [colors[1],colors[1],colors[2],colors[3],colors[4],colors[0]].forEach((c,i)=>
        grad.addColorStop([0,.39,.69,.88,.976,1][i],c));
      ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();
      ctx.save();ctx.clip();
      ctx.strokeStyle=colors[0];
      for(let j=0;j<74;j++){
        ctx.globalAlpha=.008+rand()*.054;
        ctx.lineWidth=.002+rand()*.026;
        const row=rand()*2.2-1.1;
        ctx.beginPath();ctx.moveTo(-1,row);ctx.quadraticCurveTo(0,row+.2,1,row);
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
      ctx.strokeStyle=colors[0]+'69';ctx.lineWidth=.009;ctx.stroke();
      if(ring)orbit(true);ctx.restore();
    }
    ctx.globalAlpha=.88;
    planet(.926,.311,Math.min(w*.052,72*unit),['#cc94ff','#0d0e37','#2a1e61','#6237a6','#bf89ff'],true);
    ctx.globalAlpha=.84;
    planet(.06,.7,Math.min(w*.031,46*unit),['#6ad5ff','#08132d','#0d2b63','#155fac','#8bdfff']);
    ctx.globalAlpha=1;
    $('twinkle').replaceChildren();
    for(let i=0;i<Math.min(36,Math.ceil(w*h/19000));i++){
      const node=document.createElement('i'),size=(1+rand()*2.2)*unit;
      node.style.cssText='left:'+rand()*100+'%;top:'+rand()*100+'%;animation-delay:-'+rand()*9+'s;width:'+size+'px;height:'+size+'px';
      $('twinkle').append(node);
    }
  }
  let skyTimer;
  addEventListener('resize',()=>{clearTimeout(skyTimer);skyTimer=setTimeout(sky,180)});
  sky();

  // Short, non-musical contact and glass sounds generated on gesture.
  let audio;
  function sound(type) {
    if(!$('soundSwitch').checked) return;
    try {
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime;
      const [freq,end,duration,amp]=({
        snap:[970,590,.21,.076], turn:[510,225,.09,.055],
        win:[835,1240,.68,.07], undo:[370,200,.14,.05], tap:[680,490,.1,.047]
      })[type];
      for(const ratio of [1,2.36,3.8]) {
        const osc=audio.createOscillator(),gain=audio.createGain();
        osc.frequency.setValueAtTime(freq*ratio,t);
        osc.frequency.exponentialRampToValueAtTime(end*ratio,t+duration*.62);
        gain.gain.setValueAtTime(.00001,t);
        gain.gain.exponentialRampToValueAtTime(amp/(ratio*ratio),t+.004);
        gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
        osc.connect(gain);gain.connect(audio.destination);
        osc.start(t);osc.stop(t+duration+.01);
      }
    }catch{}
  }
  const fx=$('fx'),ctx=fx.getContext('2d');
  let frame=0, sparks=[];
  function burst(x,y,color,win=false) {
    if(!$('motionSwitch').checked) return;
    if(!frame){
      const d=Math.min(2,devicePixelRatio);
      fx.width=innerWidth*d;fx.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);
      frame=requestAnimationFrame(animate);
    }
    const unit=Math.min(1.7,Math.max(.7,innerHeight/800));
    for(let i=0;i<(win?86:24);i++){
      const a=Math.random()*2*Math.PI,v=(.45+Math.random())*unit*(win?460:110);
      sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(win?250:20),unit,
        born:performance.now(),size:unit*(1.9+Math.random()*(win?6:3)),
        tint:win?['#ffae45','#97fcff','#ff6cab','#a887ff','#fff'][i%5]:i%3?color:'#fff',
        life:(.65+Math.random()*.55)*(win?1.32:.55),win});
    }
  }
  function animate(now){
    ctx.clearRect(0,0,fx.width,fx.height);
    if(!$('motionSwitch').checked) sparks=[];
    sparks=sparks.filter(p=>(now-p.born)/1000<p.life);
    for(const p of sparks){
      const t=Math.max(0,now-p.born)/1000,remain=1-t/p.life;
      ctx.save();ctx.translate(p.x+t*p.vx,p.y+t*p.vy+t*t*(p.win?460:95)*p.unit);
      ctx.rotate(p.vx+t*6);ctx.globalAlpha=Math.min(1,remain*2);
      ctx.fillStyle=p.tint;const k=p.size*Math.sqrt(remain);
      ctx.beginPath();ctx.moveTo(0,-k*1.35);ctx.lineTo(k,k);ctx.lineTo(-k,k);ctx.fill();
      ctx.restore();
    }
    frame=sparks.length?requestAnimationFrame(animate):0;
  }
  window.PrismArt={icon,sound,burst};
})();
