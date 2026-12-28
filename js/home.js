{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)');
const D='#123f35',L='#ffcf70';

/* What sits on each window sill. Box is about 40 wide, y=0 is the sill. */
const P={
telescope:`<path d="M-13-17 9-29" stroke-width="8"/><path d="M0-21-9 0M0-21 9 0M0-21V0" fill="none"/>`,
pawn:`<circle cy="-28" r="6"/><path d="M-4-22H4L7-6H-7Z"/><path d="M-10-2H10" stroke-width="5"/>`,
gift:`<path d="M-13-18H13V0H-13ZM-15-25H15V-19H-15Z" stroke="none"/><path d="M0-25C-5-37-14-32-8-26M0-25C5-37 14-32 8-26" fill="none"/><path d="M0-24V0" stroke="${L}"/>`,
typewriter:`<path d="M-8-34H8V-18H-8ZM-13-19H13L17 0H-17Z" stroke="none"/><path d="M-9-12H9M-11-6H11" stroke="${L}" stroke-dasharray="1 4"/><path d="M-4-29H4M-4-25H2" stroke="${L}" stroke-width="1.6"/>`,
page:`<rect x="-17" y="-31" width="34" height="23" rx="2" stroke="none"/><path d="M0-8V-1M-8-1H8"/><path d="M-12-26H2M-12-21H8" stroke="${L}"/><path d="M-12-14H-4" stroke="${L}" stroke-width="4"/>`,
easel:`<path d="M-13-32H13V-13H-13Z" stroke="none"/><path d="M-8-13-13 0M8-13 13 0M0-37V-4" fill="none"/><circle cx="-4" cy="-23" r="4" fill="${L}" stroke="none"/><path d="M2-18 8-26" stroke="${L}"/>`,
camera:`<path d="M-14-32H4V-19H-14ZM5-27 13-32V-19L5-24Z" stroke="none"/><path d="M-5-19-13 0M-5-19 3 0M-5-19V-3" fill="none"/><circle cx="-5" cy="-25.5" r="3" fill="${L}" stroke="none"/>`,
clapper:`<path d="M-15-19H15V0H-15Z" stroke="none"/><path d="M-14-22 13-31" stroke-width="5.5"/><path d="M-9-12H9M-9-7H3" stroke="${L}"/>`,
bars:`<path d="M-14 0V-9M-5 0V-16M4 0V-23M13 0V-31" stroke-width="6.5" stroke-linecap="butt"/>`,
tv:`<rect x="-16" y="-24" width="32" height="22" rx="4" stroke="none"/><path d="M-8-35 0-25 8-35M-9-2V0M9-2V0" fill="none"/><path d="M-4-18 6-13-4-8Z" fill="${L}" stroke="none"/>`,
lamp:`<path d="M-12-1H4M-4-1-9-17 4-28" fill="none"/><path d="M1-34 14-25 5-19Z"/><path d="M8-1H16M8-4H15" />`,
reel:`<circle cy="-19" r="14"/><path d="M-9-1H9M0-6V-1"/><g fill="${L}" stroke="none"><circle cy="-27" r="3"/><circle cx="7" cy="-19" r="3"/><circle cy="-11" r="3"/><circle cx="-7" cy="-19" r="3"/></g>`,
board:`<path d="M-17-33H17V-11H-17Z" stroke="none"/><path d="M-10-11-13 0M10-11 13 0" fill="none"/><path d="M-12-17-5-22 2-19 11-28" fill="none" stroke="${L}"/>`,
calendar:`<rect x="-15" y="-29" width="30" height="28" rx="3" stroke="none"/><path d="M-8-33V-27M8-33V-27"/><path d="M-9-18H10M-9-12H10M-9-6H4" stroke="${L}" stroke-dasharray=".1 6" stroke-width="3.2"/>`,
play:`<rect x="-17" y="-31" width="34" height="23" rx="2" stroke="none"/><path d="M0-8V-1M-8-1H8"/><path d="M-4-26 7-19.5-4-13Z" fill="${L}" stroke="none"/>`,
phone:`<rect x="-9" y="-35" width="18" height="33" rx="4" stroke="none"/><path d="M-12-1H12"/><path d="M-3-24 5-19-3-14Z" fill="${L}" stroke="none"/>`,
mic:`<rect x="-5.5" y="-36" width="11" height="19" rx="5.5" stroke="none"/><path d="M-10-24A10 10 0 0 0 10-24M0-13V-1M-8-1H8" fill="none"/>`,
books:`<path d="M-15-26H-9V0H-15ZM-7-31H-1V0H-7ZM1-23H7V0H1Z" stroke="none"/><path d="M11-1 17-25" stroke-width="5.5" stroke-linecap="butt"/><path d="M-12-20V-16M-4-25V-20" stroke="${L}"/>`,
pile:`<path d="M-16-7H15V0H-16ZM-13-15H17V-8H-13ZM-15-23H11V-16H-15ZM-9-30H12V-24H-9Z" stroke="none"/><path d="M-10-3.500H-4M8-11.500H12" stroke="${L}"/>`,
notes:`<path d="M-15-27H8V0H-15Z" stroke="none"/><path d="M-10-20H3M-10-14H3M-10-8H-3" stroke="${L}"/><path d="M5-6 16-29" stroke-width="3.600"/>`,
clip:`<rect x="-13" y="-31" width="26" height="31" rx="3" stroke="none"/><path d="M-5-32H5" stroke-width="5"/><path d="M-6-15-1-10 7-20" fill="none" stroke="${L}" stroke-width="3"/>`,
box:`<path d="M-14-20H14V0H-14ZM-17-29H17V-21H-17Z" stroke="none"/><path d="M-5-13H5" stroke="${L}" stroke-width="3"/>`,
rack:`<path d="M-14-34H14V-24H-14ZM-14-22H14V-12H-14ZM-14-10H14V0H-14Z" stroke="none"/><path d="M-8-29H-7.900M-8-17H-7.900M-8-5H-7.900" stroke="${L}" stroke-width="4"/><path d="M0-29H8M0-17H8M0-5H8" stroke="${L}" stroke-width="1.600"/>`,
desk:`<path d="M-21-7H21V-4H-21ZM-18-4H-15V0H-18ZM15-4H18V0H15Z" stroke="none"/><rect x="-8" y="-24" width="18" height="12" rx="1.500" stroke="none"/><path d="M1-12V-8M-17-8H-11M-14-8-16-17-10-23" fill="none" stroke-width="1.600"/><path d="M-12-26-5-22-10-18Z" stroke="none"/><path d="M16-8C12-14 13-18 15-20M16-8C20-13 20-16 19-19M16-8V-21" fill="none" stroke-width="1.600"/><path d="M-4-15-1-18 2-17 6-21" fill="none" stroke="${L}" stroke-width="1.400"/>`,
chairs:`<path d="M-17-17V0M-17-8H-8V0M17-17V0M17-8H8V0" fill="none" stroke-width="3"/><circle cx="-12" cy="-25" r="4" stroke="none"/><path d="M-13-19V-9H-6V-1" fill="none" stroke-width="4.500"/><circle cx="12" cy="-25" r="4" stroke="none"/><path d="M13-19V-9H6V-1" fill="none" stroke-width="4.500"/>`
};
const R={
content:{y:226,p:92,dept:'Content',r:[['Content Strategist and Scriptwriter','calendar'],['Video Editor and Publisher','play'],['Short-Form Editor','phone'],['Faceless Content Creator','mic']]},
offer:{y:336,p:94,dept:'Offer and Funnel',r:[['Market Researcher','telescope'],['Strategy Consultant','pawn'],['Offer Strategist','gift'],['Funnel Copywriter','typewriter'],['Web and Funnel Builder','page']]},
office:{y:446,p:90,dept:'Back Office',r:[['Knowledge Manager','books'],['Research Librarian','pile'],['Meeting Note-Taker','notes'],['Knowledge-Base Auditor','clip'],['Account Memory Keeper','box'],['Systems Engineer','rack']]},
ads:{y:556,p:68,dept:'Ads',r:[['Creative Director','easel'],['Ad Creative Producer','camera'],['Founder-Ad Editor','clapper'],['Meta Media Buyer','bars'],['YouTube Ad Researcher','tv'],['YouTube Scriptwriter','lamp'],['Video Ad Editor','reel'],['YouTube and Google Media Buyer','board']]}
};
const arch=(x,y,w,h)=>`M${x} ${y+h}V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V${y+h}Z`;
const prop=(k,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${D}" stroke="${D}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${P[k]}</g>`;
const win=(cx,y,w,h,k,floor,name,dept,s,u)=>`<g class="win" data-f="${floor}" data-n="${name}" data-d="${dept}"><path class="frame" d="${arch(cx-w/2-5,y-5,w+10,h+5)}" fill="#a9c6b8"/><path d="${arch(cx-w/2,y,w,h)}" fill="#0c3029"/><g class="lit"><path d="${arch(cx-w/2,y,w,h)}" fill="url(#${u}g)"/>${prop(k,cx,y+h-1,s)}</g><path d="M${cx-w/2-8} ${y+h}h${w+16}v5h-${w+16}z" fill="#dcebe2"/></g>`;
const house=u=>{
 let o='';
 for(const f in R){const {y,p,dept,r}=R[f];r.forEach(([n,k],i)=>o+=win(360+(i-(r.length-1)/2)*p,y,48,74,k,f,n,dept,1.02,u))}
 return `<defs>
<linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ac2f"/><stop offset="1" stop-color="#ffdf9c"/></linearGradient>
<linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#23765c"/><stop offset=".6" stop-color="#17614b"/><stop offset="1" stop-color="#114d3c"/></linearGradient>
<linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf9c" stop-opacity=".95"/><stop offset="1" stop-color="#ffdf9c" stop-opacity=".25"/></linearGradient>
<radialGradient id="${u}h"><stop offset="0" stop-color="#e8ac2f" stop-opacity=".26"/><stop offset="1" stop-color="#e8ac2f" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="360" cy="480" rx="470" ry="460" fill="url(#${u}h)"/>
<path d="${arch(60,40,600,760)}" fill="url(#${u}b)"/>
<path d="M60 800V340A300 300 0 0 1 660 340V800H640V340A280 280 0 0 0 80 340V800Z" fill="#2c8266"/>
<g fill="#2c8266"><path d="M80 317h560v5H80zM80 427h560v5H80zM80 537h560v5H80zM80 647h560v7H80z"/></g>
${win(360,84,104,112,'desk','cmo','Your AI CMO','Leads the team',2.05,u)}${o}
<g class="win" data-f="door" data-n="Sales assistant" data-d="On WhatsApp">
<path d="${arch(288,664,144,136)}" fill="#dcebe2"/><path d="${arch(302,678,116,122)}" fill="#0c3029"/>
<g class="lit"><path d="${arch(302,678,116,122)}" fill="url(#${u}g)"/><path d="M302 800V736l-26 12v52z" fill="#0f3b32"/><circle cx="283" cy="772" r="3" fill="#e8ac2f"/>
<path d="M334 716h52a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10h-30l-14 13v-13h-8a10 10 0 0 1-10-10v-24a10 10 0 0 1 10-10z" fill="${D}"/><path d="M338 731h44M338 744h28" stroke="${L}" stroke-width="4" stroke-linecap="round"/></g></g>
<g fill="#0c3029"><path d="M120 800c-6-34 6-62 30-70 26 8 40 34 32 70zM196 800c-4-22 4-38 20-44 18 6 26 22 22 44zM538 800c-8-36 8-62 32-70 24 8 38 36 30 70zM482 800c-4-22 6-38 22-44 16 6 24 22 20 44z"/></g>
<g><path class="brain" d="M0 800H720V880H0Z" fill="#dcebe2"/><path d="M0 800H720V806H0Z" fill="#fff"/><path d="M302 800h116l26 80H276z" fill="url(#${u}s)" class="mat"/><path d="M0 840H150M570 840H720M75 806V840M645 806V840M150 806V880M570 806V880" stroke="#a9c6b8" stroke-width="2"/>
<text x="360" y="855" text-anchor="middle" font-family="Gabarito,Plus Jakarta Sans,sans-serif" font-weight="800" font-size="38" letter-spacing="-.8" fill="#0f3b32">Business Brain</text></g>`};

/* hero house: lights come on, hover names the role */
const hh=$('#house');hh.innerHTML=house('a');
const order=$$('.win',hh);
order.forEach((w,i)=>still.matches?w.classList.add('on'):setTimeout(()=>w.classList.add('on'),250+((i*7)%order.length)*70));
const tip=$('.tip'),box=$('.home');
hh.addEventListener('pointerover',e=>{const w=e.target.closest('.win');if(!w)return tip.classList.remove('show');
 const a=w.getBoundingClientRect(),b=box.getBoundingClientRect();
 tip.innerHTML='<b></b><span></span>';tip.firstChild.textContent=w.dataset.n;tip.lastChild.textContent=w.dataset.d;
 tip.style.left=Math.max(100,Math.min(b.width-100,a.left-b.left+a.width/2))+'px';tip.style.top=a.top-b.top+'px';tip.classList.add('show')});
hh.addEventListener('pointerleave',()=>tip.classList.remove('show'));

/* tour: the camera moves round the same house */
const tv=$('#tour');tv.innerHTML=house('b');
const V={brain:[40,650,640,240],cmo:[215,50,290,190],offer:[120,308,480,130],ads:[78,528,564,130],content:[165,198,390,130],office:[95,418,530,130],door:[225,630,270,260]};
let cur=[...V.brain],raf=0;
const set=v=>tv.setAttribute('viewBox',v.map(n=>n.toFixed(1)).join(' '));
const go=k=>{const to=V[k],from=[...cur],t0=performance.now();cancelAnimationFrame(raf);
 $$('.win',tv).forEach(w=>{w.classList.toggle('on',w.dataset.f===k);w.classList.toggle('dim',w.dataset.f!==k)});
 $('.brain',tv).setAttribute('fill',k==='brain'?'#e8ac2f':'#dcebe2');$('.mat',tv).style.opacity=k==='door'?1:0;
 $$('.stop').forEach(s=>s.classList.toggle('now',s.dataset.k===k));
 if(still.matches){cur=[...to];return set(cur)}
 const step=t=>{const p=Math.min(1,(t-t0)/900),e=1-(1-p)**4;cur=from.map((f,i)=>f+(to[i]-f)*e);set(cur);if(p<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
set(cur);go('brain');let last='brain';
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&e.target.dataset.k!==last){last=e.target.dataset.k;go(last)}},{rootMargin:'-58% 0px -40% 0px'});
$$('.stop').forEach(s=>io.observe(s));

/* problem: one lit window */
const pane=(k,on)=>`<svg viewBox="-34 -92 68 98" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ac2f"/><stop offset="1" stop-color="#ffdf9c"/></linearGradient></defs><path d="${arch(-31,-90,62,90)}" fill="#17614b"/><path d="${arch(-26,-85,52,85)}" fill="${on?'url(#pg)':'#0c3029'}"/>${on?prop(k,0,-1,1.15):`<g opacity=".75">${prop(k,0,-1,1.05).replaceAll(D,'#1c5747').replaceAll(L,'#0c3029')}</g>`}<path d="M-34 0H34V5H-34Z" fill="#a9c6b8"/></svg>`;
$$('.row5 li').forEach(l=>l.insertAdjacentHTML('afterbegin',pane(l.dataset.p,l.dataset.on)));

/* briefs */
const B=[
["I'm launching a 6-week leadership programme in March. Help me plan it.",["Here's the plan for March:",'Offer: "Lead the Room", 6 weeks, for leaders new to a senior role.',"Weeks 1 and 2: three posts a week on the problem.","Week 3: a free workshop, with its sign-up page.","Weeks 4 to 6: ads and emails inviting workshop guests to a call.","The offer sheet is ready for your review."],[['AI CMO','desk'],['Market Researcher','telescope'],['Offer Strategist','gift']]],
["What are other executive coaches running ads on right now?",['I read the live ads from executive coaches in your market. Most lead with "unlock your potential" and a free discovery call.',"Nobody is speaking to leaders in their first 90 days of a new role. That's the gap I'd test first."],[['Market Researcher','telescope']]],
["Let's brainstorm a lower-priced way in for people who aren't ready for coaching yet.",["Three ways in:","1. A 90-minute workshop, for people who want a first taste.","2. A self-paced guide to the first 90 days, for people not ready to talk.","3. A monthly group call, for past workshop guests.","Each one leads to a call about the full programme."],[['Strategy Consultant','pawn'],['Offer Strategist','gift']]],
["Give me three ad angles for the programme, with creatives to test.",["Three angles, each with a creative:",'1. "Promoted, and nobody showed you how."','2. "Your first 90 days set the tone."',"3. A 20-second clip from your last workshop.","All three are set up and paused until you say go."],[['Creative Director','easel'],['Ad Creative Producer','camera'],['Meta Media Buyer','bars']]],
["Turn yesterday's workshop voice note into this week's posts.",['From your voice note: 3 carousels, 2 quote posts, a reel script on "the meeting you dread" and Thursday\'s email.',"All in your voice, ready for one read."],[['Content Strategist and Scriptwriter','calendar']]],
["I need a sign-up page for my free masterclass.",["Your sign-up page is ready for review: the headline, three things they'll learn and the form.","Three reminder emails go with it: two days before, the morning of, and an hour before."],[['Funnel Copywriter','typewriter'],['Web and Funnel Builder','page']]]
];
const list=$('.list'),rep=$('#reply'),asks=$('.asks'),small=matchMedia('(max-width:860px)');let sel=0;
list.innerHTML=B.map((b,i)=>`<button class="ask" type="button" aria-controls="reply" data-i="${i}">${b[0]}</button>`).join('');
const place=()=>{const b=$$('.ask')[sel];small.matches?b.after(rep):asks.append(rep)};
const show=i=>{sel=i;$$('.ask').forEach((b,j)=>b.setAttribute('aria-expanded',j===i));
 $('.lines').innerHTML=B[i][1].map(t=>`<p>${t}</p>`).join('');
 $('.picked ul').innerHTML=B[i][2].map(([n,k])=>`<li>${pane(k,1)}${n}</li>`).join('');place()};
list.addEventListener('click',e=>{const b=e.target.closest('.ask');if(!b)return;show(+b.dataset.i);if(small.matches){const y=b.getBoundingClientRect().top;if(y<80)scrollBy(0,y-90)}});
small.addEventListener('change',place);show(0);

/* compare picker (phones) */
$$('.pick button').forEach((b,i)=>b.onclick=()=>{$('.cmp').dataset.v=i;$$('.pick button').forEach((c,j)=>c.setAttribute('aria-pressed',i===j))});

/* menu */
const nav=$('.nav'),tog=$('.tog');
const menu=o=>{nav.classList.toggle('open',o);tog.setAttribute('aria-expanded',o)};
tog.onclick=()=>menu(!nav.classList.contains('open'));
$('.nav ul').addEventListener('click',()=>menu(false));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
}
