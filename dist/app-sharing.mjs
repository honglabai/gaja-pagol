export const APP_URL='https://pagol.zeromorow.chatgpt.site/';
export const APP_SHARE_URL=APP_URL+'?open=chrome';
export const promotionAction=(standalone,installed)=>standalone||installed?'invite-app':'install';
export function chromeLink(userAgent=''){
 if(/Android/i.test(userAgent))return `intent://${APP_URL.slice(8)}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(APP_URL)};end`;
 if(/iPhone|iPad|iPod/i.test(userAgent))return APP_URL.replace('https:','googlechromes:');
 return APP_URL;
}
export function needsChromePrompt(userAgent='',search=''){
 return new URLSearchParams(search).get('open')==='chrome'&&/Android|iPhone|iPad|iPod/i.test(userAgent)&&/KAKAOTALK|; wv\)|NAVER|Instagram|FBAN|FBAV|Line\//i.test(userAgent);
}
export function meetingShareText(m,formattedDate){return `⛳ 가자, 파골!\n${m.title}\n${formattedDate}\n장소: ${m.course}\n함께: ${m.names.join(', ')}${m.note?'\n'+m.note:''}\n\n함께 파골 가요! 앱 열기\n${APP_SHARE_URL}`;}
