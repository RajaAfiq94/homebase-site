/* Blog pages: menu and contents list. The homepage uses home.js. */
{
const nav=document.querySelector('.nav'),tog=nav.querySelector('.tog');
const menu=o=>{nav.classList.toggle('open',o);tog.setAttribute('aria-expanded',o)};
tog.onclick=()=>menu(!nav.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

/* contents list follows the reader */
const links=[...document.querySelectorAll('.toc a')],heads=links.map(a=>document.querySelector(a.getAttribute('href')));
if(links.length){const mark=()=>{let n=-1;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.35)n=i});links.forEach((a,i)=>a.classList.toggle('now',i===n))};
 addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark()}
}
