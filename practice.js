const topics = {
  "mock1-percent": [
    ["МОК № 4. Продавец реализовал 65 % товара с прибылью 24 %, а остаток — с прибылью 12 %. Себестоимость каждой единицы одинакова. Найди общую прибыль в процентах от себестоимости.", ["18,6 %", "19,8 %", "20,4 %", "21,2 %"], 1, "Оставшаяся доля — 35 %. Общая прибыль 0,65·24 % + 0,35·12 % = 19,8 %."],
    ["МОК № 6. В растворе A концентрация соли вдвое выше, чем в B. Смешали 3 л A и 2 л B и получили 24 %. Какова концентрация в A?", ["24 %", "28 %", "30 %", "32 %"], 2, "Если в B концентрация p %, то (3·2p + 2p)/5 = 24. Получаем p = 15 и 2p = 30."],
  ],
  "mock1-algebra": [
    ["МОК № 12. Найди сумму всех корней уравнения |x − 4|² − 9|x − 4| − 10 = 0.", ["6", "10", "8", "12"], 2, "Пусть t = |x − 4| ≥ 0. Тогда (t − 10)(t + 1) = 0 и t = 10. Получаем x = −6 и x = 14. Сумма равна 8."],
    ["МОК № 20. Реши неравенство (4ˣ − 3·2ˣ)² + 5(4ˣ − 3·2ˣ) + 6 < 0.", ["(−1; 0)", "(0; 1)", "(1; 2)", "(0; 2)"], 1, "Пусть u = 2ˣ. Тогда выражение равно (u² − 3u + 2)(u² − 3u + 3). Второй множитель всегда положителен, поэтому (u − 1)(u − 2) < 0. Отсюда 0 < x < 1."],
  ],
  "mock1-trig": [
    ["МОК № 11. Найди наибольшее значение функции y = 5 sin 2x + 12 cos 2x − 4.", ["8", "9", "12", "13"], 1, "Амплитуда суммы синуса и косинуса равна √(5² + 12²) = 13. После сдвига максимум равен 13 − 4 = 9."],
    ["МОК № 22. Вычисли cos(2 arctg(3/4)).", ["7/25", "9/25", "16/25", "24/25"], 0, "Используй cos 2t = (1 − tg²t)/(1 + tg²t). При tg t = 3/4 получаем (16 − 9)/(16 + 9) = 7/25."],
  ],
};

const exercise = document.querySelector("#exercise");
const title = document.querySelector("#exercise-title");
const question = document.querySelector("#question");
const choices = document.querySelector("#choices");
const feedback = document.querySelector("#feedback");
const review = document.querySelector("#review");
const next = document.querySelector("#next");
const dailyResult = document.querySelector("#daily-result");
const streakBadge = document.querySelector("#streak-badge");

function celebrateAnswer(button) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector(".answer-confetti")?.remove();
  const burst = document.createElement("div");
  burst.className = "answer-confetti";
  burst.setAttribute("aria-hidden", "true");
  const { top, height } = button.getBoundingClientRect();
  burst.style.setProperty("--origin-y", `${top + height / 2}px`);
  const colors = ["#57ab79", "#b9dc9c", "#f0bc57", "#e584a0", "#b08bd0"];
  for (const side of ["left", "right"]) {
    for (let index = 0; index < 9; index += 1) {
      const piece = document.createElement("span");
      piece.style[side] = "0";
      const spread = Math.min(window.innerWidth * .43, 240);
      const distance = spread * (.35 + Math.random() * .65);
      piece.style.setProperty("--distance", `${side === "left" ? distance : -distance}px`);
      piece.style.setProperty("--rise", `${-25 - Math.random() * 100}px`);
      piece.style.setProperty("--particle-color", colors[index % colors.length]);
      piece.style.animationDelay = `${index * 9}ms`;
      burst.append(piece);
    }
  }
  document.body.append(burst);
  window.setTimeout(() => burst.remove(), 850);
}

function showExercise(topic, index = 0, exam = null, dailyDate = null) {
  const [prompt, options, correct, explanation] = topics[topic.id][index];
  exercise.hidden = false;
  exercise.classList.toggle("daily-exercise", Boolean(dailyDate));
  dailyResult.hidden = true;
  title.textContent = dailyDate ? "Задача дня" : exam ? `МОК № 1 · ${exam.position + 1} из ${catalog.length}`
    : index === 0 ? "Проверка знаний" : "Похожая задача";
  question.textContent = dailyDate ? prompt.replace(/^МОК № \d+\. /u, "") : prompt;
  feedback.textContent = "";
  feedback.className = "";
  review.hidden = true;
  next.hidden = true;
  choices.replaceChildren(...options.map((option, choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.onclick = () => {
      const solved = choice === correct;
      for (const answer of choices.children) answer.classList.remove("answer-correct", "answer-incorrect");
      button.classList.add(solved ? "answer-correct" : "answer-incorrect");
      if (solved) celebrateAnswer(button);
      feedback.textContent = `${solved ? "Верно!" : "Пока неверно."} ${explanation}`;
      feedback.className = solved ? "correct" : "incorrect";
      if (solved) markSolved(topic.id, index);
      if (dailyDate) {
        if (solved) saveDailySolve(dailyDate);
        renderWeek(tashkentDate.format(new Date()));
        dailyResult.hidden = false;
      }
      review.hidden = Boolean(exam);
      next.hidden = Boolean(dailyDate) || (!exam && index > 0);
      if (exam) {
        for (const answer of choices.children) answer.disabled = true;
        exam.score += Number(solved);
      }
    };
    return button;
  }));
  review.onclick = () => {
    openView("practice-rules", topic.id);
    topic.open = true;
    topic.querySelector("summary").focus();
    topic.scrollIntoView({ block: "nearest" });
  };
  if (exam) {
    const finished = exam.position === catalog.length - 1;
    next.textContent = finished ? "Посмотреть результат" : "Следующая задача";
    next.onclick = () => {
      if (finished) {
        openView("exams-milliy");
        document.querySelector("#exam-result").textContent = `Верных ответов: ${exam.score} из ${catalog.length}.`;
      } else {
        exam.position += 1;
        showExercise(catalog[exam.position], 0, exam);
      }
    };
  } else {
    next.textContent = "Похожая задача";
    next.onclick = () => showExercise(topic, 1);
  }
  title.focus();
  exercise.scrollIntoView({ block: "nearest" });
}

for (const button of document.querySelectorAll(".practice")) {
  button.onclick = () => showExercise(button.closest("details"));
}

const catalog = [...document.querySelectorAll("#view-practice-rules details")];
const handbookSearch = document.querySelector("#handbook-search");
const handbookSections = document.querySelector("#handbook-sections");
const handbookGroups = [];

for (const [section, entries] of Object.entries(handbook)) {
  const group = document.createElement("details");
  group.className = "handbook-group";
  const heading = document.createElement("summary");
  heading.textContent = section;
  group.append(heading);
  const entriesList = [];
  for (const entry of entries) {
    const topic = document.createElement("details");
    topic.className = "handbook-topic";
    const title = document.createElement("summary");
    title.textContent = entry.title;
    topic.append(title);
    for (const [label, key] of [
      ["Формулы и свойства", "formula"],
      ["Как применять", "explanation"],
      ["Разобранный пример", "example"],
    ]) {
      const heading = document.createElement("h4");
      heading.textContent = label;
      const paragraph = document.createElement("p");
      paragraph.className = `handbook-${key}`;
      paragraph.textContent = entry[key];
      topic.append(heading, paragraph);
    }
    const file = document.createElement("a");
    file.className = "booking-action handbook-file";
    file.textContent = "Получить PDF в чате";
    file.href = `https://t.me/StepToEduBot?start=handbook_${entry.slug}`;
    file.onclick = event => openTelegramDestination(event, file.href);
    topic.append(file);
    group.append(topic);
    entriesList.push(topic);
  }
  handbookSections.append(group);
  handbookGroups.push({section, group, entriesList});
}

function filterHandbook(query) {
  const search = query.trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
  const terms = search.split(/\s+/u).filter(Boolean);
  const matches = value => {
    const text = value.toLocaleLowerCase("ru").replaceAll("ё", "е");
    return terms.every(term => text.includes(term));
  };

  for (const {section, group, entriesList} of handbookGroups) {
    for (const topic of entriesList) topic.hidden = !matches(`${section} ${topic.textContent}`);
    group.hidden = entriesList.every(topic => topic.hidden);
    if (terms.length) group.open = !group.hidden;
  }
  document.querySelector("#no-topics").hidden = handbookGroups.some(({group}) => !group.hidden);
}
handbookSearch.oninput = () => filterHandbook(handbookSearch.value);

const views = [...document.querySelectorAll('[id^="view-"]')];
const headerBack = document.querySelector("#header-back");
const tabs = [...document.querySelectorAll(".bottom-nav button")];
const totalQuestions = Object.values(topics).reduce((total, questions) => total + questions.length, 0);
const storageKey = "step-to-edu:mock1:solved";
const solved = new Set();

try {
  const previous = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(previous)) {
    for (const [key, questions] of Object.entries(topics)) {
      questions.forEach((_, index) => {
        if (previous.includes(`${key}:${index}`)) solved.add(`${key}:${index}`);
      });
    }
  }
} catch {
  // Practice remains available with session-only progress.
}

function markSolved(key, index) {
  solved.add(`${key}:${index}`);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...solved]));
  } catch {
    // Keep the result in memory if this browser blocks local storage.
  }
}

function renderProfile() {
  // Telegram's user object is used only for local presentation.
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const names = [user?.first_name, user?.last_name]
    .filter(name => typeof name === "string" && name.trim())
    .map(name => name.trim());
  const username = typeof user?.username === "string" ? user.username.trim() : "";
  document.querySelector("#profile-title").textContent = names.join(" ") || "Мой профиль";
  const handle = document.querySelector("#profile-username");
  handle.hidden = !username;
  handle.textContent = username ? `@${username}` : "";
  document.querySelector("#profile-guest").hidden = Boolean(user);
  const initials = document.querySelector("#profile-initials");
  initials.textContent = (names.map(name => Array.from(name)[0]).join("")
    || Array.from(username).slice(0, 2).join("") || "SE").toLocaleUpperCase("ru");

  const photo = document.querySelector("#profile-photo");
  const url = typeof user?.photo_url === "string" ? user.photo_url : "";
  photo.onload = () => { photo.hidden = false; };
  photo.onerror = () => { photo.hidden = true; };
  if (url.startsWith("https://")) {
    if (photo.getAttribute("src") !== url) {
      photo.hidden = true;
      photo.src = url;
    }
  } else {
    photo.hidden = true;
    photo.removeAttribute("src");
  }
  updateStreak();
  document.querySelector("#profile-solved").textContent = solved.size;
}

function openView(view, query = "") {
  const goingHome = view === "home";
  if (goingHome && document.activeElement === headerBack) tabs[0].focus({ preventScroll: true });
  const backViews = {
    mistakes: "practice", repeat: "mistakes", exams: "practice",
    "practice-topics": "practice",
    "practice-rules": "practice-topics",
    "exams-milliy": "exams",
    "exams-lyceum": "exams",
    "exams-lyceum-player": "exams-lyceum",
    "exams-sat": "exams",
    "info-milliy": "info",
    "info-lyceum": "info",
    "info-sat": "info",
  };
  headerBack.dataset.view = backViews[view] || "home";
  headerBack.disabled = goingHome;
  headerBack.closest(".app-header").classList.toggle("has-back", !goingHome);
  for (const section of views) {
    const visible = section.id === `view-${view}`;
    if (visible && section.hidden) section.classList.add("view-enter");
    if (!visible) section.classList.remove("view-enter");
    section.hidden = !visible;
  }
  for (const tab of tabs) {
    if (tab.dataset.view === view) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  exercise.hidden = true;
  if (view === "topics") {
    handbookSearch.value = query;
    filterHandbook(query);
  }
  if (view === "practice-rules") {
    for (const topic of catalog) topic.hidden = Boolean(query && topic.id !== query);
  }
  if (view === "profile") renderProfile();
  if (view === "friends") renderFriends();
  if (view === "progress") renderLearningProgress();
  document.dispatchEvent(new CustomEvent("study-view",{detail:view}));
  window.scrollTo(0, 0);
}

for (const item of document.querySelectorAll("[data-view]")) {
  item.onclick = () => openView(item.dataset.view);
}
for (const topic of catalog) {
  const option = document.createElement("button");
  option.type = "button";
  option.textContent = topic.querySelector("summary strong").textContent;
  option.onclick = () => showExercise(topic);
  document.querySelector("#practice-topics").append(option);
}
document.querySelector("#search-form").onsubmit = event => {
  event.preventDefault();
  document.querySelector("#search").blur();
  openView("topics", document.querySelector("#search").value);
};
document.querySelector("#daily").onclick = () => {
  const date = tashkentDate.format(new Date());
  const day = Date.parse(date) / dayMilliseconds;
  const slot = day % totalQuestions;
  openView("daily");
  updateStreak();
  let offset = slot;
  for (const topic of catalog) {
    if (offset < topics[topic.id].length) {
      showExercise(topic, offset, null, date);
      break;
    }
    offset -= topics[topic.id].length;
  }
};
document.querySelector("#exam-start").onclick = () => {
  document.querySelector("#exam-result").textContent = "";
  showExercise(catalog[0], 0, { position: 0, score: 0 });
};

const firstMockMonth = Date.UTC(2026, 10, 1);
const firstMockDate = "2026-11-15";
const datesWithoutMock = new Set(["2026-11-29"]);
const mockResults = {
  "2026-11-15": "https://t.me/SteptoMILLIY/72",
  "2026-11-22": "https://t.me/SteptoMILLIY/85",
};
const registrationDates = new Set(["2026-12-06", "2026-12-13"]);
const tashkentDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit",
});
const dayMilliseconds = 86400000;
const dailyStorageKey = "step-to-edu:daily:solved";
const solvedDates = new Set();
try {
  const storedDates = JSON.parse(localStorage.getItem(dailyStorageKey) || "[]");
  if (Array.isArray(storedDates)) {
    for (const date of storedDates) {
      if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(date)) solvedDates.add(date);
    }
  }
} catch {
  // The current session still counts when browser storage is unavailable.
}

function saveDailySolve(date) {
  solvedDates.add(date);
  try {
    localStorage.setItem(dailyStorageKey, JSON.stringify([...solvedDates]));
  } catch {
    // Keep the streak in this session if browser storage is unavailable.
  }
}

function renderWeek(today) {
  const monday = Date.parse(today);
  const offset = (new Date(monday).getUTCDay() + 6) % 7;
  let completed = 0;
  const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((label, index) => {
    const day = new Date(monday + (index - offset) * dayMilliseconds).toISOString().slice(0, 10);
    const done = visitDates.has(day);
    if (done) completed += 1;
    const item = document.createElement("li");
    item.dataset.state = done ? "done" : day === today ? "today" : "empty";
    item.setAttribute("aria-label", `${label}: ${done ? "вход засчитан" : day === today ? "сегодня" : "нет входа"}`);
    const mark = document.createElement("span");
    mark.textContent = done ? "✓" : day === today ? "•" : "–";
    mark.setAttribute("aria-hidden", "true");
    item.append(mark, label);
    return item;
  });
  document.querySelector("#week-days").replaceChildren(...days);
  document.querySelector("#week-count").textContent = `${completed} из 7`;
  const daily = document.querySelector("#daily");
  daily.firstChild.textContent = solvedDates.has(today) ? "Открыть задачу " : "Решить ";
}

const weekEditorial = [
  {
    quote: "Математика — это искусство давать одно и то же имя разным вещам",
    author: "Анри Пуанкаре",
    equation: "1 + 3 + 5 + 7 = 4²",
    fact: "Сумма первых n нечётных чисел равна n². На клетчатой бумаге каждый следующий квадрат получается добавлением Г-образного слоя: сначала 3 клетки, затем 5, затем 7.",
  },
  {
    quote: "Если формула выглядит чужой, проверь её на маленьких числах",
    equation: "731 − 137 = 594 = 9 · 66",
    fact: "Если переставить цифры целого числа, его остаток при делении на 9 останется тем же. Поэтому разность исходного и переставленного чисел всегда делится на 9.",
  },
  {
    quote: "Рисунок помогает увидеть связь, которую трудно заметить в строке вычислений",
    equation: "C(6, 2) = 15",
    fact: "Если шесть человек пожмут друг другу руки по одному разу, будет 15 рукопожатий. Каждый пожмёт пять рук, но при подсчёте 6·5 каждое рукопожатие учтётся дважды.",
  },
  {
    quote: "Хороший разбор ошибки начинается с вопроса: на каком шаге я изменил условие?",
    equation: "0,111… + 0,888… = 1",
    fact: "Бесконечная десятичная дробь 0,999… равна ровно 1. Её первые n знаков дают число 1 − 10⁻ⁿ, и разность с единицей стремится к нулю.",
  },
  {
    quote: "Прежде чем считать, прикинь, каким должен быть ответ",
    equation: "a · b ≤ ((a + b)/2)²",
    fact: "Среди прямоугольников с одинаковым периметром самая большая площадь у квадрата. Например, при периметре 20 прямоугольник 4 × 6 имеет площадь 24, а квадрат 5 × 5 — 25.",
  },
  {
    quote: "Решение становится твоим, когда ты можешь объяснить его без подсказки",
    equation: "π = C / d",
    fact: "У всех окружностей отношение длины C к диаметру d одинаково. Если диаметр удвоить, длина окружности тоже удвоится, а площадь круга вырастет в четыре раза.",
  },
  {
    quote: "Иногда лучший способ решить задачу — сменить способ её записи",
    equation: "1 + 2 + 3 + 4 + 5 + 6 = 21",
    fact: "Числа от 1 до n можно сложить, попарно сопоставив прямой и обратный порядок. Каждая из n пар даёт n + 1, поэтому исходная сумма равна n(n + 1)/2.",
  },
];
let displayedEditorial = -1;

function renderEditorial(today) {
  const weekday = (new Date(today).getUTCDay() + 6) % weekEditorial.length;
  if (weekday === displayedEditorial) return;
  displayedEditorial = weekday;
  const entry = weekEditorial[weekday];
  document.querySelector("#daily-quote").textContent = `«${entry.quote}»`;
  document.querySelector("#quote-author").textContent = entry.author || "Заметка Step To Edu";
  document.querySelector("#quote-portrait").hidden = !entry.author;
  document.querySelector("#quote-source").hidden = !entry.author;
  document.querySelector("#quote-symbol").hidden = Boolean(entry.author);
  document.querySelector("#daily-fact-equation").textContent = entry.equation;
  document.querySelector("#daily-fact").textContent = entry.fact;
}

// Old solve dates are evidence of visits. Claim the shared legacy list once.
const visitDates = new Set();
function importPastVisits(today) {
  try {
    const ownerKey = "step-to-edu:daily:visits-imported";
    if (localStorage.getItem(ownerKey) !== null) return;
    for (const date of solvedDates) {
      if (date >= today) continue;
      const at = Date.parse(date + "T12:00:00+05:00");
      if (Number.isFinite(at) && tashkentDate.format(new Date(at)) === date)
        learningHistory.append({kind:"visit", id:"visit-" + date, at});
    }
    localStorage.setItem(ownerKey,String(learningHistory.account));
  } catch { /* The current visit still works in memory. */ }
}

function updateStreak() {
  const today = tashkentDate.format(new Date());
  let day = Date.parse(today);
  if (!visitDates.has(today)) day -= dayMilliseconds;
  let count = 0;
  while (visitDates.has(new Date(day).toISOString().slice(0, 10))) {
    count += 1;
    day -= dayMilliseconds;
  }
  const remainder = count % 100;
  const ending = remainder >= 11 && remainder <= 14 ? "дней"
    : count % 10 === 1 ? "день" : [2, 3, 4].includes(count % 10) ? "дня" : "дней";
  const label = `${count} ${ending}`;
  renderWeek(today);
  renderEditorial(today);
  document.querySelector("#streak-count").textContent = count;
  document.querySelector("#profile-streak").textContent = count;
  streakBadge.setAttribute("aria-label", `Серия входов: ${label}`);
  return label;
}
function refreshVisits() {
  for (const event of learningHistory.events()) {
    if (event.kind === "visit") visitDates.add(tashkentDate.format(new Date(event.at)));
  }
  updateStreak();
}
const splash = document.querySelector("#visit-splash");
const splashKey = "step-to-edu:arrival:" + learningHistory.account;
let lastArrival;
try { lastArrival = localStorage.getItem(splashKey); } catch { /* session only */ }
splash.querySelector(".arrival-emblem").append(streakBadge.querySelector("svg").cloneNode(true));
function showArrival() {
  const label = updateStreak();
  const [number, days] = label.split(" ");
  document.querySelector("#arrival-number").textContent = number;
  document.querySelector("#arrival-label").textContent = days + " подряд";
  const marks = document.querySelector("#week-days").children;
  document.querySelector("#arrival-week").replaceChildren(...Array.from(marks, mark => mark.cloneNode(true)));
  if (!splash.open) splash.showModal();
}
streakBadge.onclick = showArrival;
function registerVisit() {
  if (document.hidden) return;
  const now = new Date();
  const today = tashkentDate.format(now);
  importPastVisits(today);
  refreshVisits();
  if (!visitDates.has(today)) {
    learningHistory.append({kind:"visit", id:"visit-" + today, at:now.getTime()});
  }
  if (lastArrival !== today) {
    lastArrival = today;
    try { localStorage.setItem(splashKey,today); } catch { /* session only */ }
    showArrival();
  }
}
document.addEventListener("learning-change",refreshVisits);
document.addEventListener("visibilitychange",registerVisit);
window.addEventListener("pageshow",registerVisit);
window.Telegram?.WebApp?.onEvent?.("activated",registerVisit);
registerVisit();

const mockMonthLabel = new Intl.DateTimeFormat("ru", {
  timeZone: "UTC", month: "long", year: "numeric",
});
const mockDayLabel = new Intl.DateTimeFormat("ru", {
  timeZone: "UTC", day: "numeric", month: "long",
});
const calendarGrid = document.querySelector("#calendar-grid");
const calendarPrev = document.querySelector("#calendar-prev");
const calendarNext = document.querySelector("#calendar-next");
const bookingDetails = document.querySelector("#booking-details");
const bookingStatus = document.querySelector("#booking-status");
const bookingInfo = document.querySelector("#booking-info");
const bookingTimer = document.querySelector("#booking-countdown");
const bookingAction = document.querySelector("#booking-action");
const openingMonth = new Date(Math.max(Date.UTC(2026, 11, 1), Date.parse(tashkentDate.format(new Date()))));
let calendarMonth = Date.UTC(openingMonth.getUTCFullYear(), openingMonth.getUTCMonth(), 1);
let selectedMock = null;

function registrationDeadline(date) {
  return Date.parse(`${date}T08:00:00+05:00`);
}

function lastCalendarMonth() {
  const today = new Date(tashkentDate.format(new Date()));
  return Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1);
}

function renderCalendar() {
  const month = new Date(calendarMonth);
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = [];

  for (const weekday of ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]) {
    const label = document.createElement("small");
    label.textContent = weekday;
    cells.push(label);
  }
  const offset = (month.getUTCDay() + 6) % 7;
  for (let gap = 0; gap < offset; gap += 1) cells.push(document.createElement("span"));

  for (let day = 1; day <= days; day += 1) {
    const value = new Date(Date.UTC(year, monthIndex, day));
    const date = value.toISOString().slice(0, 10);
    const isMock = value.getUTCDay() === 0 && date >= firstMockDate && !datesWithoutMock.has(date);
    const cell = document.createElement(isMock ? "button" : "span");
    cell.textContent = day;
    if (isMock) {
      cell.type = "button";
      cell.dataset.date = date;
      cell.dataset.open = registrationDates.has(date) && Date.now() < registrationDeadline(date);
      cell.setAttribute("aria-label", mockDayLabel.format(value));
      cell.setAttribute("aria-pressed", String(selectedMock === date));
      cell.onclick = () => {
        selectedMock = date;
        for (const button of calendarGrid.querySelectorAll("button")) {
          button.setAttribute("aria-pressed", String(button === cell));
        }
        renderMockDetails();
        bookingDetails.scrollIntoView({block: "nearest"});
      };
    }
    cells.push(cell);
  }
  document.querySelector("#calendar-month").textContent = mockMonthLabel.format(month);
  calendarPrev.disabled = calendarMonth <= firstMockMonth;
  updateCalendarLimit();
  calendarGrid.replaceChildren(...cells);
}

function renderMockDetails() {
  bookingDetails.hidden = !selectedMock;
  if (!selectedMock) return;
  const time = Date.now();
  const passed = time >= Date.parse(`${selectedMock}T12:00:00+05:00`);
  const remaining = registrationDeadline(selectedMock) - time;
  const confirmedDate = registrationDates.has(selectedMock);
  const open = confirmedDate && remaining > 0;
  const dateText = mockDayLabel.format(new Date(selectedMock));

  document.querySelector("#booking-date").textContent = dateText;
  bookingInfo.hidden = !open;
  bookingTimer.hidden = !open;
  bookingAction.hidden = true;
  bookingAction.removeAttribute("href");
  if (passed) {
    bookingStatus.textContent = "Пройден";
    bookingAction.textContent = mockResults[selectedMock] ? "Открыть результаты" : "Посмотреть канал с результатами";
    bookingAction.href = mockResults[selectedMock] ?? "https://t.me/SteptoMILLIY";
    bookingAction.hidden = false;
  } else if (open) {
    bookingStatus.textContent = "Регистрация открыта";
    document.querySelector("#booking-time").textContent = `${dateText}, воскресенье, 12:00 (Ташкент)`;
    const hours = Math.floor(remaining / 3600000);
    const duration = hours === 0 ? "меньше часа" : `${Math.floor(hours / 24)} дн. ${hours % 24} ч.`;
    bookingTimer.textContent = `До конца регистрации: ${duration}. Закрытие в 08:00 по Ташкенту.`;
    const draft = `Здравствуйте, я по поводу регистрации на пробный экзамен по нац.сертификату по математике на ${dateText}`;
    bookingAction.textContent = "Зарегистрироваться";
    bookingAction.href = `https://t.me/AnonimMaestro?text=${encodeURIComponent(draft)}`;
    bookingAction.hidden = false;
  } else {
    bookingStatus.textContent = confirmedDate || remaining <= 0
      ? "Регистрация закрыта" : "Регистрация скоро откроется";
  }
}

for (const link of document.querySelectorAll(".exam-link, .telegram-link")) {
  link.onclick = event => openTelegramDestination(event, link.href);
}

function openTelegramDestination(event, url) {
  if (window.Telegram?.WebApp?.openTelegramLink) {
    event.preventDefault();
    window.Telegram.WebApp.openTelegramLink(url);
  }
}

function updateCalendarLimit() {
  calendarNext.disabled = calendarMonth >= lastCalendarMonth();
}

function moveCalendarMonth(offset) {
  const month = new Date(calendarMonth);
  const target = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1);
  if (target < firstMockMonth || target > lastCalendarMonth()) return;
  calendarMonth = target;
  selectedMock = null;
  renderCalendar();
  renderMockDetails();
}

calendarPrev.onclick = () => moveCalendarMonth(-1);
calendarNext.onclick = () => moveCalendarMonth(1);
bookingAction.onclick = event => {
  if (registrationDates.has(selectedMock) &&
      bookingAction.href.startsWith("https://t.me/AnonimMaestro?") &&
      Date.now() >= registrationDeadline(selectedMock)) {
    event.preventDefault();
    refreshBooking();
    return;
  }
  openTelegramDestination(event, bookingAction.href);
};
function refreshBooking() {
  updateCalendarLimit();
  for (const cell of calendarGrid.querySelectorAll("[data-open='true']")) {
    if (Date.now() >= registrationDeadline(cell.dataset.date)) cell.dataset.open = false;
  }
  renderMockDetails();
  updateStreak();
}
renderCalendar();
setInterval(refreshBooking, 15000);

const landing = new URLSearchParams(location.search);

const confirmedParam = landing.get("confirmed") ?? "";
const confirmed = /^\d{1,9}$/u.test(confirmedParam) ? Number(confirmedParam) : null;
for (const card of document.querySelectorAll("[data-reward-goal]")) {
  const goal = Number(card.dataset.rewardGoal);
  if (confirmed === null) continue;
  const status = card.querySelector("p");
  const link = card.querySelector("a");
  if (confirmed >= goal) {
    status.textContent = "Открыт за приглашения";
    link.textContent = "Скачать файл";
  } else {
    status.textContent = `Подтверждённые приглашения: ${confirmed} из ${goal}`;
  }
}

function renderFriends() {
  const meter = document.querySelector("#friends-meter");
  meter.value = confirmed ?? 0;
  meter.setAttribute("aria-valuetext", confirmed === null ? "Открой счётчик в боте" : `${confirmed} приглашений`);
  document.querySelector("#friends-total").textContent = confirmed === null
    ? "Счётчик в боте" : `${confirmed} подтверждено`;
  for (const [goal, selector] of [[3, "#reward-three"], [5, "#reward-five"]]) {
    const status = document.querySelector(selector);
    status.textContent = confirmed === null ? "" : confirmed >= goal
      ? "Доступно в боте" : `Осталось: ${goal - confirmed}`;
  }
  const userId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
  if (confirmed !== null && Number.isSafeInteger(userId) && userId > 0) {
    const share = new URL("https://t.me/share/url");
    share.searchParams.set("url", `https://t.me/StepToEduBot?start=ref_${userId}`);
    share.searchParams.set("text", "Step To Edu · подготовка по математике");
    document.querySelector("#invite-friend").href = share.href;
  }
}

const progressRanges = document.querySelector("#progress-ranges");
let activityDays = 7;

function renderLearningProgress() {
  document.querySelector("#progress-summary").textContent = `Решено задач: ${solved.size} из ${totalQuestions}.`;
  const rows = catalog.map(topic => {
    const name = topic.querySelector("summary strong").textContent;
    const total = topics[topic.id].length;
    const answered = topics[topic.id].filter((_, index) => solved.has(`${topic.id}:${index}`)).length;
    const row = document.createElement("button");
    row.type = "button";
    row.className = "topic-progress-row";
    const label = document.createElement("span");
    label.textContent = name;
    const count = document.createElement("strong");
    count.textContent = `${answered}/${total}`;
    const bar = document.createElement("progress");
    bar.max = total;
    bar.value = answered;
    bar.setAttribute("aria-label", name);
    row.append(label, count, bar);
    row.onclick = () => {
      document.querySelector("#topic-progress-detail").textContent = answered === total
        ? `${name}: все задачи решены.` : `${name} · осталось решить: ${total - answered}.`;
    };
    return row;
  });
  document.querySelector("#topic-progress").replaceChildren(...rows);
  renderActivity();
}

function renderActivity() {
  const today = Date.parse(tashkentDate.format(new Date()));
  const activity = new Map();
  if (typeof learningHistory !== "undefined") {
    for (const e of learningHistory.events()) {
      if (!e.at) continue;
      const day = tashkentDate.format(new Date(e.at));
      if (!activity.has(day)) activity.set(day, []);
      activity.get(day).push(e);
    }
  }
  let completed = 0;
  const cells = [];
  for (let offset = activityDays - 1; offset >= 0; offset -= 1) {
    const date = new Date(today - offset * dayMilliseconds);
    const stamp = date.toISOString().slice(0, 10);
    const dailyDone = solvedDates.has(stamp);
    const logs = activity.get(stamp) || [];
    const done = dailyDone || logs.length > 0;
    if (done) completed += 1;
    const cell = document.createElement("button");
    cell.type = "button";
    cell.textContent = date.getUTCDate();
    cell.dataset.done = done;
    const notes = [];
    if (logs.some(e=>e.kind === "visit")) notes.push("вход в Mini App");
    if (dailyDone) notes.push("задача дня решена");
    for (const e of logs.filter(e=>e.kind === "exam")) notes.push("МОК № " + e.variant);
    const repeats = logs.filter(e=>e.kind === "repeat").length;
    if (repeats) notes.push("ответов при повторении: " + repeats);
    const label = mockDayLabel.format(date) + " · " + (notes.join(", ") || "нет отметки");
    cell.setAttribute("aria-label", label);
    cell.onclick = () => { document.querySelector("#activity-detail").textContent = label; };
    cells.push(cell);
  }
  document.querySelector("#activity-grid").replaceChildren(...cells);
  document.querySelector("#activity-summary").textContent = `Дней активности: ${completed} из ${activityDays}.`;
  document.querySelector("#activity-detail").textContent = "Выбери дату, чтобы посмотреть отметку.";
}

for (const button of progressRanges.querySelectorAll("button")) {
  button.onclick = () => {
    activityDays = Number(button.dataset.days);
    for (const item of progressRanges.querySelectorAll("button")) item.setAttribute("aria-pressed", String(item === button));
    renderActivity();
    button.focus({preventScroll: true});
  };
}
if (landing.get("screen") === "friends") openView("friends");
