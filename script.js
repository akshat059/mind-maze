// ---- Game Configuration ----
const emojiSets = ['🍕','🎮','🚀','🐱','🎵','⚽','🌟','🍩','🦋','🎨','🔥','💎','🌈','🍓','🎯','🐳'];

let level = 1;
let score = 0;
let moves = 0;
let timerInterval = null;
let seconds = 0;
let flippedCards = [];
let matchedCount = 0;
let lockBoard = false;

const boardEl = document.getElementById('game-board');
const levelEl = document.getElementById('level');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const movesEl = document.getElementById('moves');
const winModal = document.getElementById('win-modal');
const winStats = document.getElementById('win-stats');

document.getElementById('restart-btn').addEventListener('click', () => startLevel(level));
document.getElementById('next-level-btn').addEventListener('click', () => {
  winModal.classList.add('hidden');
  level++;
  startLevel(level);
});

// Pairs increase with level: Level 1 = 4 pairs, Level 2 = 6 pairs, Level 3+ = 8 pairs (max)
function getPairsForLevel(lvl) {
  if (lvl === 1) return 4;
  if (lvl === 2) return 6;
  return 8;
}

function startLevel(lvl) {
  resetState();
  const pairCount = getPairsForLevel(lvl);
  const chosenEmojis = emojiSets.slice(0, pairCount);
  let cardValues = [...chosenEmojis, ...chosenEmojis];
  cardValues = shuffle(cardValues);

  levelEl.textContent = lvl;
  movesEl.textContent = moves;
  scoreEl.textContent = score;

  // Adjust grid columns based on pair count for nice layout
  const cols = pairCount <= 4 ? 4 : (pairCount <= 6 ? 4 : 4);
  boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  boardEl.innerHTML = '';
  cardValues.forEach((value) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.value = value;
    card.innerHTML = `
      <div class="card-face card-back">❓</div>
      <div class="card-face card-front">${value}</div>
    `;
    card.addEventListener('click', () => handleCardClick(card));
    boardEl.appendChild(card);
  });

  startTimer();
}

function resetState() {
  clearInterval(timerInterval);
  seconds = 0;
  moves = 0;
  matchedCount = 0;
  flippedCards = [];
  lockBoard = false;
  timerEl.textContent = '00:00';
  movesEl.textContent = '0';
}

function startTimer() {
  clearInterval(timerInterval);
  seconds = 0;
  timerInterval = setInterval(() => {
    seconds++;
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    timerEl.textContent = `${m}:${s}`;
  }, 1000);
}

function handleCardClick(card) {
  if (lockBoard) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesEl.textContent = moves;
    checkMatch();
  }
}

function checkMatch() {
  lockBoard = true;
  const [card1, card2] = flippedCards;
  const isMatch = card1.dataset.value === card2.dataset.value;

  if (isMatch) {
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedCount++;
    score += 10;
    scoreEl.textContent = score;
    flippedCards = [];
    lockBoard = false;

    const totalPairs = getPairsForLevel(level);
    if (matchedCount === totalPairs) {
      onLevelComplete();
    }
  } else {
    setTimeout(() => {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      flippedCards = [];
      lockBoard = false;
    }, 800);
  }
}

function onLevelComplete() {
  clearInterval(timerInterval);
  // Bonus score for speed and fewer moves
  const timeBonus = Math.max(0, 100 - seconds);
  const moveBonus = Math.max(0, 50 - moves * 2);
  score += timeBonus + moveBonus;
  scoreEl.textContent = score;

  winStats.textContent = `Time: ${timerEl.textContent} | Moves: ${moves} | Score: ${score}`;
  winModal.classList.remove('hidden');
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---- Init ----
startLevel(level);
