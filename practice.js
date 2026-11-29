const topics = {
  linear: [
    ["Чему равен x, если 3x − 12 = 0?", ["−4", "3", "4"], 2, "Прибавляем 12 к обеим частям и делим на 3."],
    ["Чему равен x, если 4x + 20 = 0?", ["5", "−5", "−4"], 1, "Вычитаем 20 из обеих частей и делим на 4."],
  ],
  triangle: [
    ["Найди гипотенузу, если катеты равны 6 и 8.", ["10", "12", "14"], 0, "c = √(36 + 64) = 10."],
    ["Катеты равны 5 и 12. Чему равна гипотенуза?", ["13", "17", "7"], 0, "c = √(25 + 144) = 13."],
  ],
  trig: [
    ["Прилежащий катет равен 12, гипотенуза — 13. Чему равен cos α?", ["5/13", "12/13", "13/12"], 1, "Делим прилежащий катет 12 на гипотенузу 13."],
    ["Противолежащий катет равен 8, гипотенуза — 17. Чему равен sin α?", ["15/17", "17/8", "8/17"], 2, "Делим противолежащий катет 8 на гипотенузу 17."],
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
  title.textContent = exam ? `Демо · ${exam.position + 1} из ${catalog.length}`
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
const tabs = [...document.querySelectorAll(".bottom-nav button")];
const totalQuestions = Object.values(topics).reduce((total, questions) => total + questions.length, 0);
const storageKey = "step-to-edu:solved";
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
