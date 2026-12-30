/* News video for Crime Watch stories that have no picture (owner, Dec 17, 2026). Shared by every edition; keep it identical.
   Story field: "video": {"id","outlet","title","date","still"}. id = the local news outlet's own YouTube upload.
   "still" is optional (hq720, hq720_1, hq720_2, hq720_3). Nothing from the player loads until a reader presses play. */
(function(){
var FB={};
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ok(v){return !!(v&&/^[\w-]{11}$/.test(v.id||'')&&v.outlet)}
function fd(d){try{return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}catch(e){return d||''}}
function still(v){return 'https://i.ytimg.com/vi/'+v.id+'/'+(/^hq720(_[123])?$/.test(v.still||'')?v.still:'hq720')+'.jpg'}
function poster(v){return '<img src="'+still(v)+'" alt="'+E(v.title||'News video')+'" loading="lazy" data-vid27="'+v.id+'"><span class="vid27-p" aria-hidden="true"></span>'}
/* figure for a full story; fallback = the html to show if the outlet takes the video down */
function fig(v,cls,fallback){if(!ok(v))return fallback||'';FB[v.id]=fallback||'';
  return '<figure class="'+E(cls||'')+' vid27"><div class="vid27-b" role="button" tabindex="0" data-v="'+v.id+'" data-t="'+E(v.title||'')+'" aria-label="Play video: '+E(v.title||v.outlet)+'">'+poster(v)+'</div><figcaption>Video: '+E(v.outlet)+(v.date?' · '+E(fd(v.date)):'')+' · <a href="https://www.youtube.com/watch?v='+v.id+'" target="_blank" rel="noopener">source</a></figcaption></figure>'}
/* small picture for a story card */
function card(v,gsrc,gcredit){return '<span class="sc-photo vid27-c"><img src="'+still(v)+'" alt="'+E(v.title||'')+'" loading="lazy" data-vid27="'+v.id+'" data-g="'+E(gsrc||'')+'" data-gc="'+E(gcredit||'')+'"><small>Video: '+E(v.outlet)+'</small></span>'}
function play(b){document.querySelectorAll('.vid27-b.on').forEach(function(o){if(o!==b){o.classList.remove('on');o.innerHTML=o.__p||''}});
  if(b.classList.contains('on'))return;b.__p=b.innerHTML;b.classList.add('on');
  b.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+b.dataset.v+'?autoplay=1&rel=0&playsinline=1" title="'+E(b.dataset.t)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.vid27-b');if(!b)return;e.preventDefault();e.stopPropagation();play(b)},true);
document.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var b=e.target.classList&&e.target.classList.contains('vid27-b')?e.target:null;if(b){e.preventDefault();play(b)}},true);
/* a missing still comes back as a 120-pixel placeholder: try the smaller still, then the story's own graphic */
function check(im,bad){if(!im||!im.dataset||!im.dataset.vid27)return;if(!bad&&im.naturalWidth>120)return;
  if(im.src.indexOf('/hqdefault.')<0&&im.src.indexOf('i.ytimg.com')>=0){im.src='https://i.ytimg.com/vi/'+im.dataset.vid27+'/hqdefault.jpg';return}
  var f=im.closest('figure.vid27');if(f){var h=FB[im.dataset.vid27];if(h)f.outerHTML=h;return}
  if(im.dataset.g&&im.getAttribute('src')!==im.dataset.g){var s=im.parentNode.querySelector('small');if(s)s.textContent='Graphic: '+im.dataset.gc;im.src=im.dataset.g;im.removeAttribute('data-vid27')}}
document.addEventListener('load',function(e){check(e.target,false)},true);
document.addEventListener('error',function(e){check(e.target,true)},true);
var css='.vid27-b{position:relative;display:block;width:100%;aspect-ratio:16/9;overflow:hidden;background:#020202;cursor:pointer;border:1px solid rgba(255,255,255,.12);box-sizing:border-box}'+
 'figure.vid27 .vid27-b img,figure.vid27 .vid27-b iframe{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-height:none!important;object-fit:cover;border:0!important;margin:0!important;display:block}'+
 '.vid27-p{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(6,6,6,.78);border:2px solid #FFFFFF;box-sizing:border-box;pointer-events:none}'+
 '.vid27-p::after{content:"";position:absolute;left:24px;top:18px;border-left:20px solid #FFFFFF;border-top:12px solid transparent;border-bottom:12px solid transparent}'+
 '.vid27-b:hover .vid27-p,.vid27-b:focus-visible .vid27-p{background:rgba(6,6,6,.95)}.vid27-b:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}';
var st=document.createElement('style');st.id='vid27css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
window.VID27={ok:ok,fig:fig,card:card};
})();
