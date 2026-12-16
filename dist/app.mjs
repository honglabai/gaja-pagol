import {venueFields,sameVenue,visitInfo} from './course-visit.mjs';
import {officialCourses} from './course-official.mjs';
import {supportedHoles} from './core.mjs';
import {myResult,recordOverview,removeActiveRound,selectRecordPlayer,restoreDeletedRound,sortRounds} from './records.mjs';
import {shareLink,publicName,growthEvent} from './growth.mjs';
import {qrMatrix} from './qr-matrix.mjs';
import {APP_SHARE_URL,PLAY_STORE_URL,appInviteShareText,chromeLink,needsChromePrompt,meetingShareText,promotionAction} from './app-sharing.mjs';
import {installCoursePicker,recordingHoles} from './course-picker.mjs';
import {directory} from './courses-data.mjs';
import {findCourses,portalsFor,bookingPortals,matchesCourseQuery} from './course-utils.mjs';
import {stepFont} from './appearance.mjs';
import {participantNames,quickScores,holeProgress} from './senior-ui.mjs';
import {createDataSession,withStoreLock} from './storage.mjs';
import {uid,emptyData,createRound,setScore,setPar,undo,isComplete,summary,validateBackup} from './core.mjs';
const $=(s)=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',flag:'<path d="M5 21V3m0 1c6-4 8 5 15 1v10c-7 4-9-5-15-1"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M12 8h4m-4 4h4"/>',people:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m3 10v-3a5 5 0 0 0-2-4"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',back:'<path d="m14 6-6 6 6 6"/>',check:'<path d="m5 12 5 5 9-10"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',shield:'<path d="m12 2 9 4v7c0 4-9 9-9 9s-9-5-9-9V6z"/><path d="m8 12 3 3 5-6"/>',undo:'<path d="m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12"/>',star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',share:'<path d="M12 16V3m-5 5 5-5 5 5M5 13v8h14v-8"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',trophy:'<path d="M7 3h10v5c0 8-10 8-10 0V3Zm0 2H3v3c0 3 4 4 5 4m9-7h4v3c0 3-4 4-5 4M12 15v6m-4 0h8"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 9h18c0-1-3-1-3-9M10 21h4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',plus:'<path d="M12 4v16M4 12h16"/>',edit:'<path d="m15 4 5 5-11 11H4v-5zM13 6l5 5"/>',volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'};
icons.settings='<path d="m9 3 .6-1h4.8l.6 3 2 .9 2.6-.9 2.4 4.2-2 2v2.3l2 2-2.4 4.2-2.6-.9-2 .9-.6 3H9.6L9 21l-2-.9-2.6.9L2 16.8l2-2v-2.3l-2-2L4.4 6.3l2.6.9L9 6.3Z"/><circle cx="12" cy="13" r="3.5"/>';
icons.doc='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>';
icons.trash='<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m-1 0v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6h10Z"/><path d="M10 11v6m4-6v6"/>';
icons.chevron='<path d="m9 6 6 6-6 6"/>';
const icon=(n)=>`<svg aria-hidden="true" viewBox="0 0 24 24">${icons[n]||icons.info}</svg>`;
const btn=(label,action,cls='',extra='')=>`<button class="btn ${cls}" data-action="${action}" ${extra}>${label}</button>`;
const link=(label,path,cls='')=>`<a class="btn ${cls}" href="#${path}">${label}</a>`;
const date=(s,opts={month:'long',day:'numeric'})=>new Date(s).toLocaleDateString('ko-KR',opts);
const rel=n=>n===0?'이븐':n>0?`+${n}`:`${n}`;
const KEY='gaja-pagol-v2';
const previousKey='gaja-pagol-v1';
let storageHandle;try{storageHandle=localStorage;}catch{storageHandle={getItem(){throw Error('storage blocked');},setItem(){throw Error('storage blocked');}};}
// Until the first successful write, v16 records remain the migration source.
const storageAdapter={
 getItem(key){return storageHandle.getItem(key)??storageHandle.getItem(previousKey);},
 setItem(key,value){storageHandle.setItem(key,value);}
};
const dataSession=createDataSession(storageAdapter,KEY);
let writing=false;
async function lockedWrite(operation){
 if(writing)return {ok:false,blocked:true,busy:true};
 writing=true;
 try{return await withStoreLock(KEY,operation);}
 catch{return {ok:false,error:'lock'};}
 finally{writing=false;}
}
let data=dataSession.data,storageError=!!dataSession.error,storageLocked=dataSession.locked,rawDamaged=dataSession.raw;
let selectedStartCourse=null,recordVenue=null;
let pendingAfter=null,lastDeleted=null,formMyPlayer=0,formCourseHoles=null;
const routeScroll=new Map();let renderedHash=location.hash||'#home',layoutObserver=null;

let appInstalled=false;const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;try{appInstalled=localStorage.getItem('pagol-installed')==='1'||standalone();}catch{appInstalled=standalone();}let freshStart=false;let hole=0,formCount=4,formHoles=9,formPar=3,formNames=['','','',''],formCourse='',courseQuery='',favoritesOnly=false,recordQuery='',modalFocus=null,installEvent=null;
let courseRegion='',courseHoles='',courseLimit=24,selectedCourseId=null,coursePosition=null,locating=false;
const legacyPortals=[{id:'seoul',name:'서울 지역 예약처',url:'https://yeyak.seoul.go.kr/'},{id:'yongin',name:'용인 지역 예약처',url:'https://publicsports.yongin.go.kr/'},{id:'yeongdeungpo',name:'영등포 예약처',url:'https://parkgolf.y-sisul.or.kr/'}];
function legacyFavorites(){const list=legacyPortals.filter(p=>data.favorites.includes(p.id));return favoritesOnly&&list.length?`<section class="card"><h2>저장한 예약처</h2>${list.map(p=>`<div class="row"><a class="btn grow" href="${p.url}" target="_blank" rel="noopener">${p.name} ↗</a>${btn('찜 해제','favorite','small',`data-id="${p.id}"`)}</div>`).join('')}</section>`:'';}
const courses=()=>[...directory,...data.courses.map(({id,name,region,address,note})=>({id,name,region,address,note}))];

function syncSession(){data=dataSession.data;storageError=!!dataSession.error;storageLocked=dataSession.locked;rawDamaged=dataSession.raw;}
async function commitData(next,context={},after=null){
 const result=await lockedWrite(()=>dataSession.commit(next,context));
 if(result.busy){toast('저장 중이에요. 잠시 후 다시 눌러 주세요.');return false;}
 syncSession();
 if(result.ok){closeModal();after?.();render();return true;}
 if(!result.blocked&&dataSession.pending)pendingAfter=after;
 closeModal();render();
 if(result.error==='stale'){toast('다른 창에서 기록이 바뀌었어요. 최신 내용을 확인한 뒤 다시 눌러 주세요.');return false;}
 if(result.error==='score-conflict'){document.getElementById('save-warning')?.focus();return false;}
 toast(result.blocked?'먼저 미저장 입력을 다시 저장하거나 취소해 주세요.':storageLocked?'읽지 못한 원본 기록을 보호하고 있어요.':'저장하지 못했어요.');
 document.getElementById('save-warning')?.focus({preventScroll:false});
 return false;
}
function requireSaved(){
 if(writing){toast('저장 중이에요. 잠시 후 다시 눌러 주세요.');return false;}
 if(!dataSession.pending)return true;
 toast('먼저 미저장 입력을 다시 저장하거나 취소해 주세요.');document.getElementById('save-warning')?.focus();return false;
}
async function retrySave(overrule=false){
 const after=pendingAfter,result=await lockedWrite(()=>dataSession.retry(overrule));if(result.busy)return;syncSession();
 if(result.ok){pendingAfter=null;after?.();render();toast('입력 내용을 저장했어요.');}
 else{if(!dataSession.pending)pendingAfter=null;render();toast(result.error==='score-conflict'?'최근 입력한 점수를 다시 확인해 주세요.':result.error==='stale'?'경기가 변경됐어요. 최신 기록을 확인해 주세요.':'아직 저장하지 못했어요. 미저장 입력을 확인해 주세요.');}
}
function storageNotice(){
 if(!storageError)return '';
 if(storageLocked)return `<section class="notice warn storage-notice" id="save-warning" role="alert" tabindex="-1"><h2>원본 기록을 보호하고 있어요</h2><p>기록을 읽지 못했어요. 원본을 백업한 뒤 정상 백업을 불러와 주세요.</p><div class="row">${btn('원본 백업','backup','small')}${link('백업 불러오기','more','small')}</div></section>`;
 const pending=dataSession.pending;
 if(pending&&dataSession.error==='score-conflict'){
  const {player,hole,value}=pending.context;
  const scoreText=n=>n===null?'미입력':n+'타';
  return `<section class="notice warn storage-notice" id="save-warning" role="alert" tabindex="-1"><h2>같은 칸에 다른 점수가 있어요</h2><p>${esc(pending.baseRound.names[player])} · ${hole+1}번 홀</p><div class="row">${btn(scoreText(pending.current)+' 유지','discard-save')}${btn('내 입력 '+scoreText(value)+'로 변경','replace-score','primary')}</div></section>`;
 }
 return `<section class="notice warn storage-notice" id="save-warning" role="alert" tabindex="-1"><h2>저장하지 못했어요</h2><p>${esc(pending?.context.failure||((pending?.context.label||'입력')+' 내용을 저장하지 못했어요.'))}</p><p>기존에 저장된 기록은 그대로예요.${dataSession.error==='quota'?' 저장 공간이 부족해요.':dataSession.error==='access'?' 브라우저의 저장 공간 접근을 확인해 주세요.':''}</p>${pending?`<div class="row">${btn('다시 저장','retry-save','primary')}${btn('입력 취소','discard-save')}${btn('미저장 입력 백업','backup-pending','small')}</div>`:''}</section>`;
}
function deletedNotice(){
 return lastDeleted?`<section class="notice undo-notice" aria-label="삭제한 경기 되돌리기"><p><b>‘${esc(lastDeleted.round.course)}’</b> 삭제됨</p><p class="muted">최근 한 경기만, 앱을 닫기 전까지 되돌릴 수 있어요.</p><div class="row">${btn('되돌리기','restore-deleted','soft')}${btn('닫기','dismiss-deleted','small ghost')}</div></section>`:'';
}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),5000);}
function speak(text){if(data.settings.voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ko-KR';u.rate=.9;speechSynthesis.speak(u);}}
function feedback(text){if(data.settings.vibrate)navigator.vibrate?.(18);speak(text);}
const round=()=>data.rounds.find(r=>r.id===location.hash.split('/')[1]);
function updateRound(r,context={},after=null){return commitData({...data,rounds:data.rounds.map(x=>x.id===r.id?r:x)},{label:'경기 기록',roundId:r.id,...context},after);}
function go(path){if(location.hash===`#${path}`)render();else location.hash=path;}
function nav(){const route=location.hash.slice(1).split('/')[0]||'home';const items=[['home','홈','home'],['start','점수 기록','flag'],['records','내 기록','book'],['courses','구장·예약','pin'],['more','설정','settings']];return {route,items};}
let chromePromptDismissed=false;
function utilityIcon(name) {
 return `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="/assets/utility-buttons.svg#${name}"></use></svg>`;
}
function utilityButton(glyph, lines, action, cls, attributes='') {
 const label = lines.map(line => `<span>${line}</span>`).join('');
 return btn(utilityIcon(glyph)+`<span class="utility-copy">${label}</span>`,action,`utility-image ${cls}`,attributes);
}
function appPromotionButton(header=false) {
 const install = promotionAction(standalone(),appInstalled)==='install';
 const action = install?'install':'invite-app';
 const label = install?'홈 화면에 추가':'친구에게 알려주기';
 if (header) {
  return utilityButton(install?'install':'tell',install?['홈 추가']:['알려주기'],action,'header-install',`aria-label="${label}"`);
 }
 return btn(`<span class="row-label">${icon('share')}<span>${label}</span></span><span class="row-chevron">${icon('chevron')}</span>`,action,'full ghost settings-row-btn',`aria-label="${label}"`);
}
function chromeNotice(){return !chromePromptDismissed&&needsChromePrompt(navigator.userAgent,location.search)?`<section id="chrome-open-notice" class="card chrome-open-notice" aria-label="Chrome으로 열기"><b>Chrome에서 가자, 파골! 열기</b><div class="row"><a class="btn primary" href="${esc(chromeLink(navigator.userAgent))}">Chrome으로 열기 ↗</a>${btn('그대로 사용','dismiss-chrome','small ghost')}</div><p class="tiny muted">Chrome이 설치돼 있어야 열 수 있어요. 안 열리면 카카오톡 메뉴의 ‘다른 브라우저로 열기’를 이용하세요.</p></section>`:'';}
function track(name,kind='app'){try{growthEvent(localStorage,name,kind);}catch{}}
function inviteApp(){track('share_intent');modal('친구에게 알려주기',`<div class="app-invite"><p>친구도 큰 버튼으로 점수를 편하게 적어요.<br>가입 없이 바로 시작할 수 있어요.</p><label for="app-invite-link">Google Play 앱 주소</label><input id="app-invite-link" readonly value="${esc(PLAY_STORE_URL)}"><div class="row">${btn('링크 복사','copy-app-link','primary grow')}${btn(icon('share')+' SNS로 보내기','share-app','grow')}</div><details><summary>옆 사람에게 QR 보여주기</summary><img class="invite-qr" src="/assets/share-qr.png" width="280" height="280" alt="가자 파골 Google Play 앱 QR"><p class="tiny">가자, 파골! · Google Play</p></details></div>`);}
function sharedCoursePage(){const c=courses().find(x=>x.id===location.hash.split('/')[1]);if(!c)return `<section class="card"><h1>구장을 찾지 못했어요</h1>${link('구장 찾기','courses','primary')}</section>`;return `<section class="card shared-course"><span class="eyebrow">이 구장, 같이 가요!</span><h1>${esc(c.name)}</h1><p>${esc(c.address)}</p>${c.holes?`<p>${c.holes}홀</p>`:''}<div class="stack">${btn('예약·이용 안내','course-detail','',`data-id="${esc(c.id)}"`)}${btn('여기서 점수 기록','course-start','primary',`data-id="${esc(c.id)}"`)}${btn('친구에게 구장 보내기','share-course','soft',`data-id="${esc(c.id)}"`)}</div><p class="tiny">가입 없이 함께 점수를 기록해요.</p></section>`;}
function sendCourse(id){const c=courses().find(x=>x.id===id);if(!c)return;track('share_intent','course');share(`⛳ 이 구장, 같이 가요!\n${c.name}\n${c.address}\n${c.holes?c.holes+'홀\n':''}구장 확인 · 점수 기록\n${directory.some(x=>x.id===id)?shareLink('course',id):shareLink('app')}`,'가자, 파골!','course');}
let shareFullNames=false;

function resultShareOptions(){const r=round();if(!r)return;modal('점수와 링크 보내기',`<div class="stack"><label class="row"><input id="share-full-names" type="checkbox" ${shareFullNames?'checked':''}> 이름 그대로 표시</label><p class="muted">기본은 이름을 가려서 보내요. 보낼 내용을 확인해 주세요.</p><pre class="share-preview">${esc(textResult(r))}</pre>${btn(icon('share')+' 점수와 링크 보내기','send-result','primary full')}<details class="secondary-options"><summary>사진·파일로 저장하기</summary><div class="stack">${btn('요약 카드 저장 · QR 포함','summary-result','full')}${btn('전체 점수표 저장 · QR 포함','image-result','full')}${btn('글 복사','copy-result','full')}${btn('개인 보관용 CSV 저장','csv-warning','full')}</div></details></div>`);}
function drawQr(x,left,top,size){x.fillStyle='#fff';x.fillRect(left,top,size,size);const cell=size/qrMatrix.length;x.fillStyle='#173f31';qrMatrix.forEach((row,y)=>row.forEach((v,z)=>{if(v)x.fillRect(left+z*cell,top+y*cell,Math.ceil(cell),Math.ceil(cell));}));}
async function summaryImage(r){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');x.fillStyle='#f6f8ef';x.fillRect(0,0,1080,1350);x.fillStyle='#176248';x.fillRect(0,0,1080,205);x.fillStyle='#fff';x.font='bold 60px sans-serif';x.fillText('가자, 파골!  오늘의 기록',55,95,970);x.font='30px sans-serif';x.fillText(r.course,55,160,970);x.fillStyle='#233d33';x.font='30px sans-serif';x.fillText(`${date(r.date)} · ${r.holes}홀 · ${r.names.length}명`,55,275,970);summary(r).forEach((v,i)=>{const y=370+i*150;x.font='bold 40px sans-serif';x.fillText(publicName(v.name,i,shareFullNames&&!!$('#share-full-names')),60,y,550);x.font='bold 58px sans-serif';x.fillText(`${v.total}타`,745,y,270);});x.font='bold 35px sans-serif';x.fillText('다음 경기 점수도 간단하게',55,1000,950);drawQr(x,60,1045,235);x.font='bold 38px sans-serif';x.fillText('가입 없이 바로 기록',330,1110,700);x.font='25px sans-serif';x.fillText('gaja-pagol.vercel.app',330,1175,700);x.font='26px sans-serif';x.fillText('같은 휴대전화에서는 함께 보낸 링크를 눌러주세요.',55,1310,970);return new Promise(resolve=>c.toBlob(resolve,'image/png'));}

function header() {
 const {route,items}=nav();
 const voice = data.settings.voice;
 const mainMenu = items.map(([path,label,glyph])=>{
  const active = path===route || path==='start' && ['score','table','result'].includes(route);
  return `<a href="#${path}" data-route="${path}" class="${active?'active':''}" ${active?'aria-current="page"':''}>${icon(glyph)} ${label}</a>`;
 }).join('');
 return `<header><div class="header-inner">
  <a class="brand" href="#home">
   <img class="brand-icon" src="/assets/icon-192.png" alt="" width="36" height="36" fetchpriority="high"><span class="brand-name">가자, 파골!</span>
  </a>
  <nav class="topnav" aria-label="주 메뉴">${mainMenu}</nav>
  <div class="header-right">
   ${appPromotionButton(true)}
   ${utilityButton('text-size',['글씨 크게'],'font-cycle','header-font','aria-label="글씨 크기 조절"')}
   ${utilityButton('voice',['음성 읽기'],'voice-toggle','header-voice',`aria-label="음성 읽기 ${voice?'끄기':'켜기'}" aria-pressed="${voice}"`)}
  </div>
 </div></header>`;
}
function bottom(){const {route,items}=nav();return `<nav class="bottomnav" aria-label="하단 메뉴">${items.map(([p,t,i])=>`<a href="#${p}" data-route="${p}" class="${p===route||p==='start'&&['score','table','result'].includes(route)?'active':''}" ${p===route?'aria-current="page"':''}>${icon(i)}<span>${t}</span></a>`).join('')}</nav>`;}


function home(){
 const activeRounds=sortRounds(data.rounds.filter(r=>r.status==='active')),active=activeRounds[0],recent=recordOverview(data.rounds).results.slice(0,2);
 return `<div class="greeting"><h1>오늘도 즐겁게, 파골!</h1><span class="date-chip">${icon('calendar')}${date(new Date(),{month:'long',day:'numeric',weekday:'long'})}</span></div>
 <section class="hero"><div class="hero-copy">${active?`<p class="eyebrow">진행 중인 경기 · 이 기기에 저장됨</p><h2>${esc(active.course)}</h2><p class="resume-context">${active.currentHole+1}번 홀 / ${active.holes}홀 · ${active.names.length}명</p>`:`<p class="eyebrow">가입 없이 바로 기록해요</p><h2>점수는 간단하게,<br>파크골프는 즐겁게.</h2>`}<div class="hero-actions">${link(`${icon('flag')} ${active?'이어서 기록':'점수 기록 시작'} ${icon('arrow')}`,active?`score/${active.id}`:'start','primary')}${active?`<div class="hero-new-row">${activeRounds.length>1?`<a class="other-active" href="#start">다른 경기 ${activeRounds.length-1}개 보기 →</a>`:''}${btn('새로 시작하기','new-round','hero-new small')}</div>`:''}</div></div></section>
 <div class="quick-grid"><a href="#courses" class="quick-card"><span class="quick-icon">${icon('pin')}</span><h3>구장·<wbr>예약</h3></a><a href="#records" class="quick-card"><span class="quick-icon gold">${icon('book')}</span><h3>내 기록</h3></a><a href="#friends" class="quick-card"><span class="quick-icon">${icon('people')}</span><h3>친구·<wbr>모임</h3></a></div>
 <section><div class="section-head"><h2>${active?'진행 중인 경기':'최근 경기'}</h2><a href="#records">기록 전체 보기 →</a></div>${active?roundCard(active):recent.length?recent.map(r=>roundCard(r)).join(''):`<div class="card welcome-empty">${icon('flag')}<div><h3>첫 경기를 기록해 보세요</h3><p class="muted">점수 버튼을 누르면 합계는 알아서 계산해요.</p></div></div>`}</section>
 <div class="home-invite">${btn(icon('share')+' 친구에게 알려주기','invite-app','soft full')}</div>
 <div class="footer-note">${icon('shield')}<span>기록은 이 기기에 저장돼요. 설정에서 백업할 수 있어요.</span></div>`;
}
function activeDeleteButton(r){return btn('경기 삭제','delete-active-round','small danger',`data-id="${esc(r.id)}"`);}

function roundCard(r,personal=false,bestTotal=null){
 const s=myResult(r),active=r.status==='active',implicit=r.myPlayer===undefined&&r.names.length>1,isBest=!active&&bestTotal!==null&&s.total===bestTotal;
 const relPill=active?`<small class="round-progress">${s.entered}/${r.holes}홀 입력</small>`:`<span class="pill gold round-rel">${rel(s.relative)}${isBest?' 최고':''}</span>`;
 return `<article class="card round-card ${personal?'personal-round':'compact-round'}"><div class="round-top"><div class="round-body"><p class="round-date">${date(r.date,{year:'numeric',month:'long',day:'numeric'})} · ${r.holes}홀${active?` · ${r.currentHole+1}번 홀`:''}</p><h3>${esc(r.course)}</h3>${r.courseAddress?`<p class="muted round-address">${esc(r.courseAddress)}</p>`:''}<p class="muted round-players">${esc(r.names.join(' · '))}</p></div><div class="round-side"><div class="round-score-line"><strong class="round-score-num">${s.entered?s.total+'<span>타</span>':'—'}</strong>${relPill}</div>${!personal?`<div class="round-actions ${active?'':'single'}">${link(active?'이어서 기록':'결과 보기',`${active?'score':'result'}/${r.id}`,'soft small')}${active?activeDeleteButton(r):''}</div>`:''}</div></div>
 ${personal?`<div class="round-foot"><div class="record-owner">${r.names.length>1?`<label class="record-player" for="record-player-${esc(r.id)}"><span>내 이름:</span><select id="record-player-${esc(r.id)}" data-record-player="${esc(r.id)}" aria-label="${esc(r.course)} ${date(r.date)} 내 이름">${r.names.map((name,i)=>`<option value="${i}" ${s.player===i?'selected':''}>${i+1}. ${esc(name)}</option>`).join('')}</select></label>`:`<span class="record-player-static">내 점수 · ${esc(s.name)}</span>`}${implicit?`<p class="record-scope owner-check">첫 참가자 <b>${esc(s.name)}</b> 님 기준</p>`:''}</div><div class="round-actions ${active?'':'single'}">${link(active?'이어서 기록':'결과 보기',`${active?'score':'result'}/${r.id}`,'soft small')}${active?activeDeleteButton(r):''}</div></div>`:''}</article>`;
}

function requestActiveDelete(id){
 const r=data.rounds.find(r=>r.id===id&&r.status==='active');if(!r){toast('진행 중인 경기를 찾지 못했어요.');return;}
 if(!requireSaved())return;
 modal('이 경기를 삭제할까요?',`<p><strong>${esc(r.course)}</strong><br>${date(r.date,{year:'numeric',month:'long',day:'numeric'})} · ${r.holes}홀 · ${r.currentHole+1}번 홀</p><p class="notice warn">이 경기의 점수를 지워요. 최근 한 경기만 앱을 닫기 전까지 되돌릴 수 있어요.</p><div class="row">${btn('취소','close','grow')}${btn('경기 삭제','delete-active-confirm','danger grow',`data-id="${esc(r.id)}"`)}</div>`);
}

function start(){
 const activeRounds=sortRounds(data.rounds.filter(r=>r.status==='active'));
 if(!freshStart&&activeRounds.length)return `<a class="back" href="#home">${icon('back')} 홈으로</a><div class="page-top"><h1>진행 중인 경기 ${activeRounds.length}개</h1></div><div class="stack form-card">${activeRounds.map(r=>roundCard(r)).join('')}<div class="newround-corner">${btn('새로 시작하기','new-round','small')}</div></div>`;
 formMyPlayer=Math.min(formMyPlayer,formCount-1);
 const playerIcons=[
  '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9" r="2.7"/><path d="M15.5 19.5h5.5a4.5 4.5 0 0 0-4.5-4.5"/>',
  '<circle cx="12" cy="7.5" r="3"/><path d="M7 19.5a5 5 0 0 1 10 0"/><circle cx="5.5" cy="10" r="2.3"/><path d="M2 19.5a3.8 3.8 0 0 1 3.8-3.8"/><circle cx="18.5" cy="10" r="2.3"/><path d="M22 19.5a3.8 3.8 0 0 0-3.8-3.8"/>',
  '<circle cx="9" cy="7.5" r="2.6"/><circle cx="15" cy="7.5" r="2.6"/><circle cx="4.8" cy="10.5" r="2.1"/><circle cx="19.2" cy="10.5" r="2.1"/><path d="M6 19.5a4.2 4.2 0 0 1 6-3.8 4.2 4.2 0 0 1 6 3.8M2 19.5a3.4 3.4 0 0 1 3-3.4M22 19.5a3.4 3.4 0 0 0-3-3.4"/>'
 ];
 return `<section class="card form-card start-simple"><form id="start-form"><div class="field"><span class="field-label">${icon('people')} 인원 선택</span><div class="player-count-grid" role="group" aria-label="참가 인원">${[1,2,3,4].map((n,idx)=>`<button type="button" class="player-card-btn ${formCount===n?'selected':''}" data-action="count" data-value="${n}" aria-pressed="${formCount===n}"><svg class="pc-icon" aria-hidden="true" viewBox="0 0 24 24">${playerIcons[idx]}</svg><strong>${n}인 플레이</strong></button>`).join('')}</div></div><div class="field"><span class="field-label">${icon('flag')} 기록할 홀</span><div class="segmented" role="group" aria-label="홀 수">${supportedHoles.map(n=>`<button type="button" class="segment ${formHoles===n?'selected':''}" data-action="holes" data-value="${n}" aria-pressed="${formHoles===n}">${n}홀</button>`).join('')}</div>${formCourseHoles?`<p class="record-scope">선택한 구장 ${formCourseHoles}홀${recordingHoles(formCourseHoles)?' · 기록할 홀 수는 바꿀 수 있어요.':' · 오늘 기록할 9·18·27·36홀을 직접 선택해 주세요.'}</p>`:''}</div><div class="field"><label class="field-label" for="course-name">${icon('pin')} 플레이 구장</label><div class="searchbox start-course-search">${icon('search')}<input id="course-name" name="course" maxlength="80" value="${esc(formCourse)}" placeholder="구장 이름 · 초성 검색" data-course-picker></div></div><button type="submit" class="btn primary full start-now">${icon('flag')} 라운드 바로 시작 ▶</button><details class="start-options"><summary><span class="summary-left">${icon('edit')}<span>참가자 이름 · 기본 파</span><span class="opt-chip">선택</span></span></summary><div class="start-options-body"><div class="field"><div class="name-grid">${Array.from({length:formCount},(_,i)=>`<div class="name-field"><span class="avatar c${i}">${i+1}</span><input aria-label="${i+1}번 참가자 이름" name="name${i}" maxlength="30" placeholder="${i===0?'나':`동반자 ${i+1}`}" value="${esc(formNames[i]||'')}" list="friend-list"></div>`).join('')}</div><datalist id="friend-list">${data.friends.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div><div class="start-extra-row"><div class="field"><label for="my-player">내 이름</label><select id="my-player" name="myPlayer">${Array.from({length:formCount},(_,i)=>`<option value="${i}" ${formMyPlayer===i?'selected':''}>${i+1}. ${esc(formNames[i]|| (i===0?'나':`동반자 ${i+1}`))}</option>`).join('')}</select></div><div class="field"><label for="initial-par">기본 파</label><select id="initial-par" name="par">${[3,4,5].map(p=>`<option value="${p}" ${formPar===p?'selected':''}>파 ${p}</option>`).join('')}</select></div></div></div></details></form></section>`;
}

let entryMode='cards',entryKey='',entryPlayer=0,lastAutoValue=null,lastAutoAdvance=-Infinity,singleDraftKey='',singleDraftValue=null;
try{entryMode=localStorage.getItem('pagol-entry-mode')==='single'?'single':'cards';}catch{}
function selectEntryPlayer(r){
 const key=r.id+'/'+r.currentHole;
 if(key!==entryKey){entryKey=key;entryPlayer=Math.max(0,holeProgress(r,r.currentHole).firstMissing);}
 return Math.min(entryPlayer,r.names.length-1);
}
function entryModeControl(){
 return `<div class="entry-modes" aria-label="점수판 선택">${['cards','single'].map((mode,i)=>btn(['모두 보기','한 명씩 입력'][i],'entry-mode',entryMode===mode?'soft':'ghost',`data-mode="${mode}" aria-pressed="${entryMode===mode}"`)).join('')}</div>`;
}
function courseHoleTag(h){const letters=['A','B','C','D'];const c=letters[Math.floor(h/9)]||'A';return `${c}코스 ${(h%9)+1}번홀`;}
function holeStrip(r,p,h){
 const start=Math.floor(h/9)*9,end=Math.min(r.holes,start+9);
 return `<div class="mini-hole-strip" aria-label="코스별 홀 점수">${Array.from({length:end-start},(_,i)=>{const idx=start+i,val=r.scores[p][idx];return `<button type="button" class="mini-hole ${idx===h?'current':''} ${val!==null?'filled':''}" data-action="jump" data-hole="${idx}" aria-label="${idx+1}번 홀 ${val??'미입력'}"><span>${idx+1}홀</span><b>${val??'–'}</b></button>`;}).join('')}</div>`;
}
function singlePad(r,h){
 const p=r.names.length===1?0:selectEntryPlayer(r),value=r.scores[p][h];
 const dk=`${r.id}/${h}/${p}`;
 if(singleDraftKey!==dk){singleDraftKey=dk;singleDraftValue=value??r.pars[h];}
 const draft=singleDraftValue??r.pars[h],pending=value===null||draft!==value;
 return `<section class="single-pad">${r.names.length>1?`<div class="player-picks" aria-label="점수를 입력할 사람">${r.names.map((name,i)=>btn(`<span>${i+1}. ${esc(name)}</span><b>${r.scores[i][h]===null?'미입력':r.scores[i][h]+'타 ✓'}</b>`,'pick-scorer','pick-scorer',`data-player="${i}" aria-pressed="${i===p}"`)).join('')}</div>`:''}<div class="big-score-card"><div class="big-card-head"><span class="avatar c${p}">${p+1}</span><b>${esc(r.names[p])}</b>${p===(r.myPlayer??0)?'<span class="me-pill">본인</span>':''}</div><div class="big-stepper" aria-live="polite"><button type="button" class="step-circle minus" data-action="single-draft" data-player="${p}" data-hole="${h}" data-delta="-1" aria-label="1타 줄이기">−</button><button type="button" class="big-score-readout ${pending?'ready':'saved'}" data-action="single-commit" data-player="${p}" data-hole="${h}" aria-label="${draft}타 입력 확정"><strong>${draft}<small>타</small></strong><span>${pending?'눌러서 입력 ✓':'저장됨'}</span></button><button type="button" class="step-circle plus" data-action="single-draft" data-player="${p}" data-hole="${h}" data-delta="1" aria-label="1타 늘리기">＋</button></div>${holeStrip(r,p,h)}<div class="pad-more">${btn('다른 타수 직접 입력','number','',`data-player="${p}"`)}${btn('벌타 +1','penalty','',`data-player="${p}" ${value===null?'disabled':''}`)}</div></div></section>`;
}
function rankBadge(rank){
 if(rank===1)return `<span class="medal gold" aria-label="1위">1위</span>`;
 if(rank===2)return `<span class="medal silver" aria-label="2위">2위</span>`;
 if(rank===3)return `<span class="medal bronze" aria-label="3위">3위</span>`;
 return `<span class="medal plain" aria-label="${rank}위">${rank}위</span>`;
}
function relBadge(n){
 const cls=n<0?'under':n>0?'over':'even';
 return `<span class="rel-badge ${cls}">${rel(n)}</span>`;
}
function score(){
 const r=round();if(!r)return missing();hole=r.currentHole;
 const sums=summary(r),entered=r.scores.flat().filter(x=>x!==null).length,total=r.holes*r.names.length,progress=holeProgress(r,hole),pending=dataSession.pending?.context;
 const pct=Math.round(((hole+1)/r.holes)*100);
 return `<div class="score-layout"><div><div class="hole-head"><div class="hole-head-left"><p class="hole-course">${esc(r.course)}</p><div class="hole-title-row"><h2>${hole+1}번 홀 · Par ${r.pars[hole]}</h2><span class="course-hole-chip">${icon('flag')} ${courseHoleTag(hole)}</span></div></div><div class="hole-head-right"><div class="par-select"><select id="hole-par" aria-label="현재 홀 파 직접 설정">${[3,4,5].map(p=>`<option value="${p}" ${r.pars[hole]===p?'selected':''}>Par ${p}</option>`).join('')}</select></div><details class="secondary-options score-header-actions"><summary>점수표·관리</summary><div class="row">${link(`${icon('book')} 전체 점수표`,`table/${r.id}`)}${btn(icon('volume')+' 점수 읽기','read-hole','', 'aria-label="현재 홀 점수 읽기"')}${r.status==='active'?activeDeleteButton(r):''}</div></details></div></div><div class="hole-progress-bar" aria-label="진행률"><div class="hole-progress-track"><i style="width:${pct}%"></i></div><span>${hole+1} / ${r.holes}홀</span></div><div class="hole-tools"><div class="hole-tools-left"><span class="save-indicator ${storageError?'save-error':''}">${icon(storageError?'info':'check')}${storageError?'미저장 확인':'저장됨'}</span><span class="pill ${progress.remaining?'':'done'}">${progress.entered}/${progress.total}명 입력</span></div>${btn('홀 선택 ▾','select-hole','small')}</div>${r.names.length>1?entryModeControl():''}<div class="stack score-player-list">${(r.names.length===1||entryMode==='single')?singlePad(r,hole):r.names.map((name,p)=>{
 const value=r.scores[p][hole],failed=pending?.roundId===r.id&&pending?.player===p&&pending?.hole===hole;
 return `<article class="score-player easy-score ${value!==null?'has-score':''} ${failed?'pending-score':''}" aria-label="${esc(name)} 점수" id="player-${p}"><div class="player-heading"><div class="player-name"><span class="avatar c${p}">${p+1}</span><b>${esc(name)}${p===(r.myPlayer??0)?'<small class="me-label">본인</small>':''}</b></div><div class="inline-stepper"><button type="button" class="mini-step minus" data-action="step" data-player="${p}" data-delta="-1" aria-label="${esc(name)} 1타 줄이기">−</button><div class="current-score">${value===null?'<span class="unentered">미입력</span>':`<strong>${value}<small>타</small></strong>`}</div><button type="button" class="mini-step plus" data-action="step" data-player="${p}" data-delta="1" aria-label="${esc(name)} 1타 늘리기">＋</button></div></div>${failed?`<p class="pending-score-label">${pending.value===null?'입력 지우기':pending.value+'타'} 미저장 · 위에서 다시 저장해 주세요.</p>`:''}${quickScores(p,hole,value)}<div class="player-bottom"><span>합계 <b>${sums[p].total}타</b> · PAR ${r.pars[hole]}</span><details class="player-extra"><summary>수정·벌타</summary><div>${btn('다른 점수','number','small',`data-player="${p}"`)}${btn('벌타 +1','penalty','small',`data-player="${p}" ${value===null?'disabled':''}`)}</div></details></div></article>`;
 }).join('')}</div><div class="round-move"><div class="score-actions">${btn(`${icon('back')} 이전 홀`,'previous','',hole===0?'disabled':'')}${btn(hole===r.holes-1?(progress.remaining?`경기 마치기 · ${progress.remaining}명 남음`:'경기 마치기'):(progress.remaining?`다음 홀 · ${progress.remaining}명 남음`:'다음 홀 이동 '+icon('arrow')),'next','primary')}</div><div class="round-save-row">${btn(`${icon('undo')} 입력 취소`,'undo','small ghost',`aria-label="마지막 입력 취소" ${r.history.length?'':'disabled'}`)}<span class="save-indicator ${storageError?'save-error':''}">${icon(storageError?'info':'check')}${storageError?'미저장 입력 있음':'이 기기에 저장됨'}</span></div></div></div><aside class="score-sidebar"><details class="card secondary-options"><summary>실시간 순위표 · ${entered}/${total}개 입력</summary><div class="progress"><i style="width:${entered/total*100}%"></i></div><div class="rank-head"><span>순위</span><span>이름</span><span>파 대비</span><span>총타수</span></div><div class="rank-list">${[...sums].sort((a,b)=>a.rank-b.rank).map(s=>`<div class="rank-row">${rankBadge(s.rank)}<b class="rank-name">${esc(s.name)}</b>${relBadge(s.relative)}<strong class="rank-total">${s.total}타</strong></div>`).join('')}</div></details></aside></div>`;
}
function table(){const r=round();if(!r)return missing();const s=summary(r);return `<a class="back" href="#${r.status==='done'?'result':'score'}/${r.id}">${icon('back')} ${r.status==='done'?'결과':'점수 입력'}으로</a><div class="page-top table-top"><div class="table-head-row"><h1>전체 점수표</h1>${btn(icon('download')+' 결과 저장','save-scorecard','primary small')}</div><p class="muted table-meta">${date(r.date,{year:'numeric',month:'long',day:'numeric'})} · ${esc(r.course)} · 숫자를 누르면 수정할 수 있어요.</p></div><div class="card"><div class="table-scroll" role="region" aria-label="전체 점수표" tabindex="0"><table><thead><tr><th>홀</th><th>파</th>${r.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:r.holes},(_,h)=>`<tr><td>${h+1}</td><td>${r.pars[h]}</td>${r.names.map((_,p)=>`<td><button data-action="table-number" data-player="${p}" data-hole="${h}" aria-label="${h+1}번 홀 ${esc(r.names[p])} ${r.scores[p][h]??'미입력'} 수정">${r.scores[p][h]??'–'}</button></td>`).join('')}</tr>`).join('')}<tr class="total-row"><td>합계</td><td>${r.pars.reduce((a,b)=>a+b,0)}</td>${s.map(x=>`<td>${x.total}</td>`).join('')}</tr><tr><td>파 대비</td><td>–</td>${s.map(x=>`<td>${rel(x.relative)}</td>`).join('')}</tr></tbody></table></div><p class="muted" style="margin-top:15px">‘–’는 아직 입력하지 않은 점수예요. 합계에는 입력한 타수만 포함돼요.</p></div>`;}
function result(){const r=round();if(!r)return missing();if(r.status!=='done')return `<div class="empty"><h1>아직 진행 중인 라운드예요</h1><p>모든 홀을 입력한 뒤 완료해 주세요.</p>${link('이어서 기록',`score/${r.id}`,'primary')}${activeDeleteButton(r)}</div>`;const sums=summary(r);return `<a class="back" href="#records">${icon('back')} 내 기록</a><section class="result-banner"><span class="eyebrow">실시간 순위표 · ${r.holes}홀</span><h1>${esc(r.course)}</h1><p>${date(r.date,{year:'numeric',month:'long',day:'numeric'})} · ${r.names.length}명 완료</p></section><div class="two-col"><div class="card leaderboard-card"><div class="rank-head"><span>순위</span><span>이름</span><span>파 대비</span><span>총타수</span></div><div class="rank-list">${[...sums].sort((a,b)=>a.rank-b.rank).map(s=>`<div class="rank-row">${rankBadge(s.rank)}<b class="rank-name">${esc(s.name)}</b>${relBadge(s.relative)}<strong class="rank-total">${s.total}타</strong></div>`).join('')}</div><p class="muted" style="margin-top:12px">동점은 같은 순위예요. 별도 대회 동점 규칙은 적용하지 않았어요.</p></div><div class="stack"><div class="card"><h3>즐거운 기억을 나눠요</h3><p class="muted" style="margin:6px 0 12px">점수와 앱 링크를 함께 보내요.</p><div class="stack">${btn(icon('share')+' 점수와 링크 보내기','share-result','primary full')}</div></div>${link('전체 점수표 보기',`table/${r.id}`,'soft')}${btn('점수 고치기','reopen','ghost')}${btn('이 기록 삭제','delete-round','danger small')}</div></div>`;}

function records(){
 const overview=recordOverview(data.rounds),match=r=>recordVenue?sameVenue(r,recordVenue):!recordQuery||matchesCourseQuery(r.course,recordQuery)||r.names.some(n=>matchesCourseQuery(n,recordQuery));
 const active=sortRounds(data.rounds.filter(r=>r.status==='active'&&match(r))),done=overview.results.filter(match),count=n=>n.toLocaleString('ko-KR');
 const bestByHoles=new Map(overview.groups.map(g=>[g.holes,g.best]));
 const avgStroke=overview.completed?(overview.totalStrokes/overview.completed).toFixed(1):null;
 return `<div class="page-top records-top"><div><h1>내 기록</h1></div>${btn('새 경기','new-round','primary small')}</div>
 <section class="records-overview" aria-label="종합 기록 요약"><div class="stat-grid record-totals"><div class="stat"><span>완료 경기</span><strong>${count(overview.completed)}<small>경기</small></strong></div><div class="stat"><span>총 홀</span><strong>${count(overview.totalHoles)}<small>홀</small></strong></div><div class="stat"><span>평균 타수</span><strong>${avgStroke===null?'—':avgStroke+'<small>타</small>'}</strong></div></div><div class="record-expand-bar"><button class="text-button record-expand-btn" data-action="show-record-detail">홀 수별 종합 성적 자세히 보기 ↓</button><p class="record-scope">9홀 · 18홀 · 27홀 · 36홀 최고 기록 요약${recordQuery?' · 검색 결과 '+(active.length+done.length)+'경기':''}</p></div></section>
 <div class="filterbar records-search"><div class="searchbox">${icon('search')}<input data-course-picker id="record-query" aria-label="구장 또는 이름으로 기록 찾기" placeholder="구장 또는 이름으로 기록 찾기" value="${esc(recordQuery)}"></div></div>
 ${active.length?`<section aria-labelledby="active-records-title"><div class="section-head records-sec-head"><h2 id="active-records-title">진행 중 <small>${active.length}경기</small></h2></div><div class="stack">${active.map(r=>roundCard(r,true)).join('')}</div></section>`:''}
 <section aria-labelledby="completed-records-title"><div class="section-head records-sec-head"><h2 id="completed-records-title">경기별 결과 <small>${done.length}경기</small></h2></div>${done.length?`<div class="stack">${done.map(r=>roundCard(r,true,bestByHoles.get(r.holes)??null)).join('')}</div>`:`<div class="card empty"><h3>${recordQuery?'검색한 완료 기록이 없어요':'완료한 경기가 아직 없어요'}</h3><p>${recordQuery?'구장 이름이나 참가자 이름을 바꿔 찾아보세요.':'경기를 마치면 결과와 종합 성적을 함께 볼 수 있어요.'}</p>${!data.rounds.length?link('점수 기록 시작','start','primary'):''}</div>`}</section>
 <details class="card secondary-options records-detail"><summary>종합 성적 자세히 · 9·18·27·36홀</summary><table class="records-summary-table"><caption>홀 수별 내 성적</caption><thead><tr><th scope="col">경기</th><th scope="col">평균 타수</th><th scope="col">최고 기록</th></tr></thead><tbody>${overview.groups.map(g=>`<tr><th scope="row">${g.holes}홀<small>${g.count}경기</small></th><td>${g.average===null?'—':g.average.toFixed(1)+'타'}</td><td>${g.best===null?'—':g.best+'타'}</td></tr>`).join('')}</tbody></table><p class="record-scope">경기마다 ‘내 이름’으로 고른 점수예요. 기존 기록은 첫 참가자가 기본이에요. 코스 난이도는 보정하지 않아요.</p></details>`;
}
function coursePage(){const list=findCourses(courses(),{query:courseQuery,region:courseRegion,holes:courseHoles,favorites:favoritesOnly?data.favorites:null,position:coursePosition}).filter(c=>!selectedCourseId||c.id===selectedCourseId);const regions=[...new Set(directory.map(c=>c.region))].sort((a,b)=>a.localeCompare(b,'ko'));return `<div class="page-top courses-top"><div><h1>구장·예약</h1></div>${btn('내 구장 등록','add-course','small')}</div><section class="card course-search"><div class="searchbox">${icon('search')}<input data-course-picker id="course-query" aria-label="구장 이름 또는 지역 검색" placeholder="구장 이름 · 시군구 검색" value="${esc(courseQuery)}"></div><div class="course-filters"><label><span>지역</span><select id="course-region" aria-label="지역"><option value="">전국</option>${regions.map(r=>`<option ${r===courseRegion?'selected':''}>${esc(r)}</option>`).join('')}</select></label><label><span>홀 수</span><select id="course-holes" aria-label="홀 수">${[['','전체 홀'],['9','9홀'],['18','18홀'],['27','27홀'],['36+','36홀 이상']].map(([v,t])=>`<option value="${v}" ${courseHoles===v?'selected':''}>${t}</option>`).join('')}</select></label></div><div class="course-tools">${btn(icon('pin')+(locating?' 위치 확인 중':coursePosition?' 가까운 순 ✓':' 내 주변'),'nearby',coursePosition?'primary':'',locating?'disabled':'')}${btn(icon('star')+' 찜한 구장','favorites',favoritesOnly?'primary':'',`aria-pressed="${favoritesOnly}"`)}${btn('예약처 찾기','booking-hub','soft')}</div></section><div class="course-results"><b>찾은 구장 ${list.length}곳</b>${btn('처음으로','reset-courses','small ghost')}</div>${legacyFavorites()}<div class="course-grid">${list.slice(0,courseLimit).map(c=>`<article class="card course-card"><div class="row between"><div class="chips"><span class="pill gray">${esc(c.region)}</span>${c.holes?`<span class="pill">${c.holes}홀</span>`:!data.courses.some(x=>x.id===c.id)?'<span class="pill gray">홀 수 확인 필요</span>':''}${c.distance!==null?`<span class="pill gold">${c.distance<1?'1km 이내':c.distance.toFixed(1)+'km'}</span>`:''}</div><button class="favorite ${data.favorites.includes(c.id)?'on':''}" data-action="favorite" data-id="${esc(c.id)}" aria-label="${esc(c.name)} 찜 ${data.favorites.includes(c.id)?'해제':'추가'}" aria-pressed="${data.favorites.includes(c.id)}">${icon('star')}<span>찜</span></button></div><h2>${esc(c.name)}</h2><p class="course-address">${esc(c.address||'주소 미등록')}</p><div class="course-card-actions">${btn('예약/안내','course-detail','primary',`data-id="${esc(c.id)}"`)}<a class="btn" href="https://map.naver.com/p/search/${encodeURIComponent(c.name+' '+c.address)}" target="_blank" rel="noopener">${icon('pin')} 길찾기</a>${btn('점수기록','course-start','soft',`data-id="${esc(c.id)}"`)}</div></article>`).join('')}</div>${!list.length?`<div class="card empty"><h2>조건에 맞는 구장이 없어요</h2>${btn('검색 조건 지우기','reset-courses','primary')}${btn('내 구장 등록','add-course')}</div>`:''}${list.length>courseLimit?btn(`구장 더 보기 (${Math.min(courseLimit,list.length)}/${list.length})`,'more-courses','full'):''}<p class="directory-note">구장 ${directory.length}곳 · 기본 목록 2026.10.27 · 공식 안내 보완 2026.11.20<br>휴장·요금·외지인 이용조건은 방문 전 운영기관에서 확인해 주세요.</p><div class="row course-bottom-links"><a class="btn" href="https://map.naver.com/p/search/${encodeURIComponent((courseRegion||courseQuery)+' 파크골프장')}" target="_blank" rel="noopener">지도에서 더 찾기</a><a class="btn" href="https://www.weather.go.kr/" target="_blank" rel="noopener">날씨 확인</a></div>`;}
function courseDetail(id){
 const c=courses().find(x=>x.id===id);if(!c)return;
 const own=data.courses.find(x=>x.id===id),source=officialCourses[own?.sourceCourseId||c.id],visit=visitInfo(source);
 const external=(url,label,cls='')=>`<a class="btn ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
 const query=encodeURIComponent(c.name+' '+(c.address||''));
 const portals=source?.bookingUrl||source?.method&&!source.method.includes('서울 공공서비스예약')?[]:portalsFor(c);
 modal(esc(c.name),`<div class="course-detail"><dl class="visit-facts">${[['오늘 이용',visit.today],['다른 지역 주민',visit.eligibility],['예약 방법',visit.method]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 ${source?`<p class="record-scope">${esc(source.label)} · 확인 ${esc(source.checked)}${source.periodEnd?' · 적용 종료 '+esc(source.periodEnd):''}</p>`:''}
 <div class="stack">${visit.bookingUrl?external(visit.bookingUrl,'구장 예약 페이지 열기','primary'):''}
 ${source?.url&&source.url!==visit.bookingUrl?external(source.url,visit.expired?'지난 공고 보기':'운영기관 안내 보기'):''}
 ${source?.phone&&/^[0-9 ()+-]+$/.test(source.phone)?`<a class="btn soft" href="tel:${source.phone.replace(/[^0-9+]/g,'')}">전화 문의 · ${esc(source.phone)}</a>`:''}
 ${portals.filter(p=>p.url!==visit.bookingUrl&&p.url!==source?.url).map(p=>external(p.url,p.name+'에서 구장 검색')).join('')}</div>
 <h3>구장 위치</h3><p class="detail-address">${esc(c.address||'주소 미등록')}${c.holes?' · '+c.holes+'홀':''}</p>
 <div class="detail-map-links">${external('https://map.naver.com/p/search/'+query,'네이버 지도')}${external('https://map.kakao.com/link/search/'+query,'카카오 지도')}${c.address?btn('주소 복사','copy-address','',`data-id="${esc(id)}"`):''}</div>
 ${own?`<p class="record-scope">이 기기에 등록한 구장</p><p>${esc(c.note)}</p>${btn('구장 제보문 만들기','prepare-course-note','full',`data-id="${esc(id)}"`)}${btn('내 구장 정보 수정','edit-course','full',`data-id="${esc(id)}"`)}`:''}
 ${btn('이 구장 같이 가요','share-course','soft full',`data-id="${esc(id)}"`)}${btn('여기서 점수 기록 시작','course-start','primary full',`data-id="${esc(id)}"`)}</div>`);
}
function bookingHub(){modal('예약처 찾기',`<div class="stack booking-hub-list">${bookingPortals.filter(p=>!courseRegion||p.region===courseRegion).map(p=>`<a class="btn full" href="${p.url}" target="_blank" rel="noopener">${esc(p.region)} · ${esc(p.name)} ↗</a>`).join('')||'<p>이 지역은 아직 연결된 예약처가 없어요. 구장의 지도에서 운영기관 연락처를 확인해 주세요.</p>'}</div>`);}

function friends(){return `<a class="back" href="#home">${icon('back')} 홈으로</a><div class="page-top"><div><h1>함께하면 더 즐거워요</h1><p class="muted">자주 치는 친구와 다음 라운드를 준비해요.</p></div>${btn('친구 추가','add-friend','primary')}</div><div class="two-col"><div><div class="card"><h2>내 파골 친구 <span class="pill">${data.friends.length}명</span></h2>${data.friends.length?data.friends.map((n,i)=>`<div class="leader-row"><span class="avatar c${i%4}">${esc(n.slice(0,1))}</span><b class="grow">${esc(n)}</b>${btn('삭제','delete-friend','small ghost',`data-index="${i}"`)}</div>`).join(''):`<div class="empty"><p>친구 이름을 저장해 두면<br>다음 라운드를 더 빨리 시작할 수 있어요.</p></div>`}<p class="muted" style="margin-top:12px">이름만 이 기기에 저장해요. 연락처 권한은 필요 없어요.</p></div><div class="section-head"><h2>우리의 다음 약속</h2>${btn('약속 만들기','add-meeting','small soft')}</div>${data.meetings.length?data.meetings.map(m=>`<article class="card" style="margin-bottom:15px"><div class="schedule"><div class="calendar-tile"><span>${date(m.date,{month:'short'})}</span><strong>${new Date(m.date).getDate()}</strong></div><div><h3>${esc(m.title)}</h3><p class="muted">${date(m.date,{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})}</p><p>${esc(m.course)}</p></div></div><p class="muted" style="margin-top:15px">${esc(m.names.join(' · '))}</p><p class="muted">${esc(m.note)}</p><div class="row" style="margin-top:17px">${btn('약속 공유','share-meeting','small soft',`data-id="${m.id}"`)}${btn('달력에 저장','calendar-meeting','small',`data-id="${m.id}"`)}${btn('조 편성','group-meeting','small',`data-id="${m.id}"`)}${btn('삭제','delete-meeting','small ghost',`data-id="${m.id}"`)}</div></article>`).join(''):`<div class="card empty">${icon('calendar')}<h3>다음 라운드 약속을 잡아 볼까요?</h3><p>날짜와 구장을 정하고 친구에게 공유해요.</p></div>`}</div><aside><div class="tip"><div class="eyebrow">${icon('people')} 함께하는 라운드</div><p>한 기기에서 최대 4명의 점수를 기록할 수 있어요. 약속 공유는 문자·카카오톡 등 기기 공유 기능을 이용해요.</p></div><div class="notice" style="margin-top:18px">약속은 이 기기에만 저장돼요. 친구에게 자동 전송되거나 참가 응답이 동기화되지는 않아요.</div></aside></div>`;}
function more(){return `<div class="page-top settings-top"><div><h1>설정</h1></div></div><div class="settings-layout"><section class="card settings-section"><h2>보기와 소리</h2><div class="setting-row font-row"><div><h3>글씨 크기</h3><p>내 눈에 편한 크기를 골라요.</p></div><div class="font-adjuster"><button class="btn font-arrow" data-action="font-step" data-delta="-1" aria-label="글씨 작게" ${data.settings.font===1?'disabled':''}>−</button><div class="font-example"><span style="font-size:${Math.round(17*data.settings.font)}px">가나다</span><small>(${['보통','크게','아주 크게'][[1,1.15,1.3].indexOf(data.settings.font)]})</small></div><button class="btn font-arrow" data-action="font-step" data-delta="1" aria-label="글씨 더 크게" ${data.settings.font===1.3?'disabled':''}>＋</button></div></div>${[['contrast','고대비 화면','야외에서도 더 선명하게 보세요.'],['voice','음성 읽기','입력한 점수를 소리로 확인해요.'],['vibrate','진동 알림','버튼을 누르면 가볍게 진동해요.']].map(([k,t,d])=>`<div class="setting-row"><div><h3>${t}</h3><p>${d}</p></div><button class="toggle ${data.settings[k]?'on':''}" data-action="toggle" data-key="${k}" role="switch" aria-checked="${data.settings[k]}" aria-label="${t}"></button></div>`).join('')}</section><div class="stack"><section class="card settings-section"><h2>내 기록을 안전하게</h2><p class="muted settings-summary">라운드 ${data.rounds.length}개 · 친구 ${data.friends.length}명 · 약속 ${data.meetings.length}개</p><div class="row backup-row">${btn(icon('download')+(storageLocked?' 보호된 원본 백업':' 전체 백업'),'backup','primary')}${btn('백업 불러오기','restore')}</div><input class="visually-hidden" id="restore-file" type="file" accept=".json,application/json"></section><section class="card settings-section settings-more-list"><h2>더 보기 &amp; 앱 관리</h2><div class="stack settings-links">${link(`<span class="row-label">${icon('info')}<span>처음 사용하는 분께</span></span><span class="row-chevron">${icon('chevron')}</span>`,'guide','full ghost settings-row-btn')}${link(`<span class="row-label">${icon('people')}<span>친구와 약속 관리</span></span><span class="row-chevron">${icon('chevron')}</span>`,'friends','full ghost settings-row-btn')}${appPromotionButton(false)}${btn(`<span class="row-label">${icon('doc')}<span>개인정보와 저장 안내</span></span><span class="row-chevron">${icon('chevron')}</span>`,'privacy','full ghost settings-row-btn')}${btn(`<span class="row-label">${icon('trash')}<span>이 기기의 데이터 삭제</span></span><span class="row-chevron">${icon('chevron')}</span>`,'delete-data','full danger settings-row-btn')}</div></section></div></div>`;}
function guide(){return `<a class="back" href="#home">${icon('back')} 홈으로</a><div class="page-top"><div><h1>처음이어도, 참 쉬워요</h1><p class="muted">세 가지만 기억하고 즐겁게 출발하세요.</p></div></div><div class="quick-grid">${[['1','라운드 시작','구장 이름, 홀 수, 함께 치는 분의 이름을 입력해요.'],['2','점수 입력','2타·3타·4타·5타·6타 중 내 점수를 눌러요.'],['3','완료하고 공유','모든 홀을 입력하면 점수표를 저장하고 나눌 수 있어요.']].map(([n,t,d])=>`<div class="card"><span class="avatar">${n}</span><h3 style="margin:15px 0 9px">${t}</h3><p class="muted">${d}</p></div>`).join('')}</div><div class="two-col" style="margin-top:24px"><section class="card"><h2>자주 묻는 질문</h2>${[['잘못 눌렀어요.','입력 취소를 누르거나 올바른 타수를 다시 눌러요. 전체 점수표에서도 고칠 수 있어요.'],['인터넷이 안 되면요?','한 번 앱을 열어 오프라인 준비가 끝나면 같은 기기·브라우저에서 점수를 기록할 수 있어요. 외부 구장 안내와 메시지 전송에는 인터넷이 필요해요.'],['벌타는 어떻게 넣나요?','점수를 고른 뒤 ‘벌타 +1’을 눌러요. 표시 타수에 벌타가 포함돼요.'],['파는 어디서 바꾸나요?','홀 화면 오른쪽의 파 선택 메뉴에서 3·4·5로 바꿔요. 현장 코스 표지판을 확인해 주세요.'],['가족에게 기록을 보내고 싶어요.','결과 화면에서 ‘점수와 링크 보내기’를 누르세요. 보낼 내용을 확인한 뒤 카카오톡·메시지를 고르거나 사진으로 저장할 수 있어요. 지원되지 않는 기기는 글 복사를 이용하세요.']].map(([q,a])=>`<details style="padding:18px 0;border-bottom:1px solid var(--line)"><summary style="cursor:pointer;font-weight:700;min-height:35px">${q}</summary><p class="muted" style="margin-top:12px">${a}</p></details>`).join('')}</section><div class="stack"><section class="card"><h2>라운드 전 준비물</h2><div class="checklist">${['파크골프 클럽과 공','모자·편안한 운동화','물·햇빛 가리개','구장 이용 신분증·예약 확인','앞사람과 안전거리 확인'].map((t,i)=>`<label><input type="checkbox" data-check="${i}">${t}</label>`).join('')}</div></section><div class="notice">골프 규칙·벌타 판정은 현장 운영자 또는 대회 규정을 따라 주세요. 이 앱은 타수 기록과 계산을 돕는 도구예요.</div>${link('첫 라운드 시작하기','start','primary')}</div></div>`;}
function missing(){return `<div class="empty"><h1>기록을 찾을 수 없어요</h1><p>삭제되었거나 다른 기기에서 만든 기록일 수 있어요.</p>${link('내 기록으로','records','primary')}</div>`;}
function describeFocus(el){
 if(!el||el===document.body)return null;
 return {node:el,id:el.id,action:el.dataset?.action,dataset:{...el.dataset},name:el.name,href:el.getAttribute?.('href'),tag:el.tagName};
}
function findFocus(d){
 if(!d)return null;if(d.node?.isConnected&&!d.node.closest('[inert]'))return d.node;
 if(d.id){const el=document.getElementById(d.id);if(el)return el;}
 const list=d.action?document.querySelectorAll('[data-action]'):d.href?document.querySelectorAll('a[href]'):d.name?document.querySelectorAll('input,select,textarea'):[];
 return [...list].find(el=>d.action?Object.entries(d.dataset).every(([k,v])=>el.dataset[k]===v):d.href?el.getAttribute('href')===d.href:el.name===d.name)||null;
}
function ensureShell(){
 if($('#app > header')&&$('#main')&&$('#app > footer')&&$('#app > .bottomnav'))return;
 $('#app').innerHTML=header()+`<main id="main" tabindex="-1"></main><footer><div class="footer-inner"><span>가자, 파골! · 함께 걷는 즐거움</span><span>가입 없이 · 내 기기에 기록</span></div></footer>`+bottom();
}
function syncChrome(route){
 const isScoreFlow=['score','table','result'].includes(route);
 document.querySelectorAll('#app > header .topnav a[data-route], #app > .bottomnav a[data-route]').forEach(a=>{
  const path=a.dataset.route,active=path===route||(path==='start'&&isScoreFlow);
  a.classList.toggle('active',active);
  if(path===route||(a.closest('.topnav')&&active))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 const voiceBtn=$('#app > header .header-voice');
 if(voiceBtn){
  const voice=!!data.settings.voice;
  voiceBtn.setAttribute('aria-pressed',String(voice));
  voiceBtn.setAttribute('aria-label',`음성 읽기 ${voice?'끄기':'켜기'}`);
 }
 const promoBtn=$('#app > header .header-install');
 const desiredAction=promotionAction(standalone(),appInstalled);
 if(promoBtn&&promoBtn.dataset.action!==desiredAction){
  promoBtn.outerHTML=appPromotionButton(true);
 }
}
function fitButtonLabels(){
 const targets=document.querySelectorAll('header .utility-copy > span, .bottomnav a span, .quick-card h3, .segment, .quick-score, .course-tools .btn, .course-card-actions .btn, .backup-row .btn, .round-actions .btn, .round-move .score-actions .btn, .app-invite .btn');
 for(const el of targets){
  el.style.removeProperty('font-size');
  if(!el.clientWidth)continue;
  let fs=parseFloat(getComputedStyle(el).fontSize);
  const minFs=el.closest('header,.bottomnav')?9.5:12;
  let tries=0;
  while((el.scrollWidth>el.clientWidth+1)&&fs>minFs&&tries<14){
   fs=Math.max(minFs,+(fs-0.5).toFixed(1));
   el.style.setProperty('font-size',fs+'px','important');
   tries++;
  }
 }
}
function observeLayout(){
 layoutObserver?.disconnect();
 const measure=()=>{
  fitButtonLabels();
  const headerH=$('#app > header')?.offsetHeight||0;
  const navH=$('#app > .bottomnav')?.offsetHeight||0;
  const footerH=$('#app > footer')?.offsetHeight||0;
  const moveH=$('.round-move')?.offsetHeight||0;
  document.documentElement.style.setProperty('--header-height',headerH+'px');
  document.documentElement.style.setProperty('--nav-height',navH+'px');
  document.documentElement.style.setProperty('--footer-height',footerH+'px');
  document.documentElement.style.setProperty('--move-height',moveH+'px');
 };
 measure();requestAnimationFrame(measure);
 if('ResizeObserver'in window){layoutObserver=new ResizeObserver(measure);for(const el of document.querySelectorAll('#app > header,#app > footer,.bottomnav,.round-move'))layoutObserver.observe(el);}
}
function render(){
 const target=location.hash||'#home',changed=target!==renderedHash,focus=$('#main')?.contains(document.activeElement)?describeFocus(document.activeElement):null,y=window.scrollY;
 const openedStartOptions=!changed&&$('.start-options')?.open;
 const route=nav().route,pages={home,start,score,table,result,records,courses:coursePage,course:sharedCoursePage,friends,more,guide};
 document.documentElement.style.setProperty('--font-scale',data.settings.font);document.body.classList.toggle('contrast',data.settings.contrast);document.body.classList.toggle('scoring',route==='score');
 if(changed)coursePicker?.close();
 ensureShell();
 syncChrome(route);
 $('#main').innerHTML=`${chromeNotice()}${storageNotice()}${deletedNotice()}${(pages[route]||home)()}`;
 if(openedStartOptions&&$('.start-options'))$('.start-options').open=true;
 renderedHash=target;const title=$('#main h1');if(title)title.tabIndex=-1;
 if(changed&&!$('.modal')){(title||$('#main'))?.focus({preventScroll:true});window.scrollTo({top:routeScroll.get(target)||0,behavior:'instant'});}
 else if(!$('.modal')&&!$('#app').inert){const restored=findFocus(focus)||(focus?title||$('#main'):null);restored?.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});}
 observeLayout();
}
let modalAppWasInert=false,modalOverflow='';
function modal(title,body){
 const replacing=!!$('.modal'),inside=replacing?describeFocus(document.activeElement):null;
 if(!replacing){modalFocus=describeFocus(document.activeElement);modalAppWasInert=$('#app').inert;modalOverflow=document.body.style.overflow;}
 coursePicker?.close();$('#app').inert=true;
 $('#modal-root').innerHTML=`<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-top"><h2 id="modal-title">${title}</h2>${btn(icon('close'),'close','iconbtn','aria-label="닫기"')}</div>${body}</section></div>`;
 document.body.style.overflow='hidden';document.body.classList.add('modal-open');
 requestAnimationFrame(()=>{fitButtonLabels();const restored=inside?.id?document.getElementById(inside.id):null;(restored||$('.modal button,.modal input,.modal select'))?.focus({preventScroll:true});});
}
function closeModal(){
 if(!$('.modal'))return;
 coursePicker?.close();$('#modal-root').innerHTML='';$('#app').inert=modalAppWasInert;
 document.body.style.overflow=modalOverflow;document.body.classList.remove('modal-open');
 if(!$('#app').inert)(findFocus(modalFocus)||$('#main h1')||$('#main'))?.focus({preventScroll:true});modalFocus=null;
}
function confirmDialog(title,text,action){modal(title,`<p style="margin-bottom:23px">${text}</p><div class="row">${btn('취소','close','grow')}${btn('확인',action,'primary grow')}</div>`);}
function captureForm(){const f=$('#start-form');if(f){formCourse=f.elements.course.value;formPar=+f.elements.par.value;formMyPlayer=+f.elements.myPlayer.value;for(let i=0;i<formCount;i++)formNames[i]=f.elements['name'+i]?.value||'';}}
function numberModal(p,h=hole){const r=round();modal(`${esc(r.names[p])} · ${h+1}번 홀`, `<p class="muted" style="margin-bottom:17px">다른 점수</p><div class="number-grid">${Array.from({length:12},(_,i)=>`<button class="${r.scores[p][h]===i+1?'selected':''}" data-action="choose-number" data-player="${p}" data-hole="${h}" data-value="${i+1}">${i+1}타</button>`).join('')}</div><div class="row">${btn('벌타 +1','modal-penalty','soft grow',`data-player="${p}" data-hole="${h}"`)}${btn('입력 지우기','clear-score','grow',`data-player="${p}" data-hole="${h}"`)}</div><form id="other-score" style="margin-top:18px" data-player="${p}" data-hole="${h}"><label for="other-number" class="muted">13타 이상은 직접 입력 (최대 30타)</label><div class="row" style="margin-top:7px"><input style="flex:1;width:100px" id="other-number" name="number" type="number" min="1" max="30" step="1" inputmode="numeric" required><button class="btn primary">입력</button></div></form>`);}

function setAt(p,h,n){
 try{
  let r=round();if(!r)return;
  if(r.status==='done'&&n===null){toast('완료된 기록은 점수 고치기에서 지울 수 있어요.');return;}
  const next=setScore(r,p,h,n),label=`${r.names[p]} 님 ${h+1}번 홀 ${n===null?'입력 지우기':n+'타'}`;
  singleDraftKey='';
  updateRound(next,{label,failure:label+' 내용을 저장하지 못했어요.',player:p,hole:h,value:n},()=>{
   try{if(n!==null&&!localStorage.getItem('pagol-first-score')){localStorage.setItem('pagol-first-score','1');track('first_score_saved',new URLSearchParams(location.search).get('from'));}}catch{}
   if(entryMode==='single'&&r.names.length>1&&r.scores[p][h]===null&&n!==null&&location.hash.startsWith('#score/')){
    const current=round();
    if(current&&current.currentHole===h){
     const missing=holeProgress(current,h).firstMissing;
     if(missing>=0){entryPlayer=missing;lastAutoValue=n;lastAutoAdvance=performance.now();requestAnimationFrame(()=>document.querySelector('.pick-scorer[aria-pressed="true"]')?.focus({preventScroll:true}));}
    }
   }
   document.getElementById('score-announcement').textContent=label+' 저장됨';
   feedback(`${r.names[p]}, ${h+1}번 홀 ${n===null?'입력 지움':n+'타'}`);
  });
 }catch(e){toast(e.message);}
}
function textResult(r){return `가자, 파골! ⛳\n${r.course}\n${date(r.date,{year:'numeric',month:'long',day:'numeric'})} · ${r.holes}홀\n\n${summary(r).map((v,i)=>`${publicName(v.name,i,shareFullNames&&!!$('#share-full-names'))}: ${v.total}타 (${rel(v.relative)})`).join('\n')}\n\n오늘도 함께해서 즐거웠어요!\n다음 경기 점수도 간단하게\n${shareLink('result')}`;}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
async function copyText(t,kind=null){try{await navigator.clipboard.writeText(t);if(kind)track('copy_success',kind);toast('복사했어요. 카카오톡이나 SNS에 붙여넣어 주세요.');}catch(e){modal('글을 길게 눌러 복사하세요',`<textarea readonly rows="10">${esc(t)}</textarea>`);}}
async function share(t,title='가자, 파골!',kind='app'){if(navigator.share){try{await navigator.share({title,text:t});track('share_api_resolved',kind);return;}catch(e){if(e.name==='AbortError')return;}}await copyText(t,kind);}
function formatYmd(iso){const d=new Date(iso);return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;}
function scorecardFileBase(r){const d=new Date(r.date);const ymd=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return `가자-파골-점수표-${ymd}`;}
function renderScorecardCanvas(r){
 const sums=summary(r),n=r.names.length,pad=46,W=1080,tableW=W-pad*2;
 const headerH=146,rowH=46,thH=56,totH=54,relH=52,footH=46;
 const tableTop=pad+headerH,H=tableTop+thH+r.holes*rowH+totH+relH+footH+pad;
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d');
 x.fillStyle='#ffffff';x.fillRect(0,0,W,H);
 const fontStack="Pretendard,'Noto Sans KR',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
 // Top header: played date + course name on left
 x.fillStyle='#26734D';x.font=`700 26px ${fontStack}`;x.textAlign='left';x.textBaseline='alphabetic';
 x.fillText(date(r.date,{year:'numeric',month:'long',day:'numeric',weekday:'short'}),pad,pad+34);
 x.fillStyle='#132c1e';x.font=`800 38px ${fontStack}`;
 x.fillText(`${r.course||'파크골프장'} · ${r.holes}홀`,pad,pad+86,tableW-280);
 // Date stamp aligned above top-right of players columns
 const dateStamp=`날짜 ${formatYmd(r.date)}`;
 x.font=`700 22px ${fontStack}`;
 const pillW=Math.max(210,Math.ceil(x.measureText(dateStamp).width)+36),pillH=42;
 const pillX=W-pad-pillW,pillY=tableTop-pillH-12;
 x.fillStyle='#EBF3EE';x.strokeStyle='#C5D9CD';x.lineWidth=2;
 x.beginPath();x.roundRect(pillX,pillY,pillW,pillH,10);x.fill();x.stroke();
 x.fillStyle='#1F5E3F';x.textAlign='center';x.textBaseline='middle';
 x.fillText(dateStamp,pillX+pillW/2,pillY+pillH/2+1);
 // Subtle label above left of table
 x.fillStyle='#53695b';x.font=`600 21px ${fontStack}`;x.textAlign='left';x.textBaseline='middle';
 x.fillText('가자, 파골! · 전체 점수표',pad,pillY+pillH/2+1);
 // Table columns identical to on-screen table: 홀 | 파 | players...
 const holeW=112,parW=112,playerW=(tableW-holeW-parW)/Math.max(1,n);
 const colX=[pad,pad+holeW,pad+holeW+parW,...Array.from({length:n},(_,i)=>pad+holeW+parW+i*playerW)];
 const colW=[holeW,parW,...Array.from({length:n},()=>playerW)];
 const drawRow=(y,h,cells,opts={})=>{
  x.fillStyle=opts.bg||'#ffffff';x.fillRect(pad,y,tableW,h);
  x.strokeStyle='#D3E1D8';x.lineWidth=1.5;x.strokeRect(pad,y,tableW,h);
  let cx=pad;
  for(let i=0;i<cells.length;i++){
   if(i>0){x.beginPath();x.moveTo(cx,y);x.lineTo(cx,y+h);x.stroke();}
   x.fillStyle=(opts.colors&&opts.colors[i])||opts.color||'#132c1e';
   x.font=`${opts.weight||600} ${opts.size||24}px ${fontStack}`;
   x.textAlign='center';x.textBaseline='middle';
   x.fillText(String(cells[i]),cx+colW[i]/2,y+h/2+1,colW[i]-14);
   cx+=colW[i];
  }
 };
 let y=tableTop;
 drawRow(y,thH,['홀','파',...r.names],{bg:'#EBF3EE',color:'#1F5E3F',weight:800,size:24});
 y+=thH;
 for(let h=0;h<r.holes;h++){
  drawRow(y,rowH,[h+1,r.pars[h],...r.scores.map(row=>row[h]??'–')],{bg:h%2?'#F7FAF8':'#FFFFFF',color:'#1c3527',weight:650,size:23});
  y+=rowH;
 }
 drawRow(y,totH,['합계',r.pars.reduce((a,b)=>a+b,0),...sums.map(s=>s.total)],{bg:'#E1EFE7',color:'#123523',weight:800,size:25});
 y+=totH;
 const relColors=['#1c3527','#53695b',...sums.map(s=>s.relative<0?'#26734D':s.relative>0?'#C6554D':'#53695b')];
 drawRow(y,relH,['파 대비','–',...sums.map(s=>rel(s.relative))],{bg:'#FFFFFF',colors:relColors,weight:800,size:23});
 y+=relH;
 // Outer crisp frame
 x.strokeStyle='#26734D';x.lineWidth=2.5;x.strokeRect(pad,tableTop,tableW,y-tableTop);
 // Footer note
 x.fillStyle='#5d7366';x.font=`500 19px ${fontStack}`;x.textAlign='left';x.textBaseline='middle';
 x.fillText('‘–’는 미입력 점수이며 합계에는 입력한 타수만 포함됩니다.',pad,y+footH/2+4);
 x.textAlign='right';x.fillText(formatYmd(r.date),W-pad,y+footH/2+4);
 return c;
}
function scorecardJpgBlob(r){
 const c=renderScorecardCanvas(r);
 return new Promise(resolve=>c.toBlob(blob=>resolve({blob,width:c.width,height:c.height}),'image/jpeg',0.94));
}
async function scorecardPdfBlob(r){
 const {blob,width,height}=await scorecardJpgBlob(r);
 const jpg=new Uint8Array(await blob.arrayBuffer());
 const pageW=595.28,margin=20,drawW=pageW-margin*2,drawH=+(drawW*height/width).toFixed(2);
 const pageH=Math.max(841.89,+(drawH+margin*2).toFixed(2));
 const drawY=+(pageH-margin-drawH).toFixed(2);
 const enc=new TextEncoder();
 const chunks=[];let offset=0;
 const push=b=>{const u=typeof b==='string'?enc.encode(b):b;chunks.push(u);offset+=u.length;};
 push('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');
 const offsets=[0];
 const obj=(id,body)=>{offsets[id]=offset;push(`${id} 0 obj\n`);body();push('\nendobj\n');};
 obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
 obj(3,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
 obj(4,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(jpg);push('\nendstream');});
 const streamStr=`q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${margin.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
 const streamBytes=enc.encode(streamStr);
 obj(5,()=>{push(`<< /Length ${streamBytes.length} >>\nstream\n`);push(streamBytes);push('endstream');});
 const xrefPos=offset;
 push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
 for(let i=1;i<offsets.length;i++)push(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);
 push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
 const out=new Uint8Array(offset);let pos=0;for(const u of chunks){out.set(u,pos);pos+=u.length;}
 return new Blob([out],{type:'application/pdf'});
}
async function sharePdfBlob(blob,filename,title){
 if(window.PagolPlatform?.shareFile){window.PagolPlatform.shareFile(blob,filename,title);return;}
 try{
  const file=new File([blob],filename,{type:'application/pdf'});
  if(navigator.share&&navigator.canShare?.({files:[file]})){
   await navigator.share({files:[file],title,text:`${title} 점수표 PDF`});
   return;
  }
 }catch(e){if(e.name==='AbortError')return;}
 download(blob,filename);
 toast('PDF를 저장했어요. 카카오톡이나 SNS에서 저장된 파일을 첨부해 보내주세요.');
}
function saveScorecardModal(r){
 modal('결과 저장',`<div class="stack"><p class="muted">${date(r.date,{year:'numeric',month:'long',day:'numeric'})} · ${esc(r.course)} (${r.holes}홀)</p>${btn(icon('download')+' 이미지(JPG)로 저장','save-table-jpg','primary full')}${btn(icon('doc')+' PDF 파일로 저장','save-table-pdf','soft full')}${btn(icon('share')+' PDF 공유하기 (카카오톡 · SNS)','share-table-pdf','full')}</div>`);
}
async function imageResult(r){const {blob}=await scorecardJpgBlob(r);return blob;}
function courseModal(id){const c=data.courses.find(c=>c.id===id);modal(c?'내 구장 수정':'내 구장 등록',`<form id="course-form" data-id="${c?.id||''}" data-source-id="${esc(c?.sourceCourseId||'')}"><p class="record-scope">이 기기의 내 구장 목록에 저장해요.</p><div class="field"><label>구장 이름<input data-course-picker name="name" required maxlength="80" placeholder="구장명 · 초성으로 찾기" value="${esc(c?.name||'')}"></label></div><div class="field"><label>지역<input name="region" required maxlength="40" placeholder="예: 경기 용인" value="${esc(c?.region||'')}"></label></div><div class="field"><label>주소<input name="address" maxlength="200" value="${esc(c?.address||'')}"></label></div><div class="field"><label>방문 전 기억할 점<textarea name="note" maxlength="1000" placeholder="주차, 연락처, 예약 방법 등을 적어 두세요.">${esc(c?.note||'')}</textarea></label></div><button class="btn primary full">저장하기</button>${c?btn('이 구장 삭제','delete-course','danger full',`style="margin-top:10px" data-id="${c.id}"`):''}</form>`);}
function meetingModal(){const now=new Date(Date.now()+86400000);now.setMinutes(now.getMinutes()-now.getTimezoneOffset());modal('다음 라운드 약속',`<form id="meeting-form"><div class="field"><label>약속 이름<input name="title" maxlength="80" placeholder="예: 즐거운 토요 파골" required></label></div><div class="field"><label>날짜와 시간<input name="date" type="datetime-local" value="${now.toISOString().slice(0,16)}" required></label></div><div class="field"><label>구장 이름<input data-course-picker name="course" maxlength="80" placeholder="구장명 · 초성으로 찾기" required></label></div><div class="field"><label>함께하는 분 (쉼표로 구분)<input name="names" maxlength="1000" placeholder="나, 김친구, 이친구" value="${esc(data.friends.slice(0,8).join(', '))}"></label></div><div class="field"><label>전달할 내용<textarea name="note" maxlength="1000" placeholder="준비물, 집합 장소, 회비 등을 적어 주세요."></textarea></label></div><button class="btn primary full">약속 저장하기</button></form>`);}
function meetingText(m){return meetingShareText(m,date(m.date,{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}));}
function safeMeetingText(m){const chosen=courses().find(c=>sameVenue(m,c)),place=m.courseAddress||chosen?.address;const address=place?`주소: ${place}\n`:'';return meetingText({...m,names:[],note:''}).replace('함께: \n',address).replace(APP_SHARE_URL,shareLink('meeting')+'&open=chrome');}
let selectedName=0;document.addEventListener('focusin',e=>{const match=e.target.name?.match(/^name(\d)$/);if(match)selectedName=+match[1];});
document.querySelector('.skip')?.addEventListener('click',e=>{
 e.preventDefault();
 $('#main')?.focus();
});
document.addEventListener('click',async e=>{const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action,r=round(),p=+el.dataset.player,h=+(el.dataset.hole??hole);try{switch(a){
 case'entry-mode':entryMode=el.dataset.mode==='single'?'single':'cards';entryKey='';singleDraftKey='';try{localStorage.setItem('pagol-entry-mode',entryMode);}catch{}render();break;
 case'pick-scorer':entryPlayer=p;singleDraftKey='';lastAutoAdvance=-Infinity;render();break;
 case'single-draft':{const dk=`${r.id}/${h}/${p}`;if(singleDraftKey!==dk){singleDraftKey=dk;singleDraftValue=r.scores[p][h]??r.pars[h];}singleDraftValue=Math.min(30,Math.max(1,(singleDraftValue??r.pars[h])+(+el.dataset.delta)));render();break;}
 case'single-commit':{const dk=`${r.id}/${h}/${p}`;const val=singleDraftKey===dk&&singleDraftValue!==null?singleDraftValue:(r.scores[p][h]??r.pars[h]);singleDraftKey='';setAt(p,h,val);break;}
 case'save-scorecard':if(r)saveScorecardModal(r);break;
 case'save-table-jpg':{if(!r)break;const {blob}=await scorecardJpgBlob(r);if(blob){download(blob,`${scorecardFileBase(r)}.jpg`);closeModal();toast('점수표 이미지(JPG)를 저장했어요.');}break;}
 case'save-table-pdf':{if(!r)break;const blob=await scorecardPdfBlob(r);if(blob){download(blob,`${scorecardFileBase(r)}.pdf`);closeModal();toast('점수표 PDF 파일을 저장했어요.');}break;}
 case'share-table-pdf':{if(!r)break;const blob=await scorecardPdfBlob(r);if(blob){closeModal();await sharePdfBlob(blob,`${scorecardFileBase(r)}.pdf`,`${r.course||'가자, 파골!'} (${formatYmd(r.date)})`);}break;}
 case'retry-save':await retrySave();break;case'replace-score':await retrySave(true);break;
 case'discard-save':dataSession.discard();pendingAfter=null;syncSession();render();toast('미저장 입력을 취소했어요. 기존 기록은 유지돼요.');break;
 case'backup-pending':if(dataSession.pending){download(new Blob([JSON.stringify(dataSession.pending.next,null,2)],{type:'application/json'}),'가자-파골-미저장입력포함-백업.json');toast('미저장 입력을 포함한 백업 파일을 저장했어요.');}break;
 case'restore-deleted':if(lastDeleted&&requireSaved()){const snapshot=lastDeleted;commitData(restoreDeletedRound(data,snapshot.round,snapshot.index),{label:'삭제한 경기 되돌리기'},()=>{lastDeleted=null;toast('경기를 되돌렸어요.');});}break;
 case'dismiss-deleted':lastDeleted=null;render();break;
 case'show-record-detail':{const detail=$('.records-detail');if(detail){detail.open=true;detail.querySelector('summary').focus();detail.scrollIntoView({block:'start',behavior:'smooth'});}break;}
 case'invite-app':inviteApp();break;case'copy-app-link':await copyText(PLAY_STORE_URL,'app');break;case'share-app':await share(appInviteShareText(),'가자, 파골!','app');break;case'dismiss-chrome':chromePromptDismissed=true;$('#chrome-open-notice')?.remove();break;case'new-round':selectedStartCourse=null;freshStart=true;formCourse='';formCourseHoles=null;formNames=['','','',''];formMyPlayer=0;formCount=4;formHoles=9;formPar=3;if(location.hash==='#start')render();else go('start');break;case'back':if(history.length>1)history.back();else go('home');break;case'close':closeModal();break;case'font-step':commitData({...data,settings:{...data.settings,font:stepFont(data.settings.font,+el.dataset.delta)}},{label:'글씨 크기'});break;case'font-cycle':commitData({...data,settings:{...data.settings,font:[1,1.15,1.3][([1,1.15,1.3].indexOf(data.settings.font)+1)%3]}},{label:'글씨 크기'},()=>toast('글씨 크기를 바꿨어요.'));break;case'font':commitData({...data,settings:{...data.settings,font:+el.dataset.value}},{label:'글씨 크기'});break;case'voice-toggle':commitData({...data,settings:{...data.settings,voice:!data.settings.voice}},{label:'음성 읽기 설정'},()=>{toast(data.settings.voice?'음성 읽기를 켰어요.':'음성 읽기를 껐어요.');speak('음성 읽기를 켰어요');});break;case'toggle':commitData({...data,settings:{...data.settings,[el.dataset.key]:!data.settings[el.dataset.key]}},{label:'설정'},()=>{if(el.dataset.key==='voice')speak('음성 읽기를 켰어요');});break;case'holes':captureForm();formHoles=+el.dataset.value;render();break;case'count':captureForm();formCount=+el.dataset.value;render();break;case'pick-friend':captureForm();formNames[Math.min(selectedName,formCount-1)]=data.friends[+el.dataset.index];selectedName=Math.min(selectedName+1,formCount-1);render();break;case'step':{const n=(r.scores[p][hole]??r.pars[hole])+(+el.dataset.delta);setAt(p,hole,Math.min(30,Math.max(1,n)));break;}case'quick-score':if(!writing&&!(entryMode==='single'&&lastAutoValue===+el.dataset.value&&performance.now()-lastAutoAdvance<300))setAt(p,h,+el.dataset.value);break;case'penalty':if(r.scores[p][hole]!==null)setAt(p,hole,Math.min(30,r.scores[p][hole]+1));break;case'select-hole':modal('몇 번 홀로 갈까요?',`<div class="hole-picker">${Array.from({length:r.holes},(_,h)=>`<button class="hole ${r.scores.every(row=>row[h]!==null)?'entered':''} ${h===hole?'current':''}" data-action="jump" data-hole="${h}">${h+1}홀${r.scores.every(row=>row[h]!==null)?' ✓':''}</button>`).join('')}</div>`);break;case'number':numberModal(p);break;case'table-number':numberModal(p,h);break;case'choose-number':setAt(p,h,+el.dataset.value);break;case'clear-score':setAt(p,h,null);break;case'modal-penalty':setAt(p,h,Math.min(30,(r.scores[p][h]??r.pars[h])+1));break;case'undo':singleDraftKey='';if(requireSaved())updateRound(undo(r),{label:'마지막 입력 취소'},()=>toast('마지막 입력을 되돌렸어요.'));break;case'jump':if(requireSaved())updateRound({...r,currentHole:h},{label:'홀 이동'},()=>window.scrollTo({top:0}));break;case'previous':if(requireSaved())updateRound({...r,currentHole:Math.max(0,hole-1)},{label:'이전 홀 이동'},()=>window.scrollTo({top:0}));break;case'next':if(!requireSaved())return;
 if(!r.scores.every(row=>row[hole]!==null)){const missing=holeProgress(r,hole).firstMissing,card=$('#player-'+missing);if(entryMode==='single'){entryPlayer=missing;render();$('.single-pad .quick-score')?.focus();}card?.scrollIntoView({block:'center',behavior:'smooth'});card?.classList.add('needs-score');card?.querySelector('.quick-score')?.focus({preventScroll:true});toast(`${r.names[missing]} 님 점수를 선택해 주세요.`);return;}
 if(hole<r.holes-1)updateRound({...r,currentHole:hole+1},{label:'다음 홀 이동'},()=>{window.scrollTo({top:0});speak(`${hole+2}번 홀`);});
 else if(!isComplete(r)){const first=r.pars.findIndex((_,i)=>r.scores.some(row=>row[i]===null));updateRound({...r,currentHole:first},{label:'미입력 홀 이동'},()=>toast(`${first+1}번 홀에 아직 입력하지 않은 점수가 있어요.`));}
 else confirmDialog('경기를 마칠까요?','모든 홀의 점수가 입력됐어요. 완료 후에도 수정할 수 있어요.','finish');break;case'finish':if(!requireSaved())return;if(!isComplete(r)){toast('모든 홀을 입력해 주세요.');return;}updateRound({...r,status:'done',history:[]},{label:'경기 완료'},()=>go(`result/${r.id}`));break;case'pause':go('home');toast(storageError?'저장하지 못했어요. 백업해 주세요.':'여기까지 저장했어요. 다음에 이어서 기록해요.');break;case'read-hole':if(!('speechSynthesis'in window)){toast('이 기기는 음성 읽기를 지원하지 않아요.');break;}const u=new SpeechSynthesisUtterance(`${hole+1}번 홀. ${r.names.map((n,i)=>`${n} ${r.scores[i][hole]??'미입력'} 타`).join('. ')}`);u.lang='ko-KR';speechSynthesis.cancel();speechSynthesis.speak(u);break;case'print':window.print();break;case'copy-result':await copyText(textResult(r),'result');break;case'share-result':shareFullNames=false;track('share_intent','result');resultShareOptions();break;case'send-result':await share(textResult(r),'가자, 파골!','result');break;case'summary-result':{const blob=await summaryImage(r);if(blob){download(blob,'가자-파골-요약카드.png');track('card_saved','card');toast('QR이 포함된 요약 카드를 저장했어요.');}break;}case'share-course':sendCourse(el.dataset.id);break;case'image-result':{const blob=await imageResult(r);if(blob){download(blob,'가자-파골-점수표.png');toast('점수표 이미지를 저장했어요.');}else toast('이미지를 만들지 못했어요. 글 복사를 이용해 주세요.');break;}case'csv-warning':modal('이름이 포함된 CSV를 저장할까요?',`<p>모든 참가자의 원래 이름과 홀별 점수가 파일에 들어가요.</p><div class="row">${btn('돌아가기','share-result','grow')}${btn('CSV 저장','csv-result','primary grow')}</div>`);break;case'csv-result':{const cell=v=>'"'+String(v).replace(/"/g,'""')+'"';const safe=v=>/^[=+\-@\t\r]/.test(String(v))?"'"+v:v;const rows=[['홀','파',...r.names.map(safe)],...r.pars.map((v,h)=>[h+1,v,...r.scores.map(row=>row[h])]),['합계',r.pars.reduce((a,b)=>a+b,0),...summary(r).map(s=>s.total)]];download(new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'가자-파골-점수표.csv');closeModal();break;}case'reopen':confirmDialog('점수를 다시 수정할까요?','진행 중 상태로 바꿔 점수를 수정한 뒤 다시 완료할 수 있어요.','reopen-confirm');break;case'reopen-confirm':if(requireSaved())updateRound({...r,status:'active',history:[]},{label:'경기 다시 수정'},()=>go(`score/${r.id}`));break;case'delete-round':if(requireSaved())confirmDialog('이 기록을 삭제할까요?',`${esc(r.course)} · ${date(r.date)} · ${r.holes}홀<br>최근 한 경기만 앱을 닫기 전까지 되돌릴 수 있어요.`,'delete-round-confirm');break;case'delete-round-confirm':{if(!requireSaved())return;const snapshot={round:structuredClone(r),index:data.rounds.findIndex(x=>x.id===r.id)};commitData({...data,rounds:data.rounds.filter(x=>x.id!==r.id)},{label:'경기 삭제'},()=>{lastDeleted=snapshot;go('records');});}break;case'delete-active-round':requestActiveDelete(el.dataset.id);break;case'delete-active-confirm':{if(!requireSaved())return;const id=el.dataset.id,target=data.rounds.find(x=>x.id===id),snapshot={round:structuredClone(target),index:data.rounds.findIndex(x=>x.id===id)};commitData(removeActiveRound(data,id),{label:'진행 경기 삭제'},()=>{lastDeleted=snapshot;if(location.hash.endsWith('/'+id))go('records');toast('경기를 삭제했어요. 되돌리기로 복구할 수 있어요.');});}break;case'prepare-course-note':{
  const course=data.courses.find(item=>item.id===el.dataset.id);
  if(!course)return;
  const note=['파크골프장 등록 검토 요청',course.name,course.region,course.address].filter(Boolean).join('\n');
  modal('구장 제보문',`<p>구장명과 주소를 확인한 뒤 운영자에게 전달하세요.</p><pre class="share-preview">${esc(note)}</pre><div class="row">${btn('제보문 복사','copy-course-note','soft grow')}${btn('보낼 곳 선택','share-course-note','primary grow')}</div>`);
  break;
 }
 case'copy-course-note':await copyText($('.modal .share-preview').textContent);break;
 case'share-course-note':await share($('.modal .share-preview').textContent,'구장 등록 검토 요청','course');break;
 case'course-detail':courseDetail(el.dataset.id);break;case'booking-hub':bookingHub();break;case'copy-address':await copyText(courses().find(c=>c.id===el.dataset.id)?.address||'');break;case'more-courses':courseLimit+=24;render();break;case'reset-courses':courseQuery='';selectedCourseId=null;courseRegion='';courseHoles='';favoritesOnly=false;coursePosition=null;courseLimit=24;render();break;case'nearby':if(!navigator.geolocation){toast('위치를 확인할 수 없어요. 지역을 선택해 주세요.');break;}locating=true;render();navigator.geolocation.getCurrentPosition(pos=>{coursePosition={lat:pos.coords.latitude,lng:pos.coords.longitude};courseLimit=24;locating=false;if(nav().route==='courses')render();toast('가까운 구장부터 보여드려요.');},()=>{locating=false;if(nav().route==='courses')render();toast('위치를 확인하지 못했어요. 지역을 선택해 주세요.');},{enableHighAccuracy:false,timeout:12000,maximumAge:300000});break;case'favorites':courseLimit=24;selectedCourseId=null;favoritesOnly=!favoritesOnly;render();break;case'favorite':commitData({...data,favorites:data.favorites.includes(el.dataset.id)?data.favorites.filter(x=>x!==el.dataset.id):[...data.favorites,el.dataset.id]},{label:'구장 찜'});break;case'course-start':{if(!requireSaved())return;const c=courses().find(c=>c.id===el.dataset.id);if(!c)return;closeModal();freshStart=true;selectedStartCourse=c;formCourse=c.name;formCourseHoles=c.holes||null;formHoles=recordingHoles(c.holes)??(c.holes?null:9);formNames=['','','',''];formMyPlayer=0;formCount=4;go('start');}break;case'add-course':courseModal();break;case'edit-course':courseModal(el.dataset.id);break;case'delete-course':commitData({...data,courses:data.courses.filter(c=>c.id!==el.dataset.id),favorites:data.favorites.filter(id=>id!==el.dataset.id)},{label:'내 구장 삭제'});break;case'add-friend':modal('친구 이름을 알려 주세요',`<form id="friend-form"><div class="field"><label>이름<input name="name" maxlength="30" required placeholder="예: 김파골"></label></div><button class="btn primary full">친구 저장</button></form>`);break;case'delete-friend':{const index=+el.dataset.index;confirmDialog('친구 이름을 지울까요?',`${esc(data.friends[index])} 님을 자주 치는 친구에서 지워요. 기존 기록은 유지돼요.`,`delete-friend-confirm:${index}`);break;}case'add-meeting':meetingModal();break;case'share-meeting':{const m=data.meetings.find(m=>m.id===el.dataset.id);track('share_intent','meeting');modal('약속 보내기',`<div class="stack"><p class="tiny muted">명단과 메모는 빼고 일시·구장을 보내요.</p><pre class="share-preview">${esc(safeMeetingText(m))}</pre>${btn('약속과 앱 링크 보내기','send-meeting','primary full',`data-id="${esc(m.id)}"`)}</div>`);break;}case'send-meeting':{const m=data.meetings.find(m=>m.id===el.dataset.id);await share(safeMeetingText(m),'가자, 파골!','meeting');break;}case'calendar-meeting':{const m=data.meetings.find(m=>m.id===el.dataset.id),ics=s=>String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,x=>'\\'+x),stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';download(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//GajaPagol//KO\r\nBEGIN:VEVENT\r\nUID:${m.id}@gajapagol\r\nDTSTAMP:${stamp(new Date())}\r\nDTSTART:${stamp(m.date)}\r\nDTEND:${stamp(new Date(new Date(m.date).getTime()+7200000))}\r\nSUMMARY:${ics(m.title)}\r\nLOCATION:${ics(m.course)}\r\nDESCRIPTION:${ics(m.note)}\r\nEND:VEVENT\r\nEND:VCALENDAR`],{type:'text/calendar;charset=utf-8'}),'파골-약속.ics');break;}case'group-meeting':{const m=data.meetings.find(m=>m.id===el.dataset.id),names=[...m.names];for(let i=names.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[names[i],names[j]]=[names[j],names[i]];}const count=Math.ceil(names.length/4),groups=Array.from({length:count},()=>[]);names.forEach((n,i)=>groups[i%count].push(n));modal('즐거운 라운드 조 편성',names.length?`<p class="muted">최대 4명씩 무작위로 고르게 나눴어요. 다시 누르면 새로 편성돼요.</p><div class="groups">${groups.map((g,i)=>`<div class="group"><b>${i+1}조</b><p style="margin-top:9px">${g.map(esc).join(' · ')}</p></div>`).join('')}</div>${btn('편성표 복사','copy-groups','primary full',`data-id="${m.id}" data-groups="${esc(groups.map((g,i)=>`${i+1}조: ${g.join(', ')}`).join('\n'))}"`)}`:'<p>약속에 함께하는 분 이름을 먼저 입력해 주세요.</p>');break;}case'copy-groups':await copyText(el.dataset.groups);break;case'delete-meeting':confirmDialog('이 약속을 삭제할까요?','이 기기에 저장한 약속을 삭제해요. 공유한 메시지는 바뀌지 않아요.',`delete-meeting-confirm:${el.dataset.id}`);break;case'backup':if(storageLocked){if(rawDamaged!==null){download(new Blob([rawDamaged],{type:'application/json'}),'가자-파골-보호된-원본.json');toast('읽지 못한 원본 파일을 보관했어요.');}else toast('저장소에 접근할 수 없어요. 브라우저 설정을 확인해 주세요.');break;}download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),`가자-파골-백업-${new Date().toISOString().slice(0,10)}.json`);toast('백업 파일을 저장했어요.');break;case'restore':if(requireSaved())$('#restore-file')?.click();break;case'privacy':modal('내 정보, 이렇게 보관해요',`<div class="stack"><p>이름·점수·약속·설정은 현재 브라우저의 저장 공간에 보관해요. 별도 회원가입, 연락처 수집, 공개 순위표는 없어요.</p><p>기기를 바꾸면 자동으로 옮겨지지 않아요. 전체 백업 파일을 저장한 뒤 새 기기에서 불러와 주세요.</p><p>브라우저 데이터 삭제·시크릿 모드 종료·기기 분실 시 기록이 사라질 수 있어요. 백업 파일에도 친구 이름과 기록이 들어 있으니 안전하게 보관해 주세요.</p><p>기기 공유·지도·구장 예약 링크를 이용하면 해당 서비스의 개인정보 처리방침이 적용돼요. Sites 호스팅의 접속·인증 처리는 호스팅 서비스 정책을 따릅니다.</p></div>`);break;case'delete-data':confirmDialog('모든 데이터를 지울까요?','이 기기의 라운드·친구·구장·약속·설정을 모두 지워요. 먼저 백업했는지 확인해 주세요.','delete-data-confirm');break;case'delete-data-confirm':{
 if(!requireSaved())return;
 const result=await lockedWrite(()=>dataSession.replace(emptyData()));syncSession();
 if(result.ok){lastDeleted=null;pendingAfter=null;try{localStorage.removeItem(previousKey);localStorage.removeItem('pagol-sharing-stats');localStorage.removeItem('pagol-first-score');}catch{}closeModal();go('home');render();toast('이 기기의 데이터를 삭제했어요.');}
 else{closeModal();render();toast('데이터를 삭제하지 못했어요. 기존 기록을 유지했어요.');}
 }break;case'install':if(standalone()||appInstalled){markInstalled();break;}if(installEvent){const prompt=installEvent;installEvent=null;await prompt.prompt();const answer=await prompt.userChoice;if(answer.outcome==='accepted')toast('설치가 끝나면 홈 추가 버튼이 사라져요.');}else modal('홈 화면에 추가',`<div class="install-help"><div><b>아이폰 · 아이패드</b><p>Safari 공유 ${icon('share')} → <strong>홈 화면에 추가</strong></p></div><div><b>안드로이드</b><p>Chrome 메뉴 ⋮ → <strong>앱 설치</strong> 또는 <strong>홈 화면에 추가</strong></p></div></div>`);break;default:if(a.startsWith('delete-friend-confirm:')){commitData({...data,friends:data.friends.filter((_,i)=>i!==+a.split(':')[1])},{label:'친구 삭제'});}else if(a.startsWith('delete-meeting-confirm:')){commitData({...data,meetings:data.meetings.filter(m=>m.id!==a.split(':')[1])},{label:'약속 삭제'});}break;}}catch(err){toast(err.message||'처리하지 못했어요. 다시 시도해 주세요.');}});

document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,fd=new FormData(f);
 try{
  if(!requireSaved())return;
  if(f.id==='start-form'){
   captureForm();const typed=Array.from({length:formCount},(_,i)=>(fd.get('name'+i)||'').trim()),names=participantNames(typed,formCount);
   if(!formHoles){toast('오늘 기록할 홀 수를 먼저 선택해 주세요.');$('.segmented[aria-label="홀 수"] .segment')?.focus();return;}
   if(data.rounds.length>=1000){toast('경기 저장 한도에 도달했어요. 백업 후 이전 기록을 정리해 주세요.');return;}
   const r={...createRound({names,holes:formHoles,course:formCourse,pars:Array(formHoles).fill(+fd.get('par'))}),myPlayer:Math.min(formMyPlayer,formCount-1),...venueFields(selectedStartCourse?.name===formCourse?selectedStartCourse:null)};
   commitData({...data,rounds:[r,...data.rounds],friends:[...new Set([...data.friends,...typed.filter(Boolean)])].slice(0,100)},{label:'새 경기 시작'},()=>{freshStart=false;go(`score/${r.id}`);});
  }else if(f.id==='other-score')setAt(+f.dataset.player,+f.dataset.hole,+fd.get('number'));
  else if(f.id==='friend-form'){
   const name=fd.get('name').trim();if(!name){toast('친구 이름을 입력해 주세요.');return;}
   if(data.friends.includes(name)){toast('이미 저장한 친구예요.');return;}
   if(data.friends.length>=100){toast('친구는 100명까지 저장할 수 있어요.');return;}
   commitData({...data,friends:[...data.friends,name]},{label:'친구 저장'});
  }else if(f.id==='course-form'){
   const source=directory.find(c=>c.id===f.dataset.sourceId&&c.name===fd.get('name').trim()&&c.address===fd.get('address').trim());
   const c={...(source?{sourceCourseId:source.id}:{}),id:f.dataset.id||uid(),name:fd.get('name').trim(),region:fd.get('region').trim(),address:fd.get('address').trim(),note:fd.get('note').trim()};
   if(!c.name||!c.region){toast('구장 이름과 지역을 입력해 주세요.');return;}
   if(data.courses.length>=500&&!f.dataset.id){toast('구장은 500개까지 저장할 수 있어요.');return;}
   commitData({...data,courses:f.dataset.id?data.courses.map(x=>x.id===c.id?c:x):[...data.courses,c]},{label:'내 구장 저장'});
  }else if(f.id==='meeting-form'){
   const names=fd.get('names').split(/[,，]/).map(n=>n.trim()).filter(Boolean);
   if(names.length>100||names.some(n=>n.length>30)){toast('참가자는 100명, 이름은 30자까지 입력해 주세요.');return;}
   if(!fd.get('title').trim()||!fd.get('course').trim()){toast('약속 이름과 구장을 입력해 주세요.');return;}
   if(data.meetings.length>=500){toast('약속은 500개까지 저장할 수 있어요.');return;}
   const chosen=courses().find(c=>c.id===f.elements.course.dataset.selectedId&&c.name===fd.get('course').trim());
   const meeting={...venueFields(chosen),id:uid(),title:fd.get('title').trim(),date:new Date(fd.get('date')).toISOString(),course:fd.get('course').trim(),names,note:fd.get('note').trim()};
   commitData({...data,meetings:[meeting,...data.meetings]},{label:'약속 저장'});
  }
 }catch(err){toast(err.message);}
});
function updateSearch(e){if(e.isComposing)return;if(e.target.id==='course-query'||e.target.id==='record-query'){const el=e.target,pos=el.selectionStart,id=el.id;if(id==='course-query'){courseQuery=el.value;selectedCourseId=null;courseLimit=24;}else{recordQuery=el.value;recordVenue=null;}render();const n=$('#'+id);n.focus();n.setSelectionRange(pos,pos);}}
document.addEventListener('input',updateSearch);document.addEventListener('compositionend',updateSearch);

document.addEventListener('input',e=>{
 if(e.target.id==='course-name'){formCourseHoles=null;selectedStartCourse=null;}
 if(e.target.closest('#meeting-form')&&e.target.name==='course')delete e.target.dataset.selectedId;
 if(e.target.name?.match(/^name\d$/)&&e.target.closest('#start-form')){
  captureForm();const select=$('#my-player');[...select.options].forEach((option,i)=>option.textContent=`${i+1}. ${formNames[i]||(i===0?'나':`동반자 ${i+1}`)}`);
 }
});
const coursePicker=installCoursePicker({
 getCourses:input=>{
  if(input.id==='record-query'){
   const all=courses(),choices=new Map();
   for(const r of sortRounds(data.rounds)){
    const match=all.find(c=>sameVenue(r,c));
    const c=match||{id:'history-'+r.id,name:r.course,region:'',address:r.courseAddress||'지역 미기록'};
    const key=match?.id||r.course+'|'+c.address;
    if(!choices.has(key))choices.set(key,c);
   }
   return [...choices.values()];
  }
  if(input.id==='course-query')return findCourses(courses(),{region:courseRegion,holes:courseHoles,favorites:favoritesOnly?data.favorites:null});
  const list=courses(),known=new Set(list.map(c=>c.name));for(const r of sortRounds(data.rounds))if(!known.has(r.course)){known.add(r.course);list.push({id:'history-'+r.id,name:r.course,region:'',address:''});}return list;},
 getPreferences:()=>({recent:sortRounds(data.rounds).map(r=>r.course),favorites:data.favorites}),
 onPick:(input,c)=>{
  if(input.id==='course-query'){courseQuery=c.name;selectedCourseId=c.id;courseLimit=24;render();}
  else if(input.id==='record-query'){recordQuery=c.name;recordVenue=c.id.startsWith('history-')?null:c;render();}
  else if(input.id==='course-name'){selectedStartCourse=c;captureForm();formCourseHoles=c.holes||null;const supported=recordingHoles(c.holes);formHoles=supported??(c.holes?null:formHoles||9);render();const details=$('.start-options');if(details)details.open=true;}
  else if(input.closest('#meeting-form')){input.dataset.selectedId=c.id;}
  else if(input.closest('#course-form')){const f=input.form;f.dataset.sourceId=c.id;f.elements.region.value=c.region||f.elements.region.value;f.elements.address.value=c.address||f.elements.address.value;}
 }
});

document.addEventListener('change',async e=>{
 if(e.target.dataset.recordPlayer){const id=e.target.dataset.recordPlayer;try{commitData(selectRecordPlayer(data,id,+e.target.value),{label:'내 이름 선택'},()=>toast('내 이름과 종합 기록을 바꿨어요.'));}catch(err){toast(err.message);}return;}
 if(e.target.id==='my-player'){formMyPlayer=+e.target.value;return;}
 if(e.target.id==='share-full-names'){shareFullNames=e.target.checked;resultShareOptions();return;}
 if(e.target.id==='course-region'||e.target.id==='course-holes'){if(e.target.id==='course-region')courseRegion=e.target.value;else courseHoles=e.target.value;selectedCourseId=null;courseLimit=24;render();return;}
 if(e.target.id==='hole-par'){try{updateRound(setPar(round(),hole,+e.target.value),{label:`${hole+1}번 홀 파 변경`});}catch(err){toast(err.message);}return;}
 if(e.target.id!=='restore-file')return;
 const file=e.target.files?.[0];if(!file)return;
 e.target.value='';if(file.size>10*1024*1024){toast('10MB 이하의 백업 파일을 선택해 주세요.');return;}
 try{
  const restored=validateBackup(JSON.parse(await file.text()));
  modal('백업을 불러올까요?',`<p>경기 ${restored.rounds.length}개, 친구 ${restored.friends.length}명, 약속 ${restored.meetings.length}개가 있어요.</p><p class="notice warn">현재 데이터가 백업 파일의 내용으로 바뀌어요. 필요한 기록은 먼저 전체 백업해 주세요.</p><div class="row">${btn('취소','close','grow')}<button id="restore-confirm" class="btn primary grow">불러오기</button></div>`);
  const beforeRestore=dataSession.raw;
  $('#restore-confirm').onclick=async()=>{
   if(!requireSaved())return;
   const result=await lockedWrite(()=>dataSession.replace(restored,beforeRestore));syncSession();
   if(result.ok){lastDeleted=null;pendingAfter=null;closeModal();render();toast('백업을 안전하게 불러왔어요.');}
   else if(result.error==='stale'){closeModal();render();toast('다른 창의 기록이 바뀌었어요. 확인한 뒤 백업을 다시 선택해 주세요.');}
   else{toast('불러오지 못했어요. 기존 기록과 선택한 파일은 유지돼요. 다시 불러오기를 눌러 주세요.');}
  };
 }catch{toast('올바른 가자, 파골! 백업 파일을 선택해 주세요.');}
});

document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||!$('.modal'))return;
 if(e.key==='Escape'){e.preventDefault();closeModal();return;}
 if(e.key==='Tab'){
  const els=[...$('.modal').querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex="0"]')].filter(el=>!el.disabled&&el.getClientRects().length),first=els[0],last=els.at(-1);
  if(!first)return;
  if(!$('.modal').contains(document.activeElement)){e.preventDefault();first.focus();}
  else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
});
window.addEventListener('scroll',()=>routeScroll.set(renderedHash,window.scrollY),{passive:true});
window.addEventListener('resize',()=>requestAnimationFrame(fitButtonLabels),{passive:true});
document.fonts?.ready?.then(()=>requestAnimationFrame(fitButtonLabels));
window.addEventListener('beforeunload',e=>{if(writing||dataSession.pending){e.preventDefault();e.returnValue='';}});
window.addEventListener('hashchange',()=>{if(!writing)dataSession.refresh();syncSession();if(location.hash!=='#start')freshStart=false;closeModal();render();});window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;});window.addEventListener('appinstalled',markInstalled);window.matchMedia('(display-mode: standalone)').addEventListener?.('change',e=>{if(e.matches)markInstalled();});window.addEventListener('offline',()=>toast(storageError?'오프라인이에요. 미저장 입력을 먼저 확인해 주세요.':'오프라인이에요. 준비된 이 기기에서는 점수를 기록할 수 있어요.'));window.addEventListener('online',()=>toast('인터넷이 다시 연결됐어요.'));if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});render();

function markInstalled(){appInstalled=true;installEvent=null;try{localStorage.setItem('pagol-installed','1');}catch{}document.querySelectorAll('[data-action="install"]').forEach(el=>{el.outerHTML=appPromotionButton(el.classList.contains('header-install'));});}
function launchScreen(){const screen=document.getElementById('launch-screen');if(!screen)return;let seen=false;try{seen=sessionStorage.getItem('pagol-launched')==='1';sessionStorage.setItem('pagol-launched','1');}catch{}if(seen||new URLSearchParams(location.search).has('from')){screen.remove();return;}document.getElementById('app').inert=true;const close=()=>{if(screen.classList.contains('leaving'))return;document.getElementById('app').inert=false;if(screen.contains(document.activeElement))$('#main h1')?.focus();screen.classList.add('leaving');setTimeout(()=>screen.remove(),220);};screen.querySelector('button').addEventListener('click',close,{once:true});setTimeout(close,2000);}
launchScreen();

try{const source=new URLSearchParams(location.search).get('from');if(source)track('shared_link_open',source);}catch{}
