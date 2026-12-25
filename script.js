const bar=document.querySelector('.bar'),burger=document.querySelector('.burger');
function menu(open){bar.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);burger.textContent=open?'Закрити':'Меню'}
burger.addEventListener('click',()=>menu(!bar.classList.contains('open')));
document.querySelectorAll('#menu a').forEach(a=>a.addEventListener('click',()=>menu(false)));

const shots=[...document.querySelectorAll('.shot')],box=document.getElementById('box'),big=box.querySelector('img');
let now=0;
function show(i){now=(i+shots.length)%shots.length;const p=shots[now].querySelector('img');big.src=p.getAttribute('src');big.alt=p.alt}
shots.forEach((s,i)=>s.addEventListener('click',()=>{show(i);box.showModal()}));
document.getElementById('close').addEventListener('click',()=>box.close());
document.getElementById('prev').addEventListener('click',()=>show(now-1));
document.getElementById('next').addEventListener('click',()=>show(now+1));
box.addEventListener('click',e=>{if(e.target===box)box.close()});
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(now-1);if(e.key==='ArrowRight')show(now+1)});
let x0=0;
box.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
box.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(now+(d<0?1:-1))});

// animation
if(document.documentElement.classList.contains('anim')){
  const seen=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('h2').forEach(e=>seen.observe(e));
  const perRow=innerWidth>760?4:2;
  shots.forEach((s,i)=>{s.style.setProperty('--wait',(i%perRow)*.12+'s');seen.observe(s)});

  // the phrase lights up word by word while scrolling
  const phrase=document.querySelector('.words'),words=phrase.textContent.trim().split(/\s+/).map(w=>{const b=document.createElement('b');b.textContent=w;return b});
  phrase.replaceChildren(...words.flatMap(b=>[b,' ']));
  const light=()=>{const r=phrase.getBoundingClientRect(),from=innerHeight*.9,to=innerHeight*.45,p=(from-(r.top+r.height/2))/(from-to);words.forEach((b,i)=>b.classList.toggle('lit',i<p*words.length))};
  addEventListener('scroll',light,{passive:true});addEventListener('resize',light);light();
}

// reviews: the form saves to Viktoriia's Google Sheet, the page shows only the ones she approved
const SAVE='https://docs.google.com/forms/d/e/1FAIpQLSdkLrDbvyOwppJIcoXSAvxxdWnsjTk1ADpZwg4yt6bnDhIcOA/formResponse';
const READ='https://docs.google.com/spreadsheets/d/e/2PACX-1vSvCgWHNyg8ANUDMAYxieTWIiSBZDxxk4xYANTyvPHdJ6qGey6ng41LENQZfuVrR8t8cncUQ3WB_khy/pub?gid=0&single=true&output=csv';
function parseCsv(t){
  const rows=[[]];let cell='',quoted=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(quoted){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c}
    else if(c==='"')quoted=true;
    else if(c===','){rows.at(-1).push(cell);cell=''}
    else if(c==='\n'){rows.at(-1).push(cell);cell='';rows.push([])}
    else if(c!=='\r')cell+=c}
  rows.at(-1).push(cell);return rows}
const list=document.getElementById('review-list'),more=document.getElementById('review-more');
fetch(READ).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(t=>{
  parseCsv(t).slice(1).filter(r=>r[2]&&r[2].trim()).forEach((r,i)=>{
    const f=document.createElement('figure'),q=document.createElement('blockquote'),c=document.createElement('figcaption'),b=document.createElement('b'),s=document.createElement('span');
    f.className='card';f.hidden=i>5;q.textContent=r[2].trim();b.textContent=r[0].trim();s.textContent=r[1].trim();c.append(b,s);f.append(q,c);list.append(f)});
  more.hidden=list.children.length<7;
}).catch(()=>{});
more.addEventListener('click',()=>{[...list.children].forEach(c=>c.hidden=false);more.hidden=true});
const form=document.getElementById('review-form'),hint=form.querySelector('.hint'),send=form.querySelector('button');
form.addEventListener('submit',e=>{
  e.preventDefault();
  const d=new FormData(form),ok=d.get('ok');
  if(d.get('site'))return;
  if(!d.get('name').trim()||!d.get('text').trim()){hint.textContent='Напишіть, будь ласка, ім’я та відгук.';return}
  send.disabled=true;hint.textContent='Надсилаю…';
  fetch(SAVE,{method:'POST',mode:'no-cors',body:new URLSearchParams({'entry.1340251947':d.get('name').trim(),'entry.1384510352':d.get('kind'),'entry.177719952':d.get('text').trim(),'entry.117116319':ok?'так':'ні'})})
    .then(()=>{form.reset();hint.textContent=ok?'Дякую! Відгук надіслано. Він з’явиться тут після перевірки.':'Дякую! Відгук надіслано. Його побачу тільки я.'})
    .catch(()=>{hint.textContent='Не вдалося надіслати. Перевірте інтернет і спробуйте ще раз.'})
    .finally(()=>{send.disabled=false});
});
