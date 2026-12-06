/*
 * Reusable multiple-choice quiz with immediate feedback.
 *
 * Markup (no answer leaks through formatting; the key lives in data-answer):
 *
 *   <section class="quiz" data-quiz>
 *     <div class="q" data-answer="3">            <!-- 1-based index of the right option -->
 *       <p class="q-stem">Question text…</p>
 *       <ol class="q-options">
 *         <li><button type="button" class="q-opt">Option one</button></li>
 *         …
 *       </ol>
 *       <div class="q-explain" hidden>Shown once the right option is found.</div>
 *       <!-- optional: a hint per wrong option -->
 *       <div class="q-hint" data-for="1" hidden>Why option 1 is tempting but wrong.</div>
 *     </div>
 *     …
 *   </section>
 *
 * Behaviour: a wrong click is struck through and gives a hint; the learner keeps
 * trying (retrieval practice). The score counts first-try answers only.
 * Load with:  <script src="../assets/quiz.js" defer></script>
 */
(function () {
  "use strict";

  function setupQuiz(quiz) {
    var questions = Array.prototype.slice.call(quiz.querySelectorAll(".q"));
    var state = questions.map(function () { return { done: false, firstTry: null }; });

    var score = document.createElement("p");
    score.className = "quiz-score";
    score.setAttribute("aria-live", "polite");
    quiz.appendChild(score);

    function renderScore() {
      var answered = state.filter(function (s) { return s.done; }).length;
      var first = state.filter(function (s) { return s.firstTry === true; }).length;
      score.textContent = answered < questions.length
        ? "Answered " + answered + " of " + questions.length + "."
        : "Done. Right on the first try: " + first + " of " + questions.length + ".";
      if (answered === questions.length) {
        var again = document.createElement("button");
        again.type = "button";
        again.textContent = "Try again";
        again.addEventListener("click", reset);
        score.appendChild(again);
      }
    }

    function reset() {
      questions.forEach(function (q, i) {
        state[i] = { done: false, firstTry: null };
        q.querySelectorAll(".q-opt").forEach(function (b) {
          b.disabled = false;
          b.classList.remove("is-right", "is-wrong");
          b.removeAttribute("aria-pressed");
        });
        var fb = q.querySelector(".q-feedback");
        if (fb) fb.innerHTML = "";
      });
      renderScore();
      questions[0].scrollIntoView({ behavior: "smooth", block: "center" });
    }

    questions.forEach(function (q, qi) {
      var answer = parseInt(q.getAttribute("data-answer"), 10);
      var buttons = Array.prototype.slice.call(q.querySelectorAll(".q-opt"));
      var explain = q.querySelector(".q-explain");

      var stem = q.querySelector(".q-stem");
      if (stem && !stem.querySelector(".q-n")) {
        var n = document.createElement("span");
        n.className = "q-n";
        n.textContent = "Q" + (qi + 1);
        stem.insertBefore(n, stem.firstChild);
      }

      var feedback = document.createElement("div");
      feedback.className = "q-feedback";
      feedback.setAttribute("aria-live", "polite");
      q.appendChild(feedback);

      buttons.forEach(function (btn, bi) {
        btn.addEventListener("click", function () {
          if (state[qi].done) return;
          var correct = bi + 1 === answer;
          if (state[qi].firstTry === null) state[qi].firstTry = correct;
          btn.setAttribute("aria-pressed", "true");

          if (correct) {
            state[qi].done = true;
            btn.classList.add("is-right");
            buttons.forEach(function (b) { b.disabled = true; });
            feedback.innerHTML = '<span class="verdict ok">Right.</span>' +
              (explain ? explain.innerHTML : "");
          } else {
            btn.classList.add("is-wrong");
            btn.disabled = true;
            var hint = q.querySelector('.q-hint[data-for="' + (bi + 1) + '"]');
            feedback.innerHTML = '<span class="verdict no">Not quite.</span>' +
              (hint ? hint.innerHTML + " " : "") + "Try another option.";
          }
          renderScore();
        });
      });
    });

    renderScore();
  }

  function init() {
    document.querySelectorAll("[data-quiz]").forEach(setupQuiz);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
