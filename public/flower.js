// 代码茉莉：倾转 · 捂热 · 涟漪 · 飘雪 · 温室暖色 · 明信片导出
const canvas=document.getElementById('scene'), ctx=canvas.getContext('2d')
const {sin,cos,PI}=Math
let moving=!matchMedia('(prefers-reduced-motion: reduce)').matches
let angle=0, tilt=0, last=0, background, flowerCenter={x:0,y:0,r:100}
const state={warmth:0,holding:false,secret:false,snowOn:false,layers:3,bloom:1,mood:'teal',ripples:[]}
const MOODS={
  teal:{hi:[184,252,255],pos:[137,255,230],neg:[148,191,255]},
  amber:{hi:[255,236,204],pos:[255,196,154],neg:[238,164,192]},
  tea:{hi:[248,255,220],pos:[210,242,175],neg:[168,224,198]},
  mono:{hi:[235,240,240],pos:[200,210,212],neg:[200,210,212]}
}
const DAY_MOODS={
  teal:{hi:[35,113,105],pos:[74,156,137],neg:[89,128,163]},
  amber:{hi:[156,90,46],pos:[190,123,77],neg:[162,94,115]},
  tea:{hi:[73,112,46],pos:[113,147,69],neg:[73,137,104]},
  mono:{hi:[71,93,91],pos:[110,127,125],neg:[110,127,125]}
}
const dayTheme=()=>document.documentElement.dataset.theme!=='dark'
let flakes=[]
function initSnow(){
  flakes=Array.from({length:80},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2.2+.7,vy:Math.random()*.7+.35,vx:(Math.random()-.5)*.4,a:Math.random()*.6+.25}))
}
function resize(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
  canvas.width=w*d; canvas.height=h*d
  canvas.style.width=w+'px'; canvas.style.height=h+'px'
  const mobile=w<=760,r=mobile?Math.min(.39*w,.176*h):Math.min(w*.245,h*.38)
  const cx=mobile?w/2:w*.71, cy=mobile?74+Math.max(h*.17,80):h*.5
  flowerCenter={x:cx,y:cy,r}
  ctx.setTransform(d*r,0,0,d*r,d*cx,d*cy)
  const glow=ctx.createRadialGradient(0,0,0,0,0,2)
  const day=dayTheme()
  const stops=day?['#d4ebe4','#edf5f1','#f9fbfa']:['#19575c','#083037','#041116']
  glow.addColorStop(0,stops[0]); glow.addColorStop(.54,stops[1]); glow.addColorStop(1,stops[2])
  ctx.fillStyle=glow; ctx.fillRect(-30,-30,60,60)
  for(let j=0;j<1300;j++){
    ctx.fillStyle=`rgba(${day?'69,131,121':'193,255,249'},${Math.random()*.45})`
    ctx.beginPath(); ctx.arc(Math.random()*6-4,Math.random()*6-3,Math.random()*.0035,0,7); ctx.fill()
  }
  for(const a of [-.44,.83]){
    ctx.beginPath(); ctx.ellipse(0,0,1.39,.64,a,0,7)
    ctx.lineWidth=.002; ctx.strokeStyle=day?'#438d8250':'#a0f5ee40'; ctx.stroke()
    ctx.beginPath(); ctx.arc(1.39*cos(a),1.39*sin(a),.011,0,7)
    ctx.fillStyle=day?'#4e9589':'#cafef6'; ctx.fill()
  }
  background=document.createElement('canvas')
  background.width=canvas.width; background.height=canvas.height
  background.getContext('2d').drawImage(canvas,0,0)
  initSnow(); draw()
}
const mix=(a,b,t)=>a+(b-a)*t
const rgb=(c1,c2,t,al)=>`rgba(${mix(c1[0],c2[0],t)|0},${mix(c1[1],c2[1],t)|0},${mix(c1[2],c2[2],t)|0},${al})`

function drawFlower(c,o){
  const palette=o.day?DAY_MOODS:MOODS
  const base=palette[o.mood], warm=palette.amber, w=o.warmth
  const hi=rgb(base.hi,warm.hi,w,o.day?.28:.36), pos=rgb(base.pos,warm.pos,w,o.day?.08:.17), neg=rgb(base.neg,warm.neg,w,o.day?.08:.17)
  const bs=o.bloom*(1+w*.08)
  c.save()
  c.rotate(-.32)
  c.scale(bs,bs*(.87+o.tilt*.05))
  c.rotate(o.angle+o.tilt*.17)
  c.globalCompositeOperation=o.day?'source-over':'lighter'
  const scales=[1,.71,.45,.26]
  for(let layer=0;layer<o.layers;layer++){
    const n=8-Math.min(layer,3)
    for(let k=0;k<n;k++){
      c.save()
      c.rotate(2*PI*k/n+layer*.46)
      const s=scales[layer]*(1+.085*sin(k*13.8))
      c.scale(s,s)
      for(let j=0;j<=105;j++){
        const u=j/52.5-1, f=Math.sqrt(1-u*u)
        c.beginPath(); c.moveTo(.04,0)
        c.bezierCurveTo(.45,.16*u-.14,.76,.54*u-.12,.77+.27*f,.28*u+.13*f)
        c.bezierCurveTo(.75+.25*f,.38*u+.29,.44,.2*u+.08,.04,0)
        c.strokeStyle=j%9===0?hi:u>0?pos:neg
        c.lineWidth=.0026; c.stroke()
      }
      c.restore()
    }
  }
  for(const rp of o.ripples||[]){
    c.beginPath(); c.arc(0,0,rp.r,0,7)
    c.strokeStyle=`rgba(${o.day?'168,99,52':'246,217,180'},${rp.a})`; c.lineWidth=.006; c.stroke()
  }
  c.restore()
}

function draw(){
  const d=Math.min(devicePixelRatio,2)
  ctx.save(); ctx.resetTransform(); ctx.drawImage(background,0,0)
  const w=state.warmth, day=dayTheme()
  if(w>.01){
    const g=ctx.createRadialGradient(flowerCenter.x*d,flowerCenter.y*d,0,flowerCenter.x*d,flowerCenter.y*d,Math.max(canvas.width,canvas.height)*.75)
    g.addColorStop(0,`rgba(${day?'248,205,151':'110,58,64'},${w*.42})`)
    g.addColorStop(.55,`rgba(${day?'246,225,199':'42,22,34'},${w*.35})`)
    g.addColorStop(1,`rgba(${day?'255,247,234':'16,10,18'},${w*.4})`)
    ctx.fillStyle=g; ctx.fillRect(0,0,canvas.width,canvas.height)
  }
  ctx.restore()
  drawFlower(ctx,{...state,angle,tilt,day})
  if(state.snowOn||state.secret){
    ctx.save(); ctx.resetTransform(); ctx.scale(d,d)
    for(const f of flakes){
      ctx.fillStyle=`rgba(${day?'106,152,166':'255,246,236'},${f.a})`
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,7); ctx.fill()
    }
    ctx.restore()
  }
}

function tick(now){
  const target=state.secret?1:null
  const busy=moving||state.holding||state.ripples.length||state.snowOn||state.secret||(state.warmth>.002)
  if(!busy) return
  if(now-last>30){
    if(moving) angle+=.0015+state.warmth*.001
    if(state.holding) state.warmth=Math.min(1,state.warmth+.02)
    else if(target!==null) state.warmth+=(1-state.warmth)*.06
    else if(state.warmth>0) state.warmth=Math.max(0,state.warmth-.006)
    state.ripples.forEach(r=>{r.r+=.045;r.a*=.91})
    state.ripples=state.ripples.filter(r=>r.a>.02)
    if(state.snowOn||state.secret) for(const f of flakes){
      f.y+=f.vy; f.x+=f.vx+sin(now*.0008+f.r)*.25
      if(f.y>innerHeight+4){f.y=-4;f.x=Math.random()*innerWidth}
    }
    last=now; draw()
    window.onFlowerState?.(state.warmth)
  }
  requestAnimationFrame(tick)
}

window.flower={
  state,
  wake:()=>requestAnimationFrame(tick),
  redraw:draw,
  drawOn:drawFlower,
  ripple(){state.ripples.push({r:.08,a:.75});requestAnimationFrame(tick)},
  hit:(x,y)=>Math.hypot(x-flowerCenter.x,y-flowerCenter.y)<=flowerCenter.r*.8,
  exportCard(note){
    const out=document.createElement('canvas'); out.width=1200; out.height=1500
    const o=out.getContext('2d')
    const warm=state.warmth>.4||state.mood==='amber'
    const g=o.createRadialGradient(600,640,40,600,640,860)
    const stops=warm?['#3b222c','#16121b','#09090f']:state.mood==='tea'?['#1f3c32','#0b1f1c','#051011']:['#19575c','#083037','#041116']
    g.addColorStop(0,stops[0]); g.addColorStop(.55,stops[1]); g.addColorStop(1,stops[2])
    o.fillStyle=g; o.fillRect(0,0,1200,1500)
    for(let i=0;i<500;i++){o.fillStyle=`rgba(230,255,250,${Math.random()*.5})`;o.beginPath();o.arc(Math.random()*1200,Math.random()*1500,Math.random()*1.6,0,7);o.fill()}
    o.save(); o.translate(600,630); o.scale(390,390)
    drawFlower(o,{...state,ripples:[],angle,tilt:0}); o.restore()
    o.fillStyle='#f2fcf9'; o.font='44px Georgia,serif'; o.fillText('Zasmia',96,1290)
    o.fillStyle='#c7dbdc'; o.font='24px Georgia,"Noto Serif CJK SC",serif'; o.fillText(note||'从终点到起点，茉莉藏于其间。',96,1345)
    o.fillStyle='#95e6d688'; o.font='18px monospace'; o.fillText('2026 WINTER · JASMINE IN CODE',96,1395)
    const a=document.createElement('a'); a.download='zasmia-jasmine.png'; a.href=out.toDataURL('image/png'); a.click()
  }
}

addEventListener('pointermove',e=>{if(moving)tilt=e.clientX/innerWidth-.5})
addEventListener('scroll',()=>{canvas.style.opacity=String(1-Math.min(1,scrollY/(innerHeight*.85))*.62)})
addEventListener('resize',resize)
addEventListener('zasmia-themechange',resize)
resize()
requestAnimationFrame(tick)
