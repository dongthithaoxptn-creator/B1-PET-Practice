/* B1 Preliminary site - shared helpers: answer checking.
   A key can list alternatives separated by "|". Answers are compared after "normalising" both sides, so these all count:
   capital letters and extra spaces, £ $ €, a full stop at the end, 8.30 / 8:30, 4200 / 4,200, cafe / café,
   numbers in words (twenty-five = 25), and dates written different ways (12th July / July 12 / 12 July / the 12th of July). */
(function () {
'use strict';
var UNITS = { zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
var TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
var ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12,
  thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30 };
var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
var MSHORT = { jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };

/* "twenty-five" -> "25", "one hundred and twenty" -> "120", "two thousand" -> "2000", "twenty-first" -> "21" */
function wordsToNumbers(t) {
  var w = '(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|thirtieth|a)';
  var re = new RegExp('\\b' + w + '(?:(?:[\\s-]+|\\s+and\\s+)' + w + ')*\\b', 'g');
  return t.replace(re, function (m) {
    var parts = m.split(/[\s-]+/).filter(function (x) { return x && x !== 'and'; });
    if (parts.length === 1 && (parts[0] === 'a' || parts[0] === 'second' || parts[0] === 'oh')) return m;
    if (parts[0] === 'a' && parts.length > 1 && !/hundred|thousand/.test(parts[1])) return m;
    var total = 0, cur = 0, any = false;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p === 'a') { cur += 1; continue; }
      if (UNITS.hasOwnProperty(p)) { cur += UNITS[p]; any = true; }
      else if (TENS.hasOwnProperty(p)) { cur += TENS[p]; any = true; }
      else if (ORD.hasOwnProperty(p)) { cur += ORD[p]; any = true; }
      else if (p === 'hundred') { cur = (cur || 1) * 100; any = true; }
      else if (p === 'thousand') { total += (cur || 1) * 1000; cur = 0; any = true; }
    }
    return any ? String(total + cur) : m;
  });
}

function dates(t) {
  /* "12 july" "july 12" "the 12 of july" "12/7" stay as day + month name */
  var mon = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)\\.?';
  var m = new RegExp('^(?:the\\s+)?(\\d{1,2})(?:\\s+of)?\\s+' + mon + '$').exec(t) || null;
  var d, mo;
  if (m) { d = +m[1]; mo = m[2]; }
  else { m = new RegExp('^' + mon + '\\s+(?:the\\s+)?(\\d{1,2})$').exec(t); if (m) { d = +m[2]; mo = m[1]; } }
  if (!m) return t;
  var i = MONTHS.indexOf(mo); if (i < 0) i = MSHORT[mo];
  return d + ' ' + MONTHS[i];
}

function norm(t) {
  t = String(t == null ? '' : t).toLowerCase();
  if (t.normalize) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');  /* café -> cafe */
  t = t.replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
  t = t.replace(/[£$€]/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/(\d),(?=\d{3}\b)/g, '$1');                       /* 4,200 -> 4200 */
  t = t.replace(/(\d)\s*[:]\s*(\d\d)\b/g, '$1.$2');               /* 8:30 -> 8.30 */
  t = t.replace(/\b(\d+)\s*(st|nd|rd|th)\b/g, '$1');               /* 12th -> 12 */
  t = t.replace(/[.!?;,]+$/, '').trim();                           /* full stop at the end */
  t = wordsToNumbers(t);
  t = dates(t);
  t = t.replace(/\b(\d+)\.00\b/g, '$1');                           /* 8.00 = 8 */
  return t.replace(/[\s"'-]+/g, '');
}

/* is the student's answer v right for the key k ("a|b|c")? */
function match(v, k) {
  if (k === undefined || k === null) return null;
  var nv = norm(v);
  if (nv === '') return false;
  return String(k).split('|').some(function (x) { return norm(x) === nv; });
}
window.PET_CHECK = { norm: norm, match: match };
})();

/* tap a picture to see it full-screen */
window.PET_ZOOM = function (root) {
  var ov = document.getElementById('zoomOv');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'zoomOv'; ov.innerHTML = '<img alt=""><small>Tap anywhere to close</small>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function () { ov.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ov.classList.remove('on'); });
  }
  root.addEventListener('click', function (e) {
    var t = e.target;
    if (t.tagName !== 'IMG' || !t.classList.contains('pic')) return;
    if (t.closest('label')) return;  /* pictures inside answer buttons: tapping chooses the answer */
    ov.querySelector('img').src = t.src; ov.classList.add('on');
  });
};
