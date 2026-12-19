const studyField = id => document.getElementById(id);

let reviewSnapshot = null;
function showMistakes(variant = "", subject = "", answers = null) {
  reviewSnapshot = answers;
  studyField("mistake-variant").value = variant;
  studyField("mistake-subject").value = subject;
  openView("mistakes");
}

(() => {
  const {subjects, variants, optionsFor} = lyceumExam;
  const names = Object.keys(subjects);
  let selectedId, current;
  const dateLabel = time => time ? new Date(time).toLocaleDateString("ru",{timeZone:"Asia/Tashkent",day:"numeric",month:"short"}) : "Дата неизвестна";
  const points = tenths => (tenths/10).toLocaleString("ru");
  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function action(text, click) {
    const node = element("button",text);
    node.type = "button";
    node.onclick = click;
    return node;
  }
  function breakdown(exam) {
    return names.map(name => {
      const key = variants[exam.variant].key[name];
      const answers = exam.answers[name];
      const correct = answers.filter((a,i)=>a === key[i]).length;
      const missed = answers.filter(a=>!a).length;
      return {name, correct, missed, wrong:20-correct-missed, lost:(20-correct)*subjects[name].weight};
    });
  }
  function errors(events) {
    const result = new Map();
    for (const e of events) {
      if (e.kind === "exam") {
        for (const name of names) e.answers[name].forEach((answer,index)=>{
          if (answer === variants[e.variant].key[name][index]) return;
          const id = [e.variant,name,index].join(":");
          result.set(id,{id,variant:e.variant,name,index,skipped:!answer,stage:0,day:null});
        });
      } else if (e.kind === "repeat") {
        const task = result.get([e.variant,e.subject,e.index].join(":"));
        if (!task) continue;
        const day = tashkentDate.format(new Date(e.at));
        if (e.answer !== variants[e.variant].key[e.subject][e.index]) {
          task.stage = 0; task.day = null;
        } else if (task.day !== day) {
          task.stage = Math.min(2,task.stage+1); task.day = day;
        }
      }
    }
    return [...result.values()];
  }
  const due = task => task.stage === 0 || (task.stage === 1 && task.day !== tashkentDate.format(new Date()));
  function matching() {
    const variant = studyField("mistake-variant").value, subject = studyField("mistake-subject").value;
    return errors(learningHistory.events()).filter(t=>(!variant || t.variant === variant) &&
      (!subject || t.name === subject) && (!reviewSnapshot || reviewSnapshot[t.name][t.index] !== variants[t.variant].key[t.name][t.index]));
  }
  const title = t => 'МОК ' + t.variant + ' · ' + subjects[t.name].name + ' · № ' + (t.index+1);
  function list() {
    const area = studyField("mistake-list"), tasks = matching();
    area.replaceChildren();
    if (!tasks.length) {
      area.append(element("p","В этой подборке пока нет ошибок или пропусков."),action("К лицейским МОКам",()=>openView("exams-lyceum")));
      return;
    }
    for (const [caption,group] of [
      ["К разбору", tasks.filter(t=>t.stage === 0)],
      ["Пора повторить", tasks.filter(t=>t.stage === 1 && due(t))],
      ["Повторить в другой день", tasks.filter(t=>t.stage === 1 && !due(t))],
      ["Закреплено", tasks.filter(t=>t.stage === 2)]]) {
      if (!group.length) continue;
      const details = document.createElement("details");
      details.open = due(group[0]);
      details.append(element("summary",caption + " · " + group.length));
      for (const t of group) details.append(action(title(t) + (t.skipped ? " · пропуск" : ""),()=>repeat(t)));
      area.append(details);
    }
  }
  function repeat(task) {
    current = task;
    openView("repeat");
    studyField("repeat-heading").textContent = title(task);
    const prompt = studyField("repeat-prompt"), row = studyField("repeat-options");
    const en = task.name === "eng" && lyceumEnglish[task.variant][task.index];
    if (en) prompt.replaceChildren(element("p",en[0]));
    else {
      const img = document.createElement("img");
      img.src = 'lyceum-items/' + task.variant + '-' + task.name + '-' + (task.index+1) + '.webp?v=clean1';
      img.alt = title(task); prompt.replaceChildren(img);
    }
    const feedback = studyField("repeat-feedback"), check = studyField("repeat-check");
    feedback.textContent = ""; check.textContent = "Проверить ответ"; check.disabled = true;
    let answer;
    row.classList.toggle("english-options",Boolean(en));
    row.replaceChildren(...Array.from(optionsFor(task.name,task.index+1,task.variant),(letter,i)=>{
      const choice = action(en ? letter + " · " + en[i+1] : letter,()=>{
        answer = letter; check.disabled = false;
        for (const b of row.children) b.setAttribute("aria-pressed",String(b === choice));
      });
      choice.setAttribute("aria-pressed","false"); return choice;
    }));
    check.onclick = () => {
      const key = variants[task.variant].key[task.name][task.index];
      learningHistory.append({id:crypto.randomUUID(),kind:"repeat",at:Date.now(),variant:task.variant,subject:task.name,index:task.index,answer});
      for (const b of row.children) {
        b.disabled = true;
        if (b.textContent.startsWith(key)) b.classList.add("right-letter");
      }
      const updated = matching().find(t=>t.id === current.id);
      feedback.textContent = answer !== key ? "Твой ответ: " + answer + ". Верный ответ: " + key + "." :
        updated?.stage === 2 ? "Верно. Задание закреплено!" : "Верно. Повтори в другой день для закрепления.";
      const next = matching().find(t=>t.id !== task.id && due(t));
      check.textContent = next ? "Следующее задание" : "К списку ошибок";
      check.onclick = next ? ()=>repeat(next) : ()=>openView("mistakes");
    };
  }
  function progress() {
    const events = learningHistory.events(), exams = events.filter(e=>e.kind === "exam");
    const tasks = errors(events), ready = tasks.filter(due);
    studyField("learn-sync").textContent = learningHistory.status;
    studyField("learn-next").replaceChildren(ready.length
      ? action("Сегодня к разбору и повторению · " + ready.length,()=>showMistakes())
      : action(exams.length ? "Перейти к вариантам" : "Пройти первый лицейский МОК",()=>openView("exams-lyceum")));
    if (exams.length) {
      const latest = exams.at(-1);
      const weakest = breakdown(latest).sort((a,b)=>b.lost-a.lost)[0];
      if (weakest.lost) studyField("learn-next").prepend(element("p",
        "Последний МОК · " + subjects[weakest.name].name + ": потеряно " + points(weakest.lost) + " из " + points(20*subjects[weakest.name].weight) + " возможных баллов."));
    }
    studyField("learn-review").replaceChildren(element("p", 'К разбору: ' + tasks.filter(t=>!t.stage).length +
      ' · На повторении: ' + tasks.filter(t=>t.stage === 1).length + ' · Закреплено: ' + tasks.filter(t=>t.stage === 2).length),
      action("Работа над ошибками",()=>showMistakes()));
    const trend = studyField("learn-trend"), detail = studyField("learn-detail");
    trend.replaceChildren(); detail.replaceChildren();
    if (!exams.length) { trend.textContent = "Здесь появятся баллы за завершённые варианты."; return; }
    const selected = exams.find(e=>e.id === selectedId) || exams.at(-1);
    const seen = new Set();
    for (const exam of exams) {
      const score = 1460 - breakdown(exam).reduce((s,r)=>s+r.lost,0);
      const label = 'МОК ' + exam.variant + ' · ' + dateLabel(exam.at) + (seen.has(exam.variant) ? " · повтор" : " · впервые");
      seen.add(exam.variant);
      const b = action(label,()=>{ selectedId = exam.id; progress(); });
      b.append(element("strong",points(score) + " / 146"));
      const bar = document.createElement("progress"); bar.max = 1460; bar.value = score;
      b.append(bar); b.setAttribute("aria-pressed",String(exam.id === selected.id)); trend.append(b);
    }
    detail.append(element("h4","МОК " + selected.variant + " · " + dateLabel(selected.at)));
    for (const r of breakdown(selected)) {
      const b = action(subjects[r.name].name,()=>showMistakes(selected.variant,r.name,selected.answers));
      b.append(element("span",r.correct + " верно · " + r.wrong + " ошибок · " + r.missed + " пропусков"),
        element("small","Потеряно баллов: " + points(r.lost)));
      detail.append(b);
    }
    const first = exams.filter((e,i)=>exams.findIndex(x=>x.variant===e.variant)===i);
    const correct = first.flatMap(breakdown).reduce((sum,r)=>sum+r.correct,0);
    const repeats = events.filter(e=>e.kind==="repeat");
    const right = repeats.filter(e=>e.answer===variants[e.variant].key[e.subject][e.index]).length;
    detail.append(element("p","Первые попытки: " + correct + " из " + first.length*60 + " верно."),
      element("p","При разборе ошибок: " + right + " из " + repeats.length + " верно."));
  }
  function refresh() {
    if (!studyField("view-progress").hidden) { progress(); renderActivity(); }
    if (!studyField("view-mistakes").hidden) list();
  }
  for (const entry of document.querySelectorAll('#view-practice [data-view="mistakes"]')) entry.onclick = ()=>showMistakes();
  studyField("mistake-variant").onchange = () => { reviewSnapshot = null; list(); };
  studyField("mistake-subject").onchange = list;
  document.addEventListener("study-view",refresh);
  document.addEventListener("learning-change",refresh);
  void learningHistory.sync();
})();
