;(()=>{
const find=s=>document.querySelector(s)
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const gate=find('#threshold'),step=find('#step')
function crossRift(){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:101'
 document.body.append(canvas)
 const ctx=canvas.getContext('2d')
 if(!ctx){canvas.remove();return Promise.resolve()}
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,lightFX?1:1.5)
 canvas.width=w*dpr;canvas.height=h*dpr
 const box=step.querySelector('img').getBoundingClientRect()
 const x=box.left+box.width/2,y=box.top+box.height/2
 const edge=Math.hypot(w/2,Math.max(h-y,y))
 const colors=['#ffc5f6','#9dfaff','#ffe597','#d6acff']
 const sprites=colors.map(color=>{
  const s=document.createElement('canvas')
  s.width=s.height=96
  const c=s.getContext('2d')
  c.translate(48,48)
  const g=c.createRadialGradient(0,0,0,0,0,48)
  g.addColorStop(0,'white');g.addColorStop(.14,color);g.addColorStop(.36,color+'55');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(-48,-48,96,96)
  c.fillStyle='white';c.beginPath();c.moveTo(0,-38)
  for(let j=0;j<4;j++){c.quadraticCurveTo(2,-2,38,0);c.rotate(Math.PI/2)}
  c.fill()
  return s
 })
 const tau=Math.PI*2,rand=Math.random
 const motes=Array.from({length:lightFX?90:560},(_,i)=>({
  a:rand()*tau,r:rand(),phase:rand()*tau,delay:rand()*.45,
  life:1.55+rand()*1.7,size:i%9===0?24+rand()*28:3+rand()*12,s:sprites[i%4]
 }))
 const clamp=v=>Math.min(1,Math.max(0,v))
 const start=performance.now()
 const aura=ctx.createRadialGradient(0,0,0,0,0,1)
 ;['#fffdf9','#ffe4fdde','#a2edff91','#be80ff56','#883aff00'].forEach((col,i)=>aura.addColorStop(i/4,col))
 for(const el of gate.querySelectorAll('small,.rift-title,#step span'))
  el.animate([{opacity:1},{opacity:0}],{duration:480,fill:'forwards'})
 return new Promise(resolve=>{
  let previous=-Infinity
  function frame(now){
   if(lightFX && now-previous<30){requestAnimationFrame(frame);return}
   previous=now
   const t=(now-start)/(lightFX?570:1000)
   const rise=clamp(t/.68),burst=clamp((t-.53)/1.45)
   const open=burst*burst*(3-2*burst)
   const radius=open*edge*1.35
   if(!gate.hidden){
    if(t>1.98)resolve()
    else if(radius>0)gate.style.maskImage='radial-gradient(ellipse '+(radius*.85)+'px '+(radius+180)+'px at '+x+'px '+y+'px,transparent 24%,#0003 47%,#000b 75%,#000 100%)'
   }
   ctx.setTransform(dpr,0,0,dpr,x*dpr,y*dpr)
   ctx.clearRect(-x,-y,w,h)
   ctx.globalCompositeOperation='lighter'
   ctx.save()
   ctx.globalAlpha=rise*(1-burst)**2
   ctx.scale(60+rise*w*.25+radius,200+rise*h*.4+radius)
   ctx.fillStyle=aura;ctx.fillRect(-1,-1,2,2)
   ctx.restore()
   if(burst>0&&burst<1){
    ctx.save()
    ctx.globalAlpha=Math.sin(burst*Math.PI)*.78
    ctx.scale(radius*.98+35,radius+190)
    const haze=ctx.createRadialGradient(0,0,0,0,0,1.15)
    haze.addColorStop(0,'#ffdafa00')
    haze.addColorStop(.28,'#ffb9f022')
    haze.addColorStop(.58,'#bdfaff72')
    haze.addColorStop(.80,'#be91ff40')
    haze.addColorStop(1,'#b98aff00')
    ctx.fillStyle=haze
    ctx.fillRect(-1.2,-1.2,2.4,2.4)
    ctx.restore()
   }
   for(const p of motes){
    const u=clamp((t-.46-p.delay)/p.life)
    if(u>=1)continue
    const a=p.a+rise*1.3+u*1.4
    const dist=(1-(1-u)**3)*edge*(.22+p.r*1.08)
    const core=(1-rise)*p.r*220+26
    const px=Math.cos(a)*(core+dist)+Math.sin(p.phase+t*4)*u*24
    const py=Math.sin(a)*(core+dist*.8)+(1-u)*(p.r-.5)*box.height*.7+u*u*100
    const twinkle=.73+.27*Math.cos(t*10+p.phase)
    const size=p.size*twinkle*(.65+Math.sin(u*Math.PI))
    ctx.globalAlpha=clamp(t*4-p.delay)*twinkle*clamp((1-u)*2)
    ctx.drawImage(p.s,px-size/2,py-size/2,size,size)
   }
   if(t<4.2)requestAnimationFrame(frame)
   else canvas.remove()
  }
  requestAnimationFrame(frame)
 })
}

const site=document.querySelectorAll('body>header,body>main,body>footer')
if(!gate.hidden){
 site.forEach(el=>el.inert=true)
 addFairyDust(gate,false)
 step.onclick=async()=>{
  step.disabled=true
  if(!quiet.matches)await crossRift()
  gate.hidden=true
  site.forEach(el=>el.inert=false)
  find('.brand').focus({preventScroll:true})
 }
}
const heart=find('#awaken'),seal=find('#sealed'),cast=find('#characters')
heart.onclick=()=>{
 const open=seal.classList.toggle('free')
 if(open)document.dispatchEvent(new CustomEvent('fura-effect',{detail:'pop'}))
 seal.querySelectorAll('img').forEach(el=>el.hidden=!el.hidden)
 heart.setAttribute('aria-expanded',String(open))
 heart.setAttribute('aria-label',open?'Return to the Thorn Heart':'Reveal the Big Eagle')
 cast.querySelectorAll('.plume').forEach(el=>el.remove())
 if(quiet.matches)return
 heart.animate([{opacity:0,filter:'brightness(3)'},{opacity:1,filter:'brightness(1)'}],1000)
 if(!open)return
 for(let i=0;i<(lightFX?16:32);i++){
  const feather=new Image()
  feather.src='images/plume.webp'
  feather.className='plume'
  feather.alt=''
  feather.style.width=38+Math.random()*65+'px'
  feather.style.left=Math.random()*96+'%'
  cast.append(feather)
  const drift=35+Math.random()*70
  const movement=Array.from({length:9},(_,j)=>({
   transform:'translate('+Math.sin(i+j*1.6)*drift+'px,'+((cast.clientHeight+230)*j/8)+'px) rotate('+(Math.cos(i+j*1.6)*50-30)+'deg)',
   opacity:j===8?0:.93
  }))
  feather.animate(movement,{duration:3800+Math.random()*2500,delay:Math.random()*2000}).onfinish=()=>feather.remove()
 }
}
const peak=find('.summit'),mountain=find('#mountain'),secret=find('#treasures')
const close=document.createElement('button')
close.textContent='Close the mountain'
secret.append(close)
const shelf=find('.products'), controls=find('.product-controls')
const items=[
 [['vetaspecial','Veta'],['elwiraspecial','Elwira']],
 ['Frog','Fox','Celest','Bunny','Bird','Snail'].map((name,i)=>['plushies',name,i]), []
]
let current=0
const zoom=document.createElement('dialog')
zoom.id='product-view'
zoom.innerHTML='<div class="detail"></div><button type="button" aria-label="Close preview">×</button>'
document.body.append(zoom)
zoom.onclick=()=>zoom.close()
function glitter(parent){
 if(quiet.matches)return
 const layer=document.createElement('div')
 layer.className='product-glitter'
 layer.setAttribute('aria-hidden','true')
 parent.append(layer)
 for(let i=0;i<(lightFX?18:42);i++){
   const star=document.createElement('i')
   star.textContent=i%3?'✦':'·'
   star.style.cssText='left:'+Math.random()*100+'%;font-size:'+(10+Math.random()*19)+'px'
   layer.append(star)
   const drift=(Math.random()-.5)*95
   star.animate([{opacity:0,transform:'translateY(0)'},{opacity:1,offset:.24},{opacity:.85,transform:'translate('+drift+'px,-50%) rotate(80deg)',offset:.55},{opacity:0,transform:'translate(0,-110%) rotate(180deg)'}],{duration:950+Math.random()*850,delay:Math.random()*450})
 }
 setTimeout(()=>layer.remove(),2300)
}
const note=find('#creator-note')
note.querySelector('button').onclick=()=>note.close()
note.onclick=e=>{if(e.target===note)note.close()}
let writingFrame=0
function finishLetter(){
 cancelAnimationFrame(writingFrame)
 writingFrame=0
 window.CSS?.highlights?.delete('unwritten')
 note.querySelectorAll('.ink-leaf').forEach(el=>el.remove())
}
note.addEventListener('close',finishLetter)
note.querySelector('article').addEventListener('click',finishLetter)
quiet.addEventListener('change',finishLetter)
function writeLetter(){
 finishLetter()
 if(quiet.matches || !window.Highlight || !window.CSS?.highlights)return
 // Keep the entire letter in layout and available to screen readers.
 const lines=Array.from(note.querySelectorAll('p,.signature'),el=>el.firstChild)
 const tail=new Range(), tip=new Range()
 tail.setStart(lines[0],0)
 tail.setEnd(lines.at(-1),lines.at(-1).length)
 CSS.highlights.set('unwritten',new Highlight(tail))
 let start=performance.now()+360, last=0, line=0, count=0
 function reveal(now){
   const text=lines[line]
   const n=Math.min(text.length,Math.floor((now-start)/21))
   if(n>count){
     count=n
     tail.setStart(text,n)
     if(now-last>125 && text.data[n-1]!==' '){
       last=now
       tip.setStart(text,n-1)
       tip.setEnd(text,n)
       const box=tip.getBoundingClientRect(), panel=note.getBoundingClientRect()
       if(box.top>panel.top && box.bottom<panel.bottom){
         const leaf=document.createElement('i')
         leaf.className='ink-leaf'
         leaf.setAttribute('aria-hidden','true')
         leaf.style.left=(box.right-panel.left-4)+'px'
         leaf.style.top=(box.top-panel.top+note.scrollTop)+'px'
         leaf.style.color=['#ffe19a','#93fff1','#ffc7ee'][Math.floor(Math.random()*3)]
         leaf.style.setProperty('--drift',(Math.random()*40-20)+'px')
         note.append(leaf)
         leaf.onanimationend=e=>{if(e.target===leaf)leaf.remove()}
       }
     }
     if(n===text.length){
       if(++line===lines.length){
         CSS.highlights.delete('unwritten')
         writingFrame=0
         return
       }
       count=0
       start=now+190
     }
   }
   writingFrame=requestAnimationFrame(reveal)
 }
 writingFrame=requestAnimationFrame(reveal)
}

function enchantDoor(portal){
 const art=document.createElement('div')
 art.className='portal-art'
 portal.prepend(art)
 art.append(portal.querySelector('img'))
 art.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 612 604"><path pathLength="100" d="M296 366 C385 339 448 284 410 210 C376 144 283 159 257 224 C232 292 306 337 351 296 C391 251 339 194 310 234 Q297 254 323 263"/></svg>')
 for(let i=0;i<48;i++){
   const star=document.createElement('i')
   star.setAttribute('aria-hidden','true')
   star.textContent=i%4?'·':'✦'
   star.style.cssText='--angle:'+i*137.5+'deg;--radius:'+(45+i%7*5)+'%;--size:'+(i%4?16+i%9:12+i%11)+'px;--period:'+(4+i%6*.55)+'s;animation-delay:-'+i*1.713+'s'
   art.append(star)
 }
 portal.onclick=()=>{
   note.showModal()
   note.scrollTop=0
   writeLetter()
 }
}
function renderProducts(n){
 current=(n+items.length)%items.length
 shelf.replaceChildren()
 shelf.dataset.page=['pair','friends','portal'][current]
 controls.querySelector('span').textContent=(current+1)+' / '+items.length+'  ·  '+['Veta & Elwira','More plushies','Creator’s Note'][current]
 if(current===2){
   const portal=document.createElement('button')
   portal.type='button'
   portal.className='merch-door'
   portal.setAttribute('aria-label','Read the Creator’s Note')
   portal.innerHTML='<img src="images/display/merch-portal.webp" alt=""><span>✦ &nbsp; Read the note</span>'
   enchantDoor(portal)
   shelf.append(portal)
 }
 for(const [file,name,tile] of items[current]){
   const card=document.createElement(tile===undefined?'button':'div')
   if(tile===undefined)card.type='button'
   if(tile===undefined)card.setAttribute('aria-label','Zoom in on '+name)
   else{
     card.setAttribute('role','img')
     card.setAttribute('aria-label',name+' plushie')
     card.style.animationDelay=(-tile*.42)+'s'
   }
   const picture=document.createElement('span')
   picture.className='product-image wide'
   if(tile===undefined){
     const img=new Image()
     img.src='images/display/'+file+'-preview.webp'
     img.alt=name
     picture.append(img)
   }else{
     picture.style.backgroundImage='url(images/display/plushies.webp)'
     picture.style.backgroundPosition=(tile%3*50)+'% '+Math.floor(tile/3)*100+'%'
   }
   card.append(picture)
   if(tile===undefined)card.append(name)
   shelf.append(card)
   if(tile!==undefined)continue
   card.onclick=()=>{
     zoom.querySelector('.detail').replaceChildren(picture.cloneNode(true))
     zoom.querySelector('.detail img').src='images/display/'+file+'.webp'
     zoom.setAttribute('aria-label',name)
     zoom.showModal()
     glitter(zoom)
   }
 }
 if(!quiet.matches)shelf.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:320})
}
controls.firstElementChild.onclick=()=>renderProducts(current-1)
controls.lastElementChild.onclick=()=>renderProducts(current+1)
secret.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   e.stopPropagation()
   renderProducts(current+(e.key==='ArrowRight'?1:-1))
   controls.children[e.key==='ArrowRight'?2:0].focus({preventScroll:true})
 }
})
peak.onclick=()=>{
 renderProducts(0)
 glitter(secret)
 peak.setAttribute('aria-expanded','true')
 peak.inert=true
 document.dispatchEvent(new CustomEvent('fura-effect',{detail:'mountain'}))
 mountain.classList.add('open')
 secret.hidden=false
 close.focus({preventScroll:true})
 if(!quiet.matches)secret.animate([{opacity:0,translate:'0 25px'},{opacity:1,translate:'0 0'}],{duration:950,delay:500,fill:'backwards'})
}
close.onclick=()=>{
 secret.hidden=true
 mountain.classList.remove('open')
 peak.inert=false
 peak.setAttribute('aria-expanded','false')
 peak.focus({preventScroll:true})
}
})()

;(()=>{
 const area=document.querySelector('#mountain'), button=area.querySelector('.summit')
 const sky=document.createElement('canvas'), ctx=sky.getContext('2d')
 if(!ctx)return
 sky.className='storm'
 sky.setAttribute('aria-hidden','true')
 area.prepend(sky)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const {sin,cos,random,PI}=Math
 const stars=Array.from({length:460},()=>[random(),random(),random(),random()*6.28])
 let w,h,visible=false,frame=0,last=0,energy=0,burst=-10
 const soft=document.createElement('canvas'), diffuse=soft.getContext('2d')
 const haze=document.createElement('canvas'), fog=haze.getContext('2d')
 function draw(t){
   ctx.clearRect(0,0,w,h)
   const age=t-burst
   const pulse=age>=0 && age<2 ? sin(PI*age/2)**2 : 0
   const cx=w/2,cy=h*.6
   const day=document.body.classList.contains('day')
   ctx.globalCompositeOperation=day?'source-over':'lighter'
   const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w*.6,h*.55))
   glow.addColorStop(0,day?'#fffbd6':'#6bcaff')
   glow.addColorStop(.42,day?'#ffcd83':'#7138da')
   glow.addColorStop(1,day?'#ffe9bd00':'#29147200')
   ctx.globalAlpha=.31+.07*sin(t*1.6)+energy*.13+pulse*.33
   ctx.fillStyle=glow
   ctx.fillRect(0,0,w,h)
   // Blend the light curtains on a soft, low-resolution layer.
   fog.clearRect(0,0,w,h)
   fog.globalCompositeOperation=ctx.globalCompositeOperation
   for(let side of [-1,1])for(let band=0;band<2;band++){
     const tint=day?(band?'#ffffff':'#56bdaa'):band?'#72eeff':'#b268ff'
     const base=fog.createLinearGradient(0,-h*.35,0,h*.14)
     base.addColorStop(0,tint+'00')
     base.addColorStop(.63,tint+'55')
     base.addColorStop(.73,tint+'b0')
     base.addColorStop(1,tint+'00')
     fog.save()
     fog.fillStyle=base
     for(let x=0;x<=cx+8;x+=4){
       const u=x/cx
       const y=h*(.68-.28*u+band*.16+.065*sin(6*u+t*.48+side)+.028*cos(13*u-t*.63+side+band))
       fog.globalAlpha=(.4+.12*sin(15*u+t))*u
       fog.save()
       fog.translate(cx+side*x,y)
       fog.fillRect(-2,-h*.35,4,h*.49)
       fog.restore()
     }
     fog.restore()
   }
   // Diffuse overlapping light from the pass into the sky.
   for(let side of [-1,1])for(let j=0;j<3;j++){
     fog.beginPath()
     for(let x=0;x<=cx+36;x+=4){
       const u=x/cx
       const y=cy+h*u*((j-1)*.16+.085*sin(5*u+t*.53+side+j*.85)-.06)
       fog.lineTo(cx+side*x,y)
     }
     fog.strokeStyle=day?['#fffdef','#ffca74','#fff'][j]:['#a676ff','#60d8ff','#b568fc'][j]
     fog.globalAlpha=.21+.055*sin(t*1.3+j+side)+energy*.08
     fog.lineWidth=h*.074
     fog.stroke()
   }
   ctx.save()
   ctx.globalAlpha=1
   if(lightFX){
     // Blur at quarter size before compositing the aurora.
     diffuse.clearRect(0,0,soft.width,soft.height)
     diffuse.filter='blur(6px)'
     diffuse.drawImage(haze,0,0)
     ctx.drawImage(soft,-32,-32,w+64,h+64)
   }else{
     ctx.filter='blur(26px)'
     ctx.drawImage(haze,-32,-32,w+64,h+64)
   }
   ctx.restore()
   for(let i=0;i<Math.min(lightFX?86:460,w*.48);i++){
     const [a,b,r,s]=stars[i]
     const drift=(b+t*(.014+.028*r))%1
     let x=w*a+sin(t*.66+s)*16,y=h*(1-drift)
     if(i%3===0){
       const d=(a+t*.075)%1
       x=cx+(i%2?1:-1)*d*w*.56
       y=cy+h*((b-.5)*.49+.08*sin(d*7-t+s)-.14*d)
     }
     const size=.45+r*r*1.6
     ctx.globalAlpha=(.48+.38*sin(t*(1+r)+s))*(.7+energy*.28)
     ctx.fillStyle=day?(i%3===0?'#bd7524':'#ffffff'):i%5===0?'#ffbfed':i%2?'#9aeaff':'#ddd2ff'
     ctx.beginPath()
     ctx.arc(x,y,size,0,PI*2)
     ctx.fill()
     if(r>.87){
       ctx.fillRect(x-.6,y-4*size,1.2,8*size)
       ctx.fillRect(x-3*size,y-.6,6*size,1.2)
       ctx.globalAlpha*=.13
       ctx.beginPath();ctx.arc(x,y,4*size,0,PI*2);ctx.fill()
     }
   }
 }
 function tick(now){
   frame=0
   if(!visible)return
   if((now>=scrollingUntil && now-last>(lightFX?49:32)) || reduced.matches){
     last=now
     energy+=((button.matches(':hover,:focus-visible')?1:0)-energy)*.08
     draw(reduced.matches?0:now/1000)
   }
   if(!reduced.matches)frame=requestAnimationFrame(tick)
 }
 function run(){if(!frame && visible)frame=requestAnimationFrame(tick)}
 button.addEventListener('click',()=>burst=performance.now()/1000)
 new ResizeObserver(()=>{
   w=area.clientWidth;h=area.clientHeight
   const ratio=Math.min(devicePixelRatio,lightFX?1:1.5)
   haze.width=Math.ceil((w+64)/4);haze.height=Math.ceil((h+64)/4)
   if(lightFX){soft.width=haze.width;soft.height=haze.height}
   fog.setTransform(.25,0,0,.25,8,8)
   sky.width=w*ratio;sky.height=h*ratio
   ctx.setTransform(ratio,0,0,ratio,0,0)
   run()
 }).observe(area)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(area)
 reduced.addEventListener('change',run)
})()
