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

  // A set of deterministic skies. Only the stars and the tiny meteor sprites
  // are animated. All cloud and planet textures are drawn once on scene change.
  const worlds=[
    // left and right dust clouds, first filament, second filament, inclination
    [[13,101,190],[107,45,208],.77,.27,-.83],
    [[187,61,24],[153,38,86],.32,.68,.56],
    [[15,96,146],[11,157,122],.48,.5,.5],
    [[85,112,169],[38,88,157],.63,.37,-.91],
    [[117,29,116],[207,38,118],.34,.66,.98],
    [[11,98,165],[42,144,191],.55,.45,-.66],
    [[172,35,56],[231,79,20],.74,.35,-.84],
    [[192,109,33],[120,56,210],.44,.72,.93],
    [[37,139,112],[78,168,92],.52,.68,.82],
    [[118,76,187],[176,45,103],.76,.39,-.64]
  ];
  let current=0,painted='',skyTimer,scheduled=false;
  function scene(index){
    current=worlds[index]?index:0;
    if(!scheduled){
      scheduled=true;
      requestAnimationFrame(()=>{
        scheduled=false;
        const key=[current,innerWidth,innerHeight,devicePixelRatio].join('-');
        if(key!==painted&&!$('universe').hidden){
          sky(current);painted=key;
        }
      });
    }
  }
  addEventListener('resize',()=>{clearTimeout(skyTimer);skyTimer=setTimeout(()=>scene(current),180)});
  new MutationObserver(()=>scene(current)).observe($('universe'),{attributes:true,attributeFilter:['hidden']});
  scene(0);

  function sky(id) {
    const canvas=$('sky'),w=innerWidth,h=innerHeight, portrait=h>w;
    if(!w||!h)return;
    const d=Math.min(devicePixelRatio,2,Math.sqrt(6000000/(w*h)));
    canvas.width=w*d; canvas.height=h*d;
    const ctx=canvas.getContext('2d');
    ctx.scale(d,d);
    let seed=873+id*97979;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647}
    const noise=Float32Array.from({length:65536},rand);
    function sample(x,y) {
      const i=Math.floor(x), j=Math.floor(y), k=(i+256*j)&65535;
      let a=x-i,b=y-j; a*=a*(3-2*a); b*=b*(3-2*b);
      return (noise[k]*(1-a)+noise[(k+1)&65535]*a)*(1-b)
        + (noise[(k+256)&65535]*(1-a)+noise[(k+257)&65535]*a)*b;
    }
    function cloudNoise(x,y){
      let sum=0;
      for(let f=.54;f>.04;f*=.57){
        sum+=f*(sample(x,y)-.5);
        const t=x;
        x=1.67*x-1.21*y+13;y=1.21*t+1.67*y+101;
      }
      return sum;
    }
    const limit=v=>Math.max(0,Math.min(1,v));
    const density=x=>1/(1+x*x);
    const [left,right,start,end,slope]=worlds[id];
    const tau=Math.PI*2;
    const cloud=document.createElement('canvas');
    const f=Math.min(.87,Math.sqrt((portrait?118000:174000)/(w*h)));
    const nx=cloud.width=Math.max(1,w*f|0),ny=cloud.height=Math.max(1,h*f|0);
    const ink=cloud.getContext('2d'), photo=ink.createImageData(nx,ny);
    const size=Math.sqrt(nx*ny),mist=photo.data;
    const rose=id===4,aurora=id===2;
    for(let i=0;i<ny;i++)for(let j=0;j<nx;j++){
      const x=j/nx,y=i/ny,u=j*5/size+17,v=i*5/size+38;
      const a=sample(u*.62,v*.67),b=sample(u*.78+21,v*.55);
      const n=cloudNoise(u+a,v+b);
      const filament=cloudNoise(u*4+n*2,v*4+n*3);
      // The central dark channel keeps the outlines of the puzzle readable.
      const spread=(x-.5)**2*4;
      const fade=limit(5.1*y)*limit(5.4-5.3*y);
      const falloff=limit(spread*12);
      const lift=(.24+.92*spread)*fade*falloff*(2-falloff);
      const center=density((x-.5)*3.2)*density((y-.46)*2.8);
      const delta=slope*(x<.5?x:x-1);
      const strip=y-(x<.5?start:end)-delta;
      let band=strip+(a-.5)*.13+n*.16+filament*.062;
      if(rose&&x>.5){
        const vx=(x-.95)*nx/size,vy=(y-.55)*ny/size;
        const angle=Math.atan2(vy,vx);
        band=(Math.sqrt(vx*vx+vy*vy)-.20-.025*Math.sin(angle*5))+n*.13+filament*.037;
      }
      const wisps=density(band*9)*.5+density(band*23)*.26+density((band+.086+n*.11)*28)*.21;
      const vapor=limit(.6+1.45*n+.4*filament);
      const core=limit((vapor-.57)*2.1)*wisps*lift;
      const cloudLight=(vapor*(.09+wisps)+.08*density(strip*3))*lift;
      const accent=limit((x-.33)*3);
      const pos=4*(i*nx+j);
      const dust=rand()*2.2;
      mist[pos]=4+8*center+dust+cloudLight*(left[0]+(right[0]-left[0])*accent)+36*core;
      mist[pos+1]=7+14*center+dust+cloudLight*(left[1]+(right[1]-left[1])*accent)+32*core;
      mist[pos+2]=24+35*center+dust+cloudLight*(left[2]+(right[2]-left[2])*accent)+34*core;
      if(aurora){
        const crest=y-.29-.12*Math.sin(10*x+.15)-.035*Math.sin(24*x)-.012*sample(18*x,4);
        const ribbon=(.4+.68*sample(x*125,2))*lift*density(crest*(crest>0?105:11));
        mist[pos]+=26*ribbon;mist[pos+1]+=155*ribbon;mist[pos+2]+=100*ribbon;
      }
      mist[pos+3]=255;
    }
    ink.putImageData(photo,0,0);
    ctx.drawImage(cloud,0,0,w,h);
    const unit=Math.max(.56,Math.min(w/1260,h/805,2.4));
    function halo(x,y,r,color) {
      const light=ctx.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,color);light.addColorStop(1,'transparent');
      ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function flare(x,y,r,color,stretch=1) {
      ctx.save();ctx.translate(x,y);
      ctx.globalCompositeOperation='lighter';
      halo(0,0,r*2.7,color+'35');
      halo(0,0,r*.8,color+'70');
      ctx.scale(stretch,1);
      for(const [angle,len,thin] of [[0,2.3,.019],[1.57,1.66,.018],[.72,.87,.008],[-.72,.81,.008]]){
        ctx.save();ctx.rotate(angle);ctx.scale(len,thin);halo(0,0,r,color+'c4');ctx.restore();
      }
      ctx.restore();
    }
    ctx.globalCompositeOperation='lighter';
    const starCount=Math.min(4200, w*h/630);
    for(let n=0;n<starCount;n++){
      const x=rand()*w,y=rand()*h,r=(.32+Math.pow(rand(),7)*1.13)*unit;
      ctx.globalAlpha=(.16+.72*rand())*(Math.abs(x/w-.5)>.18?1:.62);
      ctx.fillStyle=['#a2b9ee','#e1e4ff','#91c9ef','#a1b3fa','#ffefcc'][n%5];
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
      if(r>1.17*unit){
        halo(x,y,r*6,'#74aeff6b');
        if(n%7===0)flare(x,y,r*2.6,'#b3daff');
      }
    }
    // Star nurseries in the clouds add a sense of scale.
    for(let n=0;n<starCount*1.5;n++){
      const x=rand(),y=(x<.5?start:end)+slope*(x<.5?x:x-1)+(rand()+rand()-1)*.25;
      const r=unit*(.25+.8*rand());
      ctx.globalAlpha=Math.abs(x-.5)*rand()*.84;
      ctx.fillStyle='#ced9ff';ctx.fillRect(x*w,y*h,r,r);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';

    // Planet surfaces use spherical coordinates and directional atmospheric
    // scattering. Gas bands follow the planet's spin axis, as do the rings.
    function planet(x,y,r,color,rings=0,terrain='gas') {
      x*=w;y*=h;r*=Math.min(h,portrait?w*1.24:w*.79);
      const [red,green,blue]=color;
      const tint='#'+color.map(c=>c.toString(16).padStart(2,'0')).join('');
      const tilt=rings||-.32;
      const side=x<w/2?1:-1;
      const lamp=Math.atan2(y>h*.55?-.68:-.58,side*.73);
      const bearing=lamp-tilt;
      const lx=Math.cos(bearing),ly=Math.sin(bearing);
      ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
      ctx.globalCompositeOperation='lighter';
      halo(0,0,1.56*r,tint+'49');
      halo(.75*r*lx,.75*r*ly,r*.83,tint+'55');
      ctx.globalCompositeOperation='source-over';
      // Split ring rendering before/after shading for occlusion.
      const bands=[];
      if(rings)for(let k=0;k<88;k++){
        const radius=1.16+k*.0105;
        let opacity=.065+.24*rand();
        if(k<9||k>72)opacity*=.38;
        if(k>=49&&k<=54||k===30||k===18)opacity*=.05;
        bands.push([radius,(.004+rand()*.012),opacity]);
      }
      function orbit(front){
        ctx.save();ctx.scale(r,r);ctx.scale(1,.223);
        for(const [radius,thickness,alpha] of bands){
          ctx.globalAlpha=alpha;
          ctx.strokeStyle=radius<1.6?tint:'#cfdfff';
          ctx.lineWidth=thickness;
          ctx.beginPath();ctx.arc(0,0,radius,front?0:Math.PI,front?Math.PI:tau);ctx.stroke();
        }
        ctx.restore();
      }
      if(rings)orbit(false);
      const tex=document.createElement('canvas'),len=Math.min(340,Math.ceil(r*Math.min(d,1.35)*2));
      tex.width=tex.height=len;
      const surf=tex.getContext('2d'),pix=surf.createImageData(len,len);
      for(let i=0;i<len;i++)for(let j=0;j<len;j++){
        const a=2*(j+.5)/len-1,b=2*(i+.5)/len-1,rad=a*a+b*b;
        if(rad>1)continue;
        const z=Math.sqrt(1-rad);
        const u=(a+.4*z)*2+9,v=(b-.13*z)*6+16;
        const cloud=cloudNoise(u,v);
        let shade=0,hot=0;
        if(terrain==='gas'){
          const lat=v+.11*cloud;
          shade=.66+.31*cloud+.22*sample(lat*5,9)+.09*sample(lat*28,14)+.13*Math.sin(lat*13.4);
        }else{
          const rock=cloudNoise(u*7,v*2);
          shade=.7+.65*cloud+.66*rock;
          if(terrain==='lava'){
            const channel=cloud*2+rock*.55-.08;
            hot=density(channel*36)*(.2+.75*sample(u*2,v*1.8))+.09*rock;
          }
        }
        const light=lx*a+ly*b;
        const lit=limit((light-z*.63)*1.22);
        const rim=Math.max(0,light+.16)*(1/(1+z*z*24));
        const sparkle=(rand()-.5)*.023;
        const power=shade*(.02+.46*lit*lit)+rim*.78+sparkle;
        const k=(i*len+j)*4;
        pix.data[k]=5+red*power+hot*277+rim*36;
        pix.data[k+1]=9+green*power+hot*85+rim*37;
        pix.data[k+2]=28+blue*power+hot*13+rim*42;
        pix.data[k+3]=255;
      }
      surf.putImageData(pix,0,0);
      ctx.drawImage(tex,-r,-r,r*2,r*2);
      const rim=ctx.createLinearGradient(-r*lx,-r*ly,r*lx,r*ly);
      rim.addColorStop(0,tint+'24');rim.addColorStop(.68,tint+'4d');rim.addColorStop(1,'#e1faffdd');
      ctx.strokeStyle=rim;ctx.lineWidth=Math.max(.58,r*.009);
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
      if(rings)orbit(true);
      ctx.restore();
      if(r>58*unit)flare(x+r*Math.cos(lamp),y+r*Math.sin(lamp),r*.13,tint,1.7);
    }

    switch(id){
      case 0:
        planet(.971,.305,.132,[168,121,255],-.43);
        planet(.005,.785,.088,[59,175,255],0,'rock');
        break;
      case 1:
        planet(.959,.674,.119,[252,149,95],0,'rock');
        planet(.894,.511,.022,[255,201,146]);
        flare(.032*w,.351*h,unit*55,'#ffb25d',1.8);
        flare(.032*w,.351*h,unit*17,'#ffe9b3');
        break;
      case 2:
        planet(.939,.674,.104,[73,221,214],.22);
        planet(.012,.375,.047,[85,166,255],0,'rock');
        break;
      case 3:
        planet(-.057,.51,.189,[148,195,255],0,'rock');
        planet(.925,.275,.04,[198,224,255],0,'rock');
        planet(.957,.352,.013,[198,224,255],0,'rock');
        break;
      case 4:
        planet(.017,.722,.111,[249,92,190],.43);
        planet(.948,.548,.051,[255,113,166],0,'rock');
        planet(.887,.594,.013,[238,104,197]);
        break;
      case 5:
        planet(.021,.356,.14,[83,199,255],.45);
        planet(.942,.764,.074,[85,143,225],0,'rock');
        break;
      case 6:
        planet(1.034,.637,.177,[229,99,53],0,'lava');
        planet(.065,.236,.043,[255,114,64],0,'lava');
        break;
      case 7:
        planet(.942,.762,.106,[188,118,255],-.28);
        planet(.049,.387,.063,[250,174,88],0,'rock');
        flare(.095*w,.325*h,unit*55,'#ffc06c',1.65);
        flare(.095*w,.325*h,unit*16,'#fff5b4');
        break;
      case 8:
        planet(.978,.58,.164,[99,252,159],0,'rock');
        planet(.893,.716,.036,[163,255,194]);
        planet(.04,.372,.075,[83,199,192],.57);
        break;
      case 9:
        planet(.027,.701,.12,[151,95,243],-.25);
        halo(.935*w,.358*h,unit*116,'#ffb1ff4f');
        flare(.935*w,.358*h,unit*48,'#ff92ea',1.45);
        flare(.935*w,.358*h,unit*12,'#fff9e9');
        flare(.895*w,.411*h,unit*31,'#83cbff');
        flare(.895*w,.411*h,unit*11,'#ccf6ff');
        break;
    }
    const moving=$('twinkle');
    moving.replaceChildren();
    for(let i=0;i<Math.min(34,Math.ceil(w*h/19000));i++){
      const node=document.createElement('i'),size=(1+rand()*2.2)*unit;
      node.style.cssText='left:'+rand()*100+'%;top:'+rand()*100+'%;animation-delay:-'+rand()*9+'s;width:'+size+'px;height:'+size+'px';
      moving.append(node);
    }
    for(let i=0;i<3;i++){
      const meteor=document.createElement('span');
      meteor.style.cssText='position:absolute;width:18vw;height:1.5px;left:'+([.23,.97,.94][i]*100)+'%;top:'+([.13,.14,.64][i]*100)+'%;background:linear-gradient(90deg,white,rgba(165,213,255,.52) 10%,transparent);filter:drop-shadow(0 0 4px #a0dbff);transform-origin:left center;opacity:0';
      moving.append(meteor);
      const night='rotate(-28deg) translateX(';
      meteor.animate?.([
        {opacity:0,transform:night+'0)',offset:0},
        {opacity:.85,transform:night+'-4vw)',offset:.011},
        {opacity:0,transform:night+'-25vw)',offset:.062},
        {opacity:0,transform:night+'-25vw)',offset:1}
      ],{duration:19200,delay:2600+i*6400,iterations:Infinity});
    }
  }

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
  window.PrismArt={icon,sound,burst,scene};
})();
