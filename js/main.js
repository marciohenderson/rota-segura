/* ============================================
   ROTA SEGURA PEDRO II — Main JavaScript
   ============================================ */

/* --- Navbar scroll --- */
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar?.classList.toggle('scrolled', window.scrollY > 40);
});

/* --- Reveal on scroll --- */
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }),
  { threshold: 0.12 }
);
reveals.forEach(el => revealObserver.observe(el));

/* --- Stat bars animate when visible --- */
const statCards = document.querySelectorAll('.stat-card');
const barObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const fill = e.target.querySelector('.sc-fill');
      if (fill) {
        const w = fill.dataset.width || '0%';
        setTimeout(() => { fill.style.width = w; }, 200);
      }
    }
  });
}, { threshold: 0.3 });
statCards.forEach(c => barObserver.observe(c));

/* --- Contador animado dos stats grandes --- */
function animateCount(el, target, suffix = '') {
  const start = 0;
  const duration = 1600;
  const step = 16;
  const increment = (target - start) / (duration / step);
  let current = start;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.round(current) + suffix;
  }, step);
}

const countEls = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target;
      const val = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      animateCount(el, val, suffix);
      countObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
countEls.forEach(el => countObserver.observe(el));

/* --- Steps interativo --- */
const stepItems = document.querySelectorAll('.step-item');
const stepVisual = document.querySelector('.step-visual');
const svDots = document.querySelectorAll('.sv-dot');

const stepData = [
  {
    icon: '🎮',
    title: 'Simulador de situações',
    desc: 'Enfrente cenas reais do trânsito de Pedro II: rotatórias, conversões, preferência de passagem. Tome a decisão certa e aprenda com cada erro.'
  },
  {
    icon: '🧠',
    title: 'Quiz interativo',
    desc: 'Responda perguntas rápidas sobre sinalização, velocidade e regras de trânsito. Cada resposta explica o porquê, fixando o conhecimento.'
  },
  {
    icon: '🏆',
    title: 'Desafios e recompensas',
    desc: 'Acumule pontos, suba no ranking da cidade e desbloqueie conquistas. Aprender sobre trânsito nunca foi tão competitivo.'
  }
];

function setStep(idx) {
  stepItems.forEach((s, i) => s.classList.toggle('active', i === idx));
  svDots.forEach((d, i) => d.classList.toggle('active', i === idx));
  if (stepVisual) {
    const d = stepData[idx];
    stepVisual.querySelector('.sv-icon').textContent = d.icon;
    stepVisual.querySelector('h3').textContent = d.title;
    stepVisual.querySelector('p').textContent = d.desc;
  }
}

stepItems.forEach((s, i) => {
  s.addEventListener('click', () => setStep(i));
});

// Auto-avanço
let stepIdx = 0;
setInterval(() => {
  stepIdx = (stepIdx + 1) % stepItems.length;
  setStep(stepIdx);
}, 3800);

/* --- Quiz --- */
const quizData = [
  {
    q: 'Qual é a velocidade máxima permitida em vias urbanas sem sinalização específica no Brasil?',
    opts: ['60 km/h', '40 km/h', '50 km/h', '80 km/h'],
    correct: 2,
    exp: 'Pelo CTB, art. 61, a velocidade máxima em vias urbanas sem sinalização específica é 50 km/h.'
  },
  {
    q: 'Em uma rotatória sem sinalização específica, quem tem preferência de passagem?',
    opts: ['Quem entra na rotatória', 'Quem já está circulando dentro', 'O veículo maior', 'O que vem pela direita'],
    correct: 1,
    exp: 'Quem já circula na rotatória tem preferência. Quem entra deve ceder passagem aos que já estão dentro.'
  },
  {
    q: 'O que significa uma faixa de pedestres sem semáforo para o motorista?',
    opts: ['Apenas desacelerar', 'Parar somente se houver pedestres esperando', 'Dar preferência absoluta ao pedestre', 'Buzinar para avisar o pedestre'],
    correct: 2,
    exp: 'O motorista deve dar preferência total ao pedestre que esteja atravessando ou prestes a atravessar na faixa.'
  },
  {
    q: 'Dirigir sob influência de álcool (acima do permitido) resulta em:',
    opts: ['Apenas multa leve', 'Suspensão da CNH por 3 meses', 'Multa gravíssima, suspensão e possível prisão', 'Apenas advertência na CNH'],
    correct: 2,
    exp: 'A infração é gravíssima: multa de R$ 2.934,70, suspensão de 12 meses e pode resultar em prisão preventiva.'
  },
  {
    q: 'Qual sinal obriga o motorista a parar completamente, mesmo sem outros veículos?',
    opts: ['Sinal amarelo', 'Placa de "Dê a preferência"', 'Placa de PARE (octogonal vermelha)', 'Semáforo piscando'],
    correct: 2,
    exp: 'A placa de PARE exige parada total obrigatória. Diferente da preferência, que exige apenas ceder passagem.'
  }
];

let currentQ = 0;
let score = 0;
let answered = false;

const qNum = document.getElementById('qNum');
const qTotal = document.getElementById('qTotal');
const qFill = document.getElementById('qFill');
const qText = document.getElementById('qText');
const optsContainer = document.getElementById('quizOpts');
const feedback = document.getElementById('quizFeedback');
const nextBtn = document.getElementById('quizNext');
const quizBody = document.getElementById('quizBody');
const quizFinish = document.getElementById('quizFinish');
const scoreEl = document.getElementById('finalScore');
const ptsEl = document.getElementById('quizPts');

function loadQuestion() {
  if (!qText) return;
  const q = quizData[currentQ];
  answered = false;

  qNum && (qNum.textContent = currentQ + 1);
  qTotal && (qTotal.textContent = quizData.length);
  qFill && (qFill.style.width = ((currentQ + 1) / quizData.length * 100) + '%');
  qText && (qText.textContent = q.q);
  feedback && feedback.classList.remove('show', 'ok', 'no');
  nextBtn && nextBtn.classList.remove('show');

  if (optsContainer) {
    optsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.innerHTML = `<span class="opt-letter">${letters[i]}</span> ${opt}`;
      btn.onclick = () => selectAnswer(i);
      optsContainer.appendChild(btn);
    });
  }
}

function selectAnswer(idx) {
  if (answered) return;
  answered = true;

  const q = quizData[currentQ];
  const btns = optsContainer?.querySelectorAll('.quiz-opt');

  btns?.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.correct) btn.classList.add('correto');
    else if (i === idx) btn.classList.add('errado');
  });

  const isCorrect = idx === q.correct;

  if (isCorrect) {
    score += 20;
    ptsEl && (ptsEl.textContent = score);
    if (feedback) {
      feedback.textContent = '✅ Correto! ' + q.exp;
      feedback.className = 'quiz-feedback show ok';
    }
  } else {
    if (feedback) {
      feedback.textContent = '❌ ' + q.exp;
      feedback.className = 'quiz-feedback show no';
    }
  }

  nextBtn && nextBtn.classList.add('show');
}

nextBtn?.addEventListener('click', () => {
  currentQ++;
  if (currentQ >= quizData.length) {
    showFinish();
  } else {
    loadQuestion();
  }
});

function showFinish() {
  quizBody && (quizBody.style.display = 'none');
  quizFinish && (quizFinish.style.display = 'block');
  scoreEl && (scoreEl.textContent = score + '/' + (quizData.length * 20));
}

document.getElementById('restartQuiz')?.addEventListener('click', () => {
  currentQ = 0;
  score = 0;
  answered = false;
  ptsEl && (ptsEl.textContent = '0');
  quizBody && (quizBody.style.display = 'block');
  quizFinish && (quizFinish.style.display = 'none');
  loadQuestion();
});

loadQuestion();

/* --- Mobile menu --- */
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

toggle?.addEventListener('click', () => {
  const open = navLinks?.style.display === 'flex';
  if (navLinks) {
    navLinks.style.cssText = open
      ? ''
      : 'display:flex;flex-direction:column;position:absolute;top:68px;left:0;right:0;background:var(--chumbo2);padding:20px 24px;gap:20px;border-bottom:1px solid rgba(255,255,255,.08);z-index:99;';
  }
});

/* --- Smooth active nav link --- */
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
      });
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' });

sections.forEach(s => sectionObserver.observe(s));
