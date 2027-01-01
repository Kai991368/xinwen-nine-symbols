'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const X=window.person, sample=X.sample===true;
const who=esc(X.name), given=esc(X.given||X.name), role=esc(X.role), d2=n=>String(n).padStart(2,'0');
const icon=(s,cl='')=>`<svg aria-hidden="true" class="${cl}"><use href="#${s}"></use></svg>`;
const pathFor=k=>/^book|^team|^page/.test(k)?'v2/'+k+'.webp':/^shot|^cert(13|14|20|21|23)$/.test(k)?'v2/'+k+'.jpg':/^word|^p\d/.test(k)?'media/'+k+'.png':'media/'+k+'.jpg';
const thumb=k=>'v2/small/'+k+'.webp';
const img=(k,name,attr='')=>`<img loading="lazy" decoding="async" src="${thumb(k)}" alt="${esc(name)}" ${attr}>`;
const movie=id=>movies.find(m=>m.id==id);
const customFirst=Array.isArray(X.films)?X.films.slice(0,3):[];
const originalStory=sample&&customFirst.length===0;
if(!sample)document.documentElement.classList.add("individual");
if(!sample&&!X.reading)document.documentElement.classList.add("singlePhoto");
if((X.given||X.name).length>3)document.documentElement.classList.add("longName");
const storyItems=originalStory?movies.filter(m=>m.id<=3):customFirst.map((m,i)=>({...m,id:201+i,at:0,topic:m.topic??0}));

const mediaPath=m=>m.src||(m.id<=3?'media/story'+m.id+'.mp4':[5,9,101,104].includes(m.id)?'v2/v'+m.id+'.mp4':'media/v'+m.id+'.mp4');
const coverPath=m=>m.image||thumb(m.poster);
const timecode=s=>d2(Math.floor(s/60))+':'+d2(Math.floor(s%60));
const featured=sample&&X.featureFilm&&X.featureFilm.id===105?X.featureFilm:null;
const homeInterview=sample&&X.homeFilm?.id===106?X.homeFilm:null;
const allClips=[...storyItems,...(homeInterview?[homeInterview]:[]),...(featured?[featured]:[]),...movies.filter(m=>m.id>3)];
const featureReel=featured?`<article class="featureReel" id="voice" aria-labelledby="featureTitle">
<button type="button" class="screen filmCover" aria-label="从头播放《${esc(featured.title)}》" data-play="${featured.id}" aria-haspopup="dialog">
<img src="${esc(featured.image)}" width="1024" height="576" alt="${esc(featured.title)}" loading="lazy" decoding="async">
<span class="cinemaPlay">${icon('play')}</span><time>${featured.time}</time></button>
<div class="reelCopy"><div class="featureBy">九个符号形象片<i></i>馨文出镜 · AI 创作</div>
<h3 id="featureTitle">${esc(featured.title)}</h3>
<p>一支话筒，能把讲台上的声音送到最后一排。我们想做的，是让最后一排的声音也能被世界听见。</p>
<div class="voiceChapters" aria-label="从指定片段开始观看">
${[[27.4,'读一读 love 和 China'],[57.28,'绘本里的白鹤，妈妈的绣品'],[111.24,'端午，家门前的龙舟']].map(([sec,word])=>`<button type="button" class="${sec===featured.at?'highlight ':''}voiceCue" aria-label="从${timecode(sec)}开始看，${word}" data-play="${featured.id}" data-at="${sec}">${icon('play')}<time>${timecode(sec)}</time><span>${word}</span></button>`).join('')}
</div></div>
</article>`:'';

const query=new URL(location.href), firstPerson=topics.find(t=>t.id===location.hash.slice(1)||t.id===query.searchParams.get('for'));
let chosen=firstPerson||topics[0], currentPath=chosen.id, picked=chosen.pick;
const talk=(text,t=chosen,cl='gold',q=t.pick)=>`<button class="button ${cl}" data-talk="${t.id}" data-index="${q}">${icon('chat')}${esc(text)}</button>`;
const play=(id,title,at=0,cl='textLink')=>`<button class="${cl}" data-play="${id}" data-at="${at}">${icon('play')}${esc(title)}</button>`;
const link=(id,text)=>`<a class="textLink" href="#${id}">${text}${icon('arr')}</a>`;
const ribbon=(n,t)=>`<div class="kicker"><span>${d2(!storyItems.length&&n>9?n-1:n)}</span><i></i>${t}</div>`;
const heading=(n,t,h,p='')=>`<div class="section-head"><div>${ribbon(n,t)}<h2>${h}</h2></div>${p?`<p>${p}</p>`:''}</div>`;
const catalog={
 topics:topics.map(t=>[t.id,t.short]), words:words.map(w=>['word'+w.id,w.title+' · '+w.rule,w.text]),
 device:device.slice(), pages:pages.slice(), company:[['p5-1','长沙 · 湘江畔','企业宣传册中的长沙城市景观。'],['p5-0','湖南数播科技有限公司','企业宣传册中的公司前台。'],['p6-0','企业证书陈列','查看资质一栏，可单独读证书及附页。']],
 method:[['page23-3','archaeology · 考古学','来自企业宣传册，试着从左到右，跟着拆分的几个部分连起来读。'],['book23','长词怎样分段','企业宣传册 · 原始版面。']],
 pad:[['page10-2','九个符号双语学习系统','企业宣传册中的产品示意，设备和功能以实际使用版本为准。']],
 honors:honors.flatMap(([k,title,sub,desc])=>[[k,title+' · '+sub,desc],...(k==='cert11'?[['cert13','科技型中小企业 · 入库证明','2025 年，同一事项的证明材料。']]:k==='cert21'?[['cert20','增值电信业务经营许可证 · 附页','和前一页正本一起查阅业务范围。']]:[])])
};
if(featured) catalog.company.push(catalog.company.shift());
const sceneOrder=[5,6,4,7,0,1,2,3];
const galleryPhotos=sceneOrder.map(i=>photoStories[i]).flatMap(([label,heading,desc,source,ix,imgs])=>imgs.map(([k,name])=>[k,name,label+' · '+source]));
catalog.gallery=galleryPhotos;
const zoom=(group,key,name,cl='',label='',extra='')=>`<button class="zoom ${cl}" data-group="${group}" data-key="${key}" aria-label="放大查看${esc(name)}">${img(key,name,extra)}${label?`<span class="picTitle">${label}</span>`:''}<i>${icon('zoom')}</i></button>`;
const chapters=[['home','认识'+given],['brand','公司实力'],['events','大型活动'],['honors','证书资质'],['history','核心团队'],['start','体验与合作'],['gallery','现场相册'],['product','产品体验'],['read','拼读方法'],...(storyItems.length?[['story','个人短片']]:[]),['film','品牌影像'],['book','企业画册'],['faq','常见问题'],['connect','与我联系']];
const chosenItems=['home','brand','events','honors','history','start','gallery','film'];
const topicFor=x=>topics.find(t=>t.id===x)||chosen;
const heroIntro=t=>t?`<strong>${t.hook}</strong><br>${t.invite}`:`翻开孩子的英语书，找到那个让他停下来的词。<br>我们就从这个词，开始认识九个符号。`;
function heroPlay(t){
 const order=!t?0:t.id==='family'?1:2;
 const mid=originalStory?(t||topics[0]).first:storyItems.length?(storyItems[order]||storyItems[0]).id:(t||topics[0]).deep;
 const label=originalStory?(t?t.action:'看'+X.given+'讲故事'):storyItems.length?(!t?'认识'+(X.given||X.name):order===1?'看产品短片':'看合作短片'):'看产品与现场';
 return play(mid,label,0,'button gold');
}
const indexIcon=id=>{
 const draw={
  events:'M3 21h26M5 21v-14c7-3 15-3 22 0v14M10 10h12v7H10zM4 26h4m4 0h3m3 0h3m3 0h4M16 6v-3',
  honors:'M24 19h3V5H5v18h9M9 10h14M9 14h6M9 18h3M17 19a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0m1 3-1 6 4.5-2.5L26 28l-1-6',
  gallery:'M3 6h22v17H3zM7 27h22V10M3 20l7-7 5 5 4-4 6 6M17 11a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  film:'M3 6h26v20H3zM8 6v20M24 6v20M3 11h5m-5 5h5m-5 5h5m16 0h5m-5-5h5m-5-5h5M14 12v8l6-4z'
 };
 return `<svg class="dirIcon" viewBox="0 0 32 32" aria-hidden="true"><path d="${draw[id]}"/></svg>`
};
const signatureMark=`<svg class="signatureMark" viewBox="0 0 44 14" aria-hidden="true"><path d="M1 7h26m8-5 5 5-5 5-5-5z"/><circle cx="35" cy="7" r="1.1"/></svg>`;
const fineLines=`<svg class="fineLines" viewBox="0 0 1120 100" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:6},(_,i)=>`<path d="M-10 ${43+i*7}C240 ${-46+i*16} 501 ${163-i*5} 801 ${73+i*4}S1060 ${6+i*11} 1130 ${7+i*13}"/>`).join('')}</svg>`;

const posterPath=sample&&X.sharePoster==='v2/share-card.jpg'&&/^https:\/\/[^/?#]+\//.test(X.publicBase||'')?X.sharePoster:'';
const shareIcon=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18.5c1.2-6.6 3.9-10.3 10-10.3V4l7 7-7 7v-4.3c-4.2 0-7.3 1.5-10 4.8Z"/></svg>`;
const saveIcon=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>`;
const heroCarousel=homeInterview?`
<div id="introFilm" class="introFilm" role="group" aria-roledescription="轮播页" aria-label="第 2 页，共 2 页" aria-hidden="true" inert>
  <button type="button" class="watchIntro" data-play="${homeInterview.id}" aria-haspopup="dialog" aria-label="从头播放《${esc(homeInterview.title)}》，1分46秒">
    <span class="introVisual" aria-hidden="true"><img class="introStill" src="${esc(homeInterview.still)}" width="1280" height="592" decoding="async" fetchpriority="low" alt=""></span>
    <span class="introScript wrap">
      <span class="kicker">${signatureMark}${given}自述<span class="aiCredit">AI 创作</span></span>
      <span class="introTitle">我为什么选择<br><em>九个符号</em></span>
      <span class="introLine">“妈妈，这个单词怎么读啊？”<br>我想帮的，就是听到这句话就犯难的爸妈。</span>
      <span class="button gold">${icon('play')}播放完整影片<time>${esc(homeInterview.time)}</time></span>
    </span>
  </button>
</div>
<div class="introFoot wrap">
  <div class="introTabs" role="group" aria-label="切换首页内容">
    <button type="button" data-intro="0" aria-controls="introPhoto" aria-pressed="true"><span>认识${given}</span><i aria-hidden="true"></i></button>
    <button type="button" data-intro="1" aria-controls="introFilm" aria-pressed="false"><span>${icon('play')}${esc(homeInterview.title)}</span><i aria-hidden="true"></i></button>
    <button type="button" class="introPause" aria-label="暂停轮播" title="暂停轮播"><span aria-hidden="true"></span></button>
  </div>
</div>`:'';
const interviewCard=homeInterview?`
<article id="why" class="interviewCard" aria-labelledby="whyLabel">
<button class="screen filmCover" type="button" data-play="${homeInterview.id}" aria-haspopup="dialog" aria-label="播放《${esc(homeInterview.title)}》">
  <img loading="lazy" decoding="async" width="1152" height="648" src="${esc(homeInterview.image)}" alt="${esc(homeInterview.title)}">
  <span class="cinemaPlay">${icon('play')}</span><time>${esc(homeInterview.time)}</time>
</button>
<div><div class="featureBy">${given}自述<i></i>AI 创作</div>
<h3 id="whyLabel">${esc(homeInterview.title)}</h3>
<p>如果爸妈也不会读这个单词，孩子能不能先自己试着读下去？</p>
<button type="button" class="highlight whyChapter" data-play="${homeInterview.id}" data-at="${homeInterview.at}">${icon('play')}<time>${timecode(homeInterview.at)}</time>看课本怎样标注读音</button></div>
</article>`:'';

const shareEntry=header=>posterPath?`<button type="button" class="${header?'shareTop':'shareEnd'}" data-share aria-label="分享${given}的主页" aria-haspopup="dialog">${shareIcon}<span>${header?'分享':'分享名片'}</span></button>`:'';

const hero=`<header id="bar"><div class="wrap top">
<a href="#home" class="logo" aria-label="九个符号，回到首页"><img src="media/logo.png" alt="九个符号 Nine Symbols"></a>
<nav aria-label="主要栏目">${chapters.filter(([id])=>chosenItems.includes(id)).map(([id,t])=>`<a href="#${id}">${t}</a>`).join('')}</nav>
<button data-talk="current" class="mini">${icon('chat')}联系${given}</button>
${shareEntry(true)}
<button data-menu class="menu" aria-label="全部栏目" aria-haspopup="dialog">${icon('dots')}</button>
</div><div class="progress"></div></header>
<main>
<section id="home" class="dark${homeInterview?' hasIntro':''}"${homeInterview?' aria-label="认识馨文与个人短片" aria-roledescription="轮播"':''}>
<img class="portrait" fetchpriority="high" src="${esc(X.portrait)}" alt="${given}的个人形象${sample?'，AI 辅助创作':''}">
${fineLines}<div class="wrap hero"${homeInterview?' id="introPhoto" role="group" aria-roledescription="轮播页" aria-label="第 1 页，共 2 页"':''}>
<div class="kicker">${signatureMark}${role}</div>
<h1><span>你好，我是</span><em>${given}</em></h1>
<div class="slogan">让英语像汉语拼音一样简单</div>
<p id="heroIntro">${heroIntro(firstPerson)}</p>
<div id="heroLinks" class="actions">${heroPlay(firstPerson)}<a href="#${firstPerson?'start':'brand'}" class="button outline">${firstPerson?firstPerson.short:'走进九个符号'}${icon('arr')}</a></div>
</div>${heroCarousel}</section>
<div class="directory"><div class="wrap fast">
${[['events',4,'部','大会影像'],['honors',honors.length,'组','证书资质'],['gallery',galleryPhotos.length,'张','现场相册'],['film',allClips.length,'部','全部影像']].map(([id,n,u,name])=>`<a href="#${id}">${indexIcon(id)}<span class="stat"><b>${n}</b> ${u}</span><span>${name}</span>${icon('arr','statArrow')}</a>`).join('')}
</div></div>`;
const picks={
 family:[['device','page14-4','拍下自己的课本'],['gallery','shot100-98','看看桌边的指导'],['pages','book36','选两个词试读']],
 career:[['gallery','p34-9','看体验店前厅'],['gallery','shot5-76','看伙伴围桌交流'],['honors','p6-0','核对发明专利']],
 school:[['gallery','p26-4','新蔡县育才中学'],['pages','book22','看九组例词'],['pages','book24','从一个词到一句话']],
 partner:[['gallery','p34-4','看看阅读空间'],['gallery','shot100-78','看展馆里的活动'],['gallery','shot8-89','看孩子们登台']]
};
function pathDetails(t){
 const m=movie(t.deep);
 return `<div class="pathLead">
 <div><div class="overline">${t.short}　/　${t.cap}</div><h3>${t.headline}</h3><p>${t.copy}</p></div>
 <button class="moment" data-play="${m.id}" data-at="${m.at}">${img(m.poster,m.title)}<span>${icon('play')}<b>${m.title}</b><small>从 ${timecode(m.at)} 看起</small></span></button>
 </div>
 <div class="pathProof">${picks[t.id].map(([g,k,n])=>`<button data-group="${g}" data-key="${k}">${img(k,n)}<span>${n}${icon('zoom')}</span></button>`).join('')}</div>
 <ol class="steps">${t.steps.map(([b,s],i)=>`<li><i>${d2(i+1)}</i><div><h4>${b}</h4><p>${s}</p></div></li>`).join('')}</ol>
 <div class="response"><p>${t.ask}</p><div class="actions">${link(t.dest,t.label)}${talk(t.cta,t,'navy')}</div></div>`;
}
const paths=`<section id="start" class="wrap section">
${heading(5,'体验与合作','你想先聊哪件事？','选一个你关心的话题。我为你挑了一段影像，也写下了我们可以一起做的第一件事。')}
<div class="choices laterArt">${topics.map((t,i)=>`<button class="choice c${i}" data-route="${t.id}" aria-pressed="${t===chosen}" aria-controls="pathPanel"><span class="art"></span><span class="choiceLabel"><small>${t.short}</small><b>${t.title}</b><span>${t.sub}</span></span><i>${icon('arr')}</i></button>`).join('')}</div>
<div id="pathPanel" tabindex="-1">${pathDetails(chosen)}</div></section>`;
const method=`<section class="tint" id="read"><div class="wrap section">
${heading(8,'三条拼读线索','读一个词，先看哪里？','九个符号把读音提示放在英文字母旁边。遇到标注过的单词，先找元音，再看重音，切开音节，最后连起来拼。')}
<div class="wordGrid">${words.map(w=>`<article class="word"><div>${zoom('words','word'+w.id,w.title,'wordImage')}</div><div>
<div class="overline">${w.rule}</div><h3 lang="en">${w.title}</h3><h4>${w.name}</h4><p>${w.text}</p>
${originalStory?play(w.id,'看故事里的例子 · '+w.sec,w.at):link('book','看画册里的词卡')}</div></article>`).join('')}</div>
<div class="hardWord dark">${zoom('method','page23-3','长词拆分','hardImage')}<div><div class="kicker"><i></i> 换一个长词试试</div><h3 lang="en">archaeology <small>考古学</small></h3><p>十一个字母挤在一起，容易不知道从哪里开口。看看图里分开的几段，先读熟悉的部分，再往前、往后连。</p><button class="textLink" data-group="pages" data-key="book23">${icon('page')}放大看长词拆分原页</button></div></div>
</div></section>`;


const product=`<section class="section wrap" id="product">
${heading(7,'产品体验','把课本放进镜头里','早上在学校刚学了一页，晚上回家怎样自己再读一遍？从拍下这一页，到听一个发音、练一段课文，顺着屏幕往下看。')}
<div class="productSpot">
 ${zoom('pad','page10-2','九个符号学习系统','pad')}
 <div class="productText"><div class="overline">SEE 手机应用　/　双语学习平板</div>
 <h3>从一个生词，读回一篇课文</h3>
 <p>拿起手机，可以先了解书本注音、拍照翻译和 AI 答疑。想把预习和朗读放在同一台设备上，再看看搭载双语学习系统的平板和家长管理功能。</p>
 <div class="actions">${play(30,'看合作应用演示',46,'button navy')}${play(31,'看看平板',49)}</div>
 </div></div>
<p class="source">实际界面、设备、课程、费用和可用功能，请按具体使用版本核对。</p>
<div class="linehead"><div><div class="overline">六个学习模块</div><h3>每天练习，能用到什么？</h3></div><span>从练发音到读文章</span></div>
<div class="modules">${[['发音系统','从符号和辅音开始，听一听发音的差别。'],['单词通关','练一个词，停下来再听一遍。'],['文章进阶','换到上下文里，尝试自己连起来读。'],['名师课堂','配合学期进度，接着读课内外的材料。'],['书本注音','让读音提示出现在自己熟悉的教材上。'],['同声传译与 AI 辅助','从看懂一句话，试到听懂一段对话。']].map(([h,s],i)=>`<div><span>${d2(i+1)}</span><div><h4>${h}</h4><p>${s}</p></div></div>`).join('')}</div>
<div class="aiZone"><div class="overline">SEE 应用　/　八种 AI 辅助功能</div><h3>把今天遇到的难题，交给哪项功能？</h3>
<div class="useGrid">${[
['书上有个词读不准','书本注音','发音测评','看教材上的标记，跟着读。再听听哪一个音值得多练一次。'],
['整句话连起来看不懂','AI 翻译','AI 答疑','先对照整句意思，再问问那个熟悉的词在这里为什么换了意思。'],
['在路上遇见一块英文招牌','拍照翻译','识万物','看招牌上的文字，也能把镜头转向身边的物品，认识它的英文名。'],
['想开口，也想知道哪里错了','同声传译','作业批改','听一段双语对话，或从批改提示里挑一道题。没弄明白的地方再问老师。']
].map(([q,b,c,s])=>`<article><h4>${q}</h4><div><span>${b}</span><span>${c}</span></div><p>${s}</p></article>`).join('')}</div></div>
<div class="linehead screenTitle"><h3>看看屏幕里的十个场景</h3><span>点图片可放大</span></div>
<div class="screens">${device.map(([k,title,desc],i)=>`<article>${zoom('device',k,title)}<h4>${title}</h4><p>${desc}</p></article>`).join('')}</div>
<div class="bridge"><div><h4>家里已经有平板了，能先看手机上怎么用吗？</h4><p>告诉我正在用的设备和教材版本，我们先核对你最想用的那项功能。</p></div>${talk('问问设备与版本',topics[0],'border',2)}</div>
</section>`;
const personal=storyItems.length?`<section id="story" class="dark theater"><div class="section wrap">
${heading(9, given+'的放映室',originalStory?'三个故事，三次开口':'想跟你说的几件事',originalStory?'一位带着练习册来出题的妈妈，一声藏在作业本里的早安，还有一双等人回家的筷子。选一部，听听孩子为什么想读。':'从这些小片认识我。看完之后，也欢迎你跟我说说自己的故事。')}
<div class="posters">${storyItems.map((m,i)=>`<article>
<button data-play="${m.id}" class="poster" aria-label="播放${esc(m.title)}"><img loading="lazy" src="${esc(coverPath(m))}" alt="${esc(m.title)}封面"><i>${icon('play')}</i><time>${esc(m.time)}</time></button>
<div class="postText"><div class="kicker">${originalStory?['在体验店','在家里','在教室'][i]:'个人短片'}<i></i>${d2(i+1)}</div>
<h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p>${play(m.id,'播放短片 · '+m.time)}</div></article>`).join('')}</div>
${interviewCard}
<div class="filmnote"><span>${originalStory?'故事为情景演绎，含 AI 合成画面及声音。':''}</span>${link('film','继续看 15 部品牌影像')}</div>
</div></section>`:'';
const timeline=[['2018.09','提交发明专利申请','《一种语言学习的符号系统》'],['2023.03','数播科技在长沙成立','湖南数播科技有限公司'],['2023.04','第一代双语平板上线','AI 双语平板 1.0'],['2023.09','从平板走到手机','SEE APP 1.0 上线'],['2025.03','首届数播嘉年华','品牌与合作伙伴相聚长沙'],['2025.06','第二届全国合作伙伴峰会','暨 2.0 双语学习系统发布会'],['2025.08','九个符号内训营','伙伴培训活动'],['2026.01','SEE 见未来','英语注音 AI 工具发布会']];
const companyLead=featured?`<button type="button" id="companyFilm" class="companyFilm" data-play="${featured.id}" aria-haspopup="dialog" aria-label="播放九个符号形象片《${esc(featured.title)}》，${esc(featured.time)}">
 <img src="${esc(featured.image)}" alt="${esc(featured.title)}" width="1024" height="576" decoding="async" loading="lazy">
 <span class="cinemaPlay" aria-hidden="true">${icon('play')}</span>
 <span class="filmMeta">播放形象片<time>${esc(featured.time)}</time></span>
</button>`:zoom('company','p5-1','长沙湘江畔');
const brand=`<section id="brand" class="wrap section power">
<div class="corporate${featured?' withCompanyFilm':''}">
 <div class="companyIntro">${ribbon(1,'公司实力　/　湖南 · 长沙')}<h2>从长沙出发的九个符号</h2>
 <h3>湖南数播科技有限公司</h3>
 <p>2023 年 3 月，数播科技在长沙成立。它把英语拼读的线索标在单词旁，做成了九个符号双语学习系统。</p>
 <p>从第一代双语平板到 SEE 手机应用，孩子手中的课本也能用上这套方法。拍下一页，就能对照标注读单词，听发音，再回到课文里练习。</p>
 <div class="actions">${play(27,'看品牌故事 · 03:27',0,'button navy')}${link('honors','看专利与资质')}</div></div>
 <div class="companyPics">${companyLead}${zoom('company','p5-0','公司前台')}${zoom('company','p6-0','证书陈列')}</div>
</div>
<div class="scale">
${[['200万+','标注词库'],['8,653','核心词汇'],['226','分级文章'],['14','学期阅读材料']].map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')}
</div>
<p class="source">据数播科技 2026 年 6 月产品资料。标注词库和核心词汇为不同统计口径，实际学习内容以使用版本为准。</p>
</section>`;
const events=`<section id="events" class="dark theater"><div class="wrap section">
${heading(2,'大型活动　/　湖南 · 长沙','全国合作伙伴峰会','2025 年 6 月，第二届全国合作伙伴峰会暨 2.0 双语学习系统发布会在长沙举行。跟着镜头，从台下走到台上。')}
<button class="mainStage" data-play="7" data-at="72" aria-label="从 01:12 看全国合作伙伴峰会"><img loading="lazy" src="media/event7.jpg" alt="第二届全国合作伙伴峰会主会场"><span><i>${icon('play')}</i><b>峰会现场</b><small>从 01:12 看主舞台与台下嘉宾</small></span></button>
<div class="eventsList">${[[6,'交流会 · 从签到到入席','event6'],[104,'话筒交到合作伙伴手中','shot104-4'],[10,'走上舞台的纪念时刻','shot10-44']].map(([id,title,k])=>`<button data-play="${id}">${img(k,title)}<span>${icon('play')}<b>${title}</b><small>${movie(id).time}</small></span></button>`).join('')}</div>
<div class="filmnote"><span>主会场与历次交流、颁奖影像分别取材。峰会名称、时间据活动海报。</span>${link('album5','翻看峰会相册')}</div>
</div></section>`;
const leadership={
 team1:['数播集团董事长','在长沙的 SEE·遇见发布会上，Max 谈到他对九个符号的期待，希望这套注音方法也能帮助人们用两种语言交流。',play(7,'看 Max 峰会发言',63)],
 team6:['九个符号发明人','麦迪研究英语教育和语言学习二十年。他把读音、重音和不发音的线索，直接标在孩子眼前的单词上。',play(7,'看麦迪峰会发言',116)],
 team2:['数播核心团队成员','X 是首届数播嘉年华介绍的六位核心成员之一，职衔为 CDO。那时，九个符号已从双语平板走进手机。',link('milestones','看品牌发展历程')],
 team3:['数播科技全球营销总裁','在第四届「数播之道」交流会上，King 面向各地伙伴，分享了如何参与九个符号的推广。',link('album4','看伙伴交流现场')],
 team4:['数播核心团队成员','Ocean 以 CPO 身份出席长沙 SEE·遇见发布会。现场展示了单词注音、拍照翻译和同声传译。',link('product','了解应用功能')],
 team5:['首席技术官','Vinson 是数播嘉年华介绍的技术负责人。想了解注音技术如何用在学习中，可以看一页课本从拍照到标注的过程。',play(30,'看书本注音演示',46)]
};
const leaders=`<div class="leaders" aria-label="六位核心团队成员">${team.map(([k,name,job,pos])=>{
 const [title,bio,go]=leadership[k];
 return `<article class="leader ${k}"><div class="leaderImage">${img(k,name+' · '+job,`style="object-position:${pos}"`)}</div>
 <div class="leaderText"><h3>${k==='team6'?'<span>麦迪</span> ':''}${name}<small>${job}</small></h3><h4>${title}</h4>
 <p>${bio}</p>${go}</div></article>`
}).join('')}</div>
<div class="leaderNote"><p>照片、姓名及英文职衔据 2025 年数播嘉年华资料，职务以活动当时为准。</p>
<button class="textLink" data-sources aria-haspopup="dialog">${icon('page')}查看人物资料来源</button></div>`;

const historyPage=`<section id="history" class="historySection"><div class="wrap section">
${heading(4,'核心团队　/　数播科技','九个符号背后的人','一个单词旁的小标记，怎样走进课堂、家庭和手机？从发明人的起点，到伙伴们的现场分享，认识一路同行的六位成员。')}
${leaders}
<div class="storyDivider"><i></i><span>品牌故事</span><i></i></div>
<div class="brandL">
 <button class="founderShot" data-play="29" data-at="310"><img loading="lazy" src="v2/shot29-310.jpg" alt="沙画中的麦迪"><span>${icon('play')} 看沙画里的麦迪 · 05:10</span></button>
 <div class="brandCopy"><div class="overline">一个问题的由来</div><h3>能不能把读音的线索，<br>直接放在单词上？</h3>
 <p>英语里，同一个字母放到不同单词里，读法可能不同。麦迪研究的方向，是让学习者一眼就知道看哪里。元音读什么，哪些辅音不出声，哪一拍读重一些，都可以在标过的词上找线索。</p>
 <p>2018 年 9 月，《一种语言学习的符号系统》提交发明专利申请。从一页手稿到孩子手里能用的学习工具，中间走过了怎样的一段路？</p>
 <div class="actions">${play(29,'看沙画里的麦迪',0,'button navy')}${link('honors','查阅证书')}</div></div>
</div>
<div class="brandStills">${[['shot27-25',27,25,'在教室里，问题从哪来'],['shot101-93',101,93,'书房里的符号之光'],['shot27-182',27,182,'当平板交到孩子手中']].map(([k,id,at,title])=>`<button data-play="${id}" data-at="${at}">${img(k,title)}<span>${icon('play')} ${title}<small>${timecode(at)}</small></span></button>`).join('')}</div>
<p class="source">选自品牌故事与音乐短片。点画面可以从这一段接着看。</p>
<div class="linehead" id="milestones"><h3>一路走来的几个时刻</h3><span>品牌发展记录</span></div>
<ol class="timeline">${timeline.map(([date,n,s])=>`<li><time>${date}</time><h4>${n}</h4><p>${s}</p></li>`).join('')}</ol>
<p class="source">据发明专利证书、数播嘉年华资料及历次活动海报整理。活动日期以当期资料标注为准。</p>
</div></section>`;


const galleryNotes=['企业画册列举的校园案例包括百熙小学、湘珺未来学校、新蔡县育才中学、枫树山大桥小学、邵阳县思源学校。','画册列举了大连礼传天下国学幼儿园、大连市少年宫幼儿园、金色少年幼儿园和大连艺博巾帼幼儿园。'];
const galleryCaptions=['校园里的英语课','幼儿园的围坐时间','从练习到表达','走进不同的体验店','面对面谈合作','合作伙伴峰会','分享与纪念','跟着队伍去练习'];
const campusNews=`<aside class="campusNews"><div><div class="overline">案例手记　/　课堂与舞台</div><h3>开口的地方，有多大？</h3><p>从教室到舞台，孩子开口时面对的人也在变。</p></div>
<div class="storiesSmall">${[
 ['新蔡','一张词卡','《新蔡新闻》记录了育才中学的一堂英语课。学生看着单词旁的标记，练习调整发音。'],
 ['枣庄','一次口语验收','现代实验学校把一、二年级的英语口语单独拿出来验收，镜头记录了低年级孩子开口的过程。'],
 ['冷水江','一段自我介绍','在国际演说家活动上，孩子用英语说出自己的年龄，也说起了夏天。'],
 ['成都','一场交流','九个符号国际双语演说家联盟启动仪式暨行业发展高峰论坛，让关心双语表达的伙伴坐到一起。']
].map(([c,t,d])=>`<div><h4><b>${c}</b>　${t}</h4><p>${d}</p></div>`).join('')}</div><small>根据新蔡新闻、学校活动及品牌活动影像的文字记录整理。手记与上下相册分别取材。</small></aside>`;
const gallery=`<section class="gallery" id="gallery"><div class="wrap section">
${heading(6,'现场相册','从大会现场到一间教室','这些照片来自企业画册和活动原片。选一个场景直接去看，点开任意一张，可以接着翻看整组现场。')}
<div class="jump">${sceneOrder.map(idx=>photoStories[idx]).map(([label,h,d,s,i,set],ord)=>`<a href="#album${sceneOrder[ord]}">${label}<b>${set.length}</b></a>`).join('')}</div>
${sceneOrder.map(i=>[...photoStories[i],i]).map(([label,h,desc,source,idx,photos,i],ord)=>`<article class="album" id="album${i}"><div class="albumHead">
<div><div class="overline">${d2(ord+1)}　/　${galleryCaptions[i]}</div><h3>${h}</h3></div><p>${desc}</p></div>
<div class="mosaic n${photos.length}">${photos.map(([k,n])=>zoom('gallery',k,n,'still',n)).join('')}</div>
${galleryNotes[i]?`<p class="albumNote">${galleryNotes[i]}</p>`:''}
<div class="albumFoot"><small>${source.replace('宣传册第','宣传册文件第')}</small>${i===0?play(100,'看学员登台',177):i===2?play(8,'听孩子们介绍自己',139):i===3?talk('聊聊开店准备',topics[1],'quiet',2):i===4?play(9,'听现场交流',52):i===5?play(7,'看峰会影像',72):i===6?play(104,'听现场分享',4):i===7?play(8,'看内训营现场',65):talk('看看如何试课',topics[2],'quiet')}</div></article>${i===2?campusNews:''}`).join('')}
<p class="source">校名来自企业画册的案例介绍，照片按场景编排。以上记录不代表学校当前合作状态或对个人服务的推荐。</p>
</div></section>`;
function filmCard(m){
return `<article class="movie">
<button class="screen" data-play="${m.id}" aria-label="从头播放${m.title}">${img(m.poster,m.title)}<i>${icon('play')}</i><time>${m.time}</time></button>
<h4>${m.title}</h4><p>${m.desc}</p>
<button class="highlight" data-play="${m.id}" data-at="${m.at}" aria-label="从${timecode(m.at)}看${m.title}">${icon('moment')}从 ${timecode(m.at)} 看亮点${icon('arr')}</button></article>`;
}
const film=`<section id="film" class="dark theater"><div class="wrap section">
${heading(10,'品牌影像馆','听听现场的声音',featured?'先看形象片，再从大会现场、品牌故事、产品演示和学习片段里，挑你感兴趣的看。点时间可以直接跳到那一段。':'伙伴的讲述、品牌的由来、产品的用法和孩子的表达，分成四组。点画面从头播放，点时间直接跳到我为你选的那一段。')}
${featureReel}
<div class="jump">${program.map(([l,h,ids],i)=>`<a href="#reel${i}">${l}<b>${ids.length}</b></a>`).join('')}${storyItems.length?`<a href="#story">个人短片<b>${storyItems.length+(homeInterview?1:0)}</b></a>`:''}</div>
${storyItems.length?`<div class="filmShort">${storyItems.map(m=>`<button data-play="${m.id}"><img loading="lazy" src="${esc(coverPath(m))}" alt=""><span><small>${given}的放映室 · ${esc(m.time)}</small><b>${esc(m.title)}</b></span>${icon('play')}</button>`).join('')}</div>`:''}
${program.map(([l,h,ids],i)=>`<section class="reel" id="reel${i}"><div class="overline">${d2(i+1)}　/　${l}</div><h3>${h}</h3><div class="movies count${ids.length}">${ids.map(id=>filmCard(movie(id))).join('')}</div></section>`).join('')}
<div class="filmnote"><span>按片中所示时期与产品版本观看。访谈、学员展示和舞台分享记录的是各自的经历。</span>${link('gallery','翻看现场相册')}</div>
</div></section>`;
const honorsPage=`<section id="honors" class="wrap section">
${heading(3,'证书与资质','发明专利与企业资质','八组原件，涵盖发明专利、软件产品、企业认定和经营许可。点开证书，可以放大核对发证单位、日期和附页。')}
<div class="proofs">${honors.map(([k,title,sub,desc],i)=>`<article>
${zoom('honors',k,title,'proofPic')}
<div><div class="overline">${d2(i+1)}　/　${i===0?'技术发明':i<3?'软件产品':i<5?'企业认定':'经营许可'}</div><h4>${title}</h4><b>${sub}</b><p>${desc}</p>
${['cert11','cert21'].includes(k)?`<button class="textLink extraDoc" data-group="honors" data-key="${k==='cert11'?'cert13':'cert20'}">${img(k==='cert11'?'cert13':'cert20','附加材料')}${k==='cert11'?'看入库证明':'看许可附页'}${icon('zoom')}</button>`:''}</div></article>`).join('')}</div>
<p class="source">两份软件产品证书由湖南省软件行业协会评估、中国软件行业协会发证。创新型中小企业牌匾署名湖南省工业和信息化厅。<br>按证书原件展示历史记录。具体业务请核对主体、期限与许可范围。证书不代表教学效果或个人代理资格。</p></section>`;
const book=`<section id="book" class="tint"><div class="wrap section">
${heading(11,'企业宣传册选页','和孩子一起翻几页','想试读，先看几组例词。想陪孩子练习，可以翻到集章和鼓励语。点开看原页，使用放大按钮细读小字。')}
<div class="folios">${pages.map(([k,title,s],i)=>`<button data-group="pages" data-key="${k}">${img(k,title)}<span><i>${d2(i+1)}</i>${title}</span></button>`).join('')}</div>
<div class="bridge"><div><h4>今晚就能用的一句话</h4><p>“我刚才听见你在这个词上停了一下，后来自己读过去了。你是怎么想到的？”</p></div><button class="button border" data-group="pages" data-key="book43">${icon('page')}翻翻陪学鼓励语</button></div>
</div></section>`;
const questions=`<section id="faq" class="wrap section">
${heading(12,'见面之前','你可能也想问','家里怎么试，做这份事业需要准备什么，学校和门店怎样开始一次小范围体验。点开任意一问，还可以接着问我。')}
<div class="qaGrid">${topics.map(t=>`<article id="faq-${t.id}"><h3>${t.short}</h3>${t.questions.map(([q,a,txt],idx)=>`<details><summary>${q}</summary><p>${a}</p>${talk('接着问'+(X.given||X.name),t,'quiet',idx)}</details>`).join('')}</article>`).join('')}</div></section>`;
function closerText(t){
 return t.id!=='family'?t.ask:esc(X.invitation||'你挑一页，我陪你找读音的线索。').replace('你挑一页，我陪你找读音的线索。','你挑一页，<br>我陪你找读音的线索。');
}
const contactInfo=(()=>{
 const wechat=String(X.wechat||'').trim(),raw=String(X.phone||'').trim();
 const phone=/^\+?[\d -]{7,18}$/.test(raw)?raw.replace(/[ -]/g,''):'';
 const number=/^1\d{10}$/.test(phone)?phone.slice(0,3)+' '+phone.slice(3,7)+' '+phone.slice(7):raw;
 const approved=String(X.wechatQr||'');
 const qr=/^(?:people\/[a-z0-9-]+\/|v2\/)[a-z0-9_-]+\.(png|webp|jpe?g)$/i.test(approved)?approved:'';
 return {wechat,phone,number,qr,has:!!(wechat||phone||qr)};
})();
const cardPhone=`<svg class="cardPhone" aria-hidden="true" viewBox="0 0 24 24"><path d="M6.1 3.5h2l1.8 4.9-2.2 2.2a15.8 15.8 0 0 0 5.7 5.7l2.2-2.2 4.9 1.8v2c0 1.7-1.2 2.7-2.8 2.5A17.6 17.6 0 0 1 3.6 6.3C3.4 4.7 4.4 3.5 6.1 3.5Z"/></svg>`;
function identityCard(inPanel=false){
 const {qr,number,phone,wechat,has}=contactInfo;
 if(!has)return '';
 const mode=inPanel?'isInset':'isEnd';
 const contactPhone=phone?`<div class="cardNum"><span class="cardLabel">${cardPhone}咨询电话</span>
 <a class="cardDigits" href="tel:${phone}" aria-label="拨打${given}的电话 ${esc(number)}">${esc(number)}</a></div>`:'';
 const idLine=wechat?`<div class="cardWe">${icon('chat')} 微信号 <strong>${esc(wechat)}</strong><button type="button" class="accountCopy" ${inPanel?'id="copyAccount"':'data-wecopy'}>${icon('copy')}复制</button></div>`:'';
 return `<div class="identityCard ${mode}${qr?' withCode':''}" ${inPanel?'':'id="contact-card"'} role="region" aria-label="${given}的联系方式">
 <div class="personData"><div class="personHeading"><b>${who}</b><span>${role}</span></div>
 ${contactPhone}${idLine}
 ${!inPanel?`<div class="cardButtons"><button class="button gold" data-talk="current">${icon('chat')}写一句咨询</button>${phone?`<a class="button outline" href="tel:${phone}">${cardPhone}拨打电话</a>`:''}</div><div class="cardFeedback" role="status"></div>`:''}
 </div>
 ${qr?`<button type="button" class="qrThumb" data-card-qr aria-label="放大查看${given}的微信二维码" aria-haspopup="dialog"><span class="qrFrame"><img src="${esc(qr)}" alt="${given}的微信二维码" width="180" height="180" ${inPanel?'':'loading="lazy"'}></span><span class="qrText">${inPanel?'添加微信':'扫码添加微信'} ${icon('zoom')}</span></button>`:''}
 </div>`;
}

const closePage=`<section id="connect" class="dark">
${X.reading?`<img src="${esc(X.reading)}" loading="lazy" class="reading" alt="${given}${sample?'在书桌旁，AI 辅助创作':''}">`:`<img class="seal" src="v2/mark.webp" loading="lazy" alt="">`}
<div class="wrap closer"><div class="kicker"><i></i>${who}　/　${role}</div>
<h2 id="lastHeading">${closerText(chosen)}</h2><p>${esc(X.bio)}</p><div class="actions">${talk('和'+(X.given||X.name)+'聊聊',chosen)}<a href="#start" class="button outline">换个话题${icon('arr')}</a></div>
</div></section></main>
<footer class="dark"><div class="wrap">${identityCard()}<div class="foot"><div class="logo"><img src="media/logo.png" alt="九个符号 Nine Symbols"></div>${shareEntry(false)}<a href="#home">回到开头${icon('arr','up')}</a></div>
<p>${who} · ${role}个人介绍${sample?'样板':''}。企业与产品资料来自湖南数播科技有限公司介绍、企业宣传册、证书和活动影像。${sample?'人物主视觉与四个话题配图含 AI 创作。':''}具体体验和合作安排请与本人核对。</p></div>
</footer>
<div class="dock" hidden><button data-menu aria-haspopup="dialog">${icon('dots')}目录</button><span id="locationText">体验与合作</span><button data-talk="current">${icon('chat')}<span id="dockText">问${given}</span></button></div>`;
document.title=`${X.name} · ${X.role}｜${firstPerson?firstPerson.title:'让英语像汉语拼音一样简单'}`;
$('#site').innerHTML=hero+brand+events+honorsPage+historyPage+paths+gallery+product+method+personal+film+book+questions+closePage;

