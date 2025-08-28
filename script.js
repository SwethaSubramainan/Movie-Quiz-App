// Movie Trivia Quiz - script.js
// Keep the code modular and readable

(() => {
  // ---------- Data ----------
  const QUESTIONS = [
    {
      q: "In 'The Godfather' (1972), who famously says, 'I'm gonna make him an offer he can't refuse'?",
      options: ["Michael Corleone", "Vito Corleone", "Tom Hagen", "Fredo Corleone"],
      answerIndex: 1
    },
    {
      q: "Which director is known for the film 'Pulp Fiction'?",
      options: ["Steven Spielberg", "Martin Scorsese", "Quentin Tarantino", "David Fincher"],
      answerIndex: 2
    },
    {
      q: "Which movie features the quote: 'May the Force be with you'?",
      options: ["Star Wars", "Blade Runner", "The Matrix", "Alien"],
      answerIndex: 0
    },
    {
      q: "Who played the role of Jack Dawson in 'Titanic' (1997)?",
      options: ["Billy Zane", "Leonardo DiCaprio", "Matt Damon", "Brad Pitt"],
      answerIndex: 1
    },
    {
      q: "Which actor portrayed 'Deadpool' in the recent films?",
      options: ["Hugh Jackman", "Ryan Reynolds", "Chris Evans", "Tom Hardy"],
      answerIndex: 1
    },
    {
      q: "Which movie directed by Christopher Nolan features dreams within dreams?",
      options: ["Memento", "Interstellar", "Inception", "Dunkirk"],
      answerIndex: 2
    },
    {
      q: "Which 1994 film told a nonlinear, interwoven story involving mobsters and a mysterious briefcase?",
      options: ["Pulp Fiction", "Reservoir Dogs", "The Usual Suspects", "Fight Club"],
      answerIndex: 0
    },
    {
      q: "Who directed 'Schindler's List'?",
      options: ["Steven Spielberg", "Stanley Kubrick", "Clint Eastwood", "Ridley Scott"],
      answerIndex: 0
    }
  ];

  // ---------- DOM ----------
  const loginScreen = document.getElementById('loginScreen');
  const quizScreen = document.getElementById('quizScreen');
  const finalScreen = document.getElementById('finalScreen');

  const loginForm = document.getElementById('loginForm');
  const demoBtn = document.getElementById('demoBtn');

  const qIndexEl = document.getElementById('qIndex');
  const qCategoryEl = document.getElementById('qCategory');
  const qTextEl = document.getElementById('qText');
  const answersForm = document.getElementById('answersForm');
  const nextBtn = document.getElementById('nextBtn');
  const skipBtn = document.getElementById('skipBtn');

  const liveScoreEl = document.getElementById('liveScore');
  const playerNameEl = document.getElementById('playerName');
  const playerAgeEl = document.getElementById('playerAge');
  const progressFill = document.getElementById('progressFill');

  const overlay = document.getElementById('overlay');
  const overlayContent = document.getElementById('overlayContent');
  const confettiCanvas = document.getElementById('confettiCanvas');

  const finalTitle = document.getElementById('finalTitle');
  const finalMsg = document.getElementById('finalMsg');
  const finalName = document.getElementById('finalName');
  const finalAge = document.getElementById('finalAge');
  const finalScore = document.getElementById('finalScore');
  const totalQ = document.getElementById('totalQ');
  const restartBtn = document.getElementById('restartBtn');
  const reviewBtn = document.getElementById('reviewBtn');

  // ---------- State ----------
  let state = {
    name: '',
    age: '',
    current: 0,
    score: 0,
    questions: [],
    answered: false
  };

  // ---------- Helpers ----------
  const qs = selector => document.querySelector(selector);
  const qsa = selector => Array.from(document.querySelectorAll(selector));

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- UI Flow ----------
  function show(element) {
    element.classList.remove('hidden');
    element.setAttribute('aria-hidden', 'false');
  }
  function hide(element) {
    element.classList.add('hidden');
    element.setAttribute('aria-hidden', 'true');
  }

  // ---------- Start Quiz ----------
  function startQuiz(name, age, shuffle = true) {
    state.name = name;
    state.age = age;
    state.current = 0;
    state.score = 0;
    state.answered = false;
    state.questions = shuffle ? shuffleArray(QUESTIONS) : QUESTIONS.slice();

    // show screens
    hide(loginScreen);
    hide(finalScreen);
    show(quizScreen);

    // header info
    playerNameEl.textContent = `Name: ${state.name}`;
    playerAgeEl.textContent = `Age: ${state.age}`;
    updateLiveScore();
    renderQuestion();
  }

  // ---------- Render Q ----------
  function renderQuestion() {
    const qCount = state.questions.length;
    const idx = state.current;
    const item = state.questions[idx];

    qIndexEl.textContent = `Question ${idx + 1} / ${qCount}`;
    qCategoryEl.textContent = `Movies`;
    qTextEl.textContent = item.q;

    // progress
    progressFill.style.width = `${Math.round((idx / qCount) * 100)}%`;

    // build answers
    answersForm.innerHTML = '';
    item.options.forEach((opt, i) => {
      const id = `opt-${i}`;
      const wrapper = document.createElement('label');
      wrapper.className = 'answer';
      wrapper.innerHTML = `
        <input name="answer" type="radio" value="${i}" id="${id}" />
        <span class="opt-text">${opt}</span>
      `;
      answersForm.appendChild(wrapper);
    });

    // reset controls
    nextBtn.disabled = true;
    state.answered = false;

    // animate question in
    const card = document.querySelector('.question-wrap');
    card.animate([{opacity:0, transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  }

  // ---------- Answer Handling ----------
  answersForm.addEventListener('change', (e) => {
    if (!e.target.matches('input[name="answer"]')) return;
    if (state.answered) return;

    const selected = Number(e.target.value);
    const question = state.questions[state.current];

    // mark answered to prevent double-clicks
    state.answered = true;
    disableOptions(true);

    const correct = selected === question.answerIndex;
    const optionEls = answersForm.querySelectorAll('.answer');
    optionEls.forEach((el, i) => {
      el.classList.remove('correct','wrong');
      if (i === question.answerIndex) el.classList.add('correct');
      if (i === selected && !correct) el.classList.add('wrong');
    });

    if (correct) {
      state.score += 1;
      updateLiveScore();
      showCorrectAnimation().then(() => {
        // after animation, auto next
        goNext();
      });
    } else {
      showWrongAnimation().then(() => goNext());
    }
  });

  // disable or enable options
  function disableOptions(disabled){
    answersForm.querySelectorAll('input[name="answer"]').forEach(i => i.disabled = disabled);
  }

  // next/skip buttons
  nextBtn.addEventListener('click', () => {
    goNext();
  });

  skipBtn.addEventListener('click', () => {
    // treat as skip (no score change), show small overlay then next
    showSmallOverlay("Skipped", "Moving to next...", 700);
    disableOptions(true);
    setTimeout(goNext, 800);
  });

  function goNext() {
    const total = state.questions.length;
    state.current++;
    if (state.current >= total) {
      endQuiz();
      return;
    }
    renderQuestion();
  }

  // ---------- Live Score ----------
  function updateLiveScore() {
    liveScoreEl.textContent = `Score: ${state.score}`;
  }

  // ---------- Finishing ----------
  function endQuiz() {
    hide(quizScreen);
    show(finalScreen);

    finalName.textContent = state.name;
    finalAge.textContent = state.age;
    finalScore.textContent = state.score;
    totalQ.textContent = state.questions.length;

    const percent = Math.round((state.score / state.questions.length) * 100);
    if (percent >= 75) {
      finalTitle.textContent = "Cinematic Champion!";
      finalMsg.textContent = `Amazing — you nailed it!`;
      // confetti celebration
      playConfetti(2200);
    } else if (percent >= 45) {
      finalTitle.textContent = "Well Played!";
      finalMsg.textContent = "Nice effort — a little more practice and you'll be a pro!";
      playConfetti(1600);
    } else {
      finalTitle.textContent = "Try Again, Film Buff!";
      finalMsg.textContent = "That was fun — go for another round!";
      // light sad emoji animation
      showSmallOverlay("Try again!", "Better luck next time 🎭", 1600);
    }
  }

  restartBtn.addEventListener('click', () => {
    // go back to login
    hide(finalScreen);
    show(loginScreen);
  });

  reviewBtn.addEventListener('click', () => {
    startQuiz(state.name || "Player", state.age || "—", true);
  });

  // ---------- Login form ----------
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim() || "Player";
    const age = document.getElementById('age').value || "—";
    startQuiz(name, age, true);
  });

  demoBtn.addEventListener('click', (e) => {
    startQuiz("Alex Demo", "21", true);
  });

  // ---------- Overlays & Animations ----------
  function showOverlayContent(html) {
    overlayContent.innerHTML = html;
    show(overlay);
  }
  function hideOverlay() {
    hide(overlay);
    overlayContent.innerHTML = '';
    // clear balloons if any
    const blast = document.querySelector('.balloon-blast');
    if (blast) blast.remove();
  }

  function showSmallOverlay(title, sub, ms = 1800) {
    overlayContent.innerHTML = `
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">${title}</div>
      <div style="color:var(--muted)">${sub}</div>
    `;
    show(overlay);
    setTimeout(hideOverlay, ms);
  }

  // Correct: Balloon Blast + small confetti
  function showCorrectAnimation() {
    return new Promise((resolve) => {
      // overlay visible
      overlayContent.innerHTML = `<div style="font-size:28px;font-weight:800">Correct! 🎉</div><div style="margin-top:8px;color:var(--muted)">Great job!</div>`;
      show(overlay);

      // create balloons
      createBalloonBlast(10);

      // light confetti
      playConfetti(2300);

      setTimeout(() => {
        hideOverlay();
        resolve();
      }, 2500);
    });
  }

  // Wrong: sad emoji overlay
  function showWrongAnimation() {
    return new Promise((resolve) => {
      overlayContent.innerHTML = `
        <div class="sad-face">😢</div>
        <div style="font-size:22px;font-weight:800;margin-top:6px">Sorry, wrong answer!</div>
      `;
      show(overlay);
      setTimeout(() => {
        hideOverlay();
        resolve();
      }, 2200);
    });
  }

  // Balloons generator
  function createBalloonBlast(count = 12) {
    // container
    const blast = document.createElement('div');
    blast.className = 'balloon-blast';
    document.body.appendChild(blast);

    const colors = ['#ff6b6b','#7c5cff','#ffd166','#6ce3b3','#ffd1f0','#66d0ff'];
    for (let i = 0; i < count; i++) {
      const b = document.createElement('div');
      b.className = 'balloon';
      const size = 36 + Math.round(Math.random() * 42);
      const left = Math.random() * 100;
      const delay = Math.random() * 0.6;
      const color = colors[Math.floor(Math.random() * colors.length)];
      b.style.width = `${size}px`;
      b.style.height = `${Math.round(size * 1.25)}px`;
      b.style.left = `${left}%`;
      b.style.background = `linear-gradient(180deg, ${color}, ${shadeColor(color, -12)})`;
      b.style.animationDuration = `${3 + Math.random() * 3}s`;
      b.style.animationDelay = `${delay}s`;
      b.innerHTML = '';
      blast.appendChild(b);
    }
    // remove after animation
    setTimeout(() => blast.remove(), 3000 + (Math.random()*600));
  }

  // ---------- Confetti Canvas ----------
  // Simple confetti particles on canvas
  function playConfetti(duration = 2000) {
    const ctx = confettiCanvas.getContext('2d');
    const W = confettiCanvas.width = window.innerWidth;
    const H = confettiCanvas.height = window.innerHeight;
    const pieces = [];
    const count = Math.floor(W / 20);
    for (let i = 0; i < count; i++) {
      pieces.push(createPiece(W,H));
    }
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      ctx.clearRect(0,0,W,H);
      for (const p of pieces) {
        p.y += p.vy;
        p.x += Math.sin((p.y + p.ox) * 0.01) * 2;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x,p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
      }
      if (elapsed < duration) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0,0,W,H);
      }
    }
    requestAnimationFrame(step);
  }

  function createPiece(W,H){
    const w = 6 + Math.random()*12;
    const h = 8 + Math.random()*12;
    return {
      x: Math.random()*W,
      y: -20 - Math.random()*H,
      w, h,
      vy: 2 + Math.random()*4,
      spin: (Math.random()-0.5)*0.2,
      angle: Math.random()*Math.PI,
      ox: Math.random()*1000,
      color: ['#ff6b6b','#7c5cff','#ffd166','#6ce3b3','#ffd1f0','#66d0ff'][Math.floor(Math.random()*6)]
    };
  }

  // Small utility to shade hex color a bit
  function shadeColor(hex, percent) {
    const c = hex.replace('#','');
    const num = parseInt(c,16);
    const r = Math.max(Math.min(255, (num >> 16) + percent),0);
    const g = Math.max(Math.min(255, ((num >> 8) & 0x00FF) + percent),0);
    const b = Math.max(Math.min(255, (num & 0x0000FF) + percent),0);
    return `rgb(${r},${g},${b})`;
  }

  // ---------- Resize canvas handling ----------
  window.addEventListener('resize', () => {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  });

  // ---------- Init ----------
  function init() {
    // show login screen initially
    show(loginScreen);
    hide(quizScreen);
    hide(finalScreen);
    liveScoreEl.textContent = `Score: 0`;

    // keyboard accessibility: Enter to next when nextBtn is enabled
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !nextBtn.disabled) nextBtn.click();
    });

    // small UX: enable Next when an option is selected after animations done
    answersForm.addEventListener('click', (e) => {
      // if an option chosen, allow manual next in case user prefers
      const chosen = answersForm.querySelector('input[name="answer"]:checked');
      if (chosen) nextBtn.disabled = false;
    });
  }

  init();

})();
