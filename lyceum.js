const lyceumExam = (() => {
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
    },
    2: {
      key: {
        math: "ADDCDDDDBCCBDADBDBAA",
        eng: "BCCBCCBCBBABABCBBBBC",
        iq: "CCDACCBADBACADEDABAD",
      },
    },
  };
  const field = id => document.querySelector(`#lyceum-${id}`);
  const legacyStorage = "step-to-edu:lyceum:";
  const storage = legacyStorage + learningHistory.account + ":";
  const memory = new Map();
  const subjectKeys = Object.keys(subjects);
  const questions = 20;
  const count = questions * subjectKeys.length;
  let variantId, attempt, position, fromSheet, errorSubject;
  function button(text, action) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = text;
    element.onclick = action;
    return element;
  }
  function load(id) {
    if (memory.has(id)) return memory.get(id);
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storage + id));
      if (!saved && !localStorage.getItem(legacyStorage+"owner:"+id)) {
        saved = JSON.parse(localStorage.getItem(legacyStorage + id));
        if (saved) {
          localStorage.setItem(storage + id, JSON.stringify(saved));
          localStorage.setItem(legacyStorage+"owner:"+id,String(learningHistory.account));
        }
      }
    } catch { /* storage unavailable */ }
    const answers = {};
    for (const name of subjectKeys) {
      answers[name] = Array.from({length: questions}, (_, i) => {
        const value = saved?.answers?.[name]?.[i];
        return typeof value === "string" && /^[A-E]$/.test(value) ? value : "";
      });
    }
    const cursor = saved?.cursor;
    const item = {answers, eventId: saved?.eventId, completedAt: saved?.completedAt || 0, finished: saved?.finished === true, review: saved?.review === true,
      cursor: Number.isInteger(cursor) && cursor >= 0 && cursor < count ? cursor : 0};
    memory.set(id,item);
    return item;
  }
  function save() {
    try { localStorage.setItem(storage + variantId, JSON.stringify(attempt)); } catch { /* keep in memory */ }
  }
  function panel(id) {
    for (const name of ["attempt","review","result"]) field(name).hidden = name !== id;
    window.scrollTo(0,0);
  }
  function start(id) {
    variantId = id;
    attempt = load(id);
    errorSubject = null;
    fromSheet = false;
    field("title").textContent = 'ДТМ (Лицей) · Вариант ' + id;
    openView("exams-lyceum-player");
    if (attempt.finished) result();
    else if (attempt.review) review();
    else question(attempt.cursor);
  }
  function optionsFor(name, number, id = variantId) {
    if (name === "math" && id === "1" && number === 14) return "ABCDE";
    if (name === "iq") {
      if (id === "1" && number === 4) return "ABC";
      const four = id === "1" ? [8,10,17,18,19,20] : [2,9,13,17,18,19,20];
      if (four.includes(number)) return "ABCD";
    }
    return subjects[name].options;
  }
  function question(index) {
    position = index;
    const name = subjectKeys[Math.floor(index/questions)];
    const number = index % questions + 1;
    const answer = attempt.answers[name][number-1];
    const key = variants[variantId].key[name][number-1];
    const locked = attempt.finished;
    if (!locked) { attempt.cursor = index; save(); }
    panel("attempt");
    field("page-label").textContent = subjects[name].name + ' · № ' + number + ' из 20';
    field("page-label").focus({preventScroll:true});
    field("progress").textContent = locked ? "Разбор результата" :
      'Заполнено ' + Object.values(attempt.answers).flat().filter(Boolean).length + ' из 60';
    field("subjects").hidden = locked || fromSheet;
    for (const tab of field("subjects").children) tab.setAttribute("aria-pressed",String(tab.dataset.subject === name));
    const image = field("page");
    const english = name === "eng" ? lyceumEnglish[variantId][number-1] : null;
    image.parentElement.hidden = Boolean(english);
    field("prompt").hidden = !english;
    const answers = field("answers");
    answers.classList.toggle("english-options", Boolean(english));
    if (english) {
      field("prompt").textContent = english[0];
    } else {
      image.src = 'lyceum-items/' + variantId + '-' + name + '-' + number + '.webp?v=clean1';
      image.alt = 'Условие и варианты ответа. ' + field("page-label").textContent;
    }
    answers.replaceChildren(...Array.from(optionsFor(name,number), (letter, i) => {
      const choice = button(letter, () => {
        attempt.answers[name][number-1] = letter;
        save();
        for (const item of answers.children) item.setAttribute("aria-pressed", String(item === choice));
        field("progress").textContent = 'Заполнено ' + Object.values(attempt.answers).flat().filter(Boolean).length + ' из 60';
      });
      if (english) {
        const badge = document.createElement("span");
        badge.textContent = letter;
        const wording = document.createElement("span");
        wording.lang = "en";
        wording.textContent = english[i+1];
        choice.replaceChildren(badge, wording);
      }
      choice.disabled = locked;
      choice.setAttribute("aria-pressed",String(letter === answer));
      if (locked && letter === key) choice.classList.add("right-letter");
      else if (locked && letter === answer) choice.classList.add("wrong-letter");
      return choice;
    }));
    field("feedback").hidden = !locked;
    field("feedback").textContent = (answer ? 'Твой ответ — ' + answer : 'Ответ пропущен') + ' · Верный ответ — ' + key;
    field("prev").parentElement.hidden = locked;
    field("prev").hidden = fromSheet;
    field("prev").disabled = index === 0;
    field("finish").hidden = fromSheet && !locked;
    field("finish").textContent = locked ? "К результату" : fromSheet ? "К списку ответов" : "Завершить";
    field("finish").onclick = locked ? result : review;
  }
  function review() {
    fromSheet = false;
    attempt.review = true;
    save();
    panel("review");
    const missing = Object.values(attempt.answers).flat().filter(a => !a).length;
    field("summary").textContent = missing ? 'Пропущено: ' + missing + '. Можно заполнить или проверить как есть.' : "Все 60 ответов заполнены.";
    field("sheet").replaceChildren(...subjectKeys.map((name,group) => {
      const section = document.createElement("section");
      const title = document.createElement("h4");
      title.textContent = subjects[name].name;
      const grid = document.createElement("div");
      grid.className = "lyceum-grid";
      attempt.answers[name].forEach((letter,i) => {
        const item = button((i+1) + ' · ' + (letter || '—'), () => { fromSheet = true; question(group*questions+i); });
        if (!letter) item.classList.add("wrong-letter");
        item.setAttribute("aria-label",subjects[name].name + ', № ' + (i+1) + ', ' + (letter || 'пропуск'));
        grid.append(item);
      });
      section.append(title,grid);
      return section;
    }));
    field("review").querySelector("h3").focus({preventScroll:true});
  }
  function result() {
    panel("result");
    let total = 0, score = 0;
    field("breakdown").replaceChildren(...subjectKeys.map((name,group) => {
      const mistakes = [];
      attempt.answers[name].forEach((answer,i) => { if (answer !== variants[variantId].key[name][i]) mistakes.push(i); });
      const correct = questions - mistakes.length;
      total += correct;
      score += correct * subjects[name].weight;
      const details = document.createElement("details");
      details.open = name === errorSubject;
      const summary = document.createElement("summary");
      summary.textContent = subjects[name].name + ' · ' + correct + ' из 20';
      const grid = document.createElement("div");
      grid.className = "lyceum-grid";
      for (const i of mistakes) grid.append(button('№ ' + (i+1), () => { errorSubject = name; question(group*questions+i); }));
      const label = document.createElement("p");
      label.textContent = mistakes.length ? "Ошибки и пропуски" : "Все ответы верны";
      details.append(summary,label,grid);
      return details;
    }));
    field("score").textContent = (score/10).toLocaleString("ru");
    field("total").textContent = 'Верных ответов: ' + total + ' из 60';
    field("correct").hidden = total === count;
    field("correct").textContent = "Разобрать ошибки · " + (count-total);
    field("correct").onclick = () => showMistakes(variantId,"",attempt.answers);
    field("result").querySelector("h3").focus({preventScroll:true});
  }
  subjectKeys.forEach((name,i) => {
    const tab = button(subjects[name].name, () => question(i*questions));
    tab.dataset.subject = name;
    field("subjects").append(tab);
  });
  for (const entry of document.querySelectorAll("[data-lyceum]")) entry.onclick = () => start(entry.dataset.lyceum);
  field("prev").onclick = () => question(position-1);
  field("next").onclick = () => {
    if (fromSheet || position === count-1) review();
    else question(position+1);
  };
  function archive(id, item) {
    const eventId = item.eventId || ("legacy-" + id + "-" + subjectKeys.map(s => item.answers[s].map(a=>a || "0").join("")).join(""));
    learningHistory.append({kind:"exam", id:eventId, at:item.completedAt, variant:id, answers:item.answers});
  }
  for (const id of Object.keys(variants)) {
    const item = load(id);
    if (item.finished) archive(id,item);
  }
  field("check").onclick = () => {
    if (!attempt.finished) {
      attempt.finished = true;
      attempt.eventId = crypto.randomUUID();
      attempt.completedAt = Date.now();
      save();
    }
    archive(variantId,attempt);
    result();
  };
  field("retry").onclick = () => {
    for (const answers of Object.values(attempt.answers)) answers.fill("");
    Object.assign(attempt,{finished:false,review:false,cursor:0});
    save();
    start(variantId);
  };
  return {subjects,variants,optionsFor};
})();
