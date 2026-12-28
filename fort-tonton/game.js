'use strict'
const $=id=>document.getElementById(id)
const main=document.querySelector('main'), view=$('view'), field=$('field')
const ctx=field.getContext('2d'), fx=$('fx').getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function image(src){const img=new Image();img.src=src;return img}
const drone=image('drone.webp'),cake=image('cake.webp'),portrait=image('tonton.webp')
let w,h
function resize(){
  w=main.clientWidth;h=main.clientHeight
  const d=Math.min(devicePixelRatio,2)
  for(const c of [ctx,fx]){
    c.canvas.width=w*d;c.canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
  }
}
new ResizeObserver(resize).observe(main)
resize()

// One media element keeps the initial touch permission through scene changes.
const music=new Audio()
music.loop=true;music.volume=.45
let ac,muted=false
function track(id){
  music.src=id+'.mp3'
  music.play().catch(()=>{})
}
function tone(a,b,len,type='sine',gain=.08){
  if(!ac||muted)return
  const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
  o.type=type;o.frequency.value=a;o.frequency.exponentialRampToValueAtTime(b,t+len)
  v.gain.value=gain;v.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(v).connect(ac.destination);o.start();o.stop(t+len)
}
$('sound').onclick=()=>{
  music.muted=muted=!muted
  $('sound').setAttribute('aria-pressed',!muted)
  if(!muted&&music.src)music.play().catch(()=>{})
}
document.onvisibilitychange=()=>{
  last=performance.now()
  if(document.hidden)music.pause()
  else if(music.src)music.play().catch(()=>{})
}

let state,elapsed,time=0,last=performance.now(),particles=[],aim,sceneEnd,after
let enemies=[],stage,kills,spawned,nextSpawn,combo,lastHit,health,misses
const rand=Math.random,tau=Math.PI*2
function scene(name,html='',duration=Infinity,callback=null){
  state=name;elapsed=0;view.innerHTML=html;sceneEnd=duration;after=callback
  aim=null
}
function panel(html,style=''){return '<div class="wrap pop '+style+'">'+html+'</div>'}
function home(){
  particles=[];music.pause();music.removeAttribute('src')
  scene('home',panel(`
  <div><h1 class="logo">Fort Tonton</h1><div class="tag">Chapter 14</div></div>
  <img class="hero" src="drone.webp" alt="">
  <div class="panel">
  <div class="row profile"><div><small>Joueur</small><br>TheoVivarium</div><div>14 ANS</div></div>
  <div class="row"><span>Niveau précédent <strong>13</strong></span><span>Nouveau niveau <b class="lime">14</b></span></div>
  <hr>
  <div class="row">Précision <strong>À vérifier</strong></div>
  <div class="row">Patience <strong>Inconnue</strong></div>
  <div class="row">Maturité <strong>Donnée introuvable</strong></div>
  <div id="loader" class="load"></div></div>
  <p>Tiens, Théo… Voyons si tu mérites ton cadeau.</p>
  <button id="go" disabled>Identification…</button>`,'home'))
  Promise.all([drone.decode(),cake.decode(),document.fonts.ready,new Promise(r=>setTimeout(r,1700))]).then(()=>{
    $('go').disabled=false;$('go').textContent='Lancer la mission'
  })
  $('go').onclick=()=>{
    try{ac ||= new AudioContext();ac.resume()}catch{}
    track(30);tone(300,1400,.4)
    start(1)
  }
}
function message(title,line,callback,duration=3.8){
  scene('message',panel('<h2 class="lime">'+title+'</h2>'+line),duration,callback)
}
const hints=['','Touche les 14 cibles rouges.','Deux tirs par drone. Vise l’œil rouge !','Trois tirs par bougie. Éteins les 14 !']
function start(n){
  stage=n;enemies=[];kills=combo=spawned=misses=nextSpawn=0;health=42;lastHit=-10
  scene('play',`<div class="hud">${['','01 / Entraînement','02 / Drones','03 / Gâteau blindé'][n]} <em id="score"></em><div id="progress"></div></div><div id="combo"></div><div id="hint">${hints[n]}</div>`)
  if(n===3){
    track(20)
    for(let i=0;i<14;i++)enemies.push({i,hp:3})
  }
  score()
}
function score(){
  const boss=stage===3,total=stage===2?28:14
  $('score').textContent=boss?Math.ceil(health/42*100)+' %':kills+' / '+total
  $('progress').style.width=100*(boss?health/42:kills/total)+'%'
  if(boss)$('progress').style.background=health>21?'#ffbf2f':'#ff396e'
}
function spawn(){
  const lanes=[0,1,2,3].filter(i=>!enemies.some(e=>e.lane===i))
  if(!lanes.length)return
  enemies.push({i:spawned++,hp:stage,lane:lanes[Math.floor(rand()*lanes.length)],seed:rand()*tau,born:elapsed})
  nextSpawn=elapsed+(stage===1?1.65:1.88-.026*spawned)
}
function burst(x,y,n=16,color='#ffcd25'){
  for(let i=0;i<(reduced?4:n);i++){
    const a=rand()*tau,s=w*(.15+rand()*.95)
    particles.push({x,y,vx:s*Math.cos(a),vy:s*Math.sin(a),life:.25+rand()*.43,color:i%3?color:'white'})
  }
  particles=particles.slice(-200)
}
function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function ring(c,x,y,r,color,width=2,from=0,to=tau){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,from,to);c.stroke()
}
function candle(e){
  const c=ctx,u=w/390
  c.save();c.translate(e.x,e.y);c.scale(u,u)
  c.fillStyle='#241147';c.fillRect(-12,-19,24,49)
  c.fillStyle=health>21?'#11ffe4':'#ff4177';c.fillRect(-9,-16,18,43)
  c.fillStyle='#fff'
  for(let j=0;j<3;j++){
    c.save();c.translate(0,-8+j*13);c.rotate(-.27);c.fillRect(-9,-3,18,6);c.restore()
  }
  c.fillStyle='#ff7522';c.beginPath();c.moveTo(3*Math.sin(time*10+e.i),-47)
  c.bezierCurveTo(-31,-5,28,-6,0,-47);c.fill()
  circle(c,0,-26,6,'#fff789')
  for(let j=0;j<3;j++){
    circle(c,j*10-10,32,5,'#130d30');circle(c,j*10-10,32,3,j<e.hp?'#ffec5a':'#615b71')
  }
  c.restore()
}
function drawPlay(){
  const boss=stage===3,slow=(reduced?.48:1)*Math.max(.45,1-misses*.1)
  const sway=w*.032*Math.sin(elapsed*(health>21?1.6:3)*slow)
  ctx.fillStyle=boss?(health>21?'#29023670':'#b3003977'):'#160a3435'
  ctx.fillRect(0,0,w,h)
  if(boss){
    ctx.drawImage(cake,w*.02+sway,h*.45,w*.96,w*.60)
  }else if(elapsed>=nextSpawn&&spawned<(stage===1?14:28))spawn()
  for(const e of enemies){
    if(boss){
      e.x=w*(.11+e.i%7*.13)+sway;e.y=h*.45+w*(e.i<7?-.09:.165)
      e.r=Math.max(24,w*.076)
      candle(e)
    }else{
      const k=e.seed+(elapsed-e.born)*(stage===1?1:1.18+e.i*.045)*slow
      e.x=w*(.5+.335*Math.sin(k));e.y=h*(.23+e.lane*.17+.049*Math.cos(1.7*k))
      e.r=Math.max(30,w*(stage===1?.089:.102))
      const {x,y,r}=e
      if(stage===1){
        for(const [scale,color] of [[1,'#291436'],[.93,'#fa2147'],[.71,'white'],[.52,'#ee0d36'],[.32,'white'],[.19,'#ff1541']])circle(ctx,x,y,r*scale,color)
        ring(ctx,x,y,r+4,'#fff',2,k,k+4)
      }else{
        ctx.drawImage(drone,x-w*.153,y-w*.07,w*.306,w*.138)
        for(let j=0;j<2;j++){
          ctx.fillStyle='#130822';ctx.fillRect(x-23+j*23,y-w*.1,23,9)
          ctx.fillStyle=e.hp>j?'#baff29':'#463074';ctx.fillRect(x-21+j*23,y-w*.1+2,19,5)
        }
      }
    }
    if(e.hit>time)ring(ctx,e.x,e.y,e.r,'#fff',3)
  }
  if(time-lastHit>2.65&&combo){combo=0;$('combo').textContent=''}
}
field.onpointerdown=ev=>{
  if(state!=='play')return
  const box=field.getBoundingClientRect(),x=ev.clientX-box.left,y=ev.clientY-box.top
  aim={x,y,t:time}
  tone(980,80,.16,'triangle',.17)
  const dist=e=>Math.hypot((x-e.x)/(stage===2?1.42:1),(y-e.y)/(stage===3?1.58:1))
  const e=enemies.filter(e=>dist(e)<=e.r+5).sort((a,b)=>dist(a)-dist(b))[0]
  if(!e){combo=0;misses++;$('combo').textContent='';burst(x,y,5);return}
  misses=0;combo++;lastHit=time
  $('combo').textContent=combo>1?'COMBO ×'+combo:''
  e.hit=time+.115
  e.hp--;health--
  if(!e.hp){
    kills++;enemies.splice(enemies.indexOf(e),1)
    tone(175,26,.42,'sawtooth',.09)
    tone(660+combo%7*80,1680,.19)
    if(!reduced)navigator.vibrate?.(22)
  }
  burst(e.x,e.y,e.hp?9:32,e.hp?'#80fffc':'#ffad17')
  score()
  if(stage===1){
    if(kills===6)$('hint').textContent="C’est bien, tu as compris comment fonctionne ton pouce."
    if(kills===14)message('Entraînement réussi','14 ans et déjà une menace pour les ronds rouges.',()=>start(2))
  }else if(stage===2){
    if(kills===9)$('hint').textContent='Ton cousin aurait déjà terminé. Enfin… normalement.'
    if(kills===20)$('hint').textContent='Tonton a désactivé la difficulté pour éviter un drame familial.'
    if(kills===28)message('Boss final','Tu pensais quand même pas que j’allais simplement t’offrir une enveloppe ?',()=>start(3),4.5)
  }else if(health===21){
    $('hint').textContent='Phase 2 • Le glaçage surchauffe !'
    music.playbackRate=1.12;burst(w/2,h/2,80);tone(60,540,.9,'triangle',.2)
  }else if(!health){
    music.playbackRate=1;burst(w/2,h/2,160);tone(122,18,1,'sawtooth',.18)
    message('Boss éliminé !','Calcul de la récompense…',troll,2.4)
  }
}
