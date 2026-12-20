/* ===== Teacher settings =====
   sheetUrl: paste your Google Apps Script "Web app" URL here (it ends in /exec).
             Leave it empty ("") and students will be asked to screenshot their result instead.
   classes:  your class names, e.g. ["PET 1", "PET 2"]. Students then pick their class from a list.
             Leave it empty ([]) and students type their class instead.
   a2Url:    the A2 Key site (a link on the home page).
   maxPlays: how many times students may press play on each listening recording (the audio already repeats itself).
   Practice section (students choose freely) - the site's test numbers:
     oxford:  B1 Preliminary for Schools Exam Trainer (Oxford), Tests 2-6 = tests 1-5 (Test 1 is the guided test, left out)
     collins: Collins Practice Tests for B1 Preliminary, Tests 1-8 = tests 6-13
     succeed: Succeed in B1 Preliminary, Tests 1-8 = tests 14-21
     express: B1 Preliminary for Schools Practice Tests (Express Publishing), Tests 1-10 = tests 22-31
   Test section (codes only): these tests are locked. Their codes, answers and PINs are in the Google Sheet script. */
window.PET_CONFIG = {
  sheetUrl: "",
  classes: [],
  a2Url: "https://dongthithaoxptn-creator.github.io/A2-KET-Practice/",
  maxPlays: 1,
  oxford: [1, 2, 3, 4, 5],
  collins: [6, 7, 8, 9, 10, 11, 12, 13],
  succeed: [14, 15, 16, 17, 18, 19, 20, 21],
  express: []   /* Express Tests 1-10 = tests 22-31: not built yet (the files have no answer key and no audio). Hidden until then. */
};
/* All tests students may open in Practice */
window.PET_PRACTICE = function () { var c = window.PET_CONFIG; return [].concat(c.oxford || [], c.collins || [], c.succeed || [], c.express || []); };
/* Test names shown to students, teachers and in the sheet */
window.PET_BOOKS = [
  [1, 5, 2, 'Exam Trainer'], [6, 8, 1, 'Collins'], [14, 8, 1, 'Succeed'], [22, 10, 1, 'Express']
];
window.PET_NAME = function (t) {
  t = +t;
  for (var i = 0; i < PET_BOOKS.length; i++) { var b = PET_BOOKS[i]; if (t >= b[0] && t < b[0] + b[1]) return b[3] + ' Test ' + (t - b[0] + b[2]); }
  return 'Test ' + t;
};
