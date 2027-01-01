
/* ==========================================
   DIGI-BRIDGE COURSE DATA
   Premium Brand Colors
========================================== */

const units = [
  {
    n: 4,
    title: "BASIC CONCEPTS OF CRITICAL THINKING",
    text: "Test your understanding of critical thinking, its standards, principles, characteristics, barriers, and benefits.",
    color: "#247BFF"
  },
  {
    n: 5,
    title: "INFORMAL FALLACIES",
    text: "Test your ability to identify and analyze fallacies of relevance, weak induction, presumption, and ambiguity.",
    color: "#13BFD8"
  },
  {
    n: 6,
    title: "CATEGORICAL PROPOSITIONS",
    text: "Test your understanding of categorical propositions, their attributes, Venn diagrams, squares of opposition, and immediate inferences.",
    color: "#E9A923"
  }
].map(unit => ({
  questions: 0,
  rounds: 5,
  ...unit
}));


/* ==========================================
   HELPER FUNCTIONS
========================================== */

const $ = id => document.getElementById(id);

const store = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
};


/* ==========================================
   GENERATE COURSE CARDS
========================================== */

let total = 0;

units.forEach(unit => {

  const done = Math.min(
    100,
    Number(store.get(`progress-unit-${unit.n}`)) || 0
  );

  total += done;

  const card = document.createElement("article");

  card.className = "unit";
  card.style.setProperty("--c", unit.color);

  card.innerHTML = `
    <i aria-hidden="true">${unit.n}</i>

    <h3>Unit ${unit.n}: ${unit.title}</h3>

    <p>${unit.text}</p>

    <p>
      Questions: ${unit.questions || "to be added"}
      <br>
      Rounds: ${unit.rounds || "to be added"}
    </p>

    <progress
      max="100"
      value="${done}"
      aria-label="Unit ${unit.n} progress">
    </progress>

    <p>${done}% complete</p>

    <button class="btn" type="button">
      Start practicing
    </button>
  `;

  card.querySelector("button").addEventListener("click", () => {
    location.href = `unit-${unit.n}/index.html`;
  });

  $("unitGrid").appendChild(card);

});


/* ==========================================
   OVERALL PROGRESS
========================================== */

const average = Math.round(total / units.length);

$("overall").value = average;

$("progressText").textContent = average
  ? `You have completed ${average}% of the practice material.`
  : "No attempts yet. Your progress will appear here after your first exam.";


/* ==========================================
   THEME SWITCHING
========================================== */

function setTheme(theme) {

  document.documentElement.dataset.theme = theme;

  $("themeBtn").textContent =
    theme === "dark" ? "☀" : "◐";

  $("themeBtn").setAttribute(
    "aria-label",
    theme === "dark"
      ? "Switch to light theme"
      : "Switch to dark theme"
  );

}

const savedTheme = store.get("theme");

const initialTheme = savedTheme ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light");

setTheme(initialTheme);

$("themeBtn").addEventListener("click", () => {

  const currentTheme =
    document.documentElement.dataset.theme;

  const newTheme =
    currentTheme === "dark" ? "light" : "dark";

  setTheme(newTheme);

  store.set("theme", newTheme);

});


/* ==========================================
   MOBILE NAVIGATION
========================================== */

function toggleMenu(open) {

  $("menu").classList.toggle("open", open);

  $("menuBtn").setAttribute(
    "aria-expanded",
    String(open)
  );

  $("menuBtn").setAttribute(
    "aria-label",
    open ? "Close navigation menu" : "Open navigation menu"
  );

}

$("menuBtn").addEventListener("click", () => {

  const isOpen = $("menu").classList.contains("open");

  toggleMenu(!isOpen);

});

$("menu").querySelectorAll("a").forEach(link => {

  link.addEventListener("click", () => {
    toggleMenu(false);
  });

});

document.addEventListener("click", event => {

  const menu = $("menu");
  const button = $("menuBtn");

  if (
    menu.classList.contains("open") &&
    !menu.contains(event.target) &&
    !button.contains(event.target)
  ) {
    toggleMenu(false);
  }

});

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {
    toggleMenu(false);
  }

});


/* ==========================================
   HERO LOGIC CHALLENGE
========================================== */

document.querySelectorAll("[data-ok]").forEach(button => {

  button.addEventListener("click", () => {

    if (button.dataset.ok === "1") {

      $("answer").textContent =
        "∴ I improve. Correct! This is modus ponens.";

    } else {

      $("answer").textContent =
        "Not quite. Look at both premises and try again.";

    }

  });

});


/* ==========================================
   REVIEW ADVICE
========================================== */

(() => {

  const results = units.map(unit => {

    const scores = [1, 2, 3, 4, 5, 6]

      .map(round =>
        store.get(`score-${unit.n}-${round}`)
      )

      .filter(score => score !== null)

      .map(Number);

    const lost = scores.length
      ? 100 - scores.reduce((a, b) => a + b, 0) / scores.length
      : null;

    return {
      n: unit.n,
      lost
    };

  })
  .filter(result => result.lost !== null)
  .sort((a, b) => b.lost - a.lost);

  const comments = results.map(result => {

    if (result.lost > 50) {
      return `You lost many questions in Unit ${result.n}. Review this unit again to understand it better.`;
    }

    if (result.lost > 25) {
      return `You are doing well in Unit ${result.n}, but review the questions you missed.`;
    }

    return `Great work on Unit ${result.n}. Keep practicing to stay sharp.`;

  });

  if (!comments.length) {
    comments.push(
      "Take your first round to get review advice."
    );
  }

  $("progress").insertAdjacentHTML(
    "beforeend",

    `<h3 style="margin-top:24px">Review advice</h3>` +

    comments.map(comment =>
      `<p>${comment}</p>`
    ).join("")
  );

})();
