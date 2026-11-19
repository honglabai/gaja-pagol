export function venueFields(course){
 if(!course||course.id.startsWith('history-'))return {};
 return {courseId:course.id,courseAddress:course.address||''};
}
export function sameVenue(record,course){
 if(!course)return false;
 if(record.courseId)return record.courseId===course.id;
 return !!record.courseAddress&&record.course===course.name&&record.courseAddress===course.address;
}
export function visitInfo(source={},now=new Date()){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const expired=!!source.periodEnd&&source.periodEnd<today;
 const upcoming=!!source.periodStart&&source.periodStart>today;
 const valid=!expired&&!upcoming;
 return {
  today:valid&&source.statusDate===today&&source.status?source.status:'방문 전 확인',
  eligibility:valid&&source.eligibility||'운영기관에 확인',
  method:expired?'지난 이용 공고 · 새 일정 확인':upcoming?'예정된 안내 · 적용일 확인':source.method||'운영기관에 확인',
  bookingUrl:valid?source.bookingUrl:null,expired,upcoming
 };
}
