'use strict';
const panel=$('#panel'), bar=$('#bar'),dock=$('.dock'), lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
const savedMessages=new Map();
const choices=$('.choices');
if(choices && 'IntersectionObserver' in window){
 const artObserver=new IntersectionObserver(changes=>{
  if(changes.some(item=>item.isIntersecting)){choices.classList.remove('laterArt');artObserver.disconnect()}
 },{rootMargin:'2000px 0px'});
 artObserver.observe(choices);
}else choices?.classList.remove('laterArt');
let currentGallery='',slide=0,magnify=1,queued=false,animTimer,prevFocus=null,scrollYAtOpen=0,noteTimer;
const sections=chapters.map(([id,t])=>[$('#'+id),id,t]);
function position(){
 queued=false;
 const size=Math.max(1,document.documentElement.scrollHeight-window.innerHeight),y=Math.max(0,scrollY);
 bar.classList.toggle('solid',y>36);
 $('.progress').style.transform='scaleX('+Math.min(1,y/size)+')';
 let active=sections[0];
 for(const s of sections)if(s[0].getBoundingClientRect().top<=Math.min(innerHeight*.32,240))active=s;
 const isEnd=size-y<240;
 if(isEnd)active=sections.at(-1);
 dock.hidden=active[1]==='home'||active[1]==='connect'||innerHeight<400;
 if(dock.dataset.pos!==active[1]){
  dock.dataset.pos=active[1];$('#locationText').textContent=active[2];
  for(const a of $$('nav a')){const yes=a.hash==='#'+active[1];a.classList.toggle('here',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
 }
}
function watch(){if(!queued){queued=true;requestAnimationFrame(position)}}
addEventListener('scroll',watch,{passive:true});addEventListener('resize',watch);addEventListener('load',watch);
if(window.ResizeObserver)new ResizeObserver(watch).observe($('#site'));
function selectPath(t,go=false){
 chosen=t;currentPath=t.id;picked=t.pick;
 for(const b of $$('[data-route]'))b.setAttribute('aria-pressed',String(b.dataset.route===t.id));
 $('#pathPanel').innerHTML=pathDetails(t);$('#lastHeading').innerHTML=closerText(t);
 $('#connect [data-talk]').dataset.talk=chosen.id;$('#connect [data-talk]').dataset.index=t.pick;
 $('#heroIntro').innerHTML=heroIntro(t);$('#heroLinks').innerHTML=heroPlay(t)+`<a href="#start" class="button outline">${t.short}${icon('arr')}</a>`;
 document.title=X.name+' · '+X.role+'｜'+t.title;
 if(go){
  const next=new URL(location.href);next.hash=t.id;
  try{history.replaceState(null,'',next.href)}catch{location.hash=t.id}
  $('#pathPanel').focus({preventScroll:true});
  const ll=$('.choices').getBoundingClientRect(),v=getComputedStyle(document.documentElement).getPropertyValue('--h');
  const above=Math.min(118,innerHeight*.11),y=scrollY+ll.bottom-parseInt(v)-above;
  window.scrollTo({top:Math.max(0,y),behavior:lessMotion.matches?'instant':'smooth'});
 }
}
addEventListener('hashchange',()=>{const t=topics.find(t=>t.id===location.hash.slice(1));if(t){selectPath(t);$('#start').scrollIntoView()}});
function show(mode,contents){
 if(!panel.open){
  prevFocus=document.activeElement;scrollYAtOpen=scrollY;
  document.documentElement.classList.add('locked');
 }
 const prev=$('video',panel);if(prev){prev.pause();prev.removeAttribute('src');prev.load()}
 panel.className=mode;panel.innerHTML=contents;
 if(!panel.open){if(panel.showModal)panel.showModal();else panel.setAttribute('open','')}
 panel.scrollTop=0;$('.dismiss',panel)?.focus({preventScroll:true});
}
function hide(){
 if(!panel.open)return;
 if(qrBack&&panel.classList.contains('contactZoom')){
  const prior=qrBack;qrBack=null;promptBox(prior.subject,prior.index);
  panel.scrollTop=prior.scroll;$('.qrThumb',panel)?.focus({preventScroll:true});return;
 }
 scannedCard=false;qrBack=null;
 const v=$('video',panel);if(v){v.pause();v.removeAttribute('src');v.load()}
 if(panel.close)panel.close();else panel.removeAttribute('open');
 panel.replaceChildren();document.documentElement.classList.remove('locked');
 if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
 if(Math.abs(scrollY-scrollYAtOpen)>3)window.scrollTo({top:scrollYAtOpen,behavior:'instant'});
}
panel.addEventListener('cancel',e=>{e.preventDefault();hide()});
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)hide()}});
const dismiss=`<button class="dismiss iconBtn" data-close aria-label="关闭">${icon('cross')}</button>`;
function leaderSources(){
 show('directoryBox',`<div class="paperPad leaderSources"><div class="panelTitle"><h3 id="dialogTitle">人物资料来源</h3>${dismiss}</div>
 <p>人物照片和职衔沿用相应活动的原始记录。人物下方的产品演示和现场相册，供了解相关背景。</p>
 <ol>
 <li><small>2025 年 3 月　·　团队名单</small><b>首届数播嘉年华 · 核心团队</b><p>大会演示文稿第 4 页，六位成员的照片、姓名及英文职衔。CDO、CPO 等保留现场写法。</p></li>
 <li><small>发明人故事　·　峰会影像</small><b>数播科技公司资料与现场记录</b><p>企业资料中麦迪的英语拼读研究经历，以及第二届全国合作伙伴峰会上 Max 和麦迪的发言画面。</p></li>
 <li><small>2024 年 9 月 10 日　·　活动报道</small><a href="https://k.sina.cn/article_6169187007_16fb652bf0010126x8.html" target="_blank" rel="noopener noreferrer" aria-label="打开新浪新闻的长沙发布会报道，新窗口">长沙 SEE·遇见发布会 ${icon('arr')}</a><p>文中记录了 Max、麦迪、King 和 Ocean 等人出席活动的情况。</p></li>
 <li><small>2024 年 6 月 28 日　·　活动报道</small><a href="https://finance.sina.cn/tech/2024-06-28/detail-incaheir5212072.d.html" target="_blank" rel="noopener noreferrer" aria-label="打开新浪财经的数播之道报道，新窗口">第四届「数播之道」交流会 ${icon('arr')}</a><p>文中介绍了 King 在会上分享的推广主题。</p></li>
 </ol></div>`)
}

function menu(){
 show('directoryBox',`<div class="paperPad"><div class="panelTitle"><h3 id="dialogTitle">你想看哪一段？</h3>${dismiss}</div>
 <div class="menuList">${chapters.map(([id,t],i)=>`<a href="#${id}" ${dock.dataset.pos===id?'aria-current="location"':''}><i aria-hidden="true">${id==='home'||id==='connect'?'◇':d2(i)}</i>${t}${icon('arr')}</a>`).join('')}</div>
 <div class="menuRoutes"><div class="overline">按我关心的事看</div><div class="jump">${topics.map(t=>`<button data-route="${t.id}">${t.short}</button>`).join('')}</div></div></div>`);
}
function playClip(id,at=0,context=null,from=null){
 const m=allClips.find(m=>m.id==id);if(!m)return;
 const t=(m===featured||m===homeInterview)?chosen:(context||topics[m.topic]||chosen);
 const cue=Number(at)||0;
 show('player dark'+(m.id<=3||m.vertical?' vertical':''),`<div class="movieTop panelTitle"><h3 id="dialogTitle">${esc(m.title)}</h3>${dismiss}</div>
 <div class="videoBox"><video playsinline webkit-playsinline controls controlslist="nodownload" preload="metadata" poster="${esc(coverPath(m))}" aria-label="${esc(m.title)}"></video><span class="mediaWait clipWait" hidden role="status">正在载入影片…</span></div>
 <div class="videoNote"><div><p${(m===featured||m===homeInterview)?' class="featureNote"':''}>${esc(m.desc)}${m.id===29?' 片中涉及的专利时间以证书原件为准。':m.id===27?' 片中学员经历仅代表个人情况。':''}</p>
 <div class="seeker">${from?`<button data-group="gallery" data-key="${from}">${icon('arr','left')}回到照片</button>`:''}<button data-seek="0">${icon('play')}从头看</button>${(m.at||cue||words.find(w=>w.id===m.id))?`<button data-seek="${cue||m.at||words.find(w=>w.id===m.id).at}">${icon('moment')}${timecode(cue||m.at||words.find(w=>w.id===m.id).at)} 看亮点</button>`:''}</div></div>
 ${talk((m===featured||m===homeInterview)?'和'+(X.given||X.name)+'聊聊':t.cta,t,'gold')}</div>`);
 const v=$('video',panel);v.volume=.75;
 const hint=$('.clipWait',panel);
 let delay;
 const stopHint=()=>{clearTimeout(delay);hint.hidden=true};
 const waiting=()=>{stopHint();delay=setTimeout(()=>{if(v.isConnected&&!v.paused&&!v.error&&(v.seeking||v.readyState<3))hint.hidden=false},800)};
 for(const ev of ['waiting','seeking','loadstart'])v.addEventListener(ev,waiting);
 for(const ev of ['playing','canplay','pause','ended','error','emptied'])v.addEventListener(ev,stopHint);
 v.addEventListener('error',()=>{if(v.isConnected&&v.hasAttribute('src'))$('.videoNote p').textContent='影片暂时无法播放，请检查网络连接后重试。'},{once:true});
 v.addEventListener('loadedmetadata',()=>{if(cue&&v.isConnected)v.currentTime=Math.min(v.duration-.2,cue)},{once:true});
 if(m===homeInterview){
  const jump=$('.seeker [data-seek="49.32"]',panel);
  if(jump)jump.innerHTML=icon('moment')+'00:49 看书本注音';
 }
 if(m===featured){
  const marker=$('.seeker [data-seek]:last-child',panel);
  if(marker&&Number(marker.dataset.seek)>0){
   const cueAt=Number(marker.dataset.seek);
   marker.innerHTML=icon('moment')+timecode(cueAt)+' '+(cueAt>100?'端午龙舟':cueAt>50?'白鹤与绣品':'符号标音');
  }
 }
 v.src=mediaPath(m);v.play().catch(()=>{});
}
function photo(group,key){
 const set=catalog[group];if(!set)return;
 slide=set.findIndex(([k])=>k===key);if(slide<0)return;
 currentGallery=group;
 show('lightbox dark',`<div class="panelTitle"><div class="picLead"><span id="count"></span><h3 id="dialogTitle"></h3></div>${dismiss}</div>
 <div class="stage" tabindex="0" aria-label="图片，左右方向键翻页，点图片可放大"><div class="sheet"></div><span class="mediaWait picWait" role="status" hidden></span></div>
 <div class="picEnd"><div class="legendLine"><p id="legend" aria-live="polite"></p><button id="fromPhoto" hidden class="textLink"></button></div><div class="toolbar">
 <button class="iconBtn" aria-label="上一张" data-step="-1">${icon('arr','left')}</button>
 <button class="iconBtn" data-zoom="-" aria-label="缩小">−</button><button aria-label="适应屏幕" data-zoom="0">适应</button>
 <button class="iconBtn" data-zoom="+" aria-label="放大">＋</button>
 <button class="iconBtn" aria-label="下一张" data-step="1">${icon('arr')}</button>
 </div></div>`);
 showSlide(0);const stage=$('.stage');
 let start,wasDrag=false;
 stage.addEventListener('touchstart',e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;wasDrag=false},{passive:true});
 stage.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length||magnify!==1||window.visualViewport?.scale>1.1)return;
 const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.4){wasDrag=true;showSlide(dx<0?1:-1)}start=null},{passive:true});
 stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;wasDrag=false;
 start=[e.clientX,e.clientY,stage.scrollLeft,stage.scrollTop];if(magnify>1)stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!start||magnify===1)return;
 const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.hypot(dx,dy)>5)wasDrag=true;stage.scrollTo(start[2]-dx,start[3]-dy)});
 stage.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')start=null});
 stage.addEventListener('click',e=>{if(!wasDrag)scalePicture(magnify>1?'0':'+',e.clientX,e.clientY);wasDrag=false});
}
function showSlide(change){
 const set=catalog[currentGallery];slide=(slide+change+set.length)%set.length;
 const [k,name,desc]=set[slide],sheet=$('.sheet'),badge=$('.picWait');
 const previous=$('#lightPic',sheet);
 if(previous){previous.onload=previous.onerror=null;previous.removeAttribute('src')}
 const small=new Image(),pic=new Image();
 small.alt='';small.draggable=false;small.className='previewLayer';small.setAttribute('aria-hidden','true');
 pic.id='lightPic';pic.draggable=false;pic.style.opacity='0';pic.decoding='async';
 badge.hidden=true;badge.textContent='正在载入高清图…';
 const wait=setTimeout(()=>{if(pic.isConnected&&!pic.complete)badge.hidden=false},700);
 pic.onload=()=>{
  clearTimeout(wait);if(!pic.isConnected)return;
  pic.style.opacity='1';small.remove();badge.hidden=true;
 };
 pic.onerror=()=>{
  clearTimeout(wait);if(!pic.isConnected)return;
  badge.textContent='高清图未载入，点此重试';badge.hidden=false;
  badge.setAttribute('role','button');badge.tabIndex=0;badge.classList.add('retry');
  badge.onclick=e=>{e.stopPropagation();showSlide(0)};
  badge.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();showSlide(0)}};
 };
 badge.classList.remove('retry');badge.setAttribute('role','status');badge.removeAttribute('tabindex');badge.onclick=badge.onkeydown=null;
 sheet.replaceChildren(small,pic);small.src=thumb(k);
 $('#dialogTitle').textContent=name;$('#legend').textContent=desc.replace('宣传册第','宣传册文件第');
 $('#count').textContent=d2(slide+1)+' / '+d2(set.length);pic.alt=name;
 const clip= /^(?:shot|evt)(\d+)-(\d+)$/.exec(k)||({event7:['',7,72],event6:['',6,20],event10:['',10,41]})[k], back=$('#fromPhoto');
 back.hidden=!clip;
 if(clip){back.dataset.play=clip[1];back.dataset.at=clip[2];back.dataset.from=k;back.innerHTML=icon('play')+'看这一段 · '+timecode(+clip[2])}
 pic.src=pathFor(k);scalePicture('0');
 for(const b of $$('[data-step]'))b.disabled=set.length<2;
}
function scalePicture(cmd,x,y){
 const stage=$('.stage'),sheet=$('.sheet');if(!stage)return;
 const w=stage.clientWidth,h=stage.clientHeight,box=stage.getBoundingClientRect();
 const cx=x==null?w/2:x-box.left,cy=y==null?h/2:y-box.top;
 const next=cmd==='0'?1:Math.max(1,Math.min(5,magnify*(cmd==='+'?2:.5)));
 const left=(stage.scrollLeft+cx)*next/magnify-cx,top=(stage.scrollTop+cy)*next/magnify-cy;
 sheet.style.width=sheet.style.height=next*100+'%';magnify=next;stage.classList.toggle('enlarged',next>1);
 stage.scrollTo(next===1?0:left,next===1?0:top);
 $('[data-zoom="-"]').disabled=next<=1;$('[data-zoom="+"]').disabled=next>=5;
 $('[data-zoom="0"]').textContent=next===1?'适应':next+'× 还原';
}
function sharePanel(){
 if(!posterPath)return;
 const wx=/MicroMessenger/i.test(navigator.userAgent);
 const data={title:X.name+' · '+X.role,text:'跟'+X.given+'走进九个符号，看看课堂和门店，试着读一个新单词。',url:X.publicBase};
 const native=!wx && window.isSecureContext && typeof navigator.share==='function' && (!navigator.canShare||navigator.canShare(data));
 const label=given+'微信分享名片.jpg';
 const allowFile=native&&typeof navigator.canShare==='function'&&typeof File==='function'&&/^https?:$/.test(location.protocol);
 const hint=wx?'发图片，长按名片选择转发或保存。发网页，点微信右上角「…」再选「发送给朋友」。':'把这张图发给朋友，长按图中二维码就能打开主页。';
 show('shareDialog',`<div class="paperPad">
 <div class="panelTitle"><h3 id="dialogTitle">分享${given}的主页</h3>${dismiss}</div>
 <img class="shareImage" src="${esc(posterPath)}" width="1080" height="1520" alt="${given}的分享名片，长按图中二维码打开个人主页">
 <p class="shareTip" role="status">${hint}</p>
 <div class="sendActions">
 ${allowFile?`<button type="button" class="button navy" data-send-photo hidden>${shareIcon}分享图片</button>`:''}
 ${wx?`<a class="button navy" href="${esc(posterPath)}" target="_blank" rel="noopener">查看原图${icon('zoom')}</a>`:`<a class="button navy" href="${esc(posterPath)}" download="${label}">${saveIcon}保存分享图</a>`}
 ${native?`<button type="button" class="button border" data-native-share>${shareIcon}分享网页</button>`:`<button type="button" class="button border" data-close>浏览主页${icon('arr')}</button>`}
 </div></div>`);
 const hintNode=$('.shareTip',panel),img=$('.shareImage',panel);
 img.addEventListener('error',()=>{hintNode.textContent='图片加载失败，请稍后重试。也可在微信内打开主页，点右上角「…」发送给朋友。'},{once:true});
 if(allowFile){
  const send=$('[data-send-photo]',panel),save=$('[download]',panel);
  img.decode().then(async()=>{
   if(!send.isConnected)return;
   const response=await fetch(img.currentSrc||img.src,{mode:'same-origin',credentials:'omit',cache:'force-cache'});
   if(!response.ok||response.redirected)return;
   const blob=await response.blob();
   if(blob.type!=='image/jpeg'||!blob.size||blob.size>4*1024*1024)return;
   const file={files:[new File([blob],label,{type:blob.type})]};
   if(!send.isConnected||!navigator.canShare(file))return;
   send.onclick=async()=>{
    try{await navigator.share(file)}catch(e){if(e.name!=='AbortError')hintNode.textContent='系统未能分享图片，请点“保存图片”，再去微信选择这张名片。'}
   };
   send.hidden=false;save.className='button border';save.innerHTML=saveIcon+'保存图片';
   send.parentElement.classList.add('canSendImage');
  }).catch(()=>{});
 }
 if(native)$('[data-native-share]',panel).onclick=async()=>{
  try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')hintNode.textContent='此浏览器暂时无法分享网页。请保存上方名片，用微信发给朋友。'}
 };
}
function normalizeEntry(){
 try{
  const normal=new URL(location.href);
  normal.searchParams.delete('share');normal.searchParams.delete('card');
  history.replaceState(null,'',normal.href);
 }catch{}
}

let scannedCard=false,qrBack=null;
function enlargeContact(){
 const fromTalk=panel.open&&panel.classList.contains('contactBox');
 const {qr}=contactInfo;if(!qr)return;
 if(fromTalk){
  const question=$('.chatQ [aria-pressed="true"]',panel);
  qrBack={subject:topicFor(question.dataset.subject),index:Number(question.dataset.question),scroll:panel.scrollTop};
 }else qrBack=null;
 show('contactZoom',`<div class="paperPad"><div class="panelTitle"><h3 id="dialogTitle">${given}的微信二维码</h3>${dismiss}</div>
 <div class="focusCard"><div class="largeQr"><img alt="${given}的微信二维码" src="${esc(qr)}"></div>
 <b>微信扫一扫，添加${given}为好友</b><p>在微信里长按上方二维码，即可识别。</p>
 <div class="qrActions"><a class="button border" href="${esc(qr)}" download="${given}-微信二维码.png">保存二维码</a>
 <button type="button" class="button navy" ${fromTalk?'data-close':'data-talk="current"'}>${fromTalk?'返回咨询':'直接咨询'}${icon('arr')}</button></div></div></div>`);
}
function promptBox(t,idx=t.pick,focus=false){
 const id=t.id+'-'+idx,info=contactInfo;
 const content=savedMessages.get(id)??t.questions[idx][2];
 const hint=info.wechat||info.qr?'复制后，在微信对话里粘贴并发送。':'复制后，回到原来的微信对话，粘贴发给我。';
 show('contactBox'+(info.has?' hasCard':''),`<div class="paperPad">
 <div class="panelTitle"><h3 id="dialogTitle">${scannedCard?given+'的咨询名片':'联系'+given}</h3>${dismiss}</div>
 ${identityCard(true)}
 <div class="chatTopics">${topics.map(v=>`<button data-want="${v.id}" aria-pressed="${t===v}">${v.short}</button>`).join('')}</div>
 <div class="chatQ">${t.questions.map(([q],i)=>`<button data-question="${i}" data-subject="${t.id}" aria-pressed="${idx===i}">${icon('tick')}${q}</button>`).join('')}</div>
 <label for="message">给${given}的第一句话 <small>可以改成自己的话</small></label>
 <textarea rows="2" id="message" maxlength="600">${esc(content)}</textarea>
 <div class="contactActions${scannedCard?' isDirect':''}"><button class="button navy" id="copyMessage">${icon('copy')}${scannedCard?'复制咨询语':'复制这句话'}</button>${info.phone?`<a class="button border" href="tel:${info.phone.replace(/[ -]/g,'')}">${cardPhone}拨打电话</a>`:''}${scannedCard?`<button class="button border" data-close>浏览主页${icon('arr')}</button>`:''}</div>
 <p class="contactHint" role="status">${hint}</p>
 </div>`);
 const input=$('#message');
 input.addEventListener('input',()=>{savedMessages.set(id,input.value);$('#copyMessage').disabled=!input.value.trim()});
 $('#copyMessage').disabled=!input.value.trim();
 $('#copyMessage').onclick=()=>copyTo(input.value.trim(),input,'这句话已复制。请回到微信对话里粘贴发送。');
 if(info.wechat)$('#copyAccount').onclick=()=>copyTo(info.wechat,null,'微信号已复制。请在微信里搜索添加。');
 if(focus)$('[data-question][aria-pressed=true]').focus({preventScroll:true});
}

async function copyTo(value,src,message){
 const tip=panel.open?$('.contactHint',panel):$('.cardFeedback');let done=false;
 if(!value)return;
 try{await navigator.clipboard.writeText(value);done=true}catch{}
 if(!done){
  const fallback=src||document.createElement('textarea');
  if(!src){if(!tip)return;tip.parentElement.querySelector('.accountManual')?.remove();fallback.className='accountManual';fallback.value=value;fallback.readOnly=true;fallback.setAttribute('aria-label','长按复制微信号');tip.before(fallback)}
  fallback.focus();fallback.select();fallback.setSelectionRange(0,value.length);
  try{done=document.execCommand('copy')}catch{}
  if(done&&!src)fallback.remove();
 }
 if(tip)tip.textContent=done?message:'请长按选中文字复制，回到微信对话粘贴发送。';
}
document.addEventListener('click',event=>{
 const el=event.target.closest('button, a');if(!el)return;
 const d=el.dataset;
 if(el.matches('a[href^="#"]')&&panel.open)hide();
 if('close' in d)hide();
 else if('menu' in d)menu();
 else if('sources' in d)leaderSources();
 else if('share' in d)sharePanel();
 else if('cardQr' in d)enlargeContact();
 else if('wecopy' in d)copyTo(contactInfo.wechat,null,'微信号已复制。请在微信里搜索添加。');
 else if(d.route){if(panel.open)hide();selectPath(topicFor(d.route),true)}
 else if(d.play){const t=el.closest('#pathPanel,#heroLinks')?chosen:null;playClip(+d.play,+d.at||0,t,d.from)}
 else if('seek' in d){const v=$('video',panel);if(v){v.currentTime=+d.seek;v.play().catch(()=>{})}}
 else if(d.group)photo(d.group,d.key);
 else if(d.zoom)scalePicture(d.zoom);
 else if(d.step)showSlide(+d.step);
 else if(d.talk)promptBox(topicFor(d.talk),'index' in d?+d.index:chosen.pick);
 else if(d.want)promptBox(topicFor(d.want));
 else if('question' in d)promptBox(topicFor(d.subject),+d.question,true);
});
document.addEventListener('keydown',e=>{
 if(!panel.open)return;
 if(e.key==='Escape'){e.preventDefault();hide();return}
 if(panel.classList.contains('lightbox')){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showSlide(e.key==='ArrowRight'?1:-1)}
  if(['+','-','=','0'].includes(e.key)&&!(e.ctrlKey||e.metaKey)){e.preventDefault();scalePicture(e.key==='='?'+':e.key)}
 }
});
if(location.hash&&!firstPerson){const hash=document.getElementById(location.hash.slice(1));if(hash)requestAnimationFrame(()=>hash.scrollIntoView({behavior:'instant'}))}
watch();


if(contactInfo.has&&query.searchParams.get('card')==='1'&&!location.hash){
 normalizeEntry();
 scannedCard=true;
 promptBox(chosen);
}else if(posterPath&&query.searchParams.get('share')==='1'&&!location.hash){
 normalizeEntry();
 sharePanel();
}
if(homeInterview){
 const root=$('#home'),photo=$('#introPhoto'),film=$('#introFilm'),slot=$('.introVisual',film);
 const tabs=$$('[data-intro]',root),hold=$('.introPause',root);
 const times=[3000,4350],saveData=!!navigator.connection?.saveData;
 let current=query.searchParams.get('slide')==='film'?1:0,playing=!lessMotion.matches;
 let visible=false,waiting=0,preview=null,pressing=false,held=false,swipe=null,blockClickUntil=0;
 const clear=()=>{clearTimeout(waiting);waiting=0;root.classList.remove('introTimed')};
 const available=()=>visible&&!document.hidden&&!panel.open;
 const stopPreview=detach=>{
  if(!preview)return;
  preview.pause();
  if(detach){preview.remove();slot.classList.remove('inMotion')}
 };
 function startPreview(){
  if(saveData||!current||!available()||!playing)return;
  if(!preview){
   const v=preview=document.createElement('video');
   v.className='introPreview';v.muted=true;v.defaultMuted=true;v.playsInline=true;v.disablePictureInPicture=true;
   v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
   v.setAttribute('aria-hidden','true');v.setAttribute('tabindex','-1');
   v.addEventListener('playing',()=>{if(v.isConnected&&current&&available()&&playing)slot.classList.add('inMotion')});
   v.addEventListener('error',()=>slot.classList.remove('inMotion'));
   v.src=homeInterview.preview;
  }
  if(!preview.isConnected){slot.append(preview);if(preview.readyState>0)preview.currentTime=0}
  if(preview.ended)preview.currentTime=0;
  if(preview.paused)preview.play()?.catch(()=>{if(preview.paused)slot.classList.remove('inMotion')});
 }
 function sync(){
  clear();
  if(!current||!available())stopPreview(true);
  else if(playing)startPreview();else stopPreview(false);
  if(!available()||!playing||pressing||held)return;
  root.style.setProperty('--introSpan',times[current]+'ms');
  void root.offsetWidth;
  root.classList.add('introTimed');
  waiting=setTimeout(()=>{if(available()&&playing&&!pressing&&!held)display(1-current)},times[current]);
 }
 function display(n){
  current=n;root.dataset.frame=String(n);
  [photo,film].forEach((item,i)=>{
   item.toggleAttribute('inert',n!==i);
   item.setAttribute('aria-hidden',String(n!==i));
   tabs[i].setAttribute('aria-pressed',String(n===i));
  });
  sync();
 }
 function changePlay(active){
  playing=active;hold.classList.toggle('isStopped',!active);
  hold.title=active?'暂停轮播':'继续轮播';hold.setAttribute('aria-label',hold.title);
  sync();
 }
 tabs.forEach((el,i)=>el.addEventListener('click',()=>display(i)));
 hold.addEventListener('click',()=>changePlay(!playing));
 root.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();tabs[1-current].focus({preventScroll:true});display(1-current);
 });
 root.addEventListener('focusin',e=>{
  held=!e.target.closest('.introFoot')&&e.target.matches(':focus-visible');if(held)clear()
 });
 root.addEventListener('focusout',()=>{if(held){held=false;sync()}});
 root.addEventListener('pointerdown',()=>{pressing=true;clear()},{passive:true});
 const release=()=>{if(pressing){pressing=false;sync()}};
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,release,{passive:true});
 root.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
  if(swipe){pressing=true;clear()}
 },{passive:true});
 root.addEventListener('touchend',e=>{
  if(swipe&&e.changedTouches[0]){
   const t=e.changedTouches[0],dx=t.clientX-swipe[0],dy=t.clientY-swipe[1];
   if(Math.abs(dx)>43&&Math.abs(dx)>Math.abs(dy)*1.6){blockClickUntil=performance.now()+390;display(1-current)}
  }
  swipe=null;release()
 },{passive:true});
 root.addEventListener('touchcancel',()=>{swipe=null;release()},{passive:true});
 root.addEventListener('click',e=>{if(e.detail&&performance.now()<blockClickUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 const setVisible=yes=>{if(yes!==visible){visible=yes;sync()}};
 if('IntersectionObserver' in window){
  new IntersectionObserver(items=>setVisible(items[0].intersectionRatio>=.2),{threshold:[0,.2]}).observe(root)
 }else{
  const check=()=>{const r=root.getBoundingClientRect();setVisible(r.bottom>r.height*.2&&r.top<innerHeight)};
  window.addEventListener('scroll',check,{passive:true});check();
 }
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{clear();stopPreview(true)});
 window.addEventListener('pageshow',sync);
 new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['open']});
 lessMotion.addEventListener?.('change',e=>changePlay(!e.matches));
 document.addEventListener('WeixinJSBridgeReady',startPreview,{once:true});
 display(current);changePlay(playing);
}
