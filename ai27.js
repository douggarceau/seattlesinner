/* AI line, the one exception to music only (owner, Dec 26, 2026: "Add the AI line"). One closed line at the foot of the
   front page: the first headline in data/ai-line.json, with every story in it below. Front page only. Hides after "until". */
(()=>{let box=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const make=D=>{const w=el('details');w.id='ai27';const s=el('summary');s.append(el('b','','AI News: '+D.stories[0].title));w.append(s);
D.stories.forEach(x=>{const d=el('details','ai-s');const h=el('summary'),t=el('span');t.append(el('b','',x.title),el('i','',x.dek));h.append(t);d.append(h);
const g=el('img');g.src=x.graphic;g.alt=x.alt;g.loading='lazy';g.width=1200;g.height=675;d.append(g,el('small','','Graphic: The Guitar Doug Report'),el('p','ai-d',day(x.date)));
x.body.forEach(p=>d.append(el('p','',p)));const l=el('p','ai-l');x.sources.forEach(o=>{const a=el('a','',o.name+' \u2192');a.href=o.url;a.target='_blank';a.rel='noopener';l.append(a)});d.append(l);w.append(d)});return w};
const place=()=>{let v='';try{v=STATE.view}catch(_){}const m=document.getElementById('main27');if(!box||!m)return;
if(v!=='front'){box.hidden=true;return}box.hidden=false;if(m.lastElementChild!==box)m.append(box)};
const css=el('style','',`#ai27{display:block;margin:16px 0 0;border:1px solid rgba(255,255,255,.22);border-radius:14px;background:linear-gradient(180deg,#0D0D0D,#070707);color:#FFFFFF;font:400 16px/1.5 "PT Serif",Georgia,serif}
#ai27[hidden]{display:none}#ai27 summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:14px;padding:13px 16px;min-height:44px;box-sizing:border-box}
#ai27 summary::-webkit-details-marker{display:none}#ai27 summary::after{content:"";flex:none;width:8px;height:8px;border:solid #FFFFFF;border-width:0 2px 2px 0;transform:translateY(-3px) rotate(45deg)}
#ai27[open]>summary::after,#ai27 .ai-s[open]>summary::after{transform:translateY(2px) rotate(225deg)}
#ai27 summary b{font:700 17px/1.3 "Playfair Display",Georgia,serif;color:#FFFFFF}#ai27 .ai-s{border-top:1px solid rgba(255,255,255,.14)}
#ai27 .ai-s i{display:block;font-style:normal;font-size:15px;line-height:1.4;color:#DBDBDB;margin-top:3px}
#ai27 .ai-s>:not(summary){margin:0 16px 12px}#ai27 img{display:block;width:calc(100% - 32px);max-width:560px;height:auto;border-radius:6px}
#ai27 small,#ai27 .ai-d{display:block;font-size:13px;color:#C4C4C4}#ai27 .ai-l{display:flex;flex-wrap:wrap;gap:6px 18px}#ai27 .ai-l a{color:#FFFFFF;text-decoration:underline;text-underline-offset:3px}`);
fetch('/data/ai-line.json').then(r=>r.ok?r.json():null).then(D=>{if(!D||!D.stories.length||new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'})>D.until)return;
document.head.append(css);box=make(D);place();setInterval(place,400)}).catch(()=>{})})();
