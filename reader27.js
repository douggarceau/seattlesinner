/* Reader tools (owner, Dec 17, 2026). Shared by the five news editions; keep identical in every repo.
   1. "Register" at the end of the top tab row opens the site's own reader sign-up (the shared Supabase reader accounts that the
      comment sections use). Signed-in readers see their name there; it opens the box with Log out. The sign-up tab reads "Register".
   2. "Share" at the end of the top tab row (the home page) and at the top of every story (that story's own link), with "Please share"
      under it: Facebook, X, Copy link and, on phones, the phone's own share sheet (navigator.share), which reaches Instagram and the rest.
      Plain links only; no tracking scripts or SDKs.
   3. Comment filter (owner hard rule): hate speech (slurs against any race, ethnicity, religion, nationality or disability, and
      antisemitic coded phrases and symbols), swear words and blatant sexual language never post. The comment, reply, handle and
      sign-up username are checked before posting; the box shows "Hate speech, swear words and sexual language are not allowed."
      Word-boundary matching, so ordinary words (class, Essex, cocktail, analysis, Scunthorpe) pass. The word list below is
      ROT13-encoded so this file holds no plain slurs or profanity; decode with ROT13 to edit it. The editor's Delete is the backstop.
   4. Deep links for Crime Watch and Politics stories: /?cw=<id> and /?pol=<id> open the section at that story. */
(function(){
var MSG='Hate speech, swear words and sexual language are not allowed.';
var R=["[n-m]*s+h+p+x+[n-m]*", "[n-m]*sh?px(?:f|rq|re|ref|vat|va|snpr|urnq|jvg|bss|gneq)?", "s+h+x+(?:f|rq|re|ref|vat|va|xva)?", "sphx", "cuhpx[n-m]*", "s\\*+p?x[n-m]*", "s\\*\\*\\*", "s\\*+(?:vat|va|rq|re)", "jgs", "fgsh", "tgsb", "zbsb", "zs(?:re|ref)", "(?:ohyy|ubefr|qvc|ong|ncr|qbt|wnpx|puvpxra)?fuvg(?:f|gl|gvre|gvrfg|urnq|urnqf|ubyr|ubyrf|fubj|ont|ontf|rq|gvat|gre|ybnq|fgbez)?", "fu\\*+g[n-m]*", "f\\*\\*g", "ovgpu(?:rf|l|vat|va|rq)?", "o\\*+gpu(?:rf)?", "ovngpu", "fbabsnovgpu", "nff(?:rf|ung|ungf|jvcr|jvcrf|pybja|pybjaf)?", "nffubyr(?:f)?", "n\\*+ubyr(?:f)?", "nefr(?:f|ubyr|ubyrf)?", "(?:wnpx|qhzo|fzneg|sng|xvpx|onq|yneq|uneq)nff(?:rf)?", "onfgneq(?:f)?", "tbq ?qnza(?:rq|vg)?", "qnza(?:vg|a)?", "qnzzvg", "penc(?:cl|f|cvre)?", "cvff(?:rq|rf|vat|re|l)?", "phag(?:f)?", "gjng(?:f)?", "jnax(?:re|ref|vat|rq|f)?", "obyybpxf", "qbhpur(?:f|ont|ontf)?", "qvpxurnq(?:f)?", "pbpxfhpxre(?:f)?", "fyhg(?:f|gl)?", "juber(?:f)?", "fxnax(?:f|l)?", "wrex ?bss", "of(?=\\f*(?:negvfg|qrgrpgbe))", "cbea(?:b|bf|f|l)?", "oybj ?wbof?", "unaq ?wbof?", "evz ?wbof?", "phz(?!\\f+ynhqr)", "phzf", "phz ?fubgf?", "wvmm", "qvyqbf?", "ubeal", "obaref?", "chff(?:l|vrf)", "pbpxf?", "pyvg(?:f|bevf)?", "nany", "betnfz(?:f|vp)?", "znfgheong[n-m]*", "sryyngvb", "phaavyvathf", "qrrc ?guebng(?:vat)?", "zvysf?", "fraq ahqrf", "ahqrf", "snc(?:cvat|f)?", "ohxxnxr", "tnat ?onat(?:f|rq|vat)?", "guerrfbzrf?", "obbo(?:f|vrf)", "gvgf", "gvgg(?:l|vrf)", "qvpx ?cvpf?", "frk ?gblf?", "uragnv", "rebgvpn", "pnztveyf?", "baylsnaf", "afsj", "xvxrf?", "urrof?", "lvq(?:f|qb|qbf)?", "wrj ?oblf?", "puevfg ?xvyyref?", "mbt", "m\\.b\\.t\\.?", "mvbavfg bpphcvrq tbireazrag", "6 ?z ?j ?r", "6 ?zvyyvba jnfa'?g rabhtu", "fvk zvyyvba jnfa'?g rabhtu", "ubyb ?ubnk", "ubybpnhfg (?:arire unccrarq|qvqa'?g unccra|qvq abg unccra|vf n (?:yvr|ubnk|zlgu)|jnf n (?:yvr|ubnk|zlgu)|qravny vf (?:evtug|gehr))", "tnf (?:nyy )?(?:gur )?(?:wrjf|xvxrf|lvqf)", "tnf gur (?:wrjf|xvxrf|lvqf|mvbavfgf|urrof)", "bira ?qbqtref?", "(?:gur )?tblvz xabj", "wrjrq", "wrj (?:gurz |uvz |ure |lbh |zr )?qbja", "(?:qvegl|svygul|terrql|fgvaxvat) wrjf?", "uvgyre (?:jnf|vf) evtug", "urvy uvgyre", "fvrt urvy", "1488", "14 ?/ ?88", "ebbgyrff pbfzbcbyvgnaf?", "flantbthr bs fngna", "wrjf? (?:pbageby|eha|bja|ehyr) (?:gur )?(?:zrqvn|onaxf|jbeyq|tbireazrag|zbarl|ubyyljbbq)", "unccl zrepunag", "a[v1!]tt(?:re|n|nu|nm|ref|nf|hu|erff)f?", "a\\*+tt?(?:re|n)f?", "a\\*+(?:re|n)f?", "fcvpf?(?!\\f*(?:naq|&|a|'a)\\f*fcna)", "fcvpxf?(?!\\f*(?:naq|&|a|'a)\\f*fcna)", "jrgonpxf?", "ornaref?", "puvaxf?(?!\\f+va\\o)", "tbbxf?", "enturnqf?", "gbjryurnqf?", "fnaq ?a[v1!]tt[n-m]*", "pnzry ?wbpxrlf?", "cnxvf?", "wncf?", "mvccreurnqf?", "fynag ?rlrf?", "puvanz[nr]a", "qntbf?", "jbcf?", "cbynpxf?", "ulzvrf?", "tlcbf?", "tlccbf?", "erqfxvaf?", "vawhaf?", "fdhnjf?", "unys ?-?oerrqf?", "pbbaf?(?!\\f*(?:png|pngf|ubhaq|ubhaqf|encvqf))", "whatyr ?ohaa(?:l|vrf)", "cbepu ?zbaxrlf?", "tbyyvjbtf?", "ubax(?:l|vrf)(?![\\f-]*gbax)", "penpxre ?nff", "zhmmvrf?", "zbunzzrqnaf?", "fnaq ?zbaxrlf?", "pheel ?zhapuref?", "jbtf?", "ergneq(?:f|rq)?", "gneqf?", "yvogneqf?", "fcnm(?:m|mrf|gvp|gvpf)?", "zbatbybvqf?", "snt(?:f|tbg|tbgf|tl)?", "qlxrf?", "genaa(?:l|vrf)", "furznyrf?", "juvgr cbjre", "juvgr trabpvqr", "enubjn", "jcjj", "(?:xvyy|unat|ylapu) (?:nyy )?(?:gur )?(?:oynpxf|wrjf|zhfyvzf|zrkvpnaf|vzzvtenagf|tnlf|nfvnaf|nenof|puevfgvnaf)"];
function r13(s){return s.replace(/[a-z]/gi,function(c){var b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+13)%26+b)})}
var RX=null,SYM=/\(\(\(\s*[^()]{1,40}?\s*\)\)\)|[\u5350\u534d]|\u03df\u03df|\u16cb\u16cb/;
function rx(){if(RX)return RX;try{RX=new RegExp('(?:^|[^a-z0-9])(?:'+R.map(function(p){return '(?:'+r13(p)+')'}).join('|')+')(?![a-z0-9])')}catch(e){RX=/(?!)/}return RX}
var LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s','!':'i'};
function forms(t){var a=String(t||'').toLowerCase();try{a=a.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')}catch(e){}
  a=a.replace(/[\u2018\u2019]/g,"'").replace(/maine coons?/g,'mainecat');
  var b=a.replace(/[a-z0-9@$!]+/g,function(w){return /[a-z]/.test(w)?w.replace(/[013457@$!]/g,function(c){return LEET[c]||c}):w});
  var c=b.replace(/\b(?:[a-z][\s.\-_]){2,}[a-z]\b/g,function(m){return m.replace(/[\s.\-_]/g,'')});
  return [a,b,c]}
function bad(t){if(!t)return false;if(SYM.test(t))return true;var X=rx(),F=forms(t);for(var i=0;i<F.length;i++)if(X.test(F[i]))return true;return false}
window.BAD27={test:bad,message:MSG};
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---- Comment filter: runs before every comment, reply and sign-up handler ---- */
function say(f,el){var m=null;
  if(f.id==='cmF')m=document.getElementById('cmMsg');
  else if(f.id==='subBox')m=document.getElementById('sbMsg');
  else if(f.matches('form.cmt27-f')){var n=f.querySelectorAll('.cmt27-n');m=n[n.length-1]||null}
  if(!m){m=f.querySelector('.bad27-m');if(!m){m=document.createElement('p');m.className='bad27-m';m.setAttribute('aria-live','polite');f.appendChild(m)}}
  m.textContent=MSG;if(f.id==='subBox')m.className='sb-msg err';m.setAttribute('data-bad27','1')}
window.addEventListener('submit',function(e){var f=e.target;if(!f||!f.matches)return;var t='';
  if(f.id==='cmF'||f.matches('[data-rform]')||f.matches('form.cmt27-f')){f.querySelectorAll('textarea,input[type=text]').forEach(function(x){t+=' '+(x.value||'')})}
  else if(f.id==='subBox'){var u=document.getElementById('sbUser');if(u&&!u.hidden)t=u.value||''}
  else return;
  if(!bad(t))return;e.preventDefault();e.stopImmediatePropagation();say(f)},true);
document.addEventListener('input',function(e){var f=e.target&&e.target.closest&&e.target.closest('form');if(!f)return;var m=f.querySelector('[data-bad27]');if(m){m.textContent='';m.removeAttribute('data-bad27')}},true);

/* ---- Links ---- */
function home(){try{if(typeof storyLink==='function')return storyLink(null)}catch(e){}return location.origin+'/'}
function siteName(){var t=document.title||'';return t.split(' | ').pop()}
function sLink(slug){try{if(typeof STORIES!=='undefined'&&typeof storyLink==='function'){var s=STORIES.filter(function(x){return x.slug===slug})[0];if(s)return storyLink(s)}}catch(e){}return home()+'?story='+encodeURIComponent(slug)}

/* ---- Share picks ---- */
var POP=null;
function bg(el){while(el&&el!==document.documentElement){var c=getComputedStyle(el).backgroundColor;if(c&&c!=='transparent'&&!/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(c))return c;el=el.parentElement}return getComputedStyle(document.body).backgroundColor||'#060606'}
function close(){if(POP){POP.remove();POP=null}}
function pop(btn,url,title){if(POP&&POP.__b===btn){close();return}close();
  var d=document.createElement('div');d.className='sh27p';d.setAttribute('role','menu');d.__b=btn;
  d.style.background=bg(btn.parentElement);d.style.color=getComputedStyle(btn).color;
  d.innerHTML='<a role="menuitem" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)+'" target="_blank" rel="noopener">Facebook</a>'+
    '<a role="menuitem" href="https://x.com/intent/post?url='+encodeURIComponent(url)+'&amp;text='+encodeURIComponent(title||'')+'" target="_blank" rel="noopener">X</a>'+
    '<button type="button" role="menuitem" data-sh27="copy">Copy link</button>'+
    (navigator.share?'<button type="button" role="menuitem" data-sh27="more">More options</button>':'');
  document.body.appendChild(d);POP=d;
  var r=btn.getBoundingClientRect(),w=d.offsetWidth;
  d.style.top=(r.bottom+window.scrollY+4)+'px';d.style.left=Math.max(8,Math.min(r.left+window.scrollX,window.scrollX+document.documentElement.clientWidth-w-8))+'px';
  d.querySelector('[data-sh27="copy"]').onclick=function(){var b=this,ok=function(){b.textContent='Link copied'};
    try{navigator.clipboard.writeText(url).then(ok,function(){fallback(url);ok()})}catch(e){fallback(url);ok()}};
  var m=d.querySelector('[data-sh27="more"]');if(m)m.onclick=function(){try{navigator.share({title:title||'',url:url}).catch(function(){})}catch(e){}close()};
  d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setTimeout(close,50)})})}
function fallback(u){try{var t=document.createElement('textarea');t.value=u;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()}catch(e){}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sh27-url]');
  if(b){e.preventDefault();e.stopPropagation();pop(b,b.getAttribute('data-sh27-url'),b.getAttribute('data-sh27-title'));return}
  if(POP&&!POP.contains(e.target))close()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
window.addEventListener('resize',close);
function shareHTML(cls,url,title){return '<div class="'+cls+'"><button type="button" class="sh27b" aria-haspopup="true" data-sh27-url="'+E(url)+'" data-sh27-title="'+E(title)+'">Share</button><small>Please share</small></div>'}

/* ---- Top tab row: Register and Share ---- */
function base(n){var x=n.querySelector('.nb27[data-k="news"]')||n.querySelector('.nb27');return (x?x.className:'nb27').replace(/\b(more27|ent27t|pol27t|pol27nav|cw27|all27nav|reg27t|on27)\b/g,'').replace(/\s+/g,' ').trim()}
function who(){var u=window.SS_USER;return u?((u.user_metadata&&u.user_metadata.username)||u.email||'Account'):''}
function openReg(e){if(e)e.preventDefault();var n=document.getElementById('nav');if(n)n.classList.remove('open27');close();
  var signed=!!window.SS_USER,box=document.getElementById('subBox');
  if(box&&!signed){var up=box.querySelector('.sb-tabs button[data-m="up"]');if(up)up.click()}
  var t=document.createElement('button');t.type='button';t.setAttribute('data-join','register');t.style.display='none';document.body.appendChild(t);t.click();t.remove();
  if(!signed)setTimeout(function(){var m=document.getElementById('sbMsg');if(m){m.textContent='Register to post comments. Reading never needs an account.';m.className='sb-msg ok'}},40)}
function relabel(){var b=document.getElementById('subBox');if(!b)return;var t=b.querySelector('.sb-tabs button[data-m="up"]');if(t&&t.textContent!=='Register')t.textContent='Register';
  var g=document.getElementById('sbGo');if(g&&g.textContent==='Subscribe')g.textContent='Register'}
function tabs(){relabel();var n=document.getElementById('nav');if(!n||!n.querySelector('.nb27'))return;
  var r=n.querySelector('.reg27t');if(!r){r=document.createElement('button');r.type='button';r.className=base(n)+' reg27t';r.style.order='98';r.onclick=openReg}
  var s=n.querySelector('.sh27t');if(!s){s=document.createElement('button');s.type='button';s.className=base(n)+' sh27t';s.style.order='99';s.setAttribute('aria-haspopup','true');s.setAttribute('data-sh27-url',home());s.setAttribute('data-sh27-title',siteName());s.innerHTML='<span>Share</span><small>Please share</small>'}
  if(r.parentNode!==n)n.appendChild(r);if(s.parentNode!==n)n.appendChild(s);
  var u=who(),want=u||'Register';if(r.textContent!==want)r.textContent=want;r.title=u?'Signed in as '+u:'Register to comment';
  if(r.hasAttribute('aria-current'))r.removeAttribute('aria-current');if(s.hasAttribute('aria-current'))s.removeAttribute('aria-current')}

/* ---- Share at the top of every story ---- */
function stories(){var c=document.getElementById('cmts');
  if(c){var a=c.closest('article')||c.parentElement;if(a&&!a.querySelector('.sh27s')){var h=a.querySelector('h1')||a.querySelector('h2');var slug=c.getAttribute('data-slug')||'';
    var html=shareHTML('sh27s',sLink(slug),(h&&h.textContent.trim())||siteName());if(h)h.insertAdjacentHTML('afterend',html);else a.insertAdjacentHTML('afterbegin',html)}}
  var L=document.querySelectorAll('article.cw27-story,article.cwx-story,article.pol27-story');
  for(var i=0;i<L.length;i++){var x=L[i];if(x.querySelector('.sh27s'))continue;var pol=x.classList.contains('pol27-story');var id=(x.id||'').replace(/^(cw27-|pol27-)/,'');if(!id)continue;
    var hh=x.querySelector('h1,h2,h3,h4');var u=home()+'?'+(pol?'pol':'cw')+'='+encodeURIComponent(id);var h2=shareHTML('sh27s',u,(hh&&hh.textContent.trim())||siteName());
    if(hh)hh.insertAdjacentHTML('afterend',h2);else x.insertAdjacentHTML('afterbegin',h2)}}

/* ---- Deep links: /?cw=<id>, /?pol=<id> ---- */
(function(){var q;try{q=new URLSearchParams(location.search)}catch(e){return}var cw=q.get('cw'),po=q.get('pol');if(!cw&&!po)return;
  var view=cw?'crime':'politics',ids=cw?['cw27-'+cw,cw]:['pol27-'+po],n=0,went=false;
  var iv=setInterval(function(){if(++n>120){clearInterval(iv);return}
    if(!went){try{if(typeof go!=='function')return;go(view);went=true}catch(e){return}}
    for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el&&el.tagName==='ARTICLE'){clearInterval(iv);el.scrollIntoView({block:'start'});return}}},150)})();

var S=':root:not(#_):not(#t1):not(#t2):not(#t3):not(#t4):not(#t5):not(#t6):not(#t7)';
var css=S+' #nav .reg27t{display:inline-flex!important;align-items:center}'+
 S+' #nav .sh27t{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}'+
 S+' #nav .sh27t>small{display:block!important;font-family:inherit!important;font-size:10px!important;font-weight:400!important;text-transform:none!important}'+
 S+' #nav .sh27t>span{font:inherit!important;letter-spacing:inherit!important}'+
 '#nav .sh27t>small,.sh27s>small{display:block;font:400 10px/1.2 var(--lb,system-ui,sans-serif);letter-spacing:.04em;opacity:.75;margin-top:2px;white-space:nowrap}'+
 '.sh27s{display:flex;align-items:center;gap:10px;margin:8px 0 12px}.sh27s>small{margin:0}'+
 '.sh27s .sh27b{font:700 12px/1 var(--lb,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;color:inherit;background:none;border:1px solid currentColor;border-radius:3px;padding:6px 12px;cursor:pointer}'+
 '.sh27p{position:absolute;z-index:2147483000;display:flex;flex-direction:column;min-width:170px;padding:6px 0;border:1px solid rgba(127,127,127,.55);border-radius:4px;box-shadow:0 8px 24px rgba(0,0,0,.45);font:600 14px/1.2 var(--lb,system-ui,sans-serif)}'+
 '.sh27p a,.sh27p button{display:block;text-align:left;padding:9px 14px;color:inherit;background:none;border:0;font:inherit;text-decoration:none;cursor:pointer}'+
 '.sh27p a:hover,.sh27p button:hover,.sh27p a:focus-visible,.sh27p button:focus-visible{text-decoration:underline;text-underline-offset:3px}'+
 '.bad27-m{font-size:12px;opacity:.85;margin:6px 0 0}';
var st=document.createElement('style');st.id='reader27css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
function tick(){try{tabs()}catch(e){}try{stories()}catch(e){}}
setInterval(tick,500);document.addEventListener('DOMContentLoaded',tick);
(function(){var o=new MutationObserver(function(){try{stories()}catch(e){}});var w=function(){var v=document.getElementById('view')||document.body;if(v){o.observe(v,{childList:true,subtree:true});return true}return false};if(!w())document.addEventListener('DOMContentLoaded',w)})();
})();
