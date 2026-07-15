/* =========================================================
   تحويل التاريخ الهجري <-> الميلادي
   يستخدم الخوارزمية الحسابية القياسية (التقويم الهجري الجدولي
   المدني - خوارزمية Richards) عبر رقم اليوم الجولياني (JDN).
   هذه الطريقة الحسابية المعروفة دقيقة للاستخدام العام؛ للأمور
   الشرعية دائماً تأكد من إعلان رؤية الهلال المحلي.
   ========================================================= */

const HIJRI_MONTHS = [
  "محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة",
  "رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"
];

const GREGORIAN_MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"
];

function gregorianToJDN(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y +
    Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToGregorian(jdn) {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

const ISLAMIC_EPOCH = 1948440; // بداية التقويم الهجري المدني الجدولي (JDN)

function jdnToIslamic(jdn) {
  let l = jdn - ISLAMIC_EPOCH + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
            Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
          Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

function islamicToJDN(year, month, day) {
  return day + Math.ceil(29.5 * (month - 1)) + (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) + ISLAMIC_EPOCH - 1;
}

function gregorianToHijri(y, m, d) {
  return jdnToIslamic(gregorianToJDN(y, m, d));
}
function hijriToGregorian(y, m, d) {
  return jdnToGregorian(islamicToJDN(y, m, d));
}

/* =========================================================
   ربط الواجهة
   ========================================================= */

function fillSelects() {
  const dayG = document.getElementById('g-day');
  const dayH = document.getElementById('h-day');
  for (let i = 1; i <= 31; i++) {
    dayG.add(new Option(i, i));
    dayH.add(new Option(i, i));
  }
  const monthG = document.getElementById('g-month');
  GREGORIAN_MONTHS.forEach((name, idx) => monthG.add(new Option(name, idx + 1)));
  const monthH = document.getElementById('h-month');
  HIJRI_MONTHS.forEach((name, idx) => monthH.add(new Option(name, idx + 1)));

  const yearG = document.getElementById('g-year');
  const yearH = document.getElementById('h-year');
  const nowG = new Date().getFullYear();
  for (let y = nowG + 2; y >= nowG - 100; y--) yearG.add(new Option(y, y));
  const nowH = gregorianToHijri(nowG, 1, 1).year;
  for (let y = nowH + 2; y >= nowH - 100; y--) yearH.add(new Option(y, y));
}

function switchTab(tab) {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tab));
  document.getElementById('result').classList.remove('show');
}

function doConvertGtoH() {
  const y = +document.getElementById('g-year').value;
  const m = +document.getElementById('g-month').value;
  const d = +document.getElementById('g-day').value;
  const h = gregorianToHijri(y, m, d);
  showResult(`${d} ${GREGORIAN_MONTHS[m-1]} ${y}م`, `${h.day} ${HIJRI_MONTHS[h.month-1]} ${h.year}هـ`);
}

function doConvertHtoG() {
  const y = +document.getElementById('h-year').value;
  const m = +document.getElementById('h-month').value;
  const d = +document.getElementById('h-day').value;
  const g = hijriToGregorian(y, m, d);
  showResult(`${d} ${HIJRI_MONTHS[m-1]} ${y}هـ`, `${g.day} ${GREGORIAN_MONTHS[g.month-1]} ${g.year}م`);
}

function showResult(from, to) {
  const box = document.getElementById('result');
  box.innerHTML = `<div class="big-date">${to}</div><div class="sub-date">الموافق: ${from}</div>`;
  box.classList.add('show');
}

function showToday() {
  const today = new Date();
  const g = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
  const h = gregorianToHijri(g.year, g.month, g.day);
  document.getElementById('today-g').textContent =
    `اليوم الموافق: ${g.day} ${GREGORIAN_MONTHS[g.month-1]} ${g.year}م`;
  document.getElementById('today-h').textContent =
    `التاريخ الهجري: ${h.day} ${HIJRI_MONTHS[h.month-1]} ${h.year}هـ`;
}

document.addEventListener('DOMContentLoaded', () => {
  fillSelects();
  showToday();
  document.querySelectorAll('.tabs button').forEach(btn =>
    btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  document.getElementById('btn-gth').addEventListener('click', doConvertGtoH);
  document.getElementById('btn-htg').addEventListener('click', doConvertHtoG);
});
