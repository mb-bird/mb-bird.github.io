const $=s=>document.querySelector(s)
const info=$('#info-dialog'), reader=$('#reader-dialog')
const F=window.flower, S=F.state
document.querySelectorAll('dialog .close-btn').forEach(b=>b.onclick=()=>b.closest('dialog').close())

/* ---------- 基础：弹窗 / 语言 / 动画 ---------- */
function openPanel(about){
  info.querySelectorAll('section').forEach((s,i)=>{
    s.hidden=i!==Number(about)
    s.querySelector('h2').id=s.hidden?'':'title'
  })
  info.showModal()
}
$('#about').onclick=()=>openPanel(true)
$('.story').onclick=()=>openPanel(false)

let english=false
function label(){
  $('#motion').classList.toggle('off',!moving)
  $('#motion span').textContent=english?(moving?'Pause motion':'Play motion'):(moving?'暂停动画':'播放动画')
}
$('#motion').onclick=()=>{moving=!moving;if(moving)F.wake();label()}
$('#lang').onclick=()=>{
  english=!english
  document.documentElement.lang=english?'en':'zh-CN'
  document.title=english?'Zasmia · From Z to A':'Zasmia · 从 Z 到 A'
  $('#lang').textContent=english?'中文':'EN'
  for(const el of document.querySelectorAll('[data-en]')){
    el.dataset.zh??=el.textContent
    el.textContent=english?el.dataset.en:el.dataset.zh
  }
  label()
}
label()

/* ---------- 捂热：长按按钮或花心 ---------- */
const whisper=$('#whisper')
let whisperTimer
function say(msg,ms=3600){
  whisper.textContent=msg; whisper.classList.add('show')
  clearTimeout(whisperTimer)
  whisperTimer=setTimeout(()=>whisper.classList.remove('show'),ms)
}
const startHold=()=>{S.holding=true;F.wake()}
addEventListener('pointerup',()=>S.holding=false)
addEventListener('pointercancel',()=>S.holding=false)
$('#warm-btn').addEventListener('pointerdown',startHold)

let fullyWarmed=false
window.onFlowerState=w=>{
  const p=Math.round(w*100)
  $('#warm-fill').style.width=p+'%'
  $('#warm-pct').textContent=p+'%'
  $('#warm-btn').classList.toggle('hot',p>45)
  if(S.holding&&p>=100&&!fullyWarmed&&!S.secret){
    fullyWarmed=true
    say('暖透了。花心好像藏着一扇门——试试连点三下？',6000)
  }
  if(p<10) fullyWarmed=false
}

/* ---------- 暗号：三种方式打开温室 ---------- */
const KEY='zasmia_unlocked'
function setSecret(on,{open=false,msg}={}){
  S.secret=on
  document.body.classList.toggle('warm',on)
  $('#secret-pill').hidden=!on
  $('#secret-asmi').classList.toggle('glint',!on)
  try{on?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch{}
  F.wake()
  if(msg) say(msg)
  if(open) location.assign('https://zasmia.com/#greenhouse')
}
const unlock=msg=>setSecret(true,{open:true,msg:S.secret?null:msg})

$('#secret-asmi').onclick=()=>unlock('你找到了藏在名字里的那四个字母')
$('#secret-pill').onclick=()=>location.assign('https://zasmia.com/#greenhouse')

let taps=0,tapTimer
addEventListener('pointerdown',e=>{
  if(e.target.closest('button,a,dialog,aside,input')) return
  if(scrollY>innerHeight*.5||!F.hit(e.clientX,e.clientY)) return
  startHold(); F.ripple()
  taps++; clearTimeout(tapTimer); tapTimer=setTimeout(()=>taps=0,1600)
  if(taps>=3){taps=0;S.holding=false;unlock('茉莉开了一扇只给你的门')}
})
let buf=''
addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')||e.key.length!==1) return
  buf=(buf+e.key.toLowerCase()).slice(-10)
  if(buf.endsWith('greenhouse')){buf='';unlock('收到暗号 · 欢迎回到冬日温室')}
})

let remembered=false
try{remembered=localStorage.getItem(KEY)==='1'}catch{}
if(remembered) setSecret(true)
else $('#secret-asmi').classList.add('glint')
if(location.hash==='#greenhouse' && location.hostname!=='zasmia.com') location.replace('https://zasmia.com/#greenhouse')

/* ---------- EXP 01：调花面板 ---------- */
const studio=$('#studio')
$('#studio-btn').onclick=()=>{studio.hidden=false;scrollTo({top:0,behavior:'smooth'})}
$('#close-studio').onclick=()=>studio.hidden=true
$('#moods').onclick=e=>{
  const b=e.target.closest('[data-mood]'); if(!b) return
  $('#moods').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b))
  S.mood=b.dataset.mood; F.redraw()
}
$('#rng-layers').oninput=e=>{S.layers=+e.target.value;$('#val-layers').textContent=e.target.value;F.redraw()}
$('#rng-bloom').oninput=e=>{S.bloom=+e.target.value;$('#val-bloom').textContent=(+e.target.value).toFixed(2);F.redraw()}
$('#save-card').onclick=()=>F.exportCard($('#card-note').value.trim())

/* ---------- EXP 02：冬夜轨道钟 ---------- */
const cc=$('#clock-canvas').getContext('2d')
;(function clock(){
  const d=new Date(), s=d.getSeconds()+d.getMilliseconds()/1000, m=d.getMinutes()+s/60, h=d.getHours()%12+m/60
  $('#live-time').textContent=d.toTimeString().slice(0,8)
  cc.clearRect(0,0,260,160)
  const day=dayTheme()
  cc.fillStyle=day?'#28796b':'#cafef6'; cc.beginPath(); cc.arc(130,80,3,0,7); cc.fill()
  ;[[34,20,h/12,day?'#357d70':'#aff4e3',4],[62,35,m/60,day?'#4b9587':'#89ffe6',3.2],[92,52,s/60,day?'#a56432':'#f4d39f',2.6]].forEach(([rx,ry,t,c,r])=>{
    const a=t*PI*2-PI/2
    cc.strokeStyle=day?'rgba(39,110,97,.35)':'rgba(160,245,238,.22)'; cc.beginPath(); cc.ellipse(130,80,rx,ry,0,0,7); cc.stroke()
    cc.fillStyle=c; cc.beginPath(); cc.arc(130+Math.cos(a)*rx,80+Math.sin(a)*ry,r,0,7); cc.fill()
  })
  requestAnimationFrame(clock)
})()

/* ---------- EXP 03：初雪画框 + 整页飘雪 ---------- */
const sc=$('#snow-canvas'), sx=sc.getContext('2d')
let wind=0
const mini=Array.from({length:48},()=>({x:Math.random()*260,y:Math.random()*160,r:Math.random()*2+.8,vy:Math.random()*.7+.35,a:Math.random()*.6+.25}))
sc.addEventListener('pointermove',e=>{const r=sc.getBoundingClientRect();wind=((e.clientX-r.left)/r.width-.5)*2.4})
sc.addEventListener('pointerleave',()=>wind=0)
;(function snow(){
  sx.clearRect(0,0,260,160)
  const day=dayTheme()
  for(const f of mini){
    f.y+=f.vy; f.x+=wind*.7+Math.sin(f.y*.04)*.3
    if(f.y>164){f.y=-4;f.x=Math.random()*260}
    if(f.x>264)f.x=-4; if(f.x<-4)f.x=264
    sx.fillStyle=`rgba(${day?'80,143,153':'215,252,248'},${f.a})`; sx.beginPath(); sx.arc(f.x,f.y,f.r,0,7); sx.fill()
  }
  requestAnimationFrame(snow)
})()
$('#snow-btn').onclick=()=>{
  S.snowOn=!S.snowOn; F.wake()
  $('#snow-btn').textContent=S.snowOn?'让雪停下来 ☁':'让整页都下雪 ❄'
}

/* ---------- 随笔 ---------- */
const NOTES=[
  {date:'2026.12.22',title:'为什么叫 Zasmia',excerpt:'从 Jasmine 里取出相连的四个字母，放在字母表的终点与起点之间。',body:[
    '给个人网站起名字往往比写代码还难。太正式的像简历，太随意的过两年自己都懒得打开。',
    '后来想到把 Jasmine 里相连的四个字母 ASMI 取出来，前面写下 Z，后面写下 A。Z 是字母表的终点，A 是起点——写到最后一个字母的时候，恰好可以重新开始。',
    '至于名字里的 Z 与 S，留一点点留白就好。数字花园本来就是给自己和懂的人慢慢逛的地方。']},
  {date:'2026.12.20',title:'十二月的两场冬夜',excerpt:'初雪里没营业的咖啡馆、手心里的热奶茶、和一次不算坏事的绕路。',body:[
    '济南的十二月冷得很快，但今年有两场夜路走得格外慢。一场下着初雪，原本想去的咖啡馆关了门，反而沿着街边走了很久；另一场在老商埠，风很凉，但手里的热奶茶和裤兜里的温度都刚刚好。',
    '生活里最值得记下来的，往往不是宏大的安排，而是突然锁门的地下商场、怕生的小猫、或者第二天泡开的一杯茉莉花茶。',
    '冬天还没过完，花园先留一页空白。']},
  {date:'2026.12.16',title:'用一百条贝塞尔曲线画一朵花',excerpt:'不引入任何库，只用原生 Canvas 和一点三角函数，让花瓣在深海里亮起来。',body:[
    '首页那朵茉莉没有用图片，也没有 WebGL。每一片花瓣是 105 条彼此微调的三次贝塞尔曲线，用极低的透明度叠在一起。',
    '混合模式切到 lighter 时，曲线重叠的地方会自然泛出微光，像深夜台灯下刚泡开的一朵花。',
    '后来又加了一点温度：长按它，冷光会慢慢变暖。我想，有些东西本来就是要被捂热的。']}
]
const list=$('#note-list')
NOTES.forEach(n=>{
  const b=document.createElement('button'); b.type='button'; b.className='note-row'
  b.innerHTML=`<span class="note-date">${n.date}</span><div><div class="note-title">${n.title}</div><span class="note-excerpt">${n.excerpt}</span></div><span>↗</span>`
  b.onclick=()=>{
    $('#reader-date').textContent=n.date+' · ZASMIA NOTES'
    $('#reader-title').textContent=n.title
    $('#reader-body').innerHTML=n.body.map(p=>`<p>${p}</p>`).join('')
    reader.showModal()
  }
  list.appendChild(b)
})

/* ===== 丰富：细节与彩蛋 ===== */

/* 加载幕布：同一会话只出现一次 */
try{
  if(sessionStorage.getItem('zl')) $('#loader')?.remove()
  else sessionStorage.setItem('zl','1')
}catch{}

/* 滚动进度细线 */
addEventListener('scroll',()=>{
  const max=document.documentElement.scrollHeight-innerHeight
  $('#rail').style.height=(max>0?scrollY/max*100:0)+'%'
},{passive:true})

/* 第一场雪以来的天数 */
$('#days').textContent=Math.max(0,Math.floor((Date.now()-new Date(2026,11,12))/864e5))

/* 打字机一行 */
const phrases=['from Z to A','jasmine in between','just for the slow web','慢慢写，慢慢长','一点点认真，一点点喜欢']
let pi=0,ci=0,del=false
const typed=$('#typed')
;(function type(){
  const p=phrases[pi]
  typed.textContent=p.slice(0,ci)
  if(!del&&ci<p.length){ci++;return setTimeout(type,110)}
  if(!del){del=true;return setTimeout(type,1800)}
  if(ci>0){ci--;return setTimeout(type,45)}
  del=false;pi=(pi+1)%phrases.length;setTimeout(type,400)
})()

/* ---------- 素描透镜 ---------- */
const lc=$('#lens-canvas'), lx=lc.getContext('2d')
const lens={x:.5,y:.5,tx:.5,ty:.5,active:false,on:false}
function lensSize(){
  const r=lc.getBoundingClientRect(),d=Math.min(devicePixelRatio,2)
  lc.width=Math.max(1,r.width*d); lc.height=Math.max(1,r.height*d)
}
function lensFrame(t){
  if(!lens.on) return
  const W=lc.width,H=lc.height
  if(!lens.active){lens.tx=.5+Math.cos(t*.0004)*.24;lens.ty=.5+Math.sin(t*.0007)*.2}
  lens.x+=(lens.tx-lens.x)*.1; lens.y+=(lens.ty-lens.y)*.1
  const R=Math.min(W,H)*.34, ang=t*.00006
  lx.globalCompositeOperation='source-over'
  const day=dayTheme()
  lx.fillStyle=day?'#edf3f0':'#030d11'; lx.fillRect(0,0,W,H)
  const base={tilt:0,angle:ang,layers:3,bloom:1,ripples:[],day}
  lx.save(); lx.translate(W/2,H/2); lx.scale(R,R)
  F.drawOn(lx,{...base,mood:'mono',warmth:0}); F.drawOn(lx,{...base,mood:'mono',warmth:0})
  lx.restore()
  const px=lens.x*W,py=lens.y*H,rad=R*.52
  lx.save(); lx.beginPath(); lx.arc(px,py,rad,0,7); lx.clip()
  const g=lx.createRadialGradient(px,py,0,px,py,rad)
  g.addColorStop(0,day?'#f8e2c6':'#3a2230'); g.addColorStop(1,day?'#eee3d9':'#150f18')
  lx.fillStyle=g; lx.fillRect(0,0,W,H)
  lx.translate(W/2,H/2); lx.scale(R,R)
  F.drawOn(lx,{...base,mood:'amber',warmth:1}); F.drawOn(lx,{...base,mood:'amber',warmth:1})
  lx.restore()
  lx.beginPath(); lx.arc(px,py,rad,0,7); lx.strokeStyle=day?'#b17e4dbb':'#f4d39fcc'; lx.lineWidth=2; lx.stroke()
  requestAnimationFrame(lensFrame)
}
lc.addEventListener('pointermove',e=>{
  const r=lc.getBoundingClientRect()
  lens.tx=(e.clientX-r.left)/r.width; lens.ty=(e.clientY-r.top)/r.height; lens.active=true
})
lc.addEventListener('pointerleave',()=>lens.active=false)
new IntersectionObserver(([en])=>{
  lens.on=en.isIntersecting
  if(lens.on){lensSize();requestAnimationFrame(lensFrame)}
}).observe(lc)
addEventListener('resize',()=>lens.on&&lensSize())

/* ---------- 茉莉唱片：WebAudio 生成的轻音乐 ---------- */
let music=null
const vinyl=$('#vinyl')
function startMusic(){
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC) return null
  const ac=new AC(), master=ac.createGain(); master.gain.value=0
  const delay=ac.createDelay(1.5); delay.delayTime.value=.46
  const fb=ac.createGain(); fb.gain.value=.5
  const lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1700
  master.connect(ac.destination); master.connect(delay)
  delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(ac.destination)
  ;[73.4,110].forEach(f=>{
    const o=ac.createOscillator(),g=ac.createGain()
    o.type='sine'; o.frequency.value=f; g.gain.value=.05
    o.connect(g).connect(master); o.start()
  })
  const scale=[293.7,329.6,392,440,493.9,587.3,659.3]
  function note(){
    const f=scale[Math.random()*scale.length|0]*(S.secret&&Math.random()<.4?.5:1)
    const o=ac.createOscillator(),g=ac.createGain()
    o.type='triangle'; o.frequency.value=f
    const t=ac.currentTime
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.14,t+.03); g.gain.exponentialRampToValueAtTime(.0001,t+2.6)
    o.connect(g).connect(master); o.start(t); o.stop(t+2.7)
  }
  const timer=setInterval(()=>{if(Math.random()<.75)note();if(Math.random()<.2)setTimeout(note,260)},1500)
  master.gain.linearRampToValueAtTime(.9,ac.currentTime+1.2)
  return {ac,master,timer}
}
function toggleMusic(){
  if(music){
    const m=music; music=null
    clearInterval(m.timer); m.master.gain.linearRampToValueAtTime(0,m.ac.currentTime+.6)
    setTimeout(()=>m.ac.close(),800)
    vinyl.classList.remove('on'); return
  }
  music=startMusic()
  if(music){vinyl.classList.add('on');say('唱片转起来了。',2600)}
}
vinyl.onclick=toggleMusic

/* ---------- ⌘K 命令面板 ---------- */
const pal=$('#palette'), palIn=$('#pal-input'), palList=$('#pal-list')
const SECRETS=['greenhouse','温室']
let palItems=[],palSel=0
function buildItems(q){
  const go=(id)=>()=>document.getElementById(id).scrollIntoView({behavior:'smooth'})
  const all=[
    {t:'回到封面',k:'GO',run:()=>scrollTo({top:0,behavior:'smooth'})},
    {t:'逛逛小实验',k:'GO',run:go('experiments')},
    {t:'鹈鹕骑自行车 · 模型画廊',k:'PAGE',run:()=>{location.href='/pelican/'}},
    {t:'节日时光 · 3D 圣诞、跨年烟花、春节',k:'PAGE',run:()=>{location.href='/festival/'}},
    {t:'感知实验室 · 手势、体感、魔法、星系与海洋',k:'PAGE',run:()=>{location.href='/interaction/'}},
    {t:'内容花园 · 探索全部板块',k:'PAGE',run:()=>{location.href='/explore/'}},
    {t:'工程手记 · 技术笔记与复现',k:'PAGE',run:()=>{location.href='/notes/'}},
    {t:'实验室 · 交互机制与实验目录',k:'PAGE',run:()=>{location.href='/lab/'}},
    {t:'方法库 · 工程手册与检查清单',k:'PAGE',run:()=>{location.href='/methods/'}},
    {t:'小工具 · 浏览器本地实用工具箱',k:'PAGE',run:()=>{location.href='/tools/'}},
    {t:'算外 · 独立内容刊物',k:'PAGE',run:()=>{location.href='/suanwai/'}},
    {t:'素描与透镜',k:'GO',run:go('lens')},
    {t:'读随笔',k:'GO',run:go('notes')},
    {t:'此刻',k:'GO',run:go('now')},
    ...NOTES.map((n,i)=>({t:'《'+n.title+'》',k:n.date,run:()=>list.children[i].click()})),
    {t:'名字的故事',k:'OPEN',run:()=>openPanel(false)},
    {t:'关于 Zasmia',k:'OPEN',run:()=>openPanel(true)},
    {t:dayTheme()?'切换夜间主题':'切换白天主题',k:'ACTION',run:()=>$('#theme-toggle').click()},
    {t:'切换中文 / English',k:'ACTION',run:()=>$('#lang').click()},
    {t:S.snowOn?'让雪停下来':'让整页下雪',k:'ACTION',run:()=>$('#snow-btn').click()},
    {t:'调一朵你的茉莉',k:'ACTION',run:()=>$('#studio-btn').click()},
    {t:music?'把唱片停下':'放一首茉莉唱片',k:'ACTION',run:toggleMusic},
    {t:moving?'暂停动画':'播放动画',k:'ACTION',run:()=>$('#motion').click()}
  ]
  const s=q.trim().toLowerCase()
  const out=s?all.filter(i=>i.t.toLowerCase().includes(s)):all
  if(SECRETS.includes(s)) out.unshift({t:'✦ 暗号已接通 · 打开温室',k:'SECRET',secret:true,run:()=>unlock('收到暗号 · 欢迎回到冬日温室')})
  return out
}
function renderPal(){
  palItems=buildItems(palIn.value)
  palSel=Math.min(palSel,Math.max(0,palItems.length-1))
  palList.innerHTML=''
  palItems.forEach((it,i)=>{
    const li=document.createElement('li')
    li.className=(i===palSel?'sel ':'')+(it.secret?'secret':'')
    li.innerHTML='<span></span><small>'+it.k+'</small>'
    li.firstChild.textContent=it.t
    li.onclick=()=>runPal(i)
    palList.appendChild(li)
  })
  palList.children[palSel]?.scrollIntoView({block:'nearest'})
}
function runPal(i){const it=palItems[i];if(!it) return;pal.close();setTimeout(it.run,120)}
function openPal(){palIn.value='';palSel=0;renderPal();pal.showModal();palIn.focus()}
$('#palette-btn').onclick=openPal
palIn.oninput=()=>{palSel=0;renderPal()}
palIn.onkeydown=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();palSel=(palSel+1)%palItems.length;renderPal()}
  else if(e.key==='ArrowUp'){e.preventDefault();palSel=(palSel-1+palItems.length)%palItems.length;renderPal()}
  else if(e.key==='Enter'){e.preventDefault();runPal(palSel)}
}
pal.addEventListener('click',e=>{if(e.target===pal)pal.close()})
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.open?pal.close():openPal()}
  else if(e.key==='/'&&!e.target.matches('input,textarea')&&!document.querySelector('dialog[open]')){e.preventDefault();openPal()}
})

/* Windows 下 python http.server 可能以 image/svg 返回 .svg，兜底转为 image/svg+xml Blob */
document.querySelectorAll('img[src$=".svg"]').forEach(img=>{
  const fix=async()=>{
    if(img.dataset.svgFixed) return
    img.dataset.svgFixed='1'
    try{
      const r=await fetch(img.getAttribute('src'))
      if(!r.ok) return
      const txt=await r.text()
      img.src=URL.createObjectURL(new Blob([txt],{type:'image/svg+xml;charset=utf-8'}))
    }catch{}
  }
  img.addEventListener('error',fix)
  if(img.complete&&img.naturalWidth===0) fix()
})
