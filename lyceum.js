(() => {
  const subjects = {
    math: { name: "Математика", weight: 31, options: "ABCD" },
    eng: { name: "Английский", weight: 31, options: "ABCD" },
    iq: { name: "IQ", weight: 11, options: "ABCDE" },
  };
  const variants = {
    1: {
      key: {
        math: "AACBCDABDADADDBCBBDD",
        eng: "BCCBCCBCBACBABACCABC",
        iq: "CEEBBBACBBECCAEADCDC",
      },
      pages: { iq: [[3,1,6],[4,7,13],[5,14,20]], eng: [[6,1,10],[7,11,20]],
               math: [[8,1,12],[9,13,20]] },
    },
    2: {
      key: {
        math: "ADDCDDDDBCCBDADBDBAA",
        eng: "BCCBCCBCBBABABCBBBBC",
        iq: "CCDACCBADBACADEDABAD",
      },
      pages: { iq: [[3,1,6],[4,7,13],[5,14,20]], eng: [[6,1,10],[7,11,20]],
               math: [[8,1,10],[9,11,19],[10,20,20]] },
    },
  };
  const field = id => document.querySelector(`#lyceum-${id}`);
  const storage = "step-to-edu:lyceum:";
  const memory = new Map();
  const subjectKeys = Object.keys(subjects);
  const questions = 20;
  let variantId, attempt, subject, pageIndex;

  function load(id) {
    if (memory.has(id)) return memory.get(id);
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storage + id)); } catch { /* optional storage */ }
    const answers = {};
    for (const name of subjectKeys) {
      answers[name] = Array.from({length: questions}, (_, index) => {
        const value = saved?.answers?.[name]?.[index];
        return typeof value === "string" && value.length === 1 && subjects[name].options.includes(value) ? value : "";
      });
    }
    const item = {answers, finished: Boolean(saved?.finished) && Object.values(answers).every(items => items.every(Boolean))};
    memory.set(id, item);
    return item;
  }

  function save() {
    try { localStorage.setItem(storage + variantId, JSON.stringify(attempt)); } catch { /* session still works */ }
  }

  function start(id) {
    variantId = id;
    attempt = load(id);
    subject = "math";
    pageIndex = 0;
    field("title").textContent = `ДТМ (Лицей) · ${id} вариант`;
    openView("exams-lyceum-player");
    if (attempt.finished) showResult();
    else renderPage();
  }

  function renderProgress() {
    const answered = Object.values(attempt.answers).flat().filter(Boolean).length;
    field("progress").textContent = `Заполнено ${answered} из 60`;
  }

  function renderPage() {
    field("attempt").hidden = false;
    field("result").hidden = true;
    field("status").textContent = "";
    const pages = variants[variantId].pages[subject];
    const [page, first, last] = pages[pageIndex];
    field("prev").disabled = pageIndex === 0;
    field("next").disabled = pageIndex === pages.length - 1;
    const range = first === last ? `№ ${first}` : `№ ${first}–${last}`;
    field("page-label").textContent = range;
    const image = field("page");
    image.src = `lyceum-pages/lyceum-${variantId}-${page}.jpg`;
    image.alt = `${subjects[subject].name} · задания ${range} из исходного PDF`;
    image.parentElement.classList.remove("is-zoomed");
    field("zoom").setAttribute("aria-pressed", "false");
    field("zoom").textContent = "Увеличить задания";
    for (const tab of field("subjects").children) tab.setAttribute("aria-pressed", String(tab.dataset.subject === subject));
    const rows = [];
    for (let number = first; number <= last; number += 1) {
      const row = document.createElement("fieldset");
      row.className = "lyceum-answer";
      const label = document.createElement("legend");
      label.textContent = `№ ${number}`;
      row.append(label);
      for (const option of subjects[subject].options) {
        const choice = document.createElement("button");
        choice.type = "button";
        choice.textContent = option;
        choice.setAttribute("aria-pressed", String(attempt.answers[subject][number - 1] === option));
        choice.onclick = () => {
          attempt.answers[subject][number - 1] = option;
          for (const button of row.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button === choice));
          save();
          renderProgress();
        };
        row.append(choice);
      }
      rows.push(row);
    }
    field("answers").replaceChildren(...rows);
    renderProgress();
  }

  function showResult() {
    field("attempt").hidden = true;
    field("result").hidden = false;
    let correctTotal = 0, score = 0;
    const rows = subjectKeys.map(name => {
      const correct = attempt.answers[name].filter((answer, index) => answer === variants[variantId].key[name][index]).length;
      correctTotal += correct;
      score += correct * subjects[name].weight;
      const row = document.createElement("li");
      row.textContent = `${subjects[name].name}: ${correct} из ${questions}`;
      return row;
    });
    field("breakdown").replaceChildren(...rows);
    field("total").textContent = `Всего верно: ${correctTotal} из 60`;
    field("score").textContent = `Итоговый балл: ${(score / 10).toLocaleString("ru")} из 146`;
    field("result").querySelector("h3").focus();
  }

  for (const [name, settings] of Object.entries(subjects)) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = settings.name;
    tab.dataset.subject = name;
    tab.onclick = () => { subject = name; pageIndex = 0; renderPage(); };
    field("subjects").append(tab);
  }
  for (const button of document.querySelectorAll("[data-lyceum]")) button.onclick = () => start(button.dataset.lyceum);
  field("prev").onclick = () => { pageIndex -= 1; renderPage(); };
  field("next").onclick = () => { pageIndex += 1; renderPage(); };
  field("zoom").onclick = () => {
    const zoomed = field("page").parentElement.classList.toggle("is-zoomed");
    field("zoom").setAttribute("aria-pressed", String(zoomed));
    field("zoom").textContent = zoomed ? "Уменьшить задания" : "Увеличить задания";
  };
  field("finish").onclick = () => {
    const missingSubject = subjectKeys.find(name => attempt.answers[name].some(answer => !answer));
    if (missingSubject) {
      const missingNumber = attempt.answers[missingSubject].indexOf("") + 1;
      subject = missingSubject;
      pageIndex = variants[variantId].pages[subject].findIndex(([, first, last]) => first <= missingNumber && last >= missingNumber);
      renderPage();
      field("status").textContent = `Заполни пропущенный ответ · ${subjects[subject].name}, № ${missingNumber}.`;
      field("answers").querySelectorAll("fieldset")[missingNumber - variants[variantId].pages[subject][pageIndex][1]]
        ?.querySelector("button").focus();
      return;
    }
    attempt.finished = true;
    save();
    showResult();
  };
  field("retry").onclick = () => {
    for (const answers of Object.values(attempt.answers)) answers.fill("");
    attempt.finished = false;
    save();
    start(variantId);
  };
})();
