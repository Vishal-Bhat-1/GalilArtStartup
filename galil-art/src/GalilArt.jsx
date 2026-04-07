import { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import soundFile from './assets/moonlight-sonata-full.mp3'; 
import AbstractEx from './assets/AbstractEx1.png';
import { orange } from "@mui/material/colors";
import Autumn from './assets/AutumnRed.png';
/* ── TOKENS ── */
const C = {
  bg:'#070605', bg2:'#0d0b08', bg3:'#181410', border:'#2a2418',
  gold:'#c9a84c', goldD:'#8a6f2e', cream:'#f0ead8',
  text:'#ccc3b0', dim:'#ccc3b0', dimmer:'#3d362a',
  //   text:'#ccc3b0', dim:'#665d4a', dimmer:'#3d362a',

};

const PAINTING_IMAGES = {
  'Golden Reverie':    AbstractEx,
  'Midnight Harbor':   '/paintings/MidnightHarbor.png',
  'Forgotten Shore':   '/paintings/ForgottenShore.png',
  'Crimson Dusk':      Autumn,
  // ... add the rest as you go
  // any title not listed here will fall back to the generated placeholder
};



const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Jost:wght@200;300;400;500&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html,body{height:100%;overflow:hidden}
    body{background:#070605;color:#ccc3b0;font-family:'Jost',sans-serif}
    ::-webkit-scrollbar{width:3px;background:#0d0b08}
    ::-webkit-scrollbar-thumb{background:#8a6f2e;border-radius:2px}
    input[type=range]{-webkit-appearance:none;height:2px;background:#2a2418;border-radius:1px;outline:none;cursor:pointer}
    input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#c9a84c}
    button{font-family:'Jost',sans-serif;cursor:pointer}
    @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    @keyframes spin{to{transform:rotate(360deg)}}
  `}</style>
);

/* ── DATA ── */
const SIZES = [
  {id:'xs',label:'XS',dims:'11x7"',mult:1.0},
  {id:'s', label:'S', dims:'11x14"',mult:1.4},
  {id:'m', label:'M', dims:'16x20"',mult:1.9},
  {id:'l', label:'L', dims:'18x24"',mult:2.5},
  {id:'xl',label:'XL',dims:'32x20"',mult:3.2},
  {id:'os',label:'OS',dims:'36x24"',mult:4.0},
  {id:'ms',label:'MS',dims:'30x48"',mult:5.5},
];
const FINISHES = [
  {id:'canvas',label:'Gallery Canvas',desc:'Rich texture, archival'},
  {id:'print', label:'Fine Art Print', desc:'Ultra-sharp, archival paper'},
  {id:'metal', label:'Aluminum Metal', desc:'Luminous, contemporary'},
];
const FRAMES = [
  {id:'none',   label:'No Frame',     color:'transparent',price:0},
  {id:'natural',label:'Natural Wood', color:'#b8924a',    price:120},
  {id:'black',  label:'Matte Black',  color:'#1a1a1a',    price:140},
  {id:'gold',   label:'Antique Gold', color:'#c9a84c',    price:180},
  {id:'white',  label:'Gallery White',color:'#e8e0d0',    price:130},
];

const SUBJECTS = ['Abstract','Landscape','Vegetation','Water','Mountain','Rocks','Sunset'];
const STYLES_L = ['Abstract','Classic','Figurative','Portraits','Fine Art Photography','Landscape'];
const SPACES   = ['Living Room','Bedroom','Office','Dining Room','Hallway','Lobby'];
const COLORS_L = ['Red','Blue','Yellow','Orange','Green','Purple','Black & White'];
const RAW_TITLES = [
  'Golden Reverie','Midnight Harbor','Forgotten Shore','Crimson Dusk',
  'Whispered Silence','Eternal Tide','Urban Solitude','Dawn Chorus',
  'Copper Fields','Silver Ascent','The Wanderer','Blue Infinity',
  'Ochre Dreams','Storm at Sea','Quiet Garden','The Last Light',
  'Amber Current','Shadow Garden','Iron Shore','Lavender Eve',
  'Ember Fields','Night Chorus','Pale Horizon','Rust & Rain',
];

const allPaintings = Array.from({length:48},(_,i)=>({
  id: i+1,
  title: RAW_TITLES[i%RAW_TITLES.length]+(i>=RAW_TITLES.length?' II':''),
  subject: SUBJECTS[i%SUBJECTS.length],
  style:   STYLES_L[i%STYLES_L.length],
  space:   SPACES[i%SPACES.length],
  color:   COLORS_L[i%COLORS_L.length],
  basePrice: 280+(i%8)*95+Math.floor(i/8)*60,
  hue:(i*37+15)%360, sat:35+(i%4)*15, lgt:22+(i%5)*10,
}));

/* ── TEXTURE GENERATOR ── */
function makeTex(p) {
  const S=256, H=320;
  const c=document.createElement('canvas'); c.width=S; c.height=H;
  const ctx=c.getContext('2d');
  const rng=(n)=>((p.id*1664525+n*214013)&0x7FFFFFFF)/0x7FFFFFFF;
  const g=ctx.createRadialGradient(S*.4,H*.35,0,S*.5,H*.5,S*1.1);
  g.addColorStop(0,`hsl(${p.hue},${p.sat+25}%,${p.lgt+25}%)`);
  g.addColorStop(0.5,`hsl(${(p.hue+20)%360},${p.sat}%,${p.lgt+5}%)`);
  g.addColorStop(1,`hsl(${(p.hue-30+360)%360},${p.sat-8}%,${p.lgt-8}%)`);
  ctx.fillStyle=g; ctx.fillRect(0,0,S,H);
  ctx.globalCompositeOperation='overlay';
  for(let i=0;i<14;i++){
    const x=rng(i*7)*S,y=rng(i*13)*H,r=12+rng(i*19)*75;
    ctx.fillStyle=`hsla(${(p.hue+i*25)%360},70%,${p.lgt+28}%,0.4)`;
    ctx.beginPath();
    ctx.ellipse(x,y,r,r*(0.4+rng(i*3)*0.9),rng(i*11)*Math.PI,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=0.22;
  for(let i=0;i<6;i++){
    ctx.strokeStyle=`hsl(${(p.hue+180+i*28)%360},55%,${p.lgt+35}%)`;
    ctx.lineWidth=1.5+rng(i*17)*5; ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(rng(i*5)*S,rng(i*11)*H);
    ctx.quadraticCurveTo(rng(i*7)*S,rng(i*9)*H,rng(i*13)*S,rng(i*3)*H);
    ctx.stroke();
  }
  ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  return new THREE.CanvasTexture(c);
}

/* ── STONE WALL TEXTURE ── */
function makeStoneTex(seed=1) {
  const S=512, T=256;
  const c=document.createElement('canvas'); c.width=S; c.height=T;
  const ctx=c.getContext('2d');
  const rng=(x,y)=>((seed*374761+x*1664525+y*214013)&0x7FFFFFFF)/0x7FFFFFFF;

  // Base mortar color
  ctx.fillStyle='#0f0d0b'; ctx.fillRect(0,0,S,T);

  const BW=96, BH=46; // brick size in pixels
  for(let row=0; row<Math.ceil(T/BH)+1; row++) {
    const off=(row%2)*(BW*0.55);
    for(let col=0; col<Math.ceil(S/BW)+1; col++) {
      const x=col*BW-off, y=row*BH;
      const br=22+Math.floor(rng(col+row*31,seed+7)*14);
      ctx.fillStyle=`rgb(${br+3},${br+1},${br-1})`;
      ctx.fillRect(x+3,y+3,BW-6,BH-6);
      // intra-stone variation blobs
      for(let n=0;n<5;n++){
        const nx=x+4+rng(n+col*7,row)*Math.max(0,BW-10);
        const ny=y+4+rng(n+col*3,row+11)*Math.max(0,BH-10);
        const nr=2+rng(n,col+row*3)*9;
        ctx.fillStyle=`rgba(0,0,0,${0.08+rng(n+20,col)*0.14})`;
        ctx.beginPath(); ctx.ellipse(nx,ny,nr,nr*0.55,rng(n,row)*Math.PI,0,Math.PI*2); ctx.fill();
      }
      // subtle highlight top edge
      ctx.fillStyle=`rgba(255,245,220,0.04)`;
      ctx.fillRect(x+3,y+3,BW-6,3);
    }
  }
  // Mortar grid lines
  ctx.strokeStyle='rgba(0,0,0,0.55)'; ctx.lineWidth=3;
  for(let row=0;row<Math.ceil(T/BH)+1;row++){
    const off=(row%2)*(BW*0.55);
    ctx.beginPath(); ctx.moveTo(0,row*BH); ctx.lineTo(S,row*BH); ctx.stroke();
    for(let col=0;col<Math.ceil(S/BW)+2;col++){
      const x=col*BW-off;
      ctx.beginPath(); ctx.moveTo(x,row*BH); ctx.lineTo(x,(row+1)*BH); ctx.stroke();
    }
  }
  const tex=new THREE.CanvasTexture(c);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  return tex;
}

/* ── FLAGSTONE FLOOR TEXTURE ── */
function makeFlagTex() {
  const S=512, T=512;
  const c=document.createElement('canvas'); c.width=S; c.height=T;
  const ctx=c.getContext('2d');
  const rng=(x,y)=>((x*1664525+y*214013+8675309)&0x7FFFFFFF)/0x7FFFFFFF;
  ctx.fillStyle='#0a0908'; ctx.fillRect(0,0,S,T);
  // Irregular stone slabs
  const slabs=[
    [0,0,190,185],[190,0,350,185],[350,0,512,185],
    [0,185,140,370],[140,185,310,370],[310,185,512,370],
    [0,370,220,512],[220,370,512,512],
  ];
  slabs.forEach((s,i)=>{
    const b=17+Math.floor(rng(i,3)*11);
    ctx.fillStyle=`rgb(${b+2},${b},${b-2})`;
    ctx.fillRect(s[0]+4,s[1]+4,s[2]-s[0]-8,s[3]-s[1]-8);
    // noise
    for(let n=0;n<6;n++){
      const nx=s[0]+4+rng(n,i)*(s[2]-s[0]-12);
      const ny=s[1]+4+rng(n+10,i)*(s[3]-s[1]-12);
      ctx.fillStyle=`rgba(0,0,0,${0.06+rng(n+5,i)*0.1})`;
      ctx.beginPath(); ctx.ellipse(nx,ny,6+rng(n,i+2)*18,4+rng(n+1,i)*12,rng(n,i)*Math.PI,0,Math.PI*2); ctx.fill();
    }
    // worn highlight
    ctx.fillStyle='rgba(255,240,200,0.025)';
    ctx.fillRect(s[0]+4,s[1]+4,s[2]-s[0]-8,5);
  });
  ctx.strokeStyle='rgba(0,0,0,0.6)'; ctx.lineWidth=7;
  slabs.forEach(s=>{ ctx.strokeRect(s[0],s[1],s[2]-s[0],s[3]-s[1]); });
  const tex=new THREE.CanvasTexture(c);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  return tex;
}

/* ── CHANDELIER BUILDER ── */
function buildChandelier(scene, cx, cy, cz, scale=1) {
  const brass =new THREE.MeshPhongMaterial({color:0xc8960c,emissive:0x1a0800,shininess:90});
  const darkM =new THREE.MeshPhongMaterial({color:0x2a2010,shininess:10});
  const waxM  =new THREE.MeshPhongMaterial({color:0xf0ead8,shininess:5});
  const flameM=new THREE.MeshPhongMaterial({color:0xffb030,emissive:0xff5500,emissiveIntensity:1.4,shininess:0});

  const add=(mesh,x=0,y=0,z=0)=>{ mesh.position.set(cx+x,cy+y,cz+z); scene.add(mesh); };

  // Ceiling rose plate
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.15*scale,0.13*scale,0.08,10),darkM),0,0,0);

  // Chain segments
  for(let i=0;i<10;i++){
    const link=new THREE.Mesh(new THREE.CylinderGeometry(0.016*scale,0.016*scale,0.08*scale,6),darkM);
    add(link,0,-0.05-i*0.08*scale,0);
  }

  const chainBot=-0.05-9*0.08*scale-0.04*scale; // y of bottom of chain

  // Outer crown ring
  const crown=new THREE.Mesh(new THREE.TorusGeometry(0.6*scale,0.04*scale,8,36),brass);
  crown.rotation.x=Math.PI/2; add(crown,0,chainBot,0);

  // Inner decorative ring
  const inner=new THREE.Mesh(new THREE.TorusGeometry(0.3*scale,0.028*scale,8,24),brass);
  inner.rotation.x=Math.PI/2; add(inner,0,chainBot+0.06*scale,0);

  // Vertical struts connecting outer to inner (4)
  for(let i=0;i<4;i++){
    const a=(i/4)*Math.PI*2;
    const strut=new THREE.Mesh(new THREE.CylinderGeometry(0.012*scale,0.012*scale,0.22*scale,5),brass);
    strut.rotation.z=Math.PI/2; strut.rotation.y=-a;
    add(strut, Math.sin(a)*0.45*scale, chainBot+0.03*scale, Math.cos(a)*0.45*scale);
  }

  // Center pendant drop
  const ball=new THREE.Mesh(new THREE.SphereGeometry(0.09*scale,12,12),brass);
  add(ball,0,chainBot-0.18*scale,0);
  const cone=new THREE.Mesh(new THREE.CylinderGeometry(0,0.06*scale,0.14*scale,10),brass);
  add(cone,0,chainBot-0.07*scale,0);

  // Arms + candles (8)
  const ARM=8;
  const candleLights=[];
  for(let i=0;i<ARM;i++){
    const a=(i/ARM)*Math.PI*2;
    const R=0.58*scale;
    const ax=Math.sin(a)*R, az=Math.cos(a)*R;
    const ay=chainBot-0.02*scale;

    // Curved arm — simulate with 2 segments
    const arm1=new THREE.Mesh(new THREE.CylinderGeometry(0.012*scale,0.012*scale,R*0.6,5),brass);
    arm1.rotation.z=(Math.PI/2)+0.15; arm1.rotation.y=-a;
    add(arm1,Math.sin(a)*R*0.28,ay+0.05*scale,Math.cos(a)*R*0.28);

    const arm2=new THREE.Mesh(new THREE.CylinderGeometry(0.01*scale,0.01*scale,R*0.55,5),brass);
    arm2.rotation.z=(Math.PI/2)-0.2; arm2.rotation.y=-a;
    add(arm2,Math.sin(a)*R*0.78,ay+0.1*scale,Math.cos(a)*R*0.78);

    // Bobeche (drip cup)
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.055*scale,0.038*scale,0.04*scale,12),brass);
    add(cup,ax,ay+0.14*scale,az);

    // Candle wax
    const candle=new THREE.Mesh(new THREE.CylinderGeometry(0.022*scale,0.022*scale,0.2*scale,8),waxM);
    add(candle,ax,ay+0.25*scale,az);

    // Flame teardrop
    const flame=new THREE.Mesh(new THREE.SphereGeometry(0.022*scale,8,8),flameM);
    flame.scale.y=1.8; add(flame,ax,ay+0.37*scale,az);

    // Each candle gets a small warm light
    const pl=new THREE.PointLight(0xffaa40,0.7*scale,4*scale);
    pl.position.set(cx+ax,cy+ay+0.4*scale,cz+az);
    scene.add(pl); candleLights.push(pl);
  }

  // Main chandelier fill light (strong, centered)
  const mainLight=new THREE.PointLight(0xffcc60,2.8*scale,16*scale);
  mainLight.position.set(cx,cy+chainBot,cz);
  scene.add(mainLight);

  return {mainLight, candleLights};
}

/* ── WALL SCONCE BUILDER ── */
function buildSconce(scene,x,y,z,facingX=0,facingZ=1){
  const brass=new THREE.MeshPhongMaterial({color:0xc09010,emissive:0x0d0500,shininess:70});
  const waxM =new THREE.MeshPhongMaterial({color:0xeee5d0,shininess:4});
  const flameM=new THREE.MeshPhongMaterial({color:0xffb030,emissive:0xff4400,emissiveIntensity:1.3});

  // Back plate (pressed against wall)
  const plate=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.28,0.04),
    new THREE.MeshPhongMaterial({color:0x221c10,shininess:10}));
  plate.position.set(x,y,z); scene.add(plate);

  // Arm projecting outward
  const armLen=0.24;
  const ex=x+facingX*armLen, ez=z+facingZ*armLen;
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.013,armLen,6),brass);
  arm.rotation.z=Math.atan2(facingZ,facingX)*(facingX!==0?1:0);
  arm.rotation.x=facingZ!==0?Math.PI/2:0;
  arm.position.set((x+ex)/2,y,(z+ez)/2); scene.add(arm);

  // Bobeche cup
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.048,0.032,0.04,10),brass);
  cup.position.set(ex,y+0.02,ez); scene.add(cup);

  // Candle
  const candle=new THREE.Mesh(new THREE.CylinderGeometry(0.019,0.019,0.15,8),waxM);
  candle.position.set(ex,y+0.115,ez); scene.add(candle);

  // Flame
  const flame=new THREE.Mesh(new THREE.SphereGeometry(0.018,8,8),flameM);
  flame.scale.y=1.7; flame.position.set(ex,y+0.21,ez); scene.add(flame);

  // Light
  const pl=new THREE.PointLight(0xffaa40,1.4,5.5);
  pl.position.set(ex,y+0.24,ez); scene.add(pl);
  return pl;
}

/* ════════════════════════════════════════════════════
   PHASE 0 — LANDING / WELCOME
════════════════════════════════════════════════════ */
function LandingPhase({onEnter}) {
  const [hoveredNav, setHoveredNav] = useState(null);
  const [hoveredCta, setHoveredCta] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);

  const NAV = [
    { id:'subject', label:'Subject', items:SUBJECTS },
    { id:'color',   label:'Color',   items:COLORS_L },
    { id:'room',    label:'Room',    items:SPACES },
    { id:'style',   label:'Style',   items:STYLES_L },
    { id:'medium',  label:'Medium',  items:['Watercolour','Acrylic', 'Oil', 'Mixed Media','Photography','Digital'] },
  ];

  const FEATURED = [
    { idx:3,  caption:'Crimson Dusk',    sub:'Abstract · Warm Tones' },
    { idx:11, caption:'Blue Infinity',   sub:'Seascape · Cool Blues' },
    { idx:7,  caption:'Dawn Chorus',     sub:'Landscape · Pastels' },
    { idx:18, caption:'Shadow Garden',   sub:'Still Life · Dark & Moody' },
    { idx:0,  caption:'Golden Reverie',  sub:'Abstract · Earth Tones' },
    { idx:22, caption:'Pale Horizon',    sub:'Landscape · Monochrome' },
  ];

  return (
    <div style={{position:'relative',width:'100%',height:'100vh',background:C.bg,overflow:'hidden',
      fontFamily:"'Jost',sans-serif"}}>

      {/* ── Ambient background grid of painting swatches ── */}
      <div style={{position:'absolute',inset:0,display:'grid',
        gridTemplateColumns:'repeat(6,1fr)',gridTemplateRows:'repeat(2,1fr)',gap:0,opacity:0.18,pointerEvents:'none'}}>
        {FEATURED.map((f,i)=>{
          const p = allPaintings[f.idx];
          return (
            <div key={i} style={{
              background:`linear-gradient(145deg,hsl(${p.hue},${p.sat}%,${p.lgt}%),hsl(${(p.hue+45)%360},${p.sat+8}%,${p.lgt+14}%),hsl(${(p.hue-25+360)%360},${p.sat}%,${p.lgt-6}%))`,
              transition:'opacity 1s ease',
            }}/>
          );
        })}
      </div>

      {/* ── Dark vignette overlay ── */}
      <div style={{position:'absolute',inset:0,background:
        'radial-gradient(ellipse 85% 80% at 50% 50%, rgba(7,6,5,0.42) 0%, rgba(7,6,5,0.92) 70%, rgba(7,6,5,1) 100%)',
        pointerEvents:'none'}}/>

      {/* ── Top horizontal navbar ── */}
      <nav style={{position:'absolute',top:0,left:0,right:0,zIndex:20,
        display:'flex',alignItems:'center',padding:'0 48px',height:64,
        borderBottom:`1px solid ${C.border}`,
        background:'linear-gradient(to bottom,rgba(7,6,5,0.97),rgba(7,6,5,0.82))'}}>

        {/* Logo */}
        <div style={{fontFamily:'Cormorant Garamond',fontSize:26,letterSpacing:12,color:C.cream,
          fontWeight:300,marginRight:40,flexShrink:0}}>The Conoisseur</div>

        <div style={{width:1,height:28,background:C.border,marginRight:40,flexShrink:0}}/>

        {/* Nav items with dropdowns */}
        <div style={{display:'flex',gap:0,flex:1}}>
          {NAV.map(n=>(
            <div key={n.id} style={{position:'relative'}}
              onMouseEnter={()=>setHoveredNav(n.id)}
              onMouseLeave={()=>setHoveredNav(null)}>
              <button style={{
                background:'transparent',border:'none',
                color:hoveredNav===n.id?C.gold:C,
                padding:'0 18px',height:64,fontSize:15,letterSpacing:3,
                textTransform:'uppercase',cursor:'pointer',
                borderBottom:hoveredNav===n.id?`1px solid ${C.gold}`:'1px solid transparent',
                transition:'all .18s',
              }}>
                {n.label}
                <span style={{marginLeft:5,fontSize:8,opacity:0.5}}>▾</span>
              </button>
              {hoveredNav===n.id&&(
                <div style={{position:'absolute',top:64,left:0,minWidth:180,zIndex:100,
                  background:'rgba(10,8,6,0.97)',border:`1px solid ${C.border}`,
                  borderTop:`1px solid ${C.gold}`,padding:'8px 0',
                  animation:'fadeIn .12s ease'}}>
                  {n.items.map(item=>(
                    <button key={item} onClick={()=>onEnter({[n.id]:[item]})} style={{
                      display:'block',width:'100%',textAlign:'left',
                      background:'transparent',border:'none',
                      color:C.text,padding:'8px 18px',fontSize:11,letterSpacing:1,
                      cursor:'pointer',transition:'all .12s',fontFamily:"'Jost',sans-serif",
                    }}
                    onMouseEnter={e=>{e.currentTarget.style.background=`${C.gold}14`;e.currentTarget.style.color=C.cream;}}
                    onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color=C.text;}}>
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right nav */}
        <div style={{display:'flex',alignItems:'center',gap:28,flexShrink:0}}>
          {['Artists','Contact Us'].map(lbl=>(
            <button key={lbl} style={{
              background:'transparent',border:'none',
              color:C,fontSize:15,letterSpacing:3,textTransform:'uppercase',
              cursor:'pointer',padding:0,transition:'color .15s',fontFamily:"'Jost',sans-serif",
            }}
            onMouseEnter={e=>e.currentTarget.style.color=C.cream}
            onMouseLeave={e=>e.currentTarget.style.color=C}>
              {lbl}
            </button>
          ))}
          <button onClick={()=>onEnter({})} style={{
            background:'transparent',border:`1px solid ${C.goldD}`,
            color:C.gold,padding:'7px 18px',fontSize:9,letterSpacing:3,
            textTransform:'uppercase',cursor:'pointer',transition:'all .18s',
            fontFamily:"'Jost',sans-serif",
          }}
          onMouseEnter={e=>{e.currentTarget.style.background=`${C.gold}14`;e.currentTarget.style.borderColor=C.gold;}}
          onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.borderColor=C.goldD;}}>
            Browse All
          </button>
        </div>
      </nav>

      {/* ── Hero centrepiece ── */}
      <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',
        alignItems:'center',justifyContent:'center',textAlign:'center',padding:'0 40px',
        marginTop:-100,pointerEvents:'none'}}>
      

        {/* Main headline */}
        <h1 style={{fontFamily:'Connoisseurs',fontSize:'clamp(39px,5vw,72px)',
          fontWeight:300,letterSpacing:14,color:C.cream,lineHeight:1.05,
          marginBottom:10,animation:'fadeIn 0.7s ease 0.25s both',fontStyle:'italic'}}>
          Where Art Finds
        </h1>
        <h1 style={{fontFamily:'Connoisseurs',fontSize:'clamp(39px,5vw,72px)',
          fontWeight:300,letterSpacing:14,color:C.cream,lineHeight:1.05,
          marginBottom:28,animation:'fadeIn 0.7s ease 0.35s both', fontStyle:'italic'}}>
          Its Home
        </h1>

        {/* Rule */}
        <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:28,
          animation:'fadeIn 0.6s ease 0.45s both'}}>
          <div style={{width:60,height:1,background:`linear-gradient(to right,transparent,${C.goldD})`}}/>
          <div style={{width:5,height:5,border:`1px solid ${C.gold}`,transform:'rotate(45deg)'}}/>
          <div style={{width:60,height:1,background:`linear-gradient(to left,transparent,${C.goldD})`}}/>
        </div>

        {/* Subtitle */}
        <p style={{fontSize:30,letterSpacing:2,color:C,fontWeight:300,maxWidth:480,
          lineHeight:1.9,marginBottom:44,animation:'fadeIn 0.6s ease 0.5s both'}}>
          Explore Art. Tour our 3D gallery. Visualize in your own space.
        </p>

        {/* CTA */}
        <div style={{display:'flex',gap:14,pointerEvents:'auto',animation:'fadeIn 0.6s ease 0.6s both'}}>
          <button onClick={()=>onEnter({})} style={{
            background:`linear-gradient(135deg,${C.goldD},${C.gold})`,border:'none',
            color:C.bg,padding:'14px 36px',
            fontFamily:'Cormorant Garamond',fontSize:14,letterSpacing:5,fontWeight:600,
            cursor:'pointer',transition:'all .2s',
          }}
          onMouseEnter={e=>e.currentTarget.style.opacity='0.88'}
          onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
            Enter Gallery
          </button>
          <button onClick={()=>onEnter({showroom:true})} style={{
            background:'transparent',border:`1px solid ${C.border}`,
            color:C.dim,padding:'14px 30px',
            fontFamily:'Cormorant Garamond',fontSize:13,letterSpacing:4,
            cursor:'pointer',transition:'all .2s',
          }}
          onMouseEnter={e=>{e.currentTarget.style.borderColor=C.goldD;e.currentTarget.style.color=C.cream;}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C;}}>
            View Showroom
          </button>
        </div>
      </div>

      {/* ── Bottom strip: featured painting previews ── */}
      <div style={{position:'absolute',bottom:0,left:0,right:0,height:130,
        display:'flex',borderTop:`1px solid ${C.border}`,
        background:'linear-gradient(to top,rgba(7,6,5,0.97),rgba(7,6,5,0.6))'}}>
        {FEATURED.map((f,i)=>{
          const p=allPaintings[f.idx];
          return(
            <div key={i} onClick={()=>onEnter({})} style={{
              flex:1,position:'relative',overflow:'hidden',cursor:'pointer',
              borderRight:i<5?`1px solid ${C.border}`:'none',
              background:`linear-gradient(165deg,hsl(${p.hue},${p.sat}%,${p.lgt+3}%),hsl(${(p.hue+35)%360},${p.sat}%,${p.lgt-5}%))`,
            }}
            onMouseEnter={e=>{e.currentTarget.style.opacity='0.75';}}
            onMouseLeave={e=>{e.currentTarget.style.opacity='1';}}>
               {PAINTING_IMAGES[p.title]&&(
                <img src={PAINTING_IMAGES[p.title]} alt={p.title}
                  style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',display:'block'}}/>
              )}
              <div style={{position:'absolute',inset:0,background:'rgba(7,6,5,0.38)'}}/>
              <div style={{position:'absolute',bottom:12,left:12,right:12}}>
                <div style={{fontFamily:'Cormorant Garamond',fontSize:11,color:C.cream,
                  letterSpacing:1,lineHeight:1.4}}>{f.caption}</div>
                <div style={{fontSize:8,color:C.dim,letterSpacing:1.5,marginTop:2}}>{f.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Collection count strip ── */}
      <div style={{position:'absolute',bottom:130,left:0,right:0,height:36,
        display:'flex',alignItems:'center',justifyContent:'center',gap:40,
        background:'rgba(7,6,5,0.5)',borderTop:`1px solid ${C.border}`,
        borderBottom:`1px solid ${C.border}`}}>
        {[['48','Original Works'],['3','Gallery Wings'],['7','Styles'],['6','Subject Matters']].map(([n,l])=>(
          <div key={l} style={{display:'flex',gap:9,alignItems:'baseline'}}>
            <span style={{fontFamily:'Cormorant Garamond',fontSize:16,color:C.gold,fontStyle:'italic'}}>{n}</span>
            <span style={{fontSize:8,letterSpacing:3,color:C.cream,textTransform:'uppercase'}}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   PHASE 1 — BROWSE
════════════════════════════════════════════════════ */
function BrowsePhase({onEnterShowroom}) {
  const [filters,setFilters]=useState({subject:[],style:[],color:[],space:[],priceMax:5000});
  const [search,setSearch]=useState('');
  const [hovered,setHovered]=useState(null);

  const toggle=(cat,val)=>setFilters(f=>({
    ...f,[cat]:f[cat].includes(val)?f[cat].filter(v=>v!==val):[...f[cat],val]
  }));

  const filtered=allPaintings.filter(p=>{
    if(filters.subject.length&&!filters.subject.includes(p.subject))return false;
    if(filters.style.length&&!filters.style.includes(p.style))return false;
    if(filters.color.length&&!filters.color.includes(p.color))return false;
    if(filters.space.length&&!filters.space.includes(p.space))return false;
    if(p.basePrice>filters.priceMax)return false;
    if(search&&!p.title.toLowerCase().includes(search.toLowerCase()))return false;
    return true;
  });

  const Chip=({cat,val})=>{
    const on=filters[cat].includes(val);
    return(
      <label style={{display:'flex',alignItems:'center',gap:7,marginBottom:7,cursor:'pointer'}}
        onClick={()=>toggle(cat,val)}>
        <div style={{width:13,height:13,border:`1px solid ${on?C.gold:C.dimmer}`,
          background:on?C.gold:'transparent',flexShrink:0,transition:'all .15s'}}/>
        <span style={{fontSize:11,fontWeight:300,color:on?C.cream:C.dim}}>{val}</span>
      </label>
    );
  };

  const FilterBlock=({label,cat,opts})=>(
    <div style={{marginBottom:20}}>
      <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>{label}</div>
      {opts.map(o=><Chip key={o} cat={cat} val={o}/>)}
    </div>
  );

  return(
    <div style={{display:'flex',flexDirection:'column',height:'100vh',background:C.bg,overflow:'hidden'}}>
      <header style={{background:C.bg2,borderBottom:`1px solid ${C.border}`,height:58,
        display:'flex',alignItems:'center',padding:'0 24px',gap:20,flexShrink:0}}>
        <div style={{fontFamily:'Cormorant Garamond',fontSize:24,letterSpacing:10,color:C.cream,fontWeight:300}}>GAMAL</div>
        <div style={{width:1,height:26,background:C.border}}/>
        <button onClick={()=>onEnterShowroom(filtered)} style={{
          background:`linear-gradient(135deg,${C.goldD},${C.gold})`,
          border:'none',color:C.bg,padding:'9px 22px',
          fontFamily:'Cormorant Garamond',fontSize:14,letterSpacing:3,fontWeight:600,
          display:'flex',alignItems:'center',gap:8,
        }}>
          <span>&#127963;</span> ENTER 3D SHOWROOM
          <span style={{fontSize:10,opacity:0.7,fontFamily:'Jost',letterSpacing:1}}>({filtered.length} works)</span>
        </button>
        <div style={{flex:1}}/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search paintings..."
          style={{background:C.bg3,border:`1px solid ${C.border}`,color:C.text,
            padding:'6px 12px',fontFamily:'Jost',fontSize:11,width:180,outline:'none'}}/>
      </header>

      <div style={{display:'flex',flex:1,overflow:'hidden'}}>
        <aside style={{width:200,background:C.bg2,borderRight:`1px solid ${C.border}`,
          padding:'18px 16px',overflowY:'auto',flexShrink:0}}>
          <FilterBlock label="Subject" cat="subject" opts={SUBJECTS}/>
          <FilterBlock label="Style"   cat="style"   opts={STYLES_L}/>
          <FilterBlock label="Color"   cat="color"   opts={COLORS_L}/>
          <FilterBlock label="Room"    cat="space"   opts={SPACES}/>
          <div style={{marginBottom:20}}>
            <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>Max Price</div>
            <input type="range" min={500} max={5000} step={100} value={filters.priceMax}
              onChange={e=>setFilters(f=>({...f,priceMax:+e.target.value}))} style={{width:'100%',marginBottom:4}}/>
            <div style={{fontSize:11,color:C.dim}}>Up to ${filters.priceMax.toLocaleString()}</div>
          </div>
          <div style={{height:1,background:C.border,margin:'14px 0'}}/>
          <button onClick={()=>onEnterShowroom(filtered)} style={{
            width:'100%',background:`linear-gradient(135deg,${C.goldD},${C.gold})`,
            border:'none',color:C.bg,padding:'12px 0',
            fontFamily:'Cormorant Garamond',fontSize:13,letterSpacing:3,fontWeight:600,
          }}>Enter Showroom</button>
          <div style={{textAlign:'center',fontSize:10,color:C.dim,marginTop:5}}>{filtered.length} works match</div>
        </aside>

        <main style={{flex:1,overflowY:'auto',padding:16}}>
          <div style={{background:`${C.gold}12`,border:`1px solid ${C.goldD}`,
            padding:'10px 14px',marginBottom:14,display:'flex',alignItems:'center',gap:10,borderRadius:1}}>
            <span>&#128161;</span>
            <span style={{fontSize:11,color:C.text}}>
              Click any painting card — or the <strong style={{color:C.gold}}>ENTER 3D SHOWROOM</strong> button — to explore the gallery.
            </span>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:12}}>
            {filtered.map(p=>(
              <div key={p.id}
                onClick={()=>onEnterShowroom(filtered)}
                onMouseEnter={()=>setHovered(p.id)}
                onMouseLeave={()=>setHovered(null)}
                style={{
                  background:C.bg2,border:`1px solid ${hovered===p.id?C.goldD:C.border}`,
                  cursor:'pointer',overflow:'hidden',animation:'fadeIn 0.35s ease both',
                  transform:hovered===p.id?'translateY(-3px)':'translateY(0)',
                  transition:'all 0.22s',
                  boxShadow:hovered===p.id?'0 8px 28px rgba(0,0,0,0.55)':'none',
                }}>
                <div style={{
                  height:175,position:'relative',overflow:'hidden',
                  background:`linear-gradient(145deg,
                    hsl(${p.hue},${p.sat}%,${p.lgt}%) 0%,
                    hsl(${(p.hue+40)%360},${p.sat+5}%,${p.lgt+12}%) 55%,
                    hsl(${(p.hue-20+360)%360},${p.sat}%,${p.lgt-6}%) 100%)`,
                }}>
                  <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',
                    justifyContent:'center',flexDirection:'column',gap:5,
                    background:hovered===p.id?'rgba(0,0,0,0.48)':'transparent',transition:'background 0.2s'}}>
                    {hovered===p.id&&(
                      <>
                        <div style={{fontFamily:'Cormorant Garamond',fontSize:11,letterSpacing:3,
                          color:C.cream,textTransform:'uppercase'}}>View in Showroom</div>
                        <div style={{width:20,height:1,background:C.gold}}/>
                      </>
                    )}
                  </div>
                  <div style={{position:'absolute',top:7,right:8,fontSize:8,color:'rgba(255,255,255,0.22)'}}>#{p.id}</div>
                </div>
                <div style={{padding:'9px 11px'}}>
                  <div style={{fontFamily:'Cormorant Garamond',fontSize:13,color:C.cream,marginBottom:2,lineHeight:1.3}}>{p.title}</div>
                  <div style={{fontSize:9,color:C.dim,letterSpacing:2,textTransform:'uppercase',marginBottom:6}}>{p.subject} / {p.style}</div>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <div style={{fontSize:12,color:C.gold}}>From ${p.basePrice}</div>
                    <div style={{fontSize:9,color:C.dimmer}}>{p.space}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   PHASE 2 — 3D SHOWROOM
   Bugs fixed:
   1. renderer appended to div (not canvas ref) — size always correct
   2. DoubleSide on all room surfaces — visible from inside
   3. Strong AmbientLight (2.0) — walls always lit
   4. yaw=PI so camera looks down the corridor on entry
   5. 300ms delay before starting loop — DOM fully settled
════════════════════════════════════════════════════ */
function ShowroomPhase({paintings:plist,selected,onToggle,onProceed,onBack,sensitivity,setSensitivity}) {
  const mountRef=useRef(null);
  const stateRef=useRef({});
  const selRef=useRef(selected);
  const sensRef=useRef(sensitivity); // live ref so animation/event handlers don't need re-binding
  const [level,setLevel]=useState(0);
  const [loading,setLoading]=useState(true);
  const [tooltip,setTooltip]=useState(null);
  const [selCount,setSelCount]=useState(0);
  const [zoomLevel,setZoomLevel]=useState(72);

  // Keep sensRef in sync whenever the slider moves
  useEffect(()=>{ sensRef.current=sensitivity; },[sensitivity]);

  const zoomIn =()=>{ const nf=Math.max(20,stateRef.current.fov-15); stateRef.current.fov=nf; setZoomLevel(nf); };
  const zoomOut=()=>{ const nf=Math.min(90,stateRef.current.fov+15); stateRef.current.fov=nf; setZoomLevel(nf); };
  const zoomReset=()=>{ stateRef.current.fov=72; setZoomLevel(72); };

  useEffect(()=>{selRef.current=selected;setSelCount(selected.length);},[selected]);

  const CL=30,CW=7,CH=4.2;
  const LEVEL_Y=[1.8,6.5,-3.0];
  const WINGS=['Main Gallery','Upper Wing','Lower Wing'];

  useEffect(()=>{
    const el=mountRef.current;
    if(!el) return;

    /* FIX 1 — measure after mount so we get real dimensions */
    const W=el.clientWidth||window.innerWidth;
    const H=el.clientHeight||window.innerHeight;

    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x050402);
    scene.fog=new THREE.FogExp2(0x050402,0.038);

    const camera=new THREE.PerspectiveCamera(72,W/H,0.05,80);
    camera.position.set(0,LEVEL_Y[0],CL/2-0.6);
    camera.rotation.order='YXZ';

    /* FIX 1b — append renderer DOM element, not a pre-existing canvas */
    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(W,H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.1;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display='block';

    /* ── Castle materials with stone textures ── */
    const stoneTex=makeStoneTex(42);
    const flagTex=makeFlagTex();

    // Walls: repeat so blocks look ~0.7m wide
    const mkStoneMat=(rX,rY)=>{
      const t=makeStoneTex(rX*13+rY*7); t.repeat.set(rX,rY);
      return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide});
    };
    const wallMatL=mkStoneMat(7,2); // long walls
    const wallMatE=mkStoneMat(3,2); // end walls
    const ceilMat=new THREE.MeshLambertMaterial({color:0x0d0b09,side:THREE.DoubleSide});

    /* FIX 3 — warm amber ambient — castle torchlight feel */
    scene.add(new THREE.AmbientLight(0xffe8c0,1.1));

    const buildCorridor=(yBase)=>{
      const g=new THREE.Group();

      // Floor — flagstone
      const flTex=makeFlagTex(); flTex.repeat.set(4,1.4);
      const fl=new THREE.Mesh(new THREE.PlaneGeometry(CW,CL),
        new THREE.MeshLambertMaterial({map:flTex,side:THREE.DoubleSide}));
      fl.rotation.x=-Math.PI/2; fl.position.set(0,yBase,0); g.add(fl);

      // Ceiling — ribbed stone look
      const ce=new THREE.Mesh(new THREE.PlaneGeometry(CW,CL),ceilMat);
      ce.rotation.x=Math.PI/2; ce.position.set(0,yBase+CH,0); g.add(ce);

      // Ceiling ribs (cross-vault illusion) — dark thin boxes across ceiling width
      const ribMat=new THREE.MeshLambertMaterial({color:0x0a0907});
      for(let r=0;r<6;r++){
        const z=CL/2-(CL/7)*(r+1);
        const rib=new THREE.Mesh(new THREE.BoxGeometry(CW,0.06,0.18),ribMat);
        rib.position.set(0,yBase+CH-0.01,z); g.add(rib);
      }
      // Longitudinal spine rib
      const spine=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.06,CL),ribMat);
      spine.position.set(0,yBase+CH-0.01,0); g.add(spine);

      // Walls — left & right
      const lw=new THREE.Mesh(new THREE.PlaneGeometry(CL,CH),wallMatL);
      lw.rotation.y=Math.PI/2; lw.position.set(-CW/2,yBase+CH/2,0); g.add(lw);
      const rw=new THREE.Mesh(new THREE.PlaneGeometry(CL,CH),wallMatL);
      rw.rotation.y=-Math.PI/2; rw.position.set(CW/2,yBase+CH/2,0); g.add(rw);

      // End walls
      const fw=new THREE.Mesh(new THREE.PlaneGeometry(CW,CH),wallMatE);
      fw.position.set(0,yBase+CH/2,-CL/2); g.add(fw);
      const bw=new THREE.Mesh(new THREE.PlaneGeometry(CW,CH),wallMatE);
      bw.rotation.y=Math.PI; bw.position.set(0,yBase+CH/2,CL/2); g.add(bw);

      // Stone pilasters (columns against left & right walls)
      const pilMat=new THREE.MeshLambertMaterial({color:0x201c15});
      for(let i=0;i<5;i++){
        const pz=CL/2-(CL/6)*(i+1);
        [-CW/2+0.08, CW/2-0.08].forEach(px=>{
          const pil=new THREE.Mesh(new THREE.BoxGeometry(0.18,CH+0.05,0.22),pilMat);
          pil.position.set(px,yBase+CH/2,pz); g.add(pil);
          // Pilaster cap
          const cap=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.12,0.3),pilMat);
          cap.position.set(px,yBase+CH-0.02,pz); g.add(cap);
          // Pilaster base
          const base=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.12,0.3),pilMat);
          base.position.set(px,yBase+0.06,pz); g.add(base);
        });
      }

      // Skirting boards
      const skirtMat=new THREE.MeshLambertMaterial({color:0x1c1812});
      [-CW/2+0.01, CW/2-0.01].forEach((sx,si)=>{
        const sk=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.18,CL),skirtMat);
        sk.position.set(sx,yBase+0.09,0); sk.rotation.y=si?0:0; g.add(sk);
      });

      return g;
    };

    const yBases=[0,4.8,-4.8];
    yBases.forEach(y=>scene.add(buildCorridor(y)));

    /* ── Chandeliers — 3 per corridor wing, only main (y=0) gets full ones ── */
    const chandelierLights=[];
    const chandPositions=[-10,-1,8]; // z positions along main corridor
    chandPositions.forEach(z=>{
      const cl=buildChandelier(scene,0,CH-0.01,z,0.82);
      chandelierLights.push(cl.mainLight,...cl.candleLights);
    });
    // Upper & lower wings — simpler single point per section
    [4.8,-4.8].forEach(yB=>{
      for(let i=0;i<3;i++){
        const z=-9+i*9;
        const pl=new THREE.PointLight(0xffcc60,2.2,14);
        pl.position.set(0,yB+CH-0.3,z); scene.add(pl);
      }
    });

    /* ── Wall sconces between pilasters ── */
    const sconceZ=[-12.5,-7,0,7,12.5];
    sconceZ.forEach(z=>{
      // Left wall sconces
      buildSconce(scene,-CW/2+0.04,2.4,z,0.22,0);
      // Right wall sconces
      buildSconce(scene,CW/2-0.04,2.4,z,-0.22,0);
    });

    const meshes=[];
    const PW=1.9,PH=2.4,SLOTS=12,STEP=CL/(SLOTS+1);
    let pi=0;

    yBases.forEach((yBase)=>{
      for(let i=0;i<SLOTS&&pi<plist.length;i++){
        const z=CL/2-STEP*(i+1);
        const addP=(side)=>{
          if(pi>=plist.length) return;
          const p=plist[pi++];
          const sx=side==='L'?-1:1;
          const xWall=sx*CW/2;
          const yE=yBase+1.9;

          const fMat=new THREE.MeshLambertMaterial({color:0x7a5c18});
          const fBox=new THREE.Mesh(new THREE.BoxGeometry(PW+0.16,PH+0.16,0.09),fMat);
          fBox.rotation.y=side==='L'?Math.PI/2:-Math.PI/2;
          fBox.position.set(xWall+sx*(-0.045),yE,z);
          scene.add(fBox);

          //const tex=makeTex(p);
          const imgPath = PAINTING_IMAGES[p.title];
          const tex = imgPath
            ? (() => {
                const t = new THREE.TextureLoader().load(imgPath);
                t.colorSpace = THREE.SRGBColorSpace;
                return t;
              })()
            : makeTex(p);


          const mesh=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),
            new THREE.MeshBasicMaterial({map:tex}));
          mesh.rotation.y=side==='L'?Math.PI/2:-Math.PI/2;
          mesh.position.set(xWall+sx*(-0.04)+sx*0.08,yE,z);
          mesh.userData={painting:p,fMat};
          scene.add(mesh); meshes.push(mesh);

          const spot=new THREE.SpotLight(0xffe8c0,3.5,9,Math.PI/11,0.55);
          spot.position.set(sx*(-CW/2+2.5),yBase+CH-0.3,z);
          spot.target=mesh; scene.add(spot); scene.add(spot.target);
        };
        addP('L'); addP('R');
      }
    });

    const onResize=()=>{
      const w=el.clientWidth,h=el.clientHeight;
      camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
    };
    window.addEventListener('resize',onResize);

    // yaw=0 → forward=(0,0,-1) → looks INTO corridor toward paintings
    // yaw=PI → forward=(0,0,+1) → looks at blank entrance wall (wrong!)
    let yaw=0,pitch=0,isDrag=false,lx=0,ly=0;
    let fov=72;
    const keys={};
    stateRef.current={camera,renderer,scene,meshes,keys,yaw,pitch,fov,levelY:LEVEL_Y[0],animId:null};

    const onMD=e=>{isDrag=true;lx=e.clientX;ly=e.clientY;};
    const onMM=e=>{
      if(!isDrag)return;
      const s=sensRef.current*0.0015; // scale: sens=2 → 0.003 (same as before)
      stateRef.current.yaw-=(e.clientX-lx)*s;
      stateRef.current.pitch=Math.max(-.6,Math.min(.6,stateRef.current.pitch-(e.clientY-ly)*s));
      lx=e.clientX;ly=e.clientY;
    };
    const onMU=()=>{isDrag=false;};
    const onKD=e=>{keys[e.key]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();};
    const onKU=e=>{keys[e.key]=false;};

    // Scroll-wheel zoom — adjusts FOV between 20° (max zoom) and 90° (wide)
    const onWheel=e=>{
      e.preventDefault();
      stateRef.current.fov=Math.max(20,Math.min(90,stateRef.current.fov+e.deltaY*0.05));
    };

    const rc=new THREE.Raycaster();
    const onClick=e=>{
      if(isDrag)return;
      const rect=el.getBoundingClientRect();
      const mx=((e.clientX-rect.left)/rect.width)*2-1;
      const my=-((e.clientY-rect.top)/rect.height)*2+1;
      rc.setFromCamera(new THREE.Vector2(mx,my),camera);
      const hits=rc.intersectObjects(meshes);
      if(hits.length&&hits[0].object.userData.painting) onToggle(hits[0].object.userData.painting);
    };
    const onHover=e=>{
      const rect=el.getBoundingClientRect();
      const mx=((e.clientX-rect.left)/rect.width)*2-1;
      const my=-((e.clientY-rect.top)/rect.height)*2+1;
      rc.setFromCamera(new THREE.Vector2(mx,my),camera);
      const hits=rc.intersectObjects(meshes);
      if(hits.length&&hits[0].distance<6&&hits[0].object.userData.painting){
        setTooltip({p:hits[0].object.userData.painting,x:e.clientX,y:e.clientY});
        el.style.cursor='pointer';
      }else{setTooltip(null);el.style.cursor='grab';}
    };

    el.addEventListener('mousedown',onMD);
    el.addEventListener('mousemove',onHover);
    el.addEventListener('click',onClick);
    el.addEventListener('wheel',onWheel,{passive:false});
    window.addEventListener('mousemove',onMM);
    window.addEventListener('mouseup',onMU);
    window.addEventListener('keydown',onKD);
    window.addEventListener('keyup',onKU);

    const animate=()=>{
      stateRef.current.animId=requestAnimationFrame(animate);
      const s=stateRef.current;
      const spd=keys['Shift']?.14:.065;
      const fw=new THREE.Vector3(-Math.sin(s.yaw),0,-Math.cos(s.yaw));
      const rt=new THREE.Vector3(Math.cos(s.yaw),0,-Math.sin(s.yaw));
      if(keys['ArrowUp']   ||keys['w']||keys['W']) camera.position.addScaledVector(fw, spd);
      if(keys['ArrowDown'] ||keys['s']||keys['S']) camera.position.addScaledVector(fw,-spd);
      if(keys['ArrowLeft'] ||keys['a']||keys['A']) camera.position.addScaledVector(rt,-spd);
      if(keys['ArrowRight']||keys['d']||keys['D']) camera.position.addScaledVector(rt, spd);
      camera.position.x=Math.max(-CW/2+0.5,Math.min(CW/2-0.5,camera.position.x));
      camera.position.z=Math.max(-CL/2+0.4,Math.min(CL/2+0.4,camera.position.z));
      camera.position.y=s.levelY;
      camera.rotation.y=s.yaw;
      camera.rotation.x=s.pitch;
      // Smooth FOV interpolation for zoom
      camera.fov+=(s.fov-camera.fov)*0.12;
      camera.updateProjectionMatrix();
      meshes.forEach(m=>{
        if(m.userData.fMat){
          const sel=selRef.current.some(p=>p.id===m.userData.painting.id);
          m.userData.fMat.color.setHex(sel?0xc9a84c:0x7a5c18);
        }
      });
      renderer.render(scene,camera);
    };

    /* FIX 4 — small delay so DOM is settled before first render */
    // Also poll fov → React state so zoom % display stays in sync with scroll wheel
    const syncZoom=setInterval(()=>{
      if(stateRef.current.fov!==undefined) setZoomLevel(Math.round(stateRef.current.fov));
    },120);
    const tid=setTimeout(()=>{setLoading(false);animate();},250);

    return()=>{
      clearTimeout(tid);
      clearInterval(syncZoom);
      cancelAnimationFrame(stateRef.current.animId);
      el.removeEventListener('mousedown',onMD);
      el.removeEventListener('mousemove',onHover);
      el.removeEventListener('click',onClick);
      el.removeEventListener('wheel',onWheel);
      window.removeEventListener('mousemove',onMM);
      window.removeEventListener('mouseup',onMU);
      window.removeEventListener('keydown',onKD);
      window.removeEventListener('keyup',onKU);
      window.removeEventListener('resize',onResize);
      if(el.contains(renderer.domElement))el.removeChild(renderer.domElement);
      renderer.dispose();
    };
  },[plist]);

  const changeLevel=i=>{stateRef.current.levelY=LEVEL_Y[i];setLevel(i);};

  return(
    <div style={{position:'relative',width:'100%',height:'100vh',background:'#050402',overflow:'hidden'}}>
      <div ref={mountRef} style={{position:'absolute',inset:0}}/>

      {loading&&(
        <div style={{position:'absolute',inset:0,background:'#050402',zIndex:20,
          display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:16}}>
          <div style={{width:34,height:34,border:`2px solid ${C.goldD}`,borderTopColor:C.gold,
            borderRadius:'50%',animation:'spin 0.8s linear infinite'}}/>
          <div style={{fontFamily:'Cormorant Garamond',fontSize:20,letterSpacing:8,color:C.cream}}>Building Gallery</div>
          <div style={{fontSize:10,color:C.dim,letterSpacing:2}}>Placing {plist.length} artworks across 3 wings</div>
        </div>
      )}

      <div style={{position:'absolute',top:0,left:0,right:0,zIndex:10,padding:'14px 22px',
        display:'flex',alignItems:'center',justifyContent:'space-between',
        background:'linear-gradient(to bottom,rgba(5,4,2,0.92),transparent)',pointerEvents:'none'}}>
        <div style={{fontFamily:'Cormorant Garamond',fontSize:20,letterSpacing:8,color:C.cream,fontWeight:300}}>
          GALIL - 3D SHOWROOM
        </div>
        <div style={{fontSize:11,letterSpacing:3,color:selCount===5?C.gold:C.dim,
          animation:selCount===5?'pulse 1.5s infinite':'none'}}>
          {selCount}/5 SELECTED
        </div>
        <div style={{display:'flex',gap:8,pointerEvents:'auto'}}>
          <button onClick={onBack} style={{background:'rgba(5,4,2,0.8)',border:`1px solid ${C.border}`,
            color:C.dim,padding:'7px 14px',fontSize:10,letterSpacing:2}}>Back to Browse</button>
          {selCount>0&&(
            <button onClick={onProceed} style={{
              background:`linear-gradient(135deg,${C.goldD},${C.gold})`,border:'none',
              color:C.bg,padding:'7px 18px',fontSize:10,letterSpacing:2}}>
              Enter Exhibition
            </button>
          )}
        </div>
      </div>

      <div style={{position:'absolute',right:16,top:'50%',transform:'translateY(-50%)',
        display:'flex',flexDirection:'column',gap:5,zIndex:10}}>
        {WINGS.map((w,i)=>(
          <button key={i} onClick={()=>changeLevel(i)} style={{
            background:level===i?`${C.gold}18`:'rgba(5,4,2,0.85)',
            border:`1px solid ${level===i?C.gold:C.border}`,
            color:level===i?C.gold:C.dim,
            padding:'8px 12px',fontSize:9,letterSpacing:2,whiteSpace:'nowrap',
          }}>{w}</button>
        ))}
      </div>

      {/* ── Magnifier zoom widget ── */}
      <div style={{position:'absolute',bottom:16,right:16,zIndex:10,
        display:'flex',flexDirection:'column',alignItems:'center',gap:0,
        background:'rgba(5,4,2,0.88)',border:`1px solid ${C.border}`,
      }}>
        {/* Header */}
        <div style={{padding:'6px 14px',borderBottom:`1px solid ${C.border}`,
          fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',
          display:'flex',alignItems:'center',gap:6,width:'100%',justifyContent:'center'}}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.goldD} strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
          Zoom
        </div>
        {/* + button */}
        <button onClick={zoomIn} style={{
          width:48,height:38,background:'transparent',border:'none',
          borderBottom:`1px solid ${C.border}`,color:C.cream,fontSize:20,
          display:'flex',alignItems:'center',justifyContent:'center',
          transition:'background 0.15s',
        }}
          onMouseEnter={e=>e.currentTarget.style.background=`${C.gold}18`}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          title="Zoom in (scroll up)">
          +
        </button>
        {/* Level indicator */}
        <div style={{width:48,height:30,display:'flex',alignItems:'center',justifyContent:'center',
          fontSize:9,color:C.dim,borderBottom:`1px solid ${C.border}`,letterSpacing:1}}>
          {Math.round((90-zoomLevel)/70*100)}%
        </div>
        {/* – button */}
        <button onClick={zoomOut} style={{
          width:48,height:38,background:'transparent',border:'none',
          borderBottom:`1px solid ${C.border}`,color:C.cream,fontSize:20,
          display:'flex',alignItems:'center',justifyContent:'center',
          transition:'background 0.15s',
        }}
          onMouseEnter={e=>e.currentTarget.style.background=`${C.gold}18`}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          title="Zoom out (scroll down)">
          −
        </button>
        {/* Reset */}
        <button onClick={zoomReset} style={{
          width:48,height:28,background:'transparent',border:'none',
          color:C.dim,fontSize:9,letterSpacing:1,
          transition:'background 0.15s',
        }}
          onMouseEnter={e=>e.currentTarget.style.background=`${C.gold}10`}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}
          title="Reset zoom">
          1:1
        </button>
      </div>

      <div style={{position:'absolute',bottom:16,left:18,zIndex:10,fontSize:12,
        color:orange,letterSpacing:1.5,lineHeight:2.2}}>
        WASD / Arrow keys: move &nbsp;|&nbsp; Drag mouse: look around &nbsp;|&nbsp; Scroll: zoom in/out<br/>
        Click a painting to select it (up to 5)
        {/* Sensitivity slider */}
        <div style={{display:'flex',alignItems:'center',gap:8,marginTop:8}}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={C.dimmer} strokeWidth="2.5">
            <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          </svg>
          <span style={{color:orange,fontSize:9,letterSpacing:2,width:78}}>SENSITIVITY</span>
          <input type="range" min={0.5} max={5} step={0.1} value={sensitivity}
            onChange={e=>setSensitivity(+e.target.value)}
            style={{width:80}}/>
          <span style={{color:C.dim,fontSize:9,width:18}}>{sensitivity.toFixed(1)}</span>
        </div>
      </div>

      {selCount>0&&(
        <div style={{position:'absolute',bottom:14,right:16,display:'flex',gap:6,
          alignItems:'flex-end',zIndex:10}}>
          {selected.map(p=>(
            <div key={p.id} onClick={()=>onToggle(p)} title={'Remove: '+p.title}
              style={{width:42,height:54,cursor:'pointer',position:'relative',
                background:`linear-gradient(135deg,hsl(${p.hue},${p.sat}%,${p.lgt}%),hsl(${(p.hue+30)%360},${p.sat}%,${p.lgt+10}%))`,
                border:`2px solid ${C.gold}`,boxShadow:`0 0 12px ${C.gold}55`}}>
              <div style={{position:'absolute',top:-5,right:-5,width:14,height:14,
                background:C.gold,borderRadius:'50%',display:'flex',alignItems:'center',
                justifyContent:'center',fontSize:8,color:C.bg,fontWeight:700}}>x</div>
            </div>
          ))}
        </div>
      )}

      {tooltip&&(
        <div style={{position:'fixed',left:tooltip.x+14,top:tooltip.y-44,zIndex:100,
          background:'rgba(8,6,4,0.96)',border:`1px solid ${C.border}`,
          padding:'8px 12px',pointerEvents:'none',animation:'fadeIn 0.12s ease'}}>
          <div style={{fontFamily:'Cormorant Garamond',fontSize:13,color:C.cream}}>{tooltip.p.title}</div>
          <div style={{fontSize:9,color:C.dim,letterSpacing:2,marginTop:2}}>From ${tooltip.p.basePrice} - Click to select</div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════
   PHASE 3 — EXHIBITION  (Three.js first-person room)
   - Single room, paintings on far wall + side walls
   - WASD move, mouse-drag look, scroll zoom
   - Three lighting modes change Three.js light config
   - Sensitivity slider shared with Showroom
════════════════════════════════════════════════════ */
function ExhibitionPhase({selected,onProceed,onBack,sensitivity,setSensitivity}) {
  const mountRef  = useRef(null);
  const stateRef  = useRef({});
  const sensRef   = useRef(sensitivity);
  const lightRef  = useRef(null); // holds {ambient, spots[]} for hot-swap
  const audioRef   = useRef(null);
  const [loading,   setLoading]   = useState(true);
  const [lighting,  setLighting]  = useState('spotlight');
  const [volume,    setVolume]    = useState(45);
  const [muted,     setMuted]     = useState(false);
  const [zoomLevel, setZoomLevel] = useState(65);
  const [tooltip,   setTooltip]   = useState(null);

  useEffect(()=>{ sensRef.current=sensitivity; },[sensitivity]);

  // ── Moonlight Sonata audio setup ──
  useEffect(()=>{
    const audio = new Audio(soundFile); //'/moonlight-sonata.mp3'
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;
    const playPromise = audio.play();
    if(playPromise !== undefined){ playPromise.catch(()=>{}); }
    return ()=>{ audio.pause(); audio.src=''; };
  },[]);

  // Sync volume & mute
  useEffect(()=>{
    if(!audioRef.current) return;
    audioRef.current.volume = muted ? 0 : volume/100;
  },[volume, muted]);

  const show = selected.length>0 ? selected : allPaintings.slice(0,5);

  // Lighting presets — each mode has a distinct visual strategy:
  // spotlight  → dark room, tight cones beam down onto each canvas
  // sunlight   → warm directional light angled from upper-right, bright room
  // moonlight  → cool directional light angled from upper-left, dim blue room

  /*spotlight: { ambCol:0xffe0a0, ambInt:2.2,  chandInt:3.2, bgCol:0x090705,
                 spotOn:true,  spotCol:0xfff8e8, spotInt:12.0,
                 dirOn:false }, */
  const LIGHT_PRESETS = {
    spotlight: { ambCol:0xffe0a0, ambInt:1,  chandInt:3.2, bgCol:0x090705,
                 spotOn:true,  spotCol:0xfff8e8, spotInt:12.0,
                 dirOn:false },
    sunlight:  { ambCol:0xfff0c8, ambInt:3.8,  chandInt:2.2, bgCol:0x14100a,
                 spotOn:false,
                 dirOn:true,  dirCol:0xffe8a0, dirInt:5.5,
                 dirX:6, dirY:8, dirZ:4 },           // upper right, angled
    moonlight: { ambCol:0x1a2040, ambInt:0.5,  chandInt:0.6, bgCol:0x010308,
                 spotOn:false,
                 dirOn:true,  dirCol:0x8ab4e8, dirInt:2.8,
                 dirX:-5, dirY:7, dirZ:3 },           // upper left, angled
  };

  const zoomIn   = ()=>{ const nf=Math.max(20,(stateRef.current.fov||65)-15); stateRef.current.fov=nf; setZoomLevel(nf); };
  const zoomOut  = ()=>{ const nf=Math.min(90,(stateRef.current.fov||65)+15); stateRef.current.fov=nf; setZoomLevel(nf); };
  const zoomReset= ()=>{ stateRef.current.fov=65; setZoomLevel(65); };

  // Hot-swap lighting without rebuilding the scene
  const applyLighting = (key) => {
    if(!lightRef.current) return;
    const pr = LIGHT_PRESETS[key];
    const {ambient, paintingSpots, beamMeshes, dirLight, chandMain, scene} = lightRef.current;

    ambient.color.setHex(pr.ambCol);
    ambient.intensity = pr.ambInt;
    if(chandMain){ chandMain.intensity = pr.chandInt; }
    scene.background.setHex(pr.bgCol);
    scene.fog.color.setHex(pr.bgCol);

    // Spotlight beams — on only in spotlight mode
    paintingSpots.forEach(s=>{ s.intensity = pr.spotOn ? pr.spotInt : 0; });
    beamMeshes.forEach(b=>{ b.visible = pr.spotOn; });

    // Directional sun/moon light — on only in sunlight/moonlight modes
    if(dirLight){
      dirLight.visible  = pr.dirOn || false;
      if(pr.dirOn){
        dirLight.color.setHex(pr.dirCol);
        dirLight.intensity = pr.dirInt;
        dirLight.position.set(pr.dirX, pr.dirY, pr.dirZ);
      }
    }
  };

  const handleLighting = (key) => { setLighting(key); applyLighting(key); };

  useEffect(()=>{
    const el = mountRef.current;
    if(!el) return;

    const W = el.clientWidth||window.innerWidth;
    const H = el.clientHeight||window.innerHeight;

    // ── Scene ──
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080604);
    scene.fog = new THREE.FogExp2(0x080604, 0.048);

    // ── Camera — starts at back of room looking at paintings ──
    const camera = new THREE.PerspectiveCamera(65, W/H, 0.05, 60);
    camera.position.set(0, 1.7, 5.5);
    camera.rotation.order = 'YXZ';

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(W,H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display='block';

    // ── Castle Great Hall geometry ──
    const RW=16, RD=14, RH=5.5; // wider, taller than before
    const mkSMat=(rX,rY)=>{
      const t=makeStoneTex(rX*7+rY*11); t.repeat.set(rX,rY);
      return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide});
    };

    // Floor — grand flagstones
    const flTex=makeFlagTex(); flTex.repeat.set(5,4);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),
      new THREE.MeshLambertMaterial({map:flTex,side:THREE.DoubleSide}));
    floor.rotation.x=-Math.PI/2; scene.add(floor);

    // Ceiling — dark vaulted stone
    const ceil=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),
      new THREE.MeshLambertMaterial({color:0x0c0a08,side:THREE.DoubleSide}));
    ceil.rotation.x=Math.PI/2; ceil.position.y=RH; scene.add(ceil);

    // Vault ribs on ceiling
    const ribMat=new THREE.MeshLambertMaterial({color:0x090806});
    [[-5,0],[0,0],[5,0]].forEach(([rx,rz])=>{
      const rib=new THREE.Mesh(new THREE.BoxGeometry(RW,0.07,0.2),ribMat);
      rib.position.set(0,RH-0.02,rz); scene.add(rib);
    });
    const spine=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.07,RD),ribMat);
    spine.position.set(0,RH-0.02,0); scene.add(spine);

    // Walls — stone textured
    const backW=new THREE.Mesh(new THREE.PlaneGeometry(RW,RH),mkSMat(6,2));  // painting wall
    backW.position.set(0,RH/2,-RD/2); scene.add(backW);
    const frontW=new THREE.Mesh(new THREE.PlaneGeometry(RW,RH),mkSMat(6,2));
    frontW.rotation.y=Math.PI; frontW.position.set(0,RH/2,RD/2); scene.add(frontW);
    const leftW=new THREE.Mesh(new THREE.PlaneGeometry(RD,RH),mkSMat(5,2));
    leftW.rotation.y=Math.PI/2; leftW.position.set(-RW/2,RH/2,0); scene.add(leftW);
    const rightW=new THREE.Mesh(new THREE.PlaneGeometry(RD,RH),mkSMat(5,2));
    rightW.rotation.y=-Math.PI/2; rightW.position.set(RW/2,RH/2,0); scene.add(rightW);

    // Pilasters on side walls
    const pilMat=new THREE.MeshLambertMaterial({color:0x1e1a12});
    [-5,0,5].forEach(pz=>{
      [-RW/2+0.08, RW/2-0.08].forEach(px=>{
        const pil=new THREE.Mesh(new THREE.BoxGeometry(0.2,RH+0.05,0.28),pilMat);
        pil.position.set(px,RH/2,pz); scene.add(pil);
        const cap=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.14,0.36),pilMat);
        cap.position.set(px,RH-0.02,pz); scene.add(cap);
        const base=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.14,0.36),pilMat);
        base.position.set(px,0.07,pz); scene.add(base);
      });
    });

    // Stone arch trim above painting wall
    const archMat=new THREE.MeshLambertMaterial({color:0x252015});
    const archBase=new THREE.Mesh(new THREE.BoxGeometry(RW,0.22,0.35),archMat);
    archBase.position.set(0,RH-0.11,-RD/2+0.18); scene.add(archBase);
    const archSill=new THREE.Mesh(new THREE.BoxGeometry(RW,0.18,0.32),archMat);
    archSill.position.set(0,0.09,-RD/2+0.16); scene.add(archSill);

    // Skirting around base
    const skirtMat=new THREE.MeshLambertMaterial({color:0x1a1610});
    const skirting=[
      [0,0,RW,0.2,0.09,-RD/2+0.04],
      [0,0,RW,0.2,0.09,RD/2-0.04],
      [RW/2-0.04,0,0.2,0.18,0.09,0,'y'],
      [-RW/2+0.04,0,0.2,0.18,0.09,0,'y'],
    ];
    [[0,-RD/2],[0,RD/2]].forEach(([zx,zz])=>{
      const s=new THREE.Mesh(new THREE.BoxGeometry(RW,0.18,0.06),skirtMat);
      s.position.set(0,0.09,zz+(zz<0?0.03:-0.03)); scene.add(s);
    });
    [[-RW/2,0],[RW/2,0]].forEach(([sx,sz])=>{
      const s=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.18,RD),skirtMat);
      s.position.set(sx+(sx<0?0.03:-0.03),0.09,0); scene.add(s);
    });

    // ── Lights ──
    // Brighter ambient so the room is never pitch black
    const ambient = new THREE.AmbientLight(0xffe0a0, 2.2);
    scene.add(ambient);

    // Grand chandelier — center of room, large scale
    const chandResult = buildChandelier(scene, 0, RH-0.01, 0, 1.0);

    // Wall sconces flanking painting wall (4 sconces, 2 per side)
    [-5,-1.5,1.5,5].forEach(sx=>{
      buildSconce(scene, sx, 2.6, -RD/2+0.06, 0, 0.28);
    });
    // Side wall sconces
    [-RW/2+0.06, RW/2-0.06].forEach((wx,wi)=>{
      [-4,4].forEach(sz=>{
        buildSconce(scene, wx, 2.4, sz, wi?-0.25:0.25, 0);
      });
    });

    // Directional light for sun/moonlight modes — starts invisible
    // Positioned to cast angled light from the side onto the painting wall
    const dirLight = new THREE.DirectionalLight(0xffe8a0, 5.5);
    dirLight.position.set(6, 8, 4);
    dirLight.target.position.set(0, RH/2, -RD/2);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width  = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.visible = false; // off by default (spotlight mode)
    scene.add(dirLight);
    scene.add(dirLight.target);

    // ── Paintings on back wall ──
    const PW=1.85, PH=2.3;
    const meshes = [];
    const paintingSpots = [];
    const beamMeshes = [];
    const spacing = Math.min(2.8, (RW-2.5) / show.length);
    const totalW  = spacing*(show.length-1);

    show.forEach((p,i)=>{
      const x = -totalW/2 + i*spacing;
      const yC = RH/2 + 0.1;
      const zW = -RD/2 + 0.06;

      // Ornate gold frame
      const fMat = new THREE.MeshPhongMaterial({color:0xb8860b,emissive:0x0d0700,shininess:60});
      const fBox  = new THREE.Mesh(new THREE.BoxGeometry(PW+0.22,PH+0.22,0.11), fMat);
      fBox.position.set(x, yC, zW);
      fBox.receiveShadow = true; scene.add(fBox);
      const fIn=new THREE.Mesh(new THREE.BoxGeometry(PW+0.06,PH+0.06,0.12),
        new THREE.MeshPhongMaterial({color:0x8a6510,shininess:30}));
      fIn.position.set(x,yC,zW+0.005); scene.add(fIn);

      // Use MeshPhongMaterial so directional light actually shades the canvas
      //const tex = makeTex(p);
      const imgPath = PAINTING_IMAGES[p.title];
          const tex = imgPath
            ? (() => {
                const t = new THREE.TextureLoader().load(imgPath);
                t.colorSpace = THREE.SRGBColorSpace;
                return t;
              })()
            : makeTex(p);



      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),
        new THREE.MeshPhongMaterial({map:tex, shininess:8, specular:0x221a0a}));
      mesh.position.set(x, yC, zW+0.07);
      mesh.receiveShadow = true;
      mesh.userData = {painting:p, fMat};
      scene.add(mesh); meshes.push(mesh);

      // ── Dramatic tight spotlight (spotlight mode only) ──
      const spot = new THREE.SpotLight(0xfff8e8, 12.0, 16, Math.PI/11, 0.18, 1.8);
      spot.position.set(x, RH-0.08, zW+2.0);
      spot.target = mesh;
      spot.castShadow = true;
      spot.shadow.mapSize.width  = 512;
      spot.shadow.mapSize.height = 512;
      spot.shadow.camera.near = 0.5; //0.5
      spot.shadow.camera.far  = 16;
      scene.add(spot);
      scene.add(spot.target);
      paintingSpots.push(spot);

      // Visible beam cone (only shown in spotlight mode)
      const bDist = RH - 0.08 - yC + PH*0.42;
      const bRadius = Math.tan(Math.PI/11) * bDist * 1.05;
      const beamGeo = new THREE.ConeGeometry(bRadius, bDist, 24, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color:0xfff6d0, transparent:true, opacity:0.1, //0.038
        side:THREE.DoubleSide, depthWrite:false,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      // Cone origin is at its center; tip = spotlight pos, base = painting
      const midY = (RH - 0.08 + yC - PH*0.42) / 2;
      beam.position.set(x, midY, zW + 1.0);
      // Tilt slightly toward wall
            beam.rotation.x = Math.atan2(2.0, RH - 0.08 - yC + PH*0.42) + Math.PI/2-2;
      scene.add(beam);
      beamMeshes.push(beam);
    });

    // Store light refs for hot-swap
    lightRef.current = {ambient, paintingSpots, beamMeshes, dirLight, chandMain:chandResult.mainLight, scene};

    // ── Controls ──
    let yaw=0, pitch=0, isDrag=false, lx=0, ly=0, fov=65;
    const keys={};
    stateRef.current={camera,renderer,scene,meshes,keys,yaw,pitch,fov,animId:null};

    const onMD=e=>{isDrag=true;lx=e.clientX;ly=e.clientY;};
    const onMM=e=>{
      if(!isDrag)return;
      const s=sensRef.current*0.0015;
      stateRef.current.yaw  -=(e.clientX-lx)*s;
      stateRef.current.pitch =Math.max(-.55,Math.min(.55,stateRef.current.pitch-(e.clientY-ly)*s));
      lx=e.clientX; ly=e.clientY;
    };
    const onMU=()=>{isDrag=false;};
    const onKD=e=>{keys[e.key]=true;
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();};
    const onKU=e=>{keys[e.key]=false;};
    const onWheel=e=>{
      e.preventDefault();
      stateRef.current.fov=Math.max(20,Math.min(90,stateRef.current.fov+e.deltaY*0.05));
    };

    const rc = new THREE.Raycaster();
    const onHover=e=>{
      const rect=el.getBoundingClientRect();
      rc.setFromCamera(new THREE.Vector2(
        ((e.clientX-rect.left)/rect.width)*2-1,
        -((e.clientY-rect.top)/rect.height)*2+1
      ),camera);
      const hits=rc.intersectObjects(meshes);
      if(hits.length&&hits[0].distance<12&&hits[0].object.userData.painting){
        setTooltip({p:hits[0].object.userData.painting,x:e.clientX,y:e.clientY});
        el.style.cursor='pointer';
      }else{setTooltip(null);el.style.cursor='grab';}
    };

    const onResize=()=>{
      const w=el.clientWidth,h=el.clientHeight;
      camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
    };
    window.addEventListener('resize',onResize);

    el.addEventListener('mousedown',onMD);
    el.addEventListener('mousemove',onHover);
    el.addEventListener('wheel',onWheel,{passive:false});
    window.addEventListener('mousemove',onMM);
    window.addEventListener('mouseup',onMU);
    window.addEventListener('keydown',onKD);
    window.addEventListener('keyup',onKU);

    const HALF_W=RW/2-0.6, HALF_D=RD/2-0.4;

    const animate=()=>{
      stateRef.current.animId=requestAnimationFrame(animate);
      const s=stateRef.current;
      const spd=keys['Shift']?.12:.055;
      const fw=new THREE.Vector3(-Math.sin(s.yaw),0,-Math.cos(s.yaw));
      const rt=new THREE.Vector3( Math.cos(s.yaw),0,-Math.sin(s.yaw));
      if(keys['ArrowUp']   ||keys['w']||keys['W']) camera.position.addScaledVector(fw, spd);
      if(keys['ArrowDown'] ||keys['s']||keys['S']) camera.position.addScaledVector(fw,-spd);
      if(keys['ArrowLeft'] ||keys['a']||keys['A']) camera.position.addScaledVector(rt,-spd);
      if(keys['ArrowRight']||keys['d']||keys['D']) camera.position.addScaledVector(rt, spd);
      camera.position.x=Math.max(-HALF_W,Math.min(HALF_W,camera.position.x));
      camera.position.z=Math.max(-HALF_D,Math.min(HALF_D,camera.position.z));
      camera.position.y=1.7;
      camera.rotation.y=s.yaw;
      camera.rotation.x=s.pitch;
      camera.fov+=(s.fov-camera.fov)*0.12;
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    };

    const syncZoom=setInterval(()=>{
      if(stateRef.current.fov!==undefined) setZoomLevel(Math.round(stateRef.current.fov));
    },120);
    const tid=setTimeout(()=>{setLoading(false);animate();},250);

    return()=>{
      clearTimeout(tid); clearInterval(syncZoom);
      cancelAnimationFrame(stateRef.current.animId);
      el.removeEventListener('mousedown',onMD);
      el.removeEventListener('mousemove',onHover);
      el.removeEventListener('wheel',onWheel);
      window.removeEventListener('mousemove',onMM);
      window.removeEventListener('mouseup',onMU);
      window.removeEventListener('keydown',onKD);
      window.removeEventListener('keyup',onKU);
      window.removeEventListener('resize',onResize);
      if(el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
      renderer.dispose();
      lightRef.current=null;
    };
  },[show.length]); // rebuild only if painting count changes

  const LM={
    spotlight:{icon:'💡',label:'Spotlight'},
    sunlight: {icon:'☀️', label:'Sunlight'},
    moonlight:{icon:'🌙',label:'Moonlight'},
  };

  const ZoomWidget=({onIn,onOut,onReset,level})=>(
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',
      background:'rgba(5,4,2,0.88)',border:`1px solid ${C.border}`}}>
      <div style={{padding:'6px 12px',borderBottom:`1px solid ${C.border}`,
        fontSize:9,letterSpacing:3,color:C.goldD,display:'flex',alignItems:'center',gap:5,justifyContent:'center',width:'100%'}}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.goldD} strokeWidth="2.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
        ZOOM
      </div>
      {[{label:'+',fn:onIn},{label:'−',fn:onOut}].map(({label,fn})=>(
        <button key={label} onClick={fn} style={{
          width:46,height:36,background:'transparent',border:'none',
          borderBottom:`1px solid ${C.border}`,color:C.cream,fontSize:19,
          display:'flex',alignItems:'center',justifyContent:'center',transition:'background .15s'}}
          onMouseEnter={e=>e.currentTarget.style.background=`${C.gold}18`}
          onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
          {label}
        </button>
      ))}
      <div style={{width:46,height:28,display:'flex',alignItems:'center',justifyContent:'center',
        fontSize:9,color:C.dim,borderBottom:`1px solid ${C.border}`,letterSpacing:1}}>
        {Math.round((90-level)/70*100)}%
      </div>
      <button onClick={onReset} style={{width:46,height:26,background:'transparent',border:'none',
        color:C.dim,fontSize:9,letterSpacing:1,transition:'background .15s'}}
        onMouseEnter={e=>e.currentTarget.style.background=`${C.gold}10`}
        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
        1:1
      </button>
    </div>
  );

  return(
    <div style={{position:'relative',width:'100%',height:'100vh',background:'#060402',overflow:'hidden'}}>
      <div ref={mountRef} style={{position:'absolute',inset:0}}/>

      {/* Loading */}
      {loading&&(
        <div style={{position:'absolute',inset:0,background:'#060402',zIndex:20,
          display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:16}}>
          <div style={{width:32,height:32,border:`2px solid ${C.goldD}`,borderTopColor:C.gold,
            borderRadius:'50%',animation:'spin 0.8s linear infinite'}}/>
          <div style={{fontFamily:'Cormorant Garamond',fontSize:20,letterSpacing:8,color:C.cream}}>
            Preparing Exhibition
          </div>
        </div>
      )}

      {/* Top bar */}
      <div style={{position:'absolute',top:0,left:0,right:0,zIndex:10,padding:'12px 20px',
        display:'flex',alignItems:'center',justifyContent:'space-between',
        background:'linear-gradient(to bottom,rgba(6,4,2,0.92),transparent)',pointerEvents:'none'}}>
        <div style={{display:'flex',alignItems:'center',gap:12,pointerEvents:'auto'}}>
          <button onClick={onBack} style={{background:'rgba(6,4,2,0.8)',border:`1px solid ${C.border}`,
            color:C.dim,padding:'6px 13px',fontSize:9,letterSpacing:2}}>← Showroom</button>
          <div style={{fontFamily:'Cormorant Garamond',fontSize:18,letterSpacing:7,color:C.cream,fontWeight:300}}>
            PRIVATE EXHIBITION
          </div>
        </div>

        {/* Lighting mode buttons */}
        <div style={{display:'flex',gap:4,pointerEvents:'auto'}}>
          {Object.entries(LM).map(([key,val])=>(
            <button key={key} onClick={()=>handleLighting(key)} style={{
              background:lighting===key?`${C.gold}18`:'rgba(6,4,2,0.8)',
              border:`1px solid ${lighting===key?C.gold:C.border}`,
              color:lighting===key?C.gold:C.dim,
              padding:'6px 13px',fontSize:10,letterSpacing:2,
            }}>{val.icon} {val.label}</button>
          ))}
        </div>

        {/* Music + Proceed */}
        <div style={{display:'flex',alignItems:'center',gap:14,pointerEvents:'auto'}}>
          {/* Music controls */}
          <div style={{display:'flex',alignItems:'center',gap:7}}>
            <button onClick={()=>setMuted(m=>!m)} style={{
              background:'transparent',border:'none',cursor:'pointer',
              color:muted?C.dimmer:C.gold,fontSize:14,padding:0,lineHeight:1,
              transition:'color .15s',
            }} title={muted?'Unmute':'Mute'}>
              {muted?'🔇':'🎵'}
            </button>
            <div style={{display:'flex',flexDirection:'column',gap:1}}>
              <span style={{fontSize:7,letterSpacing:2,color:C.dimmer,textTransform:'uppercase'}}>
                Moonlight Sonata — Beethoven
              </span>
              <input type="range" min={0} max={100} value={volume}
                onChange={e=>{ setVolume(+e.target.value); if(muted)setMuted(false); }}
                style={{width:64}}/>
            </div>
            <span style={{fontSize:9,color:C.dimmer,width:22}}>{muted?'—':volume+'%'}</span>
          </div>
          <button onClick={onProceed} style={{
            background:`linear-gradient(135deg,${C.goldD},${C.gold})`,border:'none',
            color:C.bg,padding:'8px 16px',fontSize:10,letterSpacing:2,
          }}>Visualize in Room →</button>
        </div>
      </div>

      {/* Zoom widget — bottom right */}
      <div style={{position:'absolute',bottom:16,right:16,zIndex:10}}>
        <ZoomWidget onIn={zoomIn} onOut={zoomOut} onReset={zoomReset} level={zoomLevel}/>
      </div>

      {/* Controls + sensitivity — bottom left */}
      <div style={{position:'absolute',bottom:16,left:18,zIndex:10,
        fontSize:9,color:C.dimmer,letterSpacing:1.5,lineHeight:2.2}}>
        WASD / Arrow keys: move &nbsp;|&nbsp; Drag: look &nbsp;|&nbsp; Scroll: zoom
        <div style={{display:'flex',alignItems:'center',gap:8,marginTop:6}}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={C.dimmer} strokeWidth="2.5">
            <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          </svg>
          <span style={{width:78,letterSpacing:2}}>SENSITIVITY</span>
          <input type="range" min={0.5} max={5} step={0.1} value={sensitivity}
            onChange={e=>setSensitivity(+e.target.value)} style={{width:80}}/>
          <span style={{color:C.dim,width:18}}>{sensitivity.toFixed(1)}</span>
        </div>
      </div>

      {tooltip&&(
        <div style={{position:'fixed',left:tooltip.x+14,top:tooltip.y-44,zIndex:100,
          background:'rgba(8,6,4,0.96)',border:`1px solid ${C.border}`,
          padding:'8px 12px',pointerEvents:'none',animation:'fadeIn 0.12s ease'}}>
          <div style={{fontFamily:'Cormorant Garamond',fontSize:13,color:C.cream}}>{tooltip.p.title}</div>
          <div style={{fontSize:9,color:C.dim,letterSpacing:2,marginTop:2}}>From ${tooltip.p.basePrice}</div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════
   PHASE 4 — ROOM SIM
════════════════════════════════════════════════════ */
function RoomSimPhase({selected,onBack}) {
  const show=selected.length>0?selected:allPaintings.slice(0,3);
  const [roomImg,setRoomImg]=useState(null);
  const [active,setActive]=useState(show[0]);
  const [size,setSize]=useState('m');
  const [finish,setFinish]=useState('canvas');
  const [frame,setFrame]=useState('gold');
  const [pos,setPos]=useState({x:50,y:38});
  const [dragging,setDragging]=useState(false);
  const [origin,setOrigin]=useState({x:0,y:0,px:50,py:38});
  const cRef=useRef(null);

  const sz=SIZES.find(s=>s.id===size);
  const fr=FRAMES.find(f=>f.id===frame);
  const fn=FINISHES.find(f=>f.id===finish);
  const total=active?Math.round(active.basePrice*sz.mult)+fr.price+(finish==='metal'?60:0):0;
  const SCALE={xs:72,s:105,m:148,l:188,xl:225,os:262,ms:328};
  const pW=SCALE[size]; const pH=Math.round(pW*1.32);

  const handleUpload=e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();r.onload=ev=>setRoomImg(ev.target.result);r.readAsDataURL(f);
  };
  const onMD=e=>{e.preventDefault();setDragging(true);setOrigin({x:e.clientX,y:e.clientY,px:pos.x,py:pos.y});};
  const onMM=e=>{
    if(!dragging||!cRef.current)return;
    const rect=cRef.current.getBoundingClientRect();
    setPos({
      x:Math.max(5,Math.min(95,origin.px+(e.clientX-origin.x)/rect.width*100)),
      y:Math.max(5,Math.min(92,origin.py+(e.clientY-origin.y)/rect.height*100)),
    });
  };
  const onMU=()=>setDragging(false);
  const fBorder=fr.color==='transparent'?'none':`12px solid ${fr.color}`;
  const fShadow=frame==='gold'?`0 0 0 2px #7a5a1e,0 0 0 3px ${C.gold}`:frame==='none'?'':` 0 0 0 1px ${fr.color}60`;

  return(
    <div style={{display:'flex',height:'100vh',background:C.bg,overflow:'hidden'}}>
      <aside style={{width:265,background:C.bg2,borderRight:`1px solid ${C.border}`,
        padding:'18px 15px',overflowY:'auto',flexShrink:0,display:'flex',flexDirection:'column'}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:18}}>
          <button onClick={onBack} style={{background:'transparent',border:`1px solid ${C.border}`,
            color:C.dim,padding:'4px 10px',fontSize:9,letterSpacing:2}}>Back</button>
          <div style={{fontFamily:'Cormorant Garamond',fontSize:16,letterSpacing:4,color:C.cream}}>ROOM VISUALIZER</div>
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>Your Room</div>
          <label style={{display:'block',border:`1px dashed ${C.border}`,padding:'12px',
            textAlign:'center',cursor:'pointer',color:C.dim,fontSize:10,letterSpacing:1,lineHeight:1.8}}>
            <input type="file" accept="image/*" onChange={handleUpload} style={{display:'none'}}/>
            {roomImg?'Photo loaded - click to change':'+ Upload your room photo'}
          </label>
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>Painting</div>
          {show.map(p=>(
            <button key={p.id} onClick={()=>setActive(p)} style={{
              display:'flex',width:'100%',marginBottom:4,gap:8,alignItems:'center',textAlign:'left',
              background:active?.id===p.id?`${C.gold}14`:'transparent',
              border:`1px solid ${active?.id===p.id?C.gold:C.border}`,
              color:active?.id===p.id?C.cream:C.dim,
              padding:'7px 10px',fontFamily:'Cormorant Garamond',fontSize:12,
            }}>
              <div style={{width:18,height:22,flexShrink:0,
                background:`linear-gradient(135deg,hsl(${p.hue},${p.sat}%,${p.lgt}%),hsl(${(p.hue+30)%360},${p.sat}%,${p.lgt+10}%))`}}/>
              {p.title}
            </button>
          ))}
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>Size - {sz.dims}</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:4}}>
            {SIZES.map(s=>(
              <button key={s.id} onClick={()=>setSize(s.id)} title={s.dims} style={{
                background:size===s.id?`${C.gold}20`:'transparent',
                border:`1px solid ${size===s.id?C.gold:C.border}`,
                color:size===s.id?C.gold:C.dim,padding:'6px 2px',fontSize:9,
              }}>{s.label}</button>
            ))}
          </div>
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>Finish</div>
          {FINISHES.map(f=>(
            <button key={f.id} onClick={()=>setFinish(f.id)} style={{
              display:'block',width:'100%',marginBottom:4,textAlign:'left',
              background:finish===f.id?`${C.gold}14`:'transparent',
              border:`1px solid ${finish===f.id?C.gold:C.border}`,
              color:finish===f.id?C.cream:C.dim,padding:'7px 10px',fontSize:10,
            }}>{f.label} <span style={{fontSize:9,opacity:.5}}>- {f.desc}</span></button>
          ))}
        </div>

        <div style={{marginBottom:18}}>
          <div style={{fontSize:9,letterSpacing:3,color:C.goldD,textTransform:'uppercase',marginBottom:8}}>Frame - {fr.label}</div>
          <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
            {FRAMES.map(f=>(
              <div key={f.id} onClick={()=>setFrame(f.id)} title={f.label} style={{
                width:32,height:32,cursor:'pointer',
                background:f.color==='transparent'?C.bg3:f.color,
                border:`2px solid ${frame===f.id?C.gold:C.border}`,
                outline:frame===f.id?`1px solid ${C.gold}`:'none',outlineOffset:2,
                display:'flex',alignItems:'center',justifyContent:'center',
              }}>
                {f.color==='transparent'&&<span style={{fontSize:9,color:C.dim}}>none</span>}
              </div>
            ))}
          </div>
        </div>

        {active&&(
          <div style={{borderTop:`1px solid ${C.border}`,paddingTop:14,marginTop:'auto'}}>
            <div style={{fontSize:9,letterSpacing:3,color:C.goldD,marginBottom:4}}>TOTAL</div>
            <div style={{fontFamily:'Cormorant Garamond',fontSize:30,color:C.gold,lineHeight:1}}>${total.toLocaleString()}</div>
            <div style={{fontSize:9,color:C.dimmer,marginBottom:12,marginTop:3}}>
              {sz.dims} - {fn.label}{fr.price>0?` + $${fr.price} frame`:''}
            </div>
            <button style={{width:'100%',background:`linear-gradient(135deg,${C.goldD},${C.gold})`,
              border:'none',color:C.bg,padding:'13px',
              fontFamily:'Cormorant Garamond',fontSize:13,letterSpacing:4,fontWeight:600,marginBottom:5}}>
              ADD TO CART
            </button>
            <button style={{width:'100%',background:'transparent',border:`1px solid ${C.border}`,
              color:C.dim,padding:'8px',fontSize:10,letterSpacing:2}}>SAVE FOR LATER</button>
          </div>
        )}
      </aside>

      <main ref={cRef} style={{flex:1,position:'relative',overflow:'hidden',background:'#0a0908',userSelect:'none'}}
        onMouseMove={onMM} onMouseUp={onMU} onMouseLeave={onMU}>
        {roomImg?(
          <img src={roomImg} alt="room" draggable={false}
            style={{width:'100%',height:'100%',objectFit:'cover',display:'block',pointerEvents:'none'}}/>
        ):(
          <div style={{width:'100%',height:'100%',position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,bottom:'36%',background:'linear-gradient(170deg,#1c1916,#141210)'}}/>
            <div style={{position:'absolute',bottom:0,left:0,right:0,height:'36%',background:'linear-gradient(to top,#1a1410,#0e0c09)'}}/>
            <div style={{position:'absolute',bottom:'36%',left:0,right:0,height:1,background:C.dimmer}}/>
            <div style={{position:'absolute',top:'10%',left:'16%',width:110,height:150,
              background:'linear-gradient(135deg,#1e2a3a,#0a1018)',border:`1px solid ${C.dimmer}`,
              display:'grid',gridTemplateColumns:'1fr 1fr',gap:2,padding:2}}>
              {[0,1,2,3].map(i=><div key={i} style={{background:'#0d1520'}}/>)}
            </div>
            <div style={{position:'absolute',top:10,left:12,fontSize:9,color:C.dimmer,letterSpacing:2}}>
              DEMO ROOM - Upload your own photo via sidebar
            </div>
          </div>
        )}
        {active&&(
          <div onMouseDown={onMD} style={{
            position:'absolute',left:`${pos.x}%`,top:`${pos.y}%`,transform:'translate(-50%,-50%)',
            width:pW,height:pH,cursor:dragging?'grabbing':'grab',zIndex:10,
            background:`linear-gradient(145deg,hsl(${active.hue},${active.sat}%,${active.lgt}%),hsl(${(active.hue+35)%360},${active.sat+5}%,${active.lgt+15}%),hsl(${(active.hue-20+360)%360},${active.sat}%,${active.lgt-5}%))`,
            border:fBorder,
            boxShadow:`${fShadow},0 28px 80px rgba(0,0,0,0.8),0 8px 24px rgba(0,0,0,0.5)`,
          }}>
            <div style={{position:'absolute',bottom:-30,left:'50%',transform:'translateX(-50%)',whiteSpace:'nowrap',pointerEvents:'none'}}>
              <div style={{fontFamily:'Cormorant Garamond',fontSize:11,color:C.dim,letterSpacing:1,textAlign:'center'}}>{active.title}</div>
            </div>
          </div>
        )}
        {!dragging&&(
          <div style={{position:'absolute',bottom:12,left:'50%',transform:'translateX(-50%)',
            background:'rgba(0,0,0,0.6)',padding:'5px 14px',
            fontSize:9,color:C.dimmer,letterSpacing:2,whiteSpace:'nowrap'}}>
            DRAG PAINTING TO POSITION
          </div>
        )}
      </main>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   ROOT
════════════════════════════════════════════════════ */
export default function GalilArt() {
  const [phase,setPhase]=useState('landing');
  const [plist,setPlist]=useState(allPaintings);
  const [selected,setSelected]=useState([]);
  const [sensitivity,setSensitivity]=useState(2);

  const togglePainting=p=>setSelected(prev=>{
    if(prev.find(x=>x.id===p.id))return prev.filter(x=>x.id!==p.id);
    if(prev.length>=5)return prev;
    return [...prev,p];
  });

  // Called from landing with optional filter hints
  const enterGallery=(hints={})=>{
    if(hints.showroom){ setPlist(allPaintings); setSelected([]); setPhase('showroom'); return; }
    // Apply any nav filter hints to the browse page
    if(Object.keys(hints).length>0){
      const filtered=allPaintings.filter(p=>{
        if(hints.subject&&!hints.subject.includes(p.subject))return false;
        if(hints.style&&!hints.style.includes(p.style))return false;
        if(hints.color&&!hints.color.includes(p.color))return false;
        if(hints.room&&!hints.room.includes(p.space))return false;
        return true;
      });
      setPlist(filtered.length>0?filtered:allPaintings);
    } else { setPlist(allPaintings); }
    setPhase('browse');
  };

  const enterShowroom=filtered=>{
    setPlist(filtered.length>0?filtered:allPaintings);
    setSelected([]);
    setPhase('showroom');
  };

  return(
    <div style={{background:C.bg}}>
      <GlobalStyle/>
      {phase==='landing'    && <LandingPhase onEnter={enterGallery}/>}
      {phase==='browse'     && <BrowsePhase onEnterShowroom={enterShowroom}/>}
      {phase==='showroom'   && <ShowroomPhase paintings={plist} selected={selected} onToggle={togglePainting} onProceed={()=>setPhase('exhibition')} onBack={()=>setPhase('browse')} sensitivity={sensitivity} setSensitivity={setSensitivity}/>}
      {phase==='exhibition' && <ExhibitionPhase selected={selected} onProceed={()=>setPhase('roomsim')} onBack={()=>setPhase('showroom')} sensitivity={sensitivity} setSensitivity={setSensitivity}/>}
      {phase==='roomsim'    && <RoomSimPhase selected={selected} onBack={()=>setPhase('exhibition')}/>}
    </div>
  );
}
