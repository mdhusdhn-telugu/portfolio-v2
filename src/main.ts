import * as T from 'three'
const el=<E extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<E>(q)!
const root=document.documentElement,menu=el('#menu'),links=el('#links'),theme=el('#theme'),pause=el('#pause')
function toggle(open:boolean){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(!links.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target as Node))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}})
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motion.matches
function controls(){
 pause.textContent=paused?'▷':'Ⅱ'
 pause.setAttribute('aria-label',paused?'Play animation':'Pause animation')
 root.classList.toggle('still',paused)
}
controls()
const canvas=el<HTMLCanvasElement>('canvas'),hero=el('.visual')
const choices=(selector:string,fn:(index:number)=>void)=>{
 const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>(selector))
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  fn(i)
 })
}
choices('#langs button',i=>{
 el('#engine').textContent=['Web Worker','WebAssembly','Judge0'][i]
 el('#flow').textContent=[
 'A worker runs JavaScript outside the main UI thread so the editor can stay responsive.',
 'A WebAssembly runtime executes Python in the browser. The practice tool compares the output with expected results.',
 'Judge0 compiles and runs the submitted code. The platform checks its output against the test cases.'
 ][i]
 if(!paused)el('.route').animate([{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'none'}],350)
})
let archived=false
el('#run').onclick=()=>{
 archived=!archived
 el('#loc').textContent=archived?'History':'Loan table'
 el('#result').textContent=archived?'L-101 moved to history. L-102 stays active, so the applicant record is retained.':'Both loans belong to the same applicant.'
 el('#run').textContent=archived?'Reset example ↺':'Run cleanup →'
 if(!paused)el('#loc').animate([{background:'#338cff77'},{background:'transparent'}],700)
}
// Fixed particle identities allow interrupted transitions without a position jump.
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null
const ctx=renderer?null:canvas.getContext('2d')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.1,50)
const count=renderer?22000:6400
let seed=98
const random=()=> (seed=seed*16807%2147483647)/2147483647
const shapes=[0,1,2].map(()=>new Float32Array(count*3))
const position=new Float32Array(count*3),initial=position.slice(),tone=new Float32Array(count)
for(let i=0;i<count;i++){
 const t=random(),s=random()-.5,z=random()-.5,k=i%5,side=k<2?-1:1
 const x=k===4?(t-.5)*1.12+s*.27:side*(1.12+.98*t)+s*.26
 const y=k===4?(t-.5)*3.08:(k%2?1:-1)*((1-t)*.98+s*.14)
 shapes[0].set([x,y,z*.46],i*3)
 const tier=i%3-1,a=random()*Math.PI*2,r=Math.sqrt(random())*1.52
 shapes[1].set([(t-.5)*2.68,tier*1.1+z*.16,s*2.68],i*3)
 const radius=i%6<4?1.42:r
 shapes[2].set([radius*Math.cos(a),tier*1.04+(i%6<4?s*.84:.42),radius*Math.sin(a)],i*3)
 tone[i]=random()
}
position.set(shapes[0])
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(position,3))
geo.setAttribute('tone',new T.BufferAttribute(tone,1))
const uniforms={pixel:{value:1},light:{value:0},clock:{value:0}}
const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`
 in float tone; uniform float pixel,clock; varying float v;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=pixel*(1.35+tone*1.65)*7.0/(-p.z);
 v=clamp(.42+position.y*.16+position.x*.095+tone*.32+.08*sin(clock+position.x*4.),0.,1.);
 }`,
 fragmentShader:`
 varying float v;uniform float light;
 void main(){
 float d=length(gl_PointCoord-.5);
 if(d>.5)discard;
 vec3 col=mix(vec3(.19,.18,.99),vec3(.35,.93,1.),v);
 col=mix(col,vec3(.79,.97,1.),smoothstep(.8,1.,v));
 gl_FragColor=vec4(col*(1.-.55*light),1.-smoothstep(.24,.5,d));
 }`})
const cloud=new T.Points(geo,mat)
cloud.frustumCulled=false
scene.add(cloud)
let yaw=0,oldYaw=0,selected=0,start=-5000,clock=0,prev=0,frame=0,visible=true,mx=0,my=0,drag=0,down:number|null=null,fromTilt=0,tilt=0
function select(index:number){
 oldYaw=yaw;initial.set(position);selected=index;fromTilt=tilt;start=performance.now()
 el('#stack').textContent=['React · TypeScript · Three.js','COBOL · JCL · z/OS','DB2 · SQL · PostgreSQL'][index]
 request()
}
choices('.switch button:not(#pause)',select)
function project(c:CanvasRenderingContext2D){
 const w=canvas.width/2,h=canvas.height/2
 c.clearRect(0,0,w*2,h*2)
 camera.updateMatrixWorld();cloud.updateMatrixWorld()
 const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(cloud.matrixWorld)
 const p=new T.Vector3(),dark=root.classList.contains('dark')
 const colors=dark?['#543cff','#575bff','#4983ff','#3da0ff','#45caff','#65e6ff','#c6faff']:['#341ad9','#3f47df','#2155dd','#176ed5','#1376aa','#0084b1','#008599']
 for(let i=0;i<count;i++){
  p.fromArray(position,i*3).applyMatrix4(m)
  const size=(.8+tone[i]*2)*uniforms.pixel.value
  c.fillStyle=colors[Math.max(0,Math.min(6,Math.floor(3+p.x*2+p.y*3+tone[i]*2-1)))]
  c.fillRect(w*(1+p.x),h*(1-p.y),size,size)
 }
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(now:number){
 frame=0
 if(!paused&&now-prev<(renderer?15:32)&&visible){request();return}
 if(!paused)clock+=Math.min(50,now-prev)*.001
 prev=now
 const t=paused?1:T.MathUtils.smootherstep(now-start,0,1100)
 const wave=Math.sin(Math.PI*t)
 tilt=T.MathUtils.lerp(fromTilt,[0,.49,.28][selected],t)
 for(let i=0;i<position.length;i++){
  position[i]=T.MathUtils.lerp(initial[i],shapes[selected][i],t)+wave*(tone[Math.floor(i/3)]-.5)*(i%3===2?3:.8)
 }
 geo.attributes.position.needsUpdate=true
 const progress=paused?0:Math.min(1,Math.max(0,(innerHeight*.8-hero.getBoundingClientRect().top)/innerHeight))
 yaw=T.MathUtils.lerp(oldYaw,selected===1?.75:0,t)
 cloud.rotation.set(tilt+my*.4+.06*Math.cos(clock*.55),drag+mx*.65+yaw+.19*Math.sin(clock*.6)+(progress-.5)*.52+wave*.75,-.09*(1-t*Number(selected!==0)))
 cloud.position.y=.07*Math.sin(clock*1.4)
 uniforms.clock.value=clock

 if(renderer)renderer.render(scene,camera)
 else if(ctx)project(ctx)
 if(!paused&&visible&&!document.hidden)request()
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,1.8)
 camera.aspect=w/h;camera.position.z=Math.max(6.6,7.7/camera.aspect);camera.updateProjectionMatrix()
 uniforms.pixel.value=d*Math.min(1,w/480)
 if(renderer){renderer.setPixelRatio(d);renderer.setSize(w,h,false)}
 else{canvas.width=w*d;canvas.height=h*d}
 request()
}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)request()}).observe(hero)
document.addEventListener('visibilitychange',request)
canvas.onpointerdown=e=>{down=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(down!==null){drag+=(e.clientX-down)*.012;down=e.clientX;request()}
 else if(!paused){mx=e.offsetX/canvas.clientWidth-.5;my=e.offsetY/canvas.clientHeight-.5}
}
canvas.onlostpointercapture=()=>{down=null}
canvas.onpointerleave=()=>{mx=my=0}
function appearance(dark:boolean){
 root.classList.toggle('dark',dark);theme.textContent=dark?'☀':'☾'
 theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')
 uniforms.light.value=dark?0:1;request()
}
theme.onclick=()=>{appearance(!root.classList.contains('dark'));try{localStorage.setItem('paper-theme',root.classList.contains('dark')?'dark':'light')}catch{}}
try{appearance(localStorage.getItem('paper-theme')==='dark')}catch{appearance(false)}
function setPause(value:boolean){
 paused=value;controls();request()
 if(value)document.getAnimations().forEach(a=>a.cancel())
}
pause.onclick=()=>setPause(!paused)
motion.onchange=()=>setPause(motion.matches)
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
 observer.unobserve(e.target)
 if(!paused)e.target.animate([{opacity:0,transform:'perspective(1000px) translateY(42px) rotateX(-7deg)'},{opacity:1,transform:'none'}],{duration:680,easing:'cubic-bezier(.18,.72,.15,1)'})
 }
},{threshold:.05})
document.querySelectorAll('article,.wrap h2,.row').forEach(item=>observer.observe(item))
resize()

// Interactive notes illustrate the two public repositories with sample inputs.
choices('.tabs button',i=>{
 const notes=document.querySelectorAll<HTMLElement>('.folio .leaf')
 notes.forEach((note,j)=>note.hidden=j!==i)
 if(!paused)notes[i].animate([{transform:'rotateY(-7deg)',opacity:.4},{transform:'none',opacity:1}],300)
})
function chart(period:number){
 const amounts=[420,680,300,550,620,480]
 const labels=period?['Q1','Q2']:['Jan','Feb','Mar','Apr','May','Jun']
 const values=period?[0,3].map(start=>amounts.slice(start,start+3).reduce((a,b)=>a+b,0)):amounts
 el('#bars').replaceChildren(...values.map((v,i)=>{
  const col=document.createElement('div')
  const bar=document.createElement('div')
  bar.style.height=(v/Math.max(...values)*84)+'px'
  col.append(String(v),bar,labels[i])
  if(!paused)bar.animate([{transform:'scaleY(.04)'},{transform:'scaleY(1)'}],350)
  return col
 }))
}
choices('#period button',chart)
chart(0)
let heading=3
const names=['left','up','down','right'],symbols=['←','↑','↓','→']
document.querySelectorAll<HTMLButtonElement>('#arrows button').forEach((btn,i)=>{
 btn.onclick=()=>{
  const reverse=i+heading===3
  if(!reverse)heading=i
  el('#turn').textContent=(reverse?'Reverse blocked. Still moving ':'Moving ')+names[heading]+' '+symbols[heading]+'.'
 }
})

const elapsed=el<HTMLInputElement>('#elapsed')
elapsed.oninput=()=>{
 const mins=elapsed.valueAsNumber,hours=Math.floor(mins/60)
 const minutes=mins+' minute'+(mins===1?'':'s')
 el('#elapsedText').textContent=minutes+' elapsed'
 el('#ageLabel').textContent=hours?hours+' hour'+(hours===1?'':'s')+' ago':mins?minutes+' ago':'Just now'
}
const media:string[]=[]
const pickers=document.querySelectorAll<HTMLButtonElement>('#picker button')
function gallery(){
 el('#queue').textContent=media.length?media.map((item,i)=>item+' '+(i+1)).join(' · '):'Choose up to six items.'
 pickers.forEach(btn=>btn.disabled=media.length>=6)
 el<HTMLButtonElement>('#clearMedia').disabled=!media.length
}
pickers.forEach((btn,i)=>btn.onclick=()=>{media.push(['Photo','Video','Audio'][i]);gallery()})
el('#clearMedia').onclick=()=>{media.length=0;gallery()}
const shelves=document.querySelectorAll<HTMLElement>('.volumes')
choices('#genres button',i=>{
 shelves.forEach((s,j)=>s.hidden=i!==j)
 const tabs=document.querySelectorAll('#genres button')
 el('#countBooks').textContent=tabs[i].textContent+' · '+shelves[i].childElementCount+' of '+document.querySelectorAll('.volumes details').length+' titles'
 if(!paused)shelves[i].animate([{opacity:.3,transform:'translateX(14px)'},{opacity:1,transform:'none'}],280)
})
