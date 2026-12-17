/* Comments under Crime Watch and Politics stories (owner, Dec 17, 2026). Shared by the city editions; keep identical in every repo.
   Reading is open to everyone. Only signed-in registered readers can post; everyone else gets "Sign in to comment",
   which opens the site's own log-in box (data-join="comment"). The editor (OWNER) can delete any comment; a reader can delete their own.
   Uses the page's own comment store (DB, CM, OWNER, USER from index.html), so comments land in the same Supabase table as story-page comments.
   Markup: <details class="cmt27" data-cmt27="<key>"><summary>Comments</summary><div class="cmt27-b"></div></details>
   The heading shows the number of comments, "Comments (3)" (owner, Dec 17). reader27.js blocks hate speech, swear words and sexual language before posting. */
(function(){
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function g(n){try{switch(n){ // the page's top-level let/const from index.html
  case 'DB':return typeof DB!=='undefined'?DB:undefined;case 'CM':return typeof CM!=='undefined'?CM:undefined;
  case 'OWNER':return typeof OWNER!=='undefined'?OWNER:undefined;case 'USER':return typeof USER!=='undefined'?USER:undefined;
  case 'hk':return typeof hk!=='undefined'?hk:undefined}}catch(e){}return undefined}
function db(){var d=g('DB');return d&&typeof d.doc==='function'?d:null}
function me(){var c=g('CM');return c&&c.me||null}
function owner(){return !!g('OWNER')}
function who(){var h='';try{var f=g('hk');h=typeof f==='function'?f():''}catch(e){}var u=g('USER');
  return h||(u&&u.user_metadata&&u.user_metadata.username)||'Reader'}
function day(t){try{return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}catch(e){return ''}}
var css='.cmt27{margin:14px 0 4px;font-size:14px}.cmt27>summary{cursor:pointer;font-weight:700;font-size:13px;letter-spacing:.04em;text-transform:uppercase;opacity:.85;list-style-position:inside}'+
  '.cmt27-b{padding:6px 0 2px}.cmt27-r{border-top:1px solid rgba(127,127,127,.35);padding:8px 0}.cmt27-r:first-child{border-top:0}'+
  '.cmt27-h{font-size:12px;opacity:.8;margin-bottom:3px}.cmt27-t{margin:0;white-space:pre-wrap;line-height:1.45}'+
  '.cmt27 button{font:inherit;font-size:12px;background:none;border:0;padding:0;color:inherit;text-decoration:underline;cursor:pointer;opacity:.85}'+
  '.cmt27-del{margin-left:8px}.cmt27-f{margin:6px 0 8px}.cmt27-f textarea{width:100%;box-sizing:border-box;min-height:64px;padding:8px;font:inherit;font-size:15px;color:inherit;background:rgba(127,127,127,.12);border:1px solid rgba(127,127,127,.5);border-radius:2px}'+
  '.cmt27-f .cmt27-go{text-decoration:none;border:1px solid currentColor;padding:5px 12px;margin-top:6px;opacity:1}.cmt27-n{font-size:12px;opacity:.75;margin:4px 0}.cmt27-e{opacity:.75;font-size:13px;margin:4px 0}';
var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
var cache={};
function load(key){var d=db();if(!d)return Promise.resolve(null);
  return new Promise(function(res){var C=g('CM'),keep=C&&C.reload,done=false;
    var u=d.collection('stories/'+key+'/comments').onSnapshot(function(sn){if(done)return;done=true;res(sn.docs.map(function(x){var o=x.data();o.id=x.id;return o}))},function(){if(!done){done=true;res([])}});
    try{u&&u()}catch(e){} if(C)C.reload=keep; setTimeout(function(){if(!done){done=true;res(null)}},10000)})}
function sum(el,L){var s=el.querySelector('summary');if(s&&L!=null){var w='Comments ('+L.length+')';if(s.textContent!==w)s.textContent=w}}
function paint(el){var key=el.getAttribute('data-cmt27'),b=el.querySelector('.cmt27-b');if(!b)return;
  var L=cache[key],m=me(),o=owner(),top='';sum(el,L);
  if(m)top='<form class="cmt27-f" data-cmt27-f="'+E(key)+'"><textarea maxlength="3000" aria-label="Your comment" placeholder="Write a comment"></textarea><div class="cmt27-n">Posting as '+E(who())+'</div><button type="submit" class="cmt27-go">Post comment</button><div class="cmt27-n" aria-live="polite"></div></form>';
  else top='<p class="cmt27-n"><button type="button" class="cmt27-in" data-join="comment">Sign in to comment</button></p>';
  var list=L==null?'<p class="cmt27-e">Loading comments…</p>':(L.length?L.slice().sort(function(a,b){return (b.t||0)-(a.t||0)}).map(function(c){
      return '<div class="cmt27-r"><div class="cmt27-h"><b>'+E(c.handle||'Reader')+'</b>'+(c.editor?' · Editor':'')+' · '+E(day(c.t))+((o||(m&&c.uid===m))?'<button type="button" class="cmt27-del" data-cmt27-del="'+E(c.id)+'" data-key="'+E(key)+'">Delete</button>':'')+'</div><p class="cmt27-t">'+E(c.text)+'</p></div>'}).join(''):'<p class="cmt27-e">No comments yet.</p>');
  b.innerHTML=top+list}
function refresh(el){var key=el.getAttribute('data-cmt27');paint(el);load(key).then(function(L){cache[key]=L||[];paint(el)})}
function all(key){return Array.prototype.slice.call(document.querySelectorAll('details.cmt27[data-cmt27="'+key+'"]'))}
document.addEventListener('toggle',function(e){var el=e.target;if(el&&el.matches&&el.matches('details.cmt27')&&el.open)refresh(el)},true);
document.addEventListener('submit',function(e){var f=e.target;if(!f||!f.matches||!f.matches('form.cmt27-f'))return;e.preventDefault();
  var key=f.getAttribute('data-cmt27-f'),ta=f.querySelector('textarea'),note=f.querySelectorAll('.cmt27-n')[1],t=(ta.value||'').trim(),d=db();
  if(t.length<2){note.textContent='Write a comment first.';return}if(window.BAD27&&BAD27.test(t)){note.textContent=BAD27.message;return}if(!d||!me()){note.textContent='Please sign in again.';return}
  f.querySelector('.cmt27-go').disabled=true;note.textContent='Posting…';
  d.collection('stories/'+key+'/comments').add({text:t,handle:who(),editor:owner(),parent:null}).then(function(){ta.value='';note.textContent='';all(key).forEach(refresh)},function(){note.textContent='That did not post. Please try again.'}).then(function(){var b=f.querySelector('.cmt27-go');if(b)b.disabled=false})});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cmt27-del]');if(!b)return;e.preventDefault();
  if(b.getAttribute('data-sure')!=='1'){b.setAttribute('data-sure','1');b.textContent='Confirm delete';return}
  var d=db();if(!d)return;var key=b.getAttribute('data-key');b.disabled=true;
  d.doc('comments/'+b.getAttribute('data-cmt27-del')).delete().then(function(){all(key).forEach(refresh)},function(){b.textContent='Could not delete';b.disabled=false})});
/* Count every block on the page once the comment store is ready */
function counts(){if(!db())return;var L=document.querySelectorAll('details.cmt27');for(var i=0;i<L.length;i++){(function(el){var key=el.getAttribute('data-cmt27');
  if(cache[key]!=null){sum(el,cache[key]);return}if(el.__c27)return;el.__c27=1;Q=Q.then(function(){return load(key)}).then(function(R){if(R==null){el.__c27=0;return}cache[key]=R;all(key).forEach(function(x){sum(x,R)})})})(L[i])}}
var Q=Promise.resolve();
setInterval(counts,1500);
window.CMT27={block:function(key){return '<details class="cmt27" data-cmt27="'+E(key)+'"><summary>Comments</summary><div class="cmt27-b"></div></details>'}};
})();
