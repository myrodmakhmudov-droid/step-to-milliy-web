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

function showExercise(topic, index = 0) {
  const [prompt, options, correct, explanation] = topics[topic.id][index];
  exercise.hidden = false;
  title.textContent = index === 0 ? "Проверка знаний" : "Похожая задача";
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
      review.hidden = false;
      next.hidden = index > 0;
    };
    return button;
  }));
  review.onclick = () => {
    topic.open = true;
    topic.querySelector("summary").focus();
    topic.scrollIntoView({ block: "nearest" });
  };
  next.onclick = () => showExercise(topic, 1);
  title.focus();
  exercise.scrollIntoView({ block: "nearest" });
}

for (const button of document.querySelectorAll(".practice")) {
  button.onclick = () => showExercise(button.closest("details"));
}
