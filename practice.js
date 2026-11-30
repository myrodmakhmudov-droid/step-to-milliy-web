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

function showExercise(topic, index = 0, exam = null) {
  const [prompt, options, correct, explanation] = topics[topic.id][index];
  exercise.hidden = false;
  title.textContent = exam ? `МОК № 1 · ${exam.position + 1} из ${catalog.length}`
    : index === 0 ? "Проверка знаний" : "Похожая задача";
  question.textContent = prompt;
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
      feedback.textContent = `${solved ? "Верно!" : "Пока неверно."} ${explanation}`;
      feedback.className = solved ? "correct" : "incorrect";
      if (solved) markSolved(topic.id, index);
      review.hidden = Boolean(exam);
      next.hidden = !exam && index > 0;
      if (exam) {
        for (const answer of choices.children) answer.disabled = true;
        exam.score += Number(solved);
      }
    };
    return button;
  }));
  review.onclick = () => {
    openView("topics");
    topic.open = true;
    topic.querySelector("summary").focus();
    topic.scrollIntoView({ block: "nearest" });
  };
  if (exam) {
    const finished = exam.position === catalog.length - 1;
    next.textContent = finished ? "Посмотреть результат" : "Следующая задача";
    next.onclick = () => {
      if (finished) {
        openView("exams");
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

const catalog = [...document.querySelectorAll("#view-topics details")];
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

function openView(view, query = "") {
  const goingHome = view === "home";
  if (goingHome && document.activeElement === headerBack) tabs[0].focus({ preventScroll: true });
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
    const search = query.trim().toLocaleLowerCase("ru");
    for (const topic of catalog) topic.hidden = !topic.textContent.toLocaleLowerCase("ru").includes(search);
    document.querySelector("#no-topics").hidden = catalog.some(topic => !topic.hidden);
  }
  if (view === "progress") {
    document.querySelector("#progress-summary").textContent = `Решено задач: ${solved.size} из ${totalQuestions}.`;
  }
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
  const now = new Date();
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  const slot = day % totalQuestions;
  openView("practice");
  let offset = slot;
  for (const topic of catalog) {
    if (offset < topics[topic.id].length) {
      showExercise(topic, offset);
      title.textContent = "Задача дня";
      break;
    }
    offset -= topics[topic.id].length;
  }
};
document.querySelector("#exam-start").onclick = () => {
  document.querySelector("#exam-result").textContent = "";
  showExercise(catalog[0], 0, { position: 0, score: 0 });
};
