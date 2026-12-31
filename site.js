// Clips play only while they are on screen; the dial on the left follows the feature you read.
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const head=document.querySelector('header');new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',head.offsetHeight+'px')).observe(head);
const clips=[...document.querySelectorAll('video:not(.film)')];
const see=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!calm&&!v.dataset.stop)v.play().catch(()=>{})}else v.pause()}),{threshold:.35});
clips.forEach(v=>{see.observe(v);const b=v.parentElement.querySelector('.pp');if(!b)return;
 const mark=()=>{b.textContent=v.paused?'▶':'❚❚';b.classList.toggle('show',v.paused);b.setAttribute('aria-label',v.paused?b.dataset.play:b.dataset.pause)};
 b.onclick=()=>{if(v.paused){delete v.dataset.stop;v.play()}else{v.dataset.stop=1;v.pause()}};v.onplay=v.onpause=mark;mark()});
const dial=document.querySelector('.dial');
if(dial){const links=[...dial.children],feats=links.map(a=>document.getElementById(a.hash.slice(1)));let now=-1,busy=false,first=true;
 const turn=()=>{busy=false;const y=innerHeight*.42;let k=0;feats.forEach((f,i)=>{if(f.getBoundingClientRect().top<y)k=i});if(k===now)return;now=k;
  links.forEach((a,i)=>{const d=Math.abs(i-k);i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');a.style.transform=`translateX(${Math.max(0,26-d*d*7)}px) scale(${d?Math.max(.72,.98-d*.08):1.1})`});
  const how=calm||first?'auto':'smooth';first=false;const a=links[k],row=getComputedStyle(dial).display==='flex';dial.scrollTo(row?{left:a.offsetLeft-dial.clientWidth/2+a.clientWidth/2,behavior:how}:{top:a.offsetTop-dial.clientHeight/2+a.clientHeight/2,behavior:how})};
 addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(turn)}},{passive:true});addEventListener('resize',()=>{now=-1;turn()});addEventListener('load',()=>{first=true;now=-1;turn()});turn()}
const start=b=>{if(b&&!b.dataset.on){b.dataset.on=1;diBoard(b,b.dataset.src).catch(()=>b.classList.add('no3d'))}};
document.querySelectorAll('.pick').forEach(p=>{const bs=[...p.children];const show=b=>{bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const q=document.getElementById(x.getAttribute('aria-controls'));q.hidden=!on;if(on)start(q.querySelector('.boardbox'))})};
 bs.forEach((b,i)=>{b.onclick=()=>show(b);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=bs[(i+d+bs.length)%bs.length];n.focus();show(n)}}})});
document.querySelectorAll('.boardbox[data-auto]').forEach(b=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();start(b)}}).observe(b));
document.querySelectorAll('.frame .btn').forEach(b=>b.onclick=()=>{const film=b.parentElement.classList.contains('film');if(innerWidth<800&&!film){location.href=b.dataset.src;return}const f=document.createElement('iframe');f.src=b.dataset.src;f.title=b.dataset.title;if(film){f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true}b.parentElement.replaceChildren(f)});
