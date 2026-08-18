/* Typing Speed Test — vanilla JS, no dependencies */

const I18N = {
  en: {
    title: "Typing Speed Test",
    subtitle: "Measure your typing speed in words per minute, track accuracy and count mistakes.",
    start: "Start Test",
    restart: "Restart",
    finish: "Finish",
    again: "Try Again",
    resultTitle: "Your result",
    wpm: "WPM",
    accuracy: "Accuracy",
    errors: "Errors",
    time: "Time",
    best: "Best WPM",
    factSpeed: "Speed",
    factAccuracy: "Accuracy",
    factTime: "Time",
    foot: "Saved locally in your browser.",
    placeholder: "Start typing here...",
  },
  sq: {
    title: "Test i Shpejtësisë së Shkrimit",
    subtitle: "Mat shpejtësinë e shkrimit në fjalë për minutë, saktësinë dhe numrin e gabimeve.",
    start: "Fillo Testin",
    restart: "Rifillo",
    finish: "Përfundo",
    again: "Provo Përsëri",
    resultTitle: "Rezultati juaj",
    wpm: "WPM",
    accuracy: "Saktësia",
    errors: "Gabime",
    time: "Koha",
    best: "WPM më i mirë",
    factSpeed: "Shpejtësi",
    factAccuracy: "Saktësi",
    factTime: "Kohë",
    foot: "Ruhet vetëm në browser-in tuaj.",
    placeholder: "Shkruaj këtu...",
  },
};

const TEXTS = {
  en: [
    "Typing fast is useful, but typing accurately matters even more when you write every day.",
    "A calm mind and steady hands beat rushed fingers that constantly need to fix mistakes.",
    "Practice a few minutes each day and your speed will improve without extra effort.",
  ],
  sq: [
    "Shkrimi i shpejtë është i dobishëm, por saktësia ka më shumë vlerë kur shkruan çdo ditë.",
    "Duart e qeta dhe mendja e përqendruar janë më të mira se gishtat që gabojnë vazhdimisht.",
    "Praktiko disa minuta në ditë dhe shpejtësia do të rritet pa mundim të tepërt.",
  ],
};

const $ = (id) => document.getElementById(id);
const homeEl = $("home");
const testEl = $("test");
const resultEl = $("result");
const sampleEl = $("sample");
const inputEl = $("input");

let lang = localStorage.getItem("tst_lang") || "en";
let theme = localStorage.getItem("tst_theme") || "light";
let sample = "";
let startTime = null;
let timerId = null;
let finished = false;

/* ---------- theme ---------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", theme);
  $("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("tst_theme", theme);
}
$("themeBtn").addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  applyTheme();
});

/* ---------- language ---------- */
function applyLang() {
  const t = I18N[lang];
  document.documentElement.lang = lang === "sq" ? "sq" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (t[key]) el.textContent = t[key];
  });
  inputEl.placeholder = t.placeholder;
  document.querySelectorAll(".seg-btn").forEach((b) =>
    b.classList.toggle("is-active", b.dataset.lang === lang)
  );
  localStorage.setItem("tst_lang", lang);
  renderBest();
}
document.querySelectorAll(".seg-btn").forEach((b) =>
  b.addEventListener("click", () => {
    lang = b.dataset.lang;
    applyLang();
    if (!testEl.classList.contains("hidden")) startTest();
  })
);

/* ---------- test ---------- */
function pickSample() {
  const list = TEXTS[lang];
  return list[Math.floor(Math.random() * list.length)];
}

function renderSample(typed = "") {
  let html = "";
  for (let i = 0; i < sample.length; i++) {
    const ch = sample[i] === " " ? "&nbsp;" : escapeHtml(sample[i]);
    let cls = "";
    if (i < typed.length) cls = typed[i] === sample[i] ? "ok" : "no";
    else if (i === typed.length) cls = "cur";
    html += `<span class="${cls}">${ch}</span>`;
  }
  sampleEl.innerHTML = html;
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function show(section) {
  [homeEl, testEl, resultEl].forEach((el) => el.classList.add("hidden"));
  section.classList.remove("hidden");
}

function startTest() {
  clearInterval(timerId);
  finished = false;
  startTime = null;
  sample = pickSample();
  inputEl.value = "";
  renderSample("");
  updateStats();
  show(testEl);
  inputEl.focus();
}

function elapsedSeconds() {
  if (!startTime) return 0;
  return (Date.now() - startTime) / 1000;
}

function metrics() {
  const typed = inputEl.value;
  let correct = 0;
  let errors = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === sample[i]) correct++;
    else errors++;
  }
  const secs = elapsedSeconds();
  const minutes = secs / 60;
  const wpm = minutes > 0 ? Math.round(correct / 5 / minutes) : 0;
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  return { wpm, accuracy, errors, secs };
}

function updateStats() {
  const m = metrics();
  $("liveTime").textContent = Math.floor(m.secs) + "s";
  $("liveWpm").textContent = m.wpm;
  $("liveAcc").textContent = m.accuracy + "%";
  $("liveErr").textContent = m.errors;
}

inputEl.addEventListener("input", () => {
  if (finished) return;
  if (!startTime) {
    startTime = Date.now();
    timerId = setInterval(updateStats, 200);
  }
  if (inputEl.value.length > sample.length) {
    inputEl.value = inputEl.value.slice(0, sample.length);
  }
  renderSample(inputEl.value);
  updateStats();
  if (inputEl.value.length === sample.length) finishTest();
});

function finishTest() {
  if (finished) return;
  finished = true;
  clearInterval(timerId);
  const m = metrics();
  $("rWpm").textContent = m.wpm;
  $("rAcc").textContent = m.accuracy + "%";
  $("rErr").textContent = m.errors;
  $("rTime").textContent = m.secs.toFixed(1) + "s";

  const best = Number(localStorage.getItem("tst_best") || 0);
  if (m.wpm > best) localStorage.setItem("tst_best", String(m.wpm));
  renderBest();
  show(resultEl);
}

function renderBest() {
  $("rBest").textContent = localStorage.getItem("tst_best") || 0;
}

$("startBtn").addEventListener("click", startTest);
$("restartBtn").addEventListener("click", startTest);
$("againBtn").addEventListener("click", startTest);
$("finishBtn").addEventListener("click", finishTest);

applyTheme();
applyLang();
show(homeEl);
