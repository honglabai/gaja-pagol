import {supportedHoles} from './core.mjs';
import {findCourses} from './course-utils.mjs';

export const pickerCourses = (courses, query) => findCourses(courses, {query});
export const recordingHoles = holes => supportedHoles.includes(holes) ? holes : null;

export function pickerSuggestions(courses, query, {recent=[], favorites=[], limit=8}={}) {
 const term = String(query).trim();
 let matches;
 if (term) {
  matches = pickerCourses(courses, term);
 } else {
  const byName = new Map();
  for (const course of courses) {
   if (!byName.has(course.name)) byName.set(course.name, []);
   byName.get(course.name).push(course);
  }
  matches = [...new Map([
   ...[...new Set(recent)].flatMap(name => byName.get(name) || []),
   ...courses.filter(course => favorites.includes(course.id))
  ].map(course => [course.id, course])).values()];
 }
 return {items:matches.slice(0, limit), total:matches.length, hasMore:matches.length > limit};
}

export function installCoursePicker({getCourses, getPreferences=()=>({}), onPick}) {
 const selector = '[data-course-picker]';
 let input = null, list = null, items = [], active = -1, serial = 0, limit = 8;
 function close() {
  if (input) {
   input.setAttribute('aria-expanded','false');
   input.removeAttribute('aria-activedescendant');
   input.removeAttribute('aria-controls');
  }
  list?.remove();
  list = input = null;
  active = -1;
  items = [];
 }
 function initialize(field) {
  if (!field.hasAttribute('aria-label') && field.labels?.length) field.setAttribute('aria-label',field.labels[0].textContent.trim());
  if (!field.parentElement.classList.contains('course-picker-wrap')) {
   const wrap = document.createElement('span');
   wrap.className = 'course-picker-wrap';
   field.before(wrap);
   wrap.append(field);
  }
  field.setAttribute('role','combobox');
  field.setAttribute('aria-autocomplete','list');
  field.setAttribute('autocomplete','off');
 }
 function show(field, maxItems=8) {
  if (!field.isConnected) return;
  close();
  input = field;
  limit = maxItems;
  initialize(input);
  list = document.createElement('span');
  list.className = 'course-picker-results';
  list.id = 'course-options-' + (++serial);
  const options = document.createElement('span');
  options.id = list.id + '-listbox';
  options.setAttribute('role','listbox');
  options.setAttribute('aria-label','구장 선택');
  input.setAttribute('aria-expanded','true');
  input.setAttribute('aria-controls',options.id);
  const result = pickerSuggestions(getCourses(input), input.value, {...getPreferences(), limit});
  items = result.items;
  const typed = input.value.trim();
  const status = document.createElement('span');
  status.className = 'course-picker-status';
  status.setAttribute('role','status');
  status.textContent = result.total
   ? typed ? `${result.total}곳 중 ${items.length}곳 · 주소를 보고 선택` : '최근·찜한 구장'
   : typed ? '검색된 구장이 없어요.' : '구장 이름이나 초성을 입력해 주세요.';
  list.append(status, options);
  items.forEach((course, index) => {
   const option = document.createElement('button');
   option.type = 'button';
   option.className = 'course-picker-option';
   option.dataset.courseOption = String(index);
   option.id = list.id + '-' + index;
   option.tabIndex = -1;
   option.setAttribute('role','option');
   option.setAttribute('aria-selected','false');
   const name = document.createElement('strong'), address = document.createElement('small');
   name.textContent = course.name;
   address.textContent = course.address || course.region || '내 기록에 저장한 구장';
   option.append(name, address);
   options.append(option);
  });
  if (result.hasMore) {
   const more = document.createElement('button');
   more.type = 'button';
   more.className = 'course-picker-more';
   more.dataset.courseMore = '';
   more.textContent = `구장 더 보기 (${items.length}/${result.total})`;
   list.append(more);
  }
  input.parentElement.append(list);
 }
 function highlight(index) {
  active = index;
  const buttons = list.querySelectorAll('[role="option"]');
  buttons.forEach((option,i) => option.setAttribute('aria-selected',String(i===index)));
  input.setAttribute('aria-activedescendant',buttons[index].id);
  buttons[index].scrollIntoView({block:'nearest'});
 }
 function pick(index) {
  const field = input, course = items[index];
  if (!field || !course) return;
  field.value = course.name;
  close();
  onPick(field, course);
  const target = field.isConnected ? field : field.id ? document.getElementById(field.id) : null;
  target?.focus({preventScroll:true});
  close();
 }
 document.addEventListener('focusin', e => {
  if (e.target.matches?.(selector)) show(e.target);
  else if (!list?.contains(e.target)) close();
 });
 document.addEventListener('input', e => {
  if (e.target.matches?.(selector) && !e.isComposing) show(e.target);
 });
 document.addEventListener('compositionend', e => {
  if (e.target.matches?.(selector)) show(e.target);
 });
 document.addEventListener('pointerdown', e => {
  if (e.target.closest?.('[data-course-option],[data-course-more]')) {
   if (e.pointerType === 'mouse') e.preventDefault();
  } else if (input && !input.parentElement.contains(e.target)) close();
 });
 document.addEventListener('click', e => {
  if (!list?.contains(e.target)) return;
  const option = e.target.closest('[data-course-option]');
  if (option) {
   e.preventDefault();
   pick(+option.dataset.courseOption);
  } else if (e.target.closest('[data-course-more]')) {
   const field = input, previousCount = items.length, nextLimit = limit + 8;
   e.preventDefault();
   field.focus({preventScroll:true});
   show(field,nextLimit);
   highlight(Math.min(previousCount, items.length-1));
  }
 });
 document.addEventListener('keydown', e => {
  if (e.isComposing || !e.target.matches?.(selector)) return;
  if (e.key === 'Escape' && e.target === input) {
   e.preventDefault();
   close();
  } else if (['ArrowDown','ArrowUp'].includes(e.key)) {
   if (!input) show(e.target);
   e.preventDefault();
   if (items.length) {
    const direction = e.key === 'ArrowDown' ? 1 : -1;
    highlight(active < 0 ? (direction > 0 ? 0 : items.length-1) : (active+direction+items.length)%items.length);
   }
  } else if (e.key === 'Enter' && e.target === input && active >= 0) {
   e.preventDefault();
   pick(active);
  }
 });
 window.addEventListener('hashchange', close);
 return {close};
}
