
const $ = id => document.getElementById(id);

const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },

  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {}
  }
};

// ======================================
// THEME
// ======================================

if (store.get("theme")) {
  document.documentElement.dataset.theme = store.get("theme");
}

// ======================================
// HELPERS
// ======================================

const esc = s => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));

const app = $("app");

// ======================================
// ROUND SELECTION PAGE
// ======================================

if (typeof QUESTIONS === "undefined") {

  const levels = [
    {
      name: "Basic",
      description: "Build your foundation.",
      icon: "🌱",
      first: 1
    },
    {
      name: "Medium",
      description: "Strengthen your understanding.",
      icon: "⚡",
      first: 3
    },
    {
      name: "Advanced",
      description: "Challenge your critical thinking.",
      icon: "🎯",
      first: 5
    }
  ];

  function roundCard(r, level) {
    const score = store.get(`score-${UNIT}-${r}`);
    const attempted = score !== null;

    return `
      <article class="round-card">

        <div class="round-card-top">
          <span class="round-number">
            ROUND ${String(r).padStart(2, "0")}
          </span>

          <span class="round-status ${attempted ? "completed" : ""}">
            ${attempted ? "✓ Attempted" : "Not attempted"}
          </span>
        </div>

        <h3>Round ${r}</h3>

        <p>${level.name} practice questions</p>

        <div class="round-score">
          <span>Last score</span>
          <strong>${attempted ? score + "%" : "—"}</strong>
        </div>

        <a class="round-start" href="round${r}.html">
          ${attempted ? "Try again" : "Start round"}
          <span>→</span>
        </a>

      </article>
    `;
  }

  app.innerHTML = `
    <div class="round-page">

      <header class="exam-header">

        <a class="exam-brand" href="../index.html">
          <span class="exam-logo">DB</span>

          <span>
            Digi-Bridge
            <small>LEARN • PRACTICE • BUILD</small>
          </span>
        </a>

        <a class="back-link" href="../index.html">
          ← Home
        </a>

      </header>

      <section class="round-hero">

        <span class="eyebrow">
          LOGIC & CRITICAL THINKING
        </span>

        <h1>
          Unit ${UNIT}
          <span> Practice Center</span>
        </h1>

        <p>
          Choose a difficulty level and begin challenging your
          understanding through practice.
        </p>

        <div class="round-summary">
          <div>
            <strong>06</strong>
            <span>Rounds</span>
          </div>

          <div>
            <strong>03</strong>
            <span>Difficulty levels</span>
          </div>

          <div>
            <strong>∞</strong>
            <span>Practice again</span>
          </div>
        </div>

      </section>

      <section class="round-content">

        <div class="round-heading">

          <div>
            <span class="eyebrow">
              YOUR LEARNING JOURNEY
            </span>

            <h2>Choose your challenge</h2>
          </div>

          <span class="round-total">
            6 AVAILABLE ROUNDS
          </span>

        </div>

        ${levels.map(level => `
          <section class="level-section">

            <div class="level-heading">

              <div class="level-icon">
                ${level.icon}
              </div>

              <div>
                <h2>${level.name}</h2>
                <p>${level.description}</p>
              </div>

              <span class="level-range">
                Rounds ${level.first}–${level.first + 1}
              </span>

            </div>

            <div class="round-grid">
              ${roundCard(level.first, level)}
              ${roundCard(level.first + 1, level)}
            </div>

          </section>
        `).join("")}

      </section>

      <footer class="exam-footer">
        <strong>Digi-Bridge</strong>
        <span>Learn • Practice • Build</span>
      </footer>

    </div>
  `;

} else {

  startExam();

}


// ======================================
// EXAM FUNCTIONALITY
// ======================================

function startExam() {

  const n = QUESTIONS.length;

  const picked = Array(n).fill(null);
  const marked = Array(n).fill(false);
  const shown = Array(n).fill(false);

  // ======================================
  // TIMER SETTINGS
  // ======================================

  // At least 1.5 minutes per question.
  // If MINUTES is larger, use that value.

  const configuredMinutes =
    typeof MINUTES !== "undefined"
      ? Number(MINUTES) || 0
      : 0;

  const totalMinutes = Math.max(
    configuredMinutes,
    Math.ceil(n * 1.5)
  );

  let remainingMs = totalMinutes * 60 * 1000;
  let deadline = Date.now() + remainingMs;

  let paused = false;

  // ======================================
  // EXAM STATE
  // ======================================

  let i = 0;
  let done = false;
  let timer;

  const level = ["Basic", "Medium", "Advanced"][
    Math.floor((ROUND - 1) / 2)
  ];

  // ======================================
  // EXAM HTML
  // ======================================

  app.innerHTML = `
    <div class="exam-page">

      <header class="exam-header">

        <a class="exam-brand" href="../index.html">
          <span class="exam-logo">DB</span>

          <span>
            Digi-Bridge
            <small>LOGIC & CRITICAL THINKING</small>
          </span>
        </a>

        <a class="back-link" href="index.html">
          ← All rounds
        </a>

      </header>

      <section class="exam-intro">

        <div>
          <span class="eyebrow">
            ${level.toUpperCase()} CHALLENGE
          </span>

          <h1>
            Unit ${UNIT}
            <span>·</span>
            Round ${ROUND}
          </h1>

          <p>
            Read carefully, think critically, and choose your answer.
          </p>
        </div>

        <!-- TIMER -->

        <div class="timer-card" id="timerCard">

          <div class="timer-info">

            <span>TIME REMAINING</span>

            <strong id="time">00:00</strong>

            <small id="timerStatus">
              Timed exam
            </small>

          </div>

          <button
            id="pauseTimer"
            class="timer-pause"
            type="button"
          >
            Pause
          </button>

        </div>

      </section>

      <section class="exam-progress">

        <div class="progress-info">
          <span>Your progress</span>
          <strong id="count">0 of ${n} answered</strong>
        </div>

        <progress id="prog" max="${n}" value="0"></progress>

      </section>

      <div class="exam-layout">

        <main class="question-card">

          <div class="question-top">
            <span class="question-label">QUESTION</span>
            <span class="question-number" id="questionNumber"></span>
          </div>

          <div id="q"></div>

          <div class="controls">

            <button id="prev" class="control-btn">
              ← Previous
            </button>

            <button id="flag" class="flag-btn"></button>

            <button id="next" class="control-btn next-btn">
              Next →
            </button>

          </div>

        </main>

        <aside class="navigator-card">

          <div class="navigator-heading">
            <h3>Question navigator</h3>
            <span>${n} questions</span>
          </div>

          <div class="nums" id="nums"></div>

          <div class="navigator-legend">

            <span>
              <i class="legend-answered"></i>
              Answered
            </span>

            <span>
              <i class="legend-marked"></i>
              Marked
            </span>

            <span>
              <i class="legend-current"></i>
              Current
            </span>

          </div>

          <button class="submit-btn" id="submit">
            Submit exam →
          </button>

          <p class="submit-note">
            Review your answers before submitting.
          </p>

        </aside>

      </div>

      <footer class="exam-footer">
        <strong>Digi-Bridge</strong>
        <span>Learn • Practice • Build</span>
      </footer>

    </div>

    <dialog id="dlg" class="confirm-dialog">

      <div class="dialog-icon">?</div>

      <h2>Submit your exam?</h2>

      <p id="msg"></p>

      <div class="dialog-actions">

        <button id="no" class="control-btn">
          Keep working
        </button>

        <button class="submit-btn" id="yes">
          Submit exam
        </button>

      </div>

    </dialog>
  `;


  // ======================================
  // DISPLAY QUESTION
  // ======================================

  function draw() {

    const x = QUESTIONS[i];

    $("questionNumber").textContent =
      `${i + 1} / ${n}`;

    $("q").innerHTML = `

      <small class="question-category">
        ${level} · Question ${i + 1}
      </small>

      <h2 class="question-text">
        ${esc(x.q)}
      </h2>

      <div class="options-list">

        ${x.options.map((o, k) => {

          const state = !shown[i]
            ? ""
            : k === x.answer
              ? "right"
              : picked[i] === k
                ? "wrong"
                : "";

          const sign = state === "right"
            ? "✓"
            : state === "wrong"
              ? "✕"
              : "";

          return `

            <button
              class="opt ${state}"
              data-k="${k}"
            >

              <span class="option-letter">
                ${"ABCD"[k]}
              </span>

              <span class="option-text">
                ${esc(o)}
              </span>

              <b class="option-sign">
                ${sign}
              </b>

            </button>

          `;

        }).join("")}

      </div>

      ${shown[i] ? `

        <div class="answer-feedback ${
          picked[i] === x.answer
            ? "feedback-right"
            : "feedback-wrong"
        }">

          <strong>

            ${
              picked[i] === x.answer
                ? "✓ Correct answer!"
                : "✕ Not quite. The correct answer is " +
                  "ABCD"[x.answer] + "."
            }

          </strong>

          <p>${esc(x.why)}</p>

        </div>

      ` : ""}

    `;


    // Answer selection

    $("q").querySelectorAll(".opt").forEach(b => {

      b.disabled = shown[i];

      b.onclick = () => {

        if (done || paused) return;

        picked[i] = Number(b.dataset.k);

        shown[i] = true;

        draw();

      };

    });


    // Question navigator

    $("nums").innerHTML = QUESTIONS.map((_, k) => `

      <button
        class="${
          marked[k]
            ? "mark-q"
            : picked[k] !== null
              ? "ans"
              : ""
        } ${k === i ? "now" : ""}"

        data-k="${k}"

        aria-label="Question ${k + 1}"
      >
        ${k + 1}
      </button>

    `).join("");


    $("nums").querySelectorAll("button").forEach(b => {

      b.onclick = () => {

        i = Number(b.dataset.k);

        draw();

      };

    });


    // Progress

    const c = picked.filter(p => p !== null).length;

    $("count").textContent = `${c} of ${n} answered`;

    $("prog").value = c;


    // Navigation controls

    $("prev").disabled = i === 0;

    $("next").disabled = i === n - 1;


    // Mark question

    $("flag").textContent = marked[i]
      ? "🚩 Marked"
      : "⚑ Mark for review";

    $("flag").setAttribute(
      "aria-pressed",
      marked[i]
    );

  }


  // ======================================
  // TIMER
  // ======================================

  function tick() {

    if (done) return;

    const s = Math.max(
      0,
      Math.ceil(
        (paused ? remainingMs : deadline - Date.now()) / 1000
      )
    );

    const minutes = Math.floor(s / 60);

    const seconds = s % 60;

    $("time").textContent =
      `${minutes}:${String(seconds).padStart(2, "0")}`;


    const card = $("timerCard");

    card.classList.toggle("timer-paused", paused);

    card.classList.toggle(
      "timer-warning",
      !paused && s <= 300 && s > 60
    );

    card.classList.toggle(
      "timer-danger",
      !paused && s <= 60
    );


    // Timer status

    if (paused) {

      $("timerStatus").textContent =
        "PAUSED · Resume when ready";

    } else if (s <= 60) {

      $("timerStatus").textContent =
        "⚠ Less than 1 minute remaining";

    } else if (s <= 300) {

      $("timerStatus").textContent =
        "⚠ 5 minutes or less remaining";

    } else {

      $("timerStatus").textContent =
        `${totalMinutes} minute exam`;

    }


    // Automatic submission

    if (s === 0 && !paused) {

      finish();

    }

  }


  // ======================================
  // PAUSE / RESUME TIMER
  // ======================================

  $("pauseTimer").onclick = () => {

    if (done) return;

    if (!paused) {

      // Save remaining time.

      remainingMs = Math.max(
        0,
        deadline - Date.now()
      );

      paused = true;

      $("pauseTimer").textContent = "Resume";

    } else {

      // Restart countdown from saved time.

      deadline = Date.now() + remainingMs;

      paused = false;

      $("pauseTimer").textContent = "Pause";

    }

    tick();

  };


  // ======================================
  // FINISH EXAM
  // ======================================

  function finish() {

    if (done) return;

    done = true;

    clearInterval(timer);

    window.onbeforeunload = null;


    // Calculate results

    const right = QUESTIONS.filter(
      (x, k) => picked[k] === x.answer
    ).length;

    const blank = picked.filter(
      p => p === null
    ).length;

    const incorrect = n - right - blank;

    const pct = n > 0
      ? Math.round(right / n * 100)
      : 0;


    // Save score

    store.set(
      `score-${UNIT}-${ROUND}`,
      pct
    );


    // Calculate unit progress

    const tried = [1, 2, 3, 4, 5, 6]
      .filter(r =>
        store.get(`score-${UNIT}-${r}`) !== null
      ).length;

    store.set(
      `progress-unit-${UNIT}`,
      Math.round(tried / 6 * 100)
    );


    // Performance message

    const word = pct >= 80
      ? "Excellent work! Keep challenging yourself."
      : pct >= 50
        ? "Good effort! Review your mistakes and improve."
        : "Keep practicing. Every attempt helps you learn.";


    // ======================================
    // RESULTS PAGE
    // ======================================

    app.innerHTML = `

      <div class="exam-page result-page">

        <header class="exam-header">

          <a class="exam-brand" href="../index.html">

            <span class="exam-logo">DB</span>

            <span>
              Digi-Bridge
              <small>LOGIC & CRITICAL THINKING</small>
            </span>

          </a>

          <a class="back-link" href="index.html">
            ← All rounds
          </a>

        </header>


        <section class="result-card">

          <span class="eyebrow">
            EXAM COMPLETED
          </span>

          <h1>Your performance</h1>

          <div class="ring" style="--p:${pct}">
            <b>${pct}%</b>
          </div>

          <h2>${word}</h2>

          <div class="result-stats">

            <div>
              <strong>${right}</strong>
              <span>Correct</span>
            </div>

            <div>
              <strong>${incorrect}</strong>
              <span>Incorrect</span>
            </div>

            <div>
              <strong>${blank}</strong>
              <span>Unanswered</span>
            </div>

          </div>

          <p class="result-score">
            Final score: ${right} out of ${n}
          </p>

          <a class="submit-btn result-back" href="index.html">
            Back to rounds →
          </a>

        </section>


        <!-- ANSWER REVIEW -->

        <section class="review-section">

          <div class="review-heading">

            <div>
              <span class="eyebrow">
                LEARN FROM YOUR ATTEMPT
              </span>

              <h2>Answer review</h2>
            </div>

            <button id="only" class="filter-btn">
              Show only mistakes
            </button>

          </div>


          ${QUESTIONS.map((x, k) => `

            <article class="review ${
              picked[k] === x.answer ? "ok" : ""
            }">

              <div class="review-top">

                <strong>
                  Question ${k + 1}
                </strong>

                <span>
                  ${
                    picked[k] === x.answer
                      ? "✓ Correct"
                      : "Review needed"
                  }
                </span>

              </div>

              <h3>${esc(x.q)}</h3>

              <p>
                <strong>Your answer:</strong>

                ${
                  picked[k] === null
                    ? "Not answered"
                    : esc(x.options[picked[k]])
                }
              </p>

              <p>
                <strong>Correct answer:</strong>
                ${esc(x.options[x.answer])}
              </p>

              <div class="review-explanation">

                <strong>Explanation</strong>

                <p>${esc(x.why)}</p>

              </div>

              <small>
                Level: ${level} ·
                Source: ${esc(x.source || "Not given")}
              </small>

            </article>

          `).join("")}

        </section>


        <footer class="exam-footer">
          <strong>Digi-Bridge</strong>
          <span>Learn • Practice • Build</span>
        </footer>

      </div>

    `;


    // Show only mistakes

    $("only").onclick = () => {

      const hide =
        $("only").textContent === "Show only mistakes";

      document.querySelectorAll(".review.ok").forEach(e => {
        e.hidden = hide;
      });

      $("only").textContent = hide
        ? "Show all answers"
        : "Show only mistakes";

    };


    scrollTo(0, 0);

  }


  // ======================================
  // NAVIGATION BUTTONS
  // ======================================

  $("prev").onclick = () => {

    if (i > 0) {

      i--;

      draw();

    }

  };


  $("next").onclick = () => {

    if (i < n - 1) {

      i++;

      draw();

    }

  };


  // ======================================
  // MARK FOR REVIEW
  // ======================================

  $("flag").onclick = () => {

    marked[i] = !marked[i];

    draw();

  };


  // ======================================
  // SUBMIT EXAM
  // ======================================

  $("submit").onclick = () => {

    $("msg").textContent =
      `You have ${
        picked.filter(p => p === null).length
      } unanswered questions.`;

    $("dlg").showModal();

  };


  $("no").onclick = () => {

    $("dlg").close();

  };


  $("yes").onclick = () => {

    $("dlg").close();

    finish();

  };


  // ======================================
  // WARN BEFORE LEAVING
  // ======================================

  window.onbeforeunload = e => {

    if (!done) {

      e.preventDefault();

      e.returnValue = "";

    }

  };


  // ======================================
  // START EXAM
  // ======================================

  timer = setInterval(tick, 500);

  tick();

  draw();

}
