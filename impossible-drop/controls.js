const messages = {
  "5": "Pas mal, Doudledodu…",
  "10": "Ton père m’avait dit que tu avais un clic légendaire.",
  "15": "Pour l’instant, je demande à voir.",
  "20": "Analyse du pouce en cours… Potentiel intéressant.",
  "25": "Ton papa doit bien se marrer d’avoir codé ça.",
  "30": "Il m’avait demandé de faire durer un peu le plaisir.",
  "35": "Personnellement, je trouve ça légèrement abusé.",
  "40": "Attends… Je vérifie les instructions de ton père.",
  "41": "Ah oui. Il a écrit : Encore quelques clics, pour rigoler.",
  "45": "Tu sais que tes sœurs ont juste eu à ouvrir du papier cadeau ?",
  "48": "Respect. Même ton père n’aurait pas eu cette patience.",
  "49": "ALLEZ, UN DERNIER.",
  "50": "ERREUR : PAPA A DEMANDÉ UN CLIC SUPPLÉMENTAIRE.",
  "51": "Ton code d’activation t’attend dans ta boîte mail."
}
const $=s=>document.querySelector(s)
const stage=$('main')
const state={angle:.5,level:0,open:false,hit:-1000}
const tiers=[
  [5,'Rare','#70ffcc','#007861'],
  [12,'Super rare','#77dcff','#005beb'],
  [20,'Épique','#edacff','#812dd2'],
  [30,'Mythique','#ffadb7','#b00935'],
  [40,'Légendaire','#ffe296','#b76606'],
  [45,'Ultime','#ffcb78','#792be8'],
  [50,'???','#baaaff','#382456'],
  [51,'Exclusive','#ffda87','#81511c']
]
const finalTap=tiers.at(-1)[0]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let count=0, audio, muted=false, busy=false
const queue=[]
function level(n){
  state.level=tiers.findIndex(([end])=>n<=end)
  const [,name,ink,halo]=tiers[state.level]
  $('h2').textContent=name
  document.body.style.setProperty('--ink',ink)
  document.body.style.setProperty('--halo',halo)
}
function impact(final){
  state.hit=performance.now()
  if(!reduced.matches && stage.animate){
    if(final || stage.childElementCount>14)stage.querySelectorAll(".spark").forEach(s=>s.remove())
    for(let i=0;i<(final?28:6);i++){
      const spark=document.createElement('i')
      spark.className='spark'
      stage.append(spark)
      const r=(final?145:90)+Math.random()*65
      const angle=Math.random()*Math.PI*2
      const x=Math.cos(angle)*Math.min(r,stage.clientWidth*.46)
      const y=Math.sin(angle)*r
      spark.animate([{transform:'scale(0)'},{opacity:1,offset:.55},
        {transform:'translate('+x+'px,'+y+'px) rotate(270deg)',opacity:0}],
        final?1200:450).onfinish=()=>spark.remove()
    }
    if(!$('#flat').hidden)$('#flat').animate([{scale:1},{scale:.92},{scale:1}],220)
  }
  try{navigator.vibrate?.(final?90:12)}catch{}
  if(muted)return
  try{
    audio ??= new AudioContext()
    audio.resume().catch(()=>{})
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
    osc.frequency.value=final?1200:420+state.level*80
    osc.frequency.exponentialRampToValueAtTime(55,t+.11)
    gain.gain.value=.12
    gain.gain.exponentialRampToValueAtTime(.0001,t+(final?.8:.18))
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(t+.85)
  }catch{}
}
$('#sound').onclick=()=>{
  muted=!muted
  $('#sound').textContent=muted?'Son coupé':'Son activé'
  if(muted)audio?.suspend().catch(()=>{})
}

// Les trois derniers gestes restent comptés pendant la lecture des deux écrans.
function advance(){
  if(busy || !queue.length)return
  busy=true
  const n=queue.shift()
  document.body.className=n===49?'black':n===50?'error':''
  $('output').textContent=messages[n]||''
  if(n===49)audio?.suspend().catch(()=>{})
  if(n===50)$('#toggle').textContent='Encore un clic'
  if(n===finalTap){
    level(n)
    state.open=true
    stage.classList.add('open')
    $('#toggle').textContent='✦'
    impact(true)
    setTimeout(()=>{
      state.paused=true
      document.body.className='done'
      $('#reward').hidden=false
      $('#again').focus({preventScroll:true})
      busy=false
    },1900)
    return
  }
  setTimeout(()=>{busy=false;advance()},n===49?1250:1900)
}
function tap(){
  if(count>=finalTap)return
  count++
  if(count<49){
    level(count)
    impact(false)
    if(messages[count]){
      const out=$('output')
      out.textContent=[out.textContent.split('\n').at(-1),messages[count]].filter(Boolean).join('\n')
      out.style.whiteSpace='pre-line'
    }
  }else{
    queue.push(count)
    advance()
  }
}
$('#hit').onclick=$('#toggle').onclick=tap
$('#again').onclick=()=>{
  count=0
  state.paused=false
  state.open=false
  state.hit=-1000
  stage.classList.remove('open')
  document.body.className=''
  $('#reward').hidden=true
  $('#toggle').textContent='Tape sur le coffre'
  $('output').textContent=''
  level(0)
  $('#hit').focus({preventScroll:true})
}
function fallback(){
  stage.querySelector('canvas')?.remove()
  $('#flat').hidden=false
}
import('./scene.js?v=2').then(({render})=>{
  render(stage,state,fallback)
  $('#flat').hidden=true
}).catch(fallback)
