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
