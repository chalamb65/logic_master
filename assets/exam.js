const $ = id => document.getElementById(id);
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch {} }
};
if (store.get("theme")) document.documentElement.dataset.theme = store.get("theme");
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const app = $("app");

// Round list page
if (typeof QUESTIONS === "undefined") {
  const card = r => {
    const v = store.get(`score-${UNIT}-${r}`);
    return `<article class="unit" style="--c:#2457ff"><h3>Round ${r}</h3>
      <p>${v === null ? "Not attempted" : "Last score: " + v + "%"}</p>
      <a class="btn" href="round${r}.html">Start exam</a></article>`;
  };
  app.innerHTML = `<a href="../index.html">← Back to home</a><h1>Unit ${UNIT}: choose a round</h1>` +
    ["Basic","Medium","Advanced"].map((g,k) => `<h2 style="margin-top:28px">${g}</h2><div class="grid">${card(2*k+1)}${card(2*k+2)}</div>`).join("");
} else startExam();

function startExam(){
  const n = QUESTIONS.length, picked = Array(n).fill(null), marked = Array(n).fill(false);
  const end = Date.now() + MINUTES * 60000;
  let i = 0, done = false;
  const shown = Array(n).fill(false);
  const level = ["Basic","Medium","Advanced"][Math.floor((ROUND-1)/2)];
  app.innerHTML = `<div class="bar"><a href="index.html">← Rounds</a><b>Unit ${UNIT}, Round ${ROUND}</b><b id="time"></b></div>
    <p id="count"></p><progress id="prog" max="${n}" aria-label="Answered questions"></progress>
    <div class="exam"><section class="box"><div id="q"></div>
      <div class="controls"><button id="prev">← Previous</button><button id="flag"></button><button id="next">Next →</button></div></section>
      <aside class="box"><b>Questions</b><div class="nums" id="nums"></div>
      <p style="display:flex;gap:16px">
  <span><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:#16a36a;vertical-align:middle"></span> Answered</span>
  <span><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:#e59a0b;vertical-align:middle"></span> Marked</span>
</p><button class="btn" id="submit">Submit exam</button></aside></div>
    <dialog id="dlg"><p id="msg"></p><button id="no">Keep working</button> <button class="btn" id="yes">Submit</button></dialog>`;

  function draw(){
    const x = QUESTIONS[i];
    $("q").innerHTML = `<small>Question ${i+1} of ${n} (${level})</small><h3>${esc(x.q)}</h3>` +
      x.options.map((o,k) => {
        const state = !shown[i] ? "" : k===x.answer ? "right" : picked[i]===k ? "wrong" : "";
        const sign = state === "right" ? "✓" : state === "wrong" ? "✗" : "";
        return `<button class="opt ${state}" data-k="${k}"><span>${"ABCD"[k]}. ${esc(o)}</span><b>${sign}</b></button>`;
      }).join("") +
      (shown[i] ? `<p role="status" style="margin-top:14px"><b>${picked[i]===x.answer ? "Correct." : "Not correct. Answer: " + "ABCD"[x.answer] + "."}</b> ${esc(x.why)}</p>` : "");
    $("q").querySelectorAll(".opt").forEach(b => { b.disabled = shown[i]; b.onclick = () => { picked[i] = +b.dataset.k; shown[i] = true; draw(); }; });
    $("nums").innerHTML = QUESTIONS.map((_,k) => `<button class="${marked[k]?"mark-q":picked[k]!==null?"ans":""} ${k===i?"now":""}" data-k="${k}">${k+1}</button>`).join("");
    $("nums").querySelectorAll("button").forEach(b => b.onclick = () => { i = +b.dataset.k; draw(); });
    const c = picked.filter(p => p !== null).length;
    $("count").textContent = `${c} of ${n} answered`;
    $("prog").value = c;
    $("prev").disabled = i === 0;
    $("next").disabled = i === n-1;
    $("flag").textContent = marked[i] ? "🚩 Marked" : "⚑ Mark";
    $("flag").setAttribute("aria-pressed", marked[i]);
  }
  function tick(){
    const s = Math.max(0, Math.ceil((end - Date.now())/1000));
    $("time").textContent = `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
    if (s === 0) finish();
  }
  function finish(){
    if (done) return;
    done = true; clearInterval(timer);
    const right = QUESTIONS.filter((x,k) => picked[k] === x.answer).length;
    const blank = picked.filter(p => p === null).length;
    const pct = Math.round(right / n * 100);
    store.set(`score-${UNIT}-${ROUND}`, pct);
    const tried = [1,2,3,4,5,6].filter(r => store.get(`score-${UNIT}-${r}`) !== null).length;
    store.set(`progress-unit-${UNIT}`, Math.round(tried / 6 * 100));
    const word = pct >= 80 ? "Excellent work." : pct >= 50 ? "Good effort. Review your mistakes." : "Keep practicing. Study the explanations.";
    app.innerHTML = `<div class="box" style="text-align:center"><h1>Your result</h1>
      <div class="ring" style="--p:${pct}"><b>${pct}%</b></div><p>${word}</p>
      <p>Score: ${right}/${n}. Correct: ${right}. Incorrect: ${n-right-blank}. Unanswered: ${blank}.</p>
      <a class="btn" href="index.html">Back to rounds</a></div><h2 style="margin-top:28px">Answer review</h2><button id="only">Show only mistakes</button>` +
      QUESTIONS.map((x,k) => `<div class="box review ${picked[k]===x.answer?"ok":""}"><b>${k+1}. ${esc(x.q)}</b>
        <p>Your answer: ${picked[k]===null ? "Not answered" : esc(x.options[picked[k]])}</p>
        <p>Correct answer: ${esc(x.options[x.answer])}</p><p>${esc(x.why)}</p>
        <small>Level: ${level}. Source: ${esc(x.source || "not given")}</small></div>`).join("");
    $("only").onclick = () => {
      const hide = $("only").textContent === "Show only mistakes";
      document.querySelectorAll(".review.ok").forEach(e => e.hidden = hide);
      $("only").textContent = hide ? "Show all answers" : "Show only mistakes";
    };
    scrollTo(0,0);
  }
  $("prev").onclick = () => { i--; draw(); };
  $("next").onclick = () => { i++; draw(); };
  $("flag").onclick = () => { marked[i] = !marked[i]; draw(); };
  $("submit").onclick = () => {
    $("msg").textContent = `Submit now? ${picked.filter(p => p === null).length} unanswered.`;
    $("dlg").showModal();
  };
  $("no").onclick = () => $("dlg").close();
  $("yes").onclick = () => { $("dlg").close(); finish(); };
  onbeforeunload = e => { if (!done) e.preventDefault(); };
  const timer = setInterval(tick, 500);
  tick(); draw();
}
