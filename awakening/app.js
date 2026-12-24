const $ = selector => document.querySelector(selector)
const screens = document.querySelectorAll('section')
const pad = $('#hold'), canvas = $('canvas'), ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let phase = 0, elapsed = 0, active = null, charge = 0, pulse = 0
let audio, muted = false, previous = performance.now()

for (let i=0;i<8;i++) {
  const r = 5+i*4
  const path = document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d', 'M '+(55-r)+' '+(72+i*2)+' Q '+(60-r)+' 68 '+(60-r)+' 60 a '+r+' '+r+' 0 1 1 '+(2*r)+' 0 q 0 18 -10 32')
  path.setAttribute('stroke-dasharray', (32+i*5)+' 7 28 5 38')
  $('#print').append(path)
}
function tone(hz) {
  if (!audio || muted) return
  const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime
  osc.frequency.value = hz
  gain.gain.setValueAtTime(.065,now)
  gain.gain.exponentialRampToValueAtTime(.0001,now+.45)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(now+.46)
}
$('#sound').onclick = () => {
  muted = !muted
  $('#sound').textContent = muted ? 'Son coupé' : 'Son activé'
  if (muted) audio?.suspend().catch(()=>{})
  else audio?.resume().catch(()=>{})
}
function progress(value) {
  charge = value
  $('output').textContent = Math.floor(value*100)+' %'
  $('#ring').setAttribute('stroke-dasharray',value*100+' 100')
  pad.style.setProperty('--glow',22+value*54+'px')
  document.body.style.setProperty('--light','hsl('+(191+76*value)+' 100% 72%)')
}
function show(index) {
  phase = index
  elapsed = 0
  screens.forEach((screen,i)=>screen.hidden = i!==index)
  tone([0,440,165,330,550,70,880][index])
}
$('#start').onclick = $('#again').onclick = () => {
  try {
    audio ??= new AudioContext()
    if (!muted) audio.resume().catch(()=>{})
  } catch {}
  $('#letter').hidden = true
  progress(0)
  show(1)
}
function begin(id) {
  if (phase!==4 || active!==null) return
  active = id
  pulse = 0
  previous = performance.now()
}
function cancel(id) {
  if (active===null || active!==id) return
  active = null
  progress(0)
}
pad.oncontextmenu = event => event.preventDefault()
pad.onpointerdown = event => {
  if (!event.isPrimary || event.button!==0) return
  pad.setPointerCapture(event.pointerId)
  begin(event.pointerId)
}
pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = e => cancel(e.pointerId)
pad.onkeydown = e => {
  if ([' ','Enter'].includes(e.key) && !e.repeat) begin(e.key)
}
pad.onkeyup = e => cancel(e.key)
pad.onblur = window.onblur = () => cancel(active)
document.onvisibilitychange = () => {
  cancel(active)
  previous = performance.now()
  if (document.hidden) audio?.suspend().catch(()=>{})
  else if (!muted) audio?.resume().catch(()=>{})
}

function resize() {
  const scale = Math.min(1.5,devicePixelRatio)
  canvas.width = innerWidth*scale
  canvas.height = innerHeight*scale
  ctx.scale(scale,scale)
}
window.onresize = resize
resize()
function draw(time) {
  const w = innerWidth, h = innerHeight
  ctx.clearRect(0,0,w,h)
  const burst = phase===5 ? Math.max(0,1-elapsed/850) : 0
  ctx.fillStyle = phase>=5 ? '#bf91ff' : '#58cfff'
  for(let i=1;i<=86;i++) {
    const z = i%7+1
    const x = (Math.sin(i*37)+1)*w/2
    const y = h-(i*137+time*z*.009)%h
    ctx.globalAlpha = z/9
    ctx.fillRect(x,y,z*.36,z*(.4+charge+burst*6))
  }
  if(reduced.matches) return
  ctx.save()
  ctx.translate(w/2,h/2)
  ctx.strokeStyle = '#af88ff'
  ctx.shadowColor = '#703aff'
  ctx.shadowBlur = 9
  ctx.globalAlpha = burst || charge
  if (charge || burst) {
    for(let i=0;i<6;i++) {
      ctx.rotate(Math.PI/3)
      ctx.beginPath()
      for(let j=0;j<16;j++) ctx.lineTo(95+j*22+burst*40,Math.sin(j*92+i+Math.floor(time/110))*18)
      ctx.stroke()
    }
  }
  ctx.restore()
  if(burst) {
    ctx.globalAlpha = burst**5*.75
    ctx.fillStyle = '#fff'
    ctx.fillRect(0,0,w,h)
  }
}
function frame(now) {
  const delta = Math.max(0,now-previous)
  previous = now
  if (!document.hidden) {
    elapsed += delta
    if (elapsed >= [Infinity,3000,5000,3500,Infinity,2300,Infinity][phase]) show(phase+1)
    if (phase===6 && elapsed>=4000) $('#letter').hidden = false
    if (active!==null) {
      progress(Math.min(1,charge+delta/5000))
      pulse -= delta
      if (pulse<=0) {
        tone(240+charge*600)
        navigator.vibrate?.(8+charge*20)
        pulse = 600-charge*450
      }
      if (charge===1) {
        active = null
        charge = 0
        show(5)
      }
    }
    draw(reduced.matches ? 0 : now)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
