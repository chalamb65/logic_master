// Edit unit details here. progress is a percentage (0 to 100).
const units = [
  {
    n: 4,
    title: "BASIC CONCEPTS OF CRITICAL THINKING",
    text: "Test your understanding of critical thinking, its standards, principles, characteristics, barriers, and benefits.",
    color: "#7c4dff"
  },
  {
    n: 5,
    title: "INFORMAL FALLACIES",
    text: "Test your ability to identify and analyze fallacies of relevance, weak induction, presumption, and ambiguity.",
    color: "#0b9bb5"
  },
  {
    n: 6,
    title: "CATEGORICAL PROPOSITIONS",
    text: "Test your understanding of categorical propositions, their attributes, Venn diagrams, squares of opposition, and immediate inferences.",
    color: "#c2417a"
  }
].map(u => ({ questions: 0, rounds: 5, ...u }));
const $ = id => document.getElementById(id);

// Storage can be blocked in some browsers, so fail quietly.
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch {} }
};

let total = 0;
units.forEach(u => {
  const done = Math.min(100, Number(store.get(`progress-unit-${u.n}`)) || 0);
  total += done;
  const card = document.createElement("article");
  card.className = "unit";
  card.style.setProperty("--c", u.color);
  card.innerHTML = `<i aria-hidden="true">${u.n}</i>
    <h3>Unit ${u.n}: ${u.title}</h3><p>${u.text}</p>
    <p>Questions: ${u.questions || "to be added"}<br>Rounds: ${u.rounds || "to be added"}</p>
    <progress max="100" value="${done}" aria-label="Unit ${u.n} progress"></progress>
    <p>${done}% complete</p><button class="btn">Start practicing</button>`;
  card.querySelector("button").onclick = () => location.href = `unit-${u.n}/index.html`;
  $("unitGrid").append(card);
});

const average = Math.round(total / units.length);
$("overall").value = average;
$("progressText").textContent = average
  ? `You have completed ${average}% of the practice material.`
  : "No attempts yet. Your progress will appear here after your first exam.";

// Theme
function setTheme(t){
  document.documentElement.dataset.theme = t;
  $("themeBtn").textContent = t === "dark" ? "Light mode" : "Dark mode";
}
setTheme(store.get("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("themeBtn").onclick = () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(t); store.set("theme", t);
};

// Mobile menu
function toggleMenu(open){
  $("menu").classList.toggle("open", open);
  $("menuBtn").setAttribute("aria-expanded", open);
}
$("menuBtn").onclick = () => toggleMenu(!$("menu").classList.contains("open"));
$("menu").querySelectorAll("a").forEach(a => a.onclick = () => toggleMenu(false));

// Hero warm-up question
document.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => {
  $("answer").textContent = b.dataset.ok === "1"
    ? "∴ I improve. Correct: this is modus ponens."
    : "Not quite. Look at both premises and try again.";
});

//REview
// Review comments, based on scores in each unit
(() => {
  const results = units.map(u => {
    const scores = [1,2,3,4,5,6]
      .map(r => store.get(`score-${u.n}-${r}`))
      .filter(s => s !== null)
      .map(Number);
    // average percentage of questions lost
    const lost = scores.length
      ? 100 - scores.reduce((a, b) => a + b, 0) / scores.length
      : null;
    return { n: u.n, lost };
  }).filter(x => x.lost !== null)
    .sort((a, b) => b.lost - a.lost);

  const comments = results.map(x => {
    if (x.lost > 50) return `You lost many questions in Unit ${x.n}. Review this unit again to understand it better.`;
    if (x.lost > 25) return `You are doing well in Unit ${x.n}, but review the questions you missed.`;
    return `Great work on Unit ${x.n}. Keep practicing to stay sharp.`;
  });

  if (!comments.length) comments.push("Take your first round to get review advice.");

  $("progress").insertAdjacentHTML("beforeend",
    `<h3 style="margin-top:24px">Review advice</h3>` +
    comments.map(c => `<p>${c}</p>`).join(""));
})();