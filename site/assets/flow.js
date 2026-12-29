(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const pages=[[1,'Just Start cover'],[3,'Contents and chapter list'],[7,'The starting toolkit and example sentence'],[16,'Real situations and a deadline exercise'],[22,'Building a habit worksheet']]
let page=0
function flip(i){
 page=i;const [n,alt]=pages[i]
 $('#pageArt').src='/assets/media/guide-p'+n+'.webp';$('#pageArt').alt=alt
 $('#readNum').textContent='Sample '+(i+1)+' of '+pages.length
 $('#prevRead').disabled=i===0;$('#nextRead').disabled=i===pages.length-1
}
const reader=$('#reader')
for(const btn of all('.cover,.peek,#insideLink'))btn.onclick=()=>{flip(0);reader.showModal();v.pause()}
$('#nextRead').onclick=()=>flip(page+1);$('#prevRead').onclick=()=>flip(page-1)
reader.onkeydown=e=>{if(e.key==='ArrowLeft'&&page)flip(page-1);if(e.key==='ArrowRight'&&page<pages.length-1)flip(page+1)}
let swipe
$('#pageArt').ontouchstart=e=>swipe=e.touches[0].clientX
$('#pageArt').ontouchend=e=>{let dx=e.changedTouches[0].clientX-swipe;if(dx>48&&page)flip(page-1);if(dx< -48&&page<pages.length-1)flip(page+1)}
$('#readGet').onclick=()=>{reader.close();$('#guide-email').focus();$('#guide-email').scrollIntoView({block:'center'})}
const preview=['localhost','127.0.0.1'].includes(location.hostname)
const ref=new URLSearchParams(location.search).get('utm_source')||document.referrer
const source=['tiktok','instagram','pinterest','facebook','youtube','google'].find(k=>ref.toLowerCase().includes(k))||(ref?'other':'direct')
const events=[]
function record(event){
 const entry={event,source}
 if(preview){events.push(entry);return}
 if(!['zerohours.store','www.zerohours.store'].includes(location.hostname)||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
 fetch('/.netlify/functions/store-events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
}
window.zhRecord=record
record('visit')
if(!$('#pricing'))return
const price=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){record('pricing_view');price.disconnect()}},{threshold:.15});price.observe($('#pricing'))
const v=$('#demo'),play=$('#playTour')
const marks=[[["Home",0],["Tasks",6.35],["Study",11.2],["Lock-In",19.35],["Rescue",30.85],["Courses",39.3],["Assignments",45.35],["Exams",50.8],["Schedule",55.95],["Notes",62.6],["Reading",67.95],["Grades",73.1],["Progress",78.25],["Analytics",83.4],["Contacts",88.55],["Tools",93.5],["Settings",98.75]],[["Home",0],["Tasks",6.35],["Study",11.2],["Lock-In",19.35],["Rescue",30.85],["Courses",39.9],["Assignments",46.55],["Exams",52.6],["Schedule",58.35],["Notes",65.6],["Reading",71.55],["Grades",77.3],["Progress",83.05],["Analytics",88.8],["Contacts",94.55],["Tools",100.1],["Settings",105.95]]],jump=$('#jump')
const descriptions=['Pick a priority and fit homework into 90 minutes.','Switch between unfinished tasks and completed work.','Build a timed study plan and explore Exam Rescue.','Start a focus timer and open notes without leaving it.','Turn an overwhelming essay into one small step.','Open a course to see attendance and classwork.','Review upcoming assignments and switch to projects.','See upcoming exams and the time left to prepare.','Switch between daily, weekly and monthly schedules.','Open a saved class note and review the details.','Find your place in a reading assignment.','Check course grades and estimated GPA.','Compare timer lengths and review your week.','Explore patterns in your study sessions.','Find contacts and course resources.','Switch from the job tracker to the Pomodoro timer.','Change the appearance and see Home in dark mode.']
function stamp(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
let active=[]
function show(i){jump.selectedIndex=i;$('#demoText').textContent=descriptions[i]}
jump.onchange=()=>{const i=jump.selectedIndex;show(i);v.currentTime=active[i][1]+.18;v.play().catch(()=>{});v.scrollIntoView({block:'center'})}
v.ontimeupdate=()=>{const i=active.findLastIndex(x=>x[1]<=v.currentTime+.025);if(i>=0&&i!==jump.selectedIndex)show(i)}
jump.onblur=()=>{const i=active.findLastIndex(x=>x[1]<=v.currentTime+.025);if(i>=0)show(i)}
function swap(k){
 const phone=k==='rescue'
 all('[data-demo]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.demo===k)))
 const n=phone?'mobile':'windowsHD'
 active=marks[Number(phone)]
 jump.replaceChildren(...active.map(([label,t],i)=>new Option(stamp(t)+'   '+label,i)))
 show(0)
 v.setAttribute('aria-label',(phone?'Phone':'Desktop')+' tour of all 17 ZeroHours tabs')
 v.pause();v.poster='/assets/media/'+n+'-full.webp';v.src='/assets/media/'+n+'-full.'+(v.canPlayType('video/mp4; codecs="avc1.640028"')?'mp4':'webm');v.load();v.dataset.kind=k;$('.viewer').classList.toggle('vertical',phone)
}
swap(innerWidth<=800?'rescue':'study')
all('[data-demo]').forEach(b=>b.onclick=()=>swap(b.dataset.demo))
play.onclick=()=>{if(v.paused){v.play().catch(()=>{play.textContent='Use the video controls'});v.scrollIntoView({block:'center'})}else v.pause()}
v.onplaying=()=>{play.textContent='Pause demo';if(v.dataset.seen!==v.dataset.kind){record('demo_'+v.dataset.kind);v.dataset.seen=v.dataset.kind}}
v.onpause=()=>play.textContent='▶ Play walkthrough'
new IntersectionObserver(list=>{if(!list[0].isIntersecting)v.pause()}).observe(v)
const menu=$('#menu'),links=$('#links')
function nav(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰'}
menu.onclick=()=>nav(!links.classList.contains('open'));links.onclick=()=>nav(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')nav(false)})
function dock(){
 const shown=el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}
 $('#dock').hidden=$('.photo').getBoundingClientRect().bottom>innerHeight-85||$('#mainBuy').getBoundingClientRect().bottom>0||document.activeElement===$('#guide-email')||['#pricing','#guide','.end','footer'].some(s=>shown($(s)))||!v.paused
}
for(const event of ['resize','scroll'])addEventListener(event,dock,{passive:true})
v.addEventListener('play',dock);v.addEventListener('pause',dock);dock()
$('#enlarge').onclick=()=>$('#zoom').showModal()
all('dialog').forEach(d=>{d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}})
const reviews=[]
for(const r of reviews.filter(r=>r.approved&&r.permission&&r.text&&r.credit&&['Guide','App'].includes(r.type))){
 const quote=document.createElement('blockquote'),by=document.createElement('p')
 quote.textContent='“'+r.text+'”';by.textContent=r.credit+' · '+r.type+' review'+(r.reward?' · Discount offered':'');quote.append(by);$('#quotes').append(quote);$('#reviews').hidden=false
}
function notice(title,text){$('#notice h3').textContent=title;$('#notice p').textContent=text;$('#notice').showModal()}
all('[data-checkout]').forEach(b=>b.addEventListener('click',()=>{record('buy_click');if(preview)notice('Checkout preview · $19.99','The live site opens Paddle here. No payment has been started.')}))
if(preview){
 $('form').onsubmit=e=>{e.preventDefault();notice('Guide preview','No address was sent or saved. On the live site, readers get a download link and an email.')}
 const report=document.createElement('button');report.textContent='Preview events';report.onclick=()=>notice('Local preview events',events.map(x=>x.event+' ('+x.source+')').join(' · '));$('footer').append(report)
}
})();