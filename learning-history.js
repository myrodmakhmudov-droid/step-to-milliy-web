// Each completed exam and each review answer is an immutable, idempotent event.
const learningHistory = (() => {
  const telegram = window.Telegram?.WebApp;
  const account = telegram?.initDataUnsafe?.user?.id ?? "guest";
  const key = "step-to-edu:history:" + account;
  const remote = Boolean(telegram?.initData && /^https?:$/.test(location.protocol) && !location.hostname.endsWith(".github.io"));
  let records = new Map(), busy = false;
  const pending = new Set();
  let status = "История на этом устройстве";
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    records = new Map((saved?.events || []).map(e => [e.id,e]));
    for (const id of saved?.pending || []) pending.add(id);
  } catch { /* first visit or unavailable storage */ }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify({events:[...records.values()], pending:[...pending]})); }
    catch { status = "В этом браузере история доступна только до закрытия"; }
    document.dispatchEvent(new Event("learning-change"));
  }
  async function sync() {
    if (!remote || busy) return;
    busy = true;
    try {
      do {
        const batch = [...pending].slice(0,100);
        const res = await fetch("/api/learning", {method:"POST", headers:{"Content-Type":"application/json","X-Telegram-Init-Data":telegram.initData},
          body:JSON.stringify({events:batch.map(id=>records.get(id))})});
        if (!res.ok) throw Error();
        const events = await res.json();
        for (const e of events) records.set(e.id,e);
        batch.forEach(id=>pending.delete(id));
        status = "История синхронизирована с Telegram-аккаунтом";
        persist();
      } while (pending.size);
    } catch { status = "Синхронизация недоступна · история на устройстве"; persist(); }
    finally { busy = false; }
  }
  function append(event) {
    if (records.has(event.id)) return;
    records.set(event.id,structuredClone(event)); pending.add(event.id); persist(); void sync();
  }
  addEventListener("online",sync);
  document.addEventListener("visibilitychange",()=>{ if (!document.hidden) void sync(); });
  return {account,append,sync,get status(){return status;}, events:()=>[...records.values()].sort((a,b)=>a.at-b.at || a.id.localeCompare(b.id))};
})();
