let score = 0;
let timeLeft = 30;
let gameActive = false;
let moleTimeout = null;
let timerInterval = null;
let activeHole = null;

const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const holes = document.querySelectorAll('.hole');

// Design Ops requests — correct: 'approve' (own it) or 'reject' (kill it)
const requests = [
  { emoji: '📄', label: 'Jack dropped a new strategy doc',       correct: 'reject'  },
  { emoji: '🛠️', label: 'Airtable? Jira? Linear? Blueprint?',   correct: 'reject'  },
  { emoji: '📅', label: 'Moved the launch date up 6 weeks',      correct: 'reject'  },
  { emoji: '🔄', label: 'New operating rhythms, again?',         correct: 'reject'  },
  { emoji: '✅', label: 'Plan, unblock, demo',                   correct: 'approve' },
  { emoji: '🎲', label: 'Just YOLO it',                          correct: 'reject'  },
  { emoji: '🤖', label: 'Just automate it',                      correct: 'reject'  },
  { emoji: '⚡', label: 'Velocity',                              correct: 'approve' },
  { emoji: '🦀', label: 'Crab walk it',                          correct: 'approve' },
  { emoji: '💻', label: 'Design code fluency',                   correct: 'approve' },
  { emoji: '🤝', label: 'Trust is earned',                       correct: 'approve' },
  { emoji: '🔍', label: 'Does anyone have that Figma file?',     correct: 'reject'  },
  { emoji: '🏚️', label: 'Siloed decision',                       correct: 'reject'  },
  { emoji: '😶', label: 'No decision',                           correct: 'reject'  },
  { emoji: '🚧', label: 'Compliance blocker',                    correct: 'reject'  },
  { emoji: '💸', label: 'No resources',                          correct: 'reject'  },
  { emoji: '🚢', label: 'Ship a PR',                             correct: 'approve' },
  { emoji: '🙋', label: '12 DRIs. One project.',                 correct: 'reject'  },
];

function randomHole() {
  const available = [...holes].filter(h => h !== activeHole);
  return available[Math.floor(Math.random() * available.length)];
}

function randomRequest() {
  return requests[Math.floor(Math.random() * requests.length)];
}

function showMole() {
  if (!gameActive) return;

  const hole = randomHole();
  const req = randomRequest();

  hole.querySelector('.card-emoji').textContent = req.emoji;
  hole.querySelector('.card-label').textContent = req.label;
  hole.dataset.handled = 'false';
  hole.dataset.correct = req.correct;
  hole.classList.add('active');
  activeHole = hole;

  // Auto-hide after 2.5s if not handled
  moleTimeout = setTimeout(() => {
    if (hole.dataset.handled === 'false') {
      hole.classList.remove('active', 'approved', 'rejected');
      if (activeHole === hole) activeHole = null;
      showMole();
    }
  }, 2500);
}

function updateScore(delta) {
  score += delta;
  scoreDisplay.textContent = score;
  scoreDisplay.classList.toggle('red', score < 0);
  scoreDisplay.classList.toggle('green', score >= 0);
}

function handleAction(action) {
  if (!gameActive) return;
  if (!activeHole) return;
  if (activeHole.dataset.handled === 'true') return;

  const hole = activeHole;
  hole.dataset.handled = 'true';
  activeHole = null;
  clearTimeout(moleTimeout);

  hole.classList.remove('active');
  const correct = hole.dataset.correct === action;

  // Force reflow so animation restarts even if class was already present
  const actionClass = action === 'reject' ? 'whacking' : 'owning';
  hole.classList.remove('whacking', 'owning');
  void hole.offsetWidth;
  hole.classList.add(actionClass);
  setTimeout(() => hole.classList.remove(actionClass), 500);

  if (correct) {
    updateScore(+1);
    hole.classList.add('approved');
    if (action === 'approve') playOwn(); else playKill();
  } else {
    updateScore(-2);
    hole.classList.add('rejected');
    playWrong();
  }

  setTimeout(() => {
    hole.classList.remove('approved', 'rejected');
    showMole();
  }, 400);
}

// Space once = own it (approve), Space twice quickly = kill it (reject)
let spacePressCount = 0;
let spaceTimer = null;

document.addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    e.preventDefault();

    if (!gameActive) {
      startBtn.click();
      return;
    }

    spacePressCount++;

    if (spacePressCount === 1) {
      // Wait to see if a second press comes within 350ms
      spaceTimer = setTimeout(() => {
        spacePressCount = 0;
        handleAction('approve'); // single press = own it
      }, 350);
    } else if (spacePressCount === 2) {
      clearTimeout(spaceTimer);
      spacePressCount = 0;
      handleAction('reject'); // double press = kill it
    }
  }
});

function startTimer() {
  timerInterval = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame() {
  gameActive = false;
  clearTimeout(moleTimeout);
  clearInterval(timerInterval);
  activeHole = null;
  holes.forEach(h => h.classList.remove('active', 'approved', 'rejected'));
  startBtn.textContent = `Play again — you scored ${score}`;
  startBtn.classList.toggle('negative', score < 0);
  startBtn.disabled = false;
  playEnd(score > 0);
}

startBtn.addEventListener('click', () => {
  score = 0;
  timeLeft = 30;
  gameActive = true;
  activeHole = null;

  scoreDisplay.textContent = 0;
  scoreDisplay.classList.remove('red');
  scoreDisplay.classList.add('green');
  timerDisplay.textContent = 30;
  startBtn.textContent = 'Triaging...';
  startBtn.classList.remove('negative');
  startBtn.disabled = true;

  playStart();
  startTimer();
  showMole();
});
