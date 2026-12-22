const $=q=>document.querySelector(q), src=i=>'images/fura'+i+'.webp'
const lightFX=matchMedia('(max-width: 800px), (pointer: coarse)').matches
let scrollingUntil=0
if(lightFX){
 window.addEventListener('scroll',()=>{scrollingUntil=performance.now()+120},{passive:true})
 const preload=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.remove('awaiting-view')
     preload.unobserve(entry.target)
   }
 },{rootMargin:'1250px 0px'})
 document.querySelectorAll('.awaiting-view').forEach(el=>preload.observe(el))
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function theme(day){
 document.body.classList.toggle('day',day)
 $('#theme').textContent=day?'☾':'☀'
 $('#theme').setAttribute('aria-label','Switch to '+(day?'dark':'light')+' mode')
}
theme(localStorage.fura==='day')
$('#theme').onclick=()=>{const day=!document.body.classList.contains('day');theme(day);localStorage.fura=day?'day':'night'}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('open'))
$('#links').onclick=()=>{$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
for(let i=0;i<(lightFX?18:60);i++){
 const dot=document.createElement('i')
 dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:'+ (1+Math.random()*3)+'px;aspect-ratio:1;animation-delay:-'+Math.random()*10+'s'
 $('.lights').append(dot)
}
function blueSwirls(host){
 const layers=[-1,1].map(z=>{
   const canvas=document.createElement('canvas')
   canvas.width=900
   canvas.height=760
   canvas.style.cssText='position:absolute;width:180%;height:180%;left:-40%;top:-40%;pointer-events:none;filter:drop-shadow(0 0 7px #009eff);z-index:'+z
   canvas.setAttribute('aria-hidden','true')
   host.append(canvas)
   return canvas.getContext('2d')
 })
 const start=performance.now()
 function draw(now){
   const t=Math.max(0,(now-start)/2450)
   if(t>=1 || reduced.matches){
     layers.forEach(ctx=>ctx.canvas.remove())
     return
   }
   for(const ctx of layers)ctx.clearRect(0,0,900,760)
   const intensity=Math.sin(Math.PI*t)
   for(let j=0;j<3;j++){
     let prev
     for(let k=0;k<=92;k++){
       const u=k/92,a=15*t+j*2.094+u*4.9
       const x=450+(313+j*21)*Math.cos(a)
       const y=415+105*Math.sin(a)+125*(.5-u)+70*Math.cos(t*5+j)+.13*(x-450)
       const ctx=layers[Math.sin(a)>0?1:0]
       if(prev){
         ctx.lineCap='round'
         ctx.globalAlpha=intensity*u
         ctx.strokeStyle=j===1?'#48acff':'#46edff'
         ctx.lineWidth=2+20*Math.sin(u*Math.PI)*intensity
         ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(x,y);ctx.stroke()
         ctx.strokeStyle='#e2ffff';ctx.lineWidth*=.28;ctx.stroke()
         if(k%7===0){
           ctx.fillStyle='#bcffff'
           ctx.beginPath();ctx.arc(x+18*Math.sin(k),y+34*Math.cos(k),4*u,0,Math.PI*2);ctx.fill()
         }
       }
       prev=[x,y]
     }
   }
   requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
const floatingVeta=document.getElementById('veta')
const fluff=floatingVeta.querySelector('img')
let squish
function squeeze(){
 if(reduced.matches)return
 squish?.cancel()
 squish=fluff.animate([
   {scale:'1 1'},
   {scale:'1.13 .8',offset:.22},
   {scale:'.95 1.09',offset:.5},
   {scale:'1.025 .97',offset:.75},
   {scale:'1 1'}
 ],{duration:570,easing:'ease-in-out'})
}
floatingVeta.addEventListener('pointerdown',e=>{
 if(e.button===0 && e.isPrimary)squeeze()
})
floatingVeta.onclick=e=>{
 if(e.detail===0)squeeze()
 const light=floatingVeta.querySelector('.veta-light')
 if(light.getAnimations().length)return
 floatingVeta.dispatchEvent(new Event('veta-glow'))
 if(!reduced.matches)blueSwirls(floatingVeta)
 light.animate([{opacity:0},{opacity:1,offset:.3},{opacity:.92,offset:.54},{opacity:0}],
   {duration:reduced.matches?950:2600,easing:'ease-in-out'})
}
const contents=$('#contents')
lore.forEach(([title],i)=>contents.add(new Option((i+1)+' · '+title,i)))
const cover=$('.folio-cover'), spreadBook=$('#spread'), chapterNav=$('#story .pages')
let page=0
try{
 const saved=Number(localStorage.getItem('fura.chapter'))
 if(Number.isInteger(saved)&&lore[saved])page=saved
}catch{}
function toggleStory(open){
 cover.hidden=open
 spreadBook.hidden=chapterNav.hidden=!open
 const target=open?spreadBook:cover
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'nearest',behavior:'instant'})
}
cover.onclick=()=>toggleStory(true)
$('.silk').onclick=()=>toggleStory(false)
contents.onchange=()=>read(contents.selectedIndex-page)
function read(turn=0){
 if(!lore[page+turn])return
 const spread=$('.chapter')
 spread.querySelectorAll('.turning').forEach(el=>el.remove())
 const forward=turn>0
 const mobile=matchMedia('(max-width:800px)').matches
 const animate=turn&&!reduced.matches
 const old=animate&&!mobile?spread.querySelector(forward?'article':'.plate').cloneNode(true):null
 const resting=old?spread.querySelector(forward?'.plate':'article').cloneNode(true):null
 page+=turn
 const [title,...paragraphs]=lore[page]
 const text=$('.chapter article'),opening=$('.opening')
 if(turn)try{localStorage.setItem('fura.chapter',String(page))}catch{}
 cover.querySelector('strong').textContent=page?'Continue · Chapter '+(page+1):'Open the book'
 // Balance the spread at paragraph breaks, allowing room for the heading.
 const weights=paragraphs.map(p=>Math.ceil(p.length/40)+0.6)
 const target=(weights.reduce((a,b)=>a+b,0)-4)/2
 let split=1,used=weights[0]
 while(split<weights.length-1 && used+weights[split]/2<target)used+=weights[split++]
 $('.plate').dataset.folio=page*2+1
 text.dataset.folio=page*2+2
 $('.plate small').textContent='Chapter '+(page+1)+' of '+lore.length
 $('.plate h3').textContent=title
 contents.selectedIndex=page
 const lines=paragraphs.map(line=>{
  const p=document.createElement('p')
  p.textContent=line
  return p
 })
 opening.replaceChildren(...lines.slice(0,split))
 text.replaceChildren(...lines.slice(split))
 $('#story .pages button').disabled=!page
 $('#story .pages button:last-child').disabled=page===lore.length-1
 if(turn&&$('.chapter').getBoundingClientRect().top < -10)
  $('.chapter').scrollIntoView({block:'start',behavior:'instant'})
 if(animate&&mobile){
  spread.animate([{transform:'translateX('+(forward?6:-6)+'%)',opacity:.25},{transform:'none',opacity:1}],320)
 }else if(old){
  const back=spread.querySelector(forward?'.plate':'article').cloneNode(true)
  // Keep the opposite page in place until the new leaf lands on it.
  resting.classList.add('turning')
  resting.setAttribute('aria-hidden','true')
  resting.removeAttribute('aria-live')
  resting.style.zIndex='1'
  spread.append(resting)
  const angle=forward?-90:90
  for(const [face,start,end,delay] of [[old,0,angle,0],[back,-angle,0,300]]){
   face.classList.add('turning')
   face.setAttribute('aria-hidden','true')
   face.removeAttribute('aria-live')
   spread.append(face)
   const flip=face.animate([start,end].map(deg=>({transform:'rotateY('+deg+'deg)',filter:'brightness('+(deg ? 0.77 : 1)+')'})),{duration:300,delay,easing:delay?'ease-out':'ease-in',fill:'both'})
   flip.onfinish=()=>{
    if(face===back)resting.remove()
    face.remove()
   }
  }
 }
}
$('.chapter article').setAttribute('aria-live','polite')
$('.pages button').onclick=()=>read(-1)
$('.pages button:last-child').onclick=()=>read(1)
read()
// Illustration IDs follow Order.docx. Source number = ID + 98.
const gallery=[[4,"Too warm in the tall grass"],[5,"A breeze from the mountain"],[31,"The well at night"],[6,"Into the blue"],[21,"The reflecting pool"],[19,"A quiet embrace"],[15,"The mushroom forest"],[16,"The hidden doors"],[32,"A little purple friend"],[10,"A crack in the stone eagle"],[26,"Elwira shines"],[27,"A tear and a smile"]]
let current=0
const modal=$('dialog')
function show(i){
 current=(i+gallery.length)%gallery.length
 const [pic,label]=gallery[current]
 $('dialog img').src=src(pic);$('dialog img').alt=label
 $('dialog span').textContent=(current+1)+' / '+gallery.length+' · '+label
 if(!modal.open)modal.showModal()
}
gallery.forEach(([pic,label],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<img loading="lazy" src="'+'images/thumb'+(pic+98)+'.webp'+'" alt="'+label+'">'
 btn.onclick=()=>show(i);$('.grid').append(btn)
})
$('dialog>button').onclick=()=>modal.close()
$('dialog .pages button').onclick=()=>show(current-1)
$('dialog .pages button:last-child').onclick=()=>show(current+1)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#links').classList.contains('open'))$('#menu').click()
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(!d)return
 if(modal.open)show(current+d)
 else if(!spreadBook.hidden&&e.target!==contents&&$('#story').getBoundingClientRect().top<innerHeight/2&&$('#story').getBoundingClientRect().bottom>innerHeight/2&&lore[page+d])read(d)
})
const grid=$('.grid')
const sets=Math.ceil(gallery.length/6)
let setIndex=0
grid.insertAdjacentHTML('afterend','<div class="pages" id="sets"><button aria-label="Previous six images">←</button><span aria-live="polite"></span><button aria-label="Next six images">→</button></div>')
function showSet(n){
 const direction=Math.sign(n-setIndex)
 setIndex=(n+sets)%sets
 const first=setIndex*6
 Array.from(grid.children).forEach((item,i)=>item.hidden=i<first||i>=first+6)
 grid.classList.toggle('single',gallery.length-first===1)
 $('#sets span').textContent=(setIndex+1)+' / '+sets
 if(direction&&!reduced.matches)grid.animate([{opacity:.3,transform:'translateX('+direction*22+'px)'},{opacity:1,transform:'none'}],260)
}
$('#sets button').onclick=()=>showSet(setIndex-1)
$('#sets button:last-child').onclick=()=>showSet(setIndex+1)
modal.onclose=()=>{
 showSet(Math.floor(current/6))
 grid.children[current].focus({preventScroll:true})
}
showSet(0)

function updateCopyrightYear(){
 const now=new Date()
 document.getElementById('copyright-year').textContent=now.getFullYear()
 setTimeout(updateCopyrightYear,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now)
}
updateCopyrightYear()


const castPages=document.querySelectorAll('.cast-stage > div')
let castIndex=0
document.querySelectorAll('#cast-controls button').forEach((button,index)=>{
 button.onclick=()=>{
  castPages[castIndex].inert=true
  castIndex=1-castIndex
  const active=castPages[castIndex]
  active.inert=false
  $('#cast-controls span').textContent=(castIndex+1)+' / 2'
  if(!reduced.matches)active.animate([{opacity:0,translate:(index?20:-20)+'px 0'},{opacity:1,translate:'0px 0'}],280)
 }
})

const guardian=$('.book-spirit')
for(let i=0;i<(lightFX?12:26);i++){
 const spark=document.createElement('i')
 const angle=i*2.4
 const radius=.32+.16*Math.random()
 spark.style.left=(48+radius*100*Math.cos(angle))+'%'
 spark.style.top=(48+radius*100*Math.sin(angle))+'%'
 spark.style.setProperty('--size',(5+Math.random()*11)+'px')
 spark.style.setProperty('--time',(2.4+Math.random()*3)+'s')
 spark.style.setProperty('--delay',(-Math.random()*6)+'s')
 guardian.append(spark)
}

const facets=[[417,128],[360,247],[353,402],[418,534],[411,705],[359,797],[416,900],[363,962],[385,1086]]
for(const side of ['left','right']){
 const strand=document.createElement('div')
 strand.className='crystal-strand '+side
 strand.setAttribute('aria-hidden','true')
 facets.forEach(([x,y],index)=>{
  const light=document.createElement('i')
  light.style.left=x/768*100+'%'
  light.style.top=y/1129*100+'%'
  light.style.setProperty('--lag',index*.09+'s')
  strand.append(light)
 })
 $('#gallery').append(strand)
}

function addFairyDust(host,bed){
 const dust=document.createElement('div')
 dust.className='fairy-dust'
 dust.setAttribute('aria-hidden','true')
 const count=lightFX?(bed?22:30):bed?84:Math.min(260,Math.max(108,Math.round(innerWidth/5)))
 for(let i=0;i<count;i++){
  const star=document.createElement('i')
  const rand=Math.random
  const angle=i*2.39996
  let x=rand()*100,y=rand()*108
  if(bed){
   const radius=.83+rand()*.45
   x=50+Math.cos(angle)*42*radius
   y=50+Math.sin(angle)*41*radius
   if(i%4===0){
    x=20+rand()*60
    y=65+rand()*18
   }
  }else if(Math.abs(x-50)*host.clientWidth/100<310 && y>42 && y<95){
   x=rand()*Math.max(5,48-31000/host.clientWidth)
   if(i%2)x=100-x
  }
  if(i%4===0)star.className='twinkle'
  star.style.cssText='left:'+x+'%;top:'+y+'%;--size:'+(1+rand()*2.6)+'px;--duration:'+(2.2+rand()*4)+'s;--delay:-'+rand()*8+'s;--x:'+(rand()-.5)*16+'px;--y:-'+(bed?rand()*9:8+rand()*23)+'px'
  dust.append(star)
 }
 host.append(dust)
}
addFairyDust($('#footer'),false)
addFairyDust($('.nap'),true)
addFairyDust(document.getElementById('contact'),false)

;(()=>{
 const pet=document.querySelector('.pet-veta')
 const heart=pet.querySelector('span')
 pet.addEventListener('click',()=>{
   heart.getAnimations().forEach(animation=>animation.cancel())
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches
   heart.animate(still?[{opacity:1},{opacity:1},{opacity:0}]:[
     {opacity:0,transform:'translateY(12px) scale(.3)'},
     {opacity:1,transform:'scale(1.15)',offset:.18},
     {opacity:1,transform:'translateY(-5px) scale(.92)',offset:.32},
     {opacity:1,transform:'translateY(-10px) scale(1.12)',offset:.46},
     {opacity:0,transform:'translateY(-46px) scale(.8)'}
   ],{duration:1900,easing:'ease-out'})
 })
})()

;(()=>{
 const home=document.getElementById('home')
 const canvas=document.createElement('canvas'), c=canvas.getContext('2d')
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const butterfly=new Image()
 canvas.className='grove'
 canvas.setAttribute('aria-hidden','true')
 home.querySelector('.lights').after(canvas)
 const {sin,cos,random}=Math
 const flock=[[.13,.23,36],[.48,.35,46],[.55,.69,28],[.88,.74,48],[.92,.34,29],[.63,.19,24],[.39,.83,26]]
 if(lightFX)flock.length=4
 const dust=[]
 let w,h,visible=false,frame=0,last=0,px,py,until=0
 function fly(x,y,size,phase,alpha,t){
   c.save()
   c.translate(x,y)
   c.globalAlpha=alpha
   const halo=c.createRadialGradient(0,0,0,0,0,size*1.25)
   halo.addColorStop(0,'#ffec99ce')
   halo.addColorStop(.42,'#ffa45552')
   halo.addColorStop(1,'#ff7b4100')
   c.fillStyle=halo
   c.fillRect(-size*1.3,-size*1.3,size*2.6,size*2.6)
   c.rotate(.38*sin(phase+t*2))
   c.scale((phase%2<1?1:-1)*(.78+.22*sin(t*14+phase)),1)
   c.drawImage(butterfly,-size/2,-size*.44,size,size*.88)
   c.restore()
   if(!quiet.matches && random()<alpha*.45) dust.push({x,y,t,v:random()*24-12})
 }
 function draw(now){
   frame=0
   if(home.inert || !visible || !butterfly.naturalWidth || !w)return
   if(!quiet.matches && (now<scrollingUntil || now-last<(lightFX?45:30))){run();return}
   last=now
   const t=quiet.matches?0:now/1000
   c.clearRect(0,0,w,h)
   for(let i=dust.length-1;i>=0;i--){
     const d=dust[i],age=t-d.t
     if(age>1.5 || quiet.matches){dust.splice(i,1);continue}
     c.globalAlpha=1-age/1.5
     c.fillStyle='#ffe497'
     c.beginPath();c.arc(d.x+d.v*age,d.y+age*22,1.8-age,0,7);c.fill()
   }
   c.globalAlpha=1
   flock.forEach(([u,v,size],i)=>{
     if(w<740){
       if(i>3)return
       u=[.09,.86,.16,.9][i];v=[.25,.48,.69,.87][i];size*=.7
     }
     let x=w*u+sin(t*.72+i*3)*Math.min(56,w*.055),y=h*v+cos(t*1.2+i)*26+sin(t*.57+i)*20
     const bird=flock[i]
     if(i<3 && now<until){
       x=px+cos(t*1.6+i*2.1)*(48+i*14)
       y=py+sin(t*1.6+i*2.1)*42-20
     }
     const ease=quiet.matches?1:.065
     bird.x=(bird.x??x)*(1-ease)+x*ease
     bird.y=(bird.y??y)*(1-ease)+y*ease
     fly(bird.x,bird.y,size,i,.95,t)
   })
   if(!quiet.matches)run()
 }
 function run(){if(visible&&!frame)frame=requestAnimationFrame(draw)}
 home.addEventListener('pointermove',e=>{
   if(quiet.matches||e.pointerType==='touch'||e.target.closest('nav,.intro'))return
   const box=home.getBoundingClientRect()
   px=e.clientX-box.left;py=e.clientY-box.top;until=performance.now()+1600
 })
 home.addEventListener('pointerleave',()=>until=0)
 new ResizeObserver(()=>{
   w=home.clientWidth;h=home.clientHeight
   const scale=Math.min(devicePixelRatio,lightFX?1:1.5)
   canvas.width=w*scale;canvas.height=h*scale
   c.setTransform(scale,0,0,scale,0,0)
   run()
 }).observe(home)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(home)
 quiet.addEventListener('change',()=>{until=0;run()})
 butterfly.onload=run
 new MutationObserver(run).observe(home,{attributes:true,attributeFilter:['inert']})
 butterfly.src='images/display/butterfly.webp'
})()

;(()=>{
 const frame=document.querySelector('.wool-frame')
 const outline=frame.querySelector('.wool path:nth-child(2)')
 const length=outline.getTotalLength()
 for(let i=0;i<(lightFX?16:36);i++){
   const point=outline.getPointAtLength(length*i/(lightFX?16:36))
   const wish=document.createElement('i')
   wish.className='wish'+(i%3===0?' heart':'')
   wish.setAttribute('aria-hidden','true')
   wish.textContent=['♥','✦','★'][i%3]
   wish.style.cssText='left:'+point.x/10+'%;top:'+point.y/8+'%;--size:clamp(12px,'+(1.3+i%4*.4)+'vw,26px);--speed:'+(3+i%5*.47)+'s;--delay:-'+(i*1.73)+'s;--drift:'+((point.x-500)*.019)+'vw'
   frame.append(wish)
 }
})()


;(()=>{
 const scenes=new IntersectionObserver(entries=>{
   for(const entry of entries)
     entry.target.classList.toggle('scene-away',!entry.isIntersecting)
 },{rootMargin:'100px 0px'})
 document.querySelectorAll('header,main>section,footer').forEach(el=>scenes.observe(el))
})()


