const el=<E extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<E>(q)!
const root=document.documentElement,menu=el('#menu'),links=el('#links'),theme=el('#theme'),pause=el('#pause')
function toggle(open:boolean){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(!links.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target as Node)&&(!links.contains(e.target as Node)||(e.target as HTMLElement).closest('a')))toggle(false)})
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
// Defer the WebGL bundle until its project is near the viewport.
let particles:ReturnType<typeof import('./particles').initParticles>|undefined
let loading=false
const init=async()=>{if(loading)return;loading=true;try{particles=(await import('./particles')).initParticles(paused);particles.theme(root.classList.contains('dark'));el('#particleStatus').hidden=true}catch{loading=false;el('#particleStatus').textContent='3D preview is unavailable on this device.'}}
new IntersectionObserver(([entry],obs)=>{if(entry.isIntersecting){obs.disconnect();void init()}},{rootMargin:'200px'}).observe(hero)
hero.addEventListener('focusin',()=>void init(),{once:true})
function appearance(dark:boolean){
 root.classList.toggle('dark',dark);theme.textContent=dark?'☀':'☾'
 theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')
 particles?.theme(dark)
}
theme.onclick=()=>{appearance(!root.classList.contains('dark'));try{localStorage.setItem('paper-theme',root.classList.contains('dark')?'dark':'light')}catch{}}
try{appearance(['dark','true'].includes(localStorage.getItem('paper-theme')||''))}catch{appearance(false)}
function setPause(value:boolean){
 paused=value;controls();particles?.pause(value)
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

// Timeline and restrained scroll accents.
const progress=document.querySelector<HTMLElement>('#readingProgress')
function readingProgress(){if(progress)progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'}
window.addEventListener('scroll',readingProgress,{passive:true})
window.addEventListener('resize',readingProgress)
readingProgress()
