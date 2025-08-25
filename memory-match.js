const allSymbols = ['🍎', '🍌', '🍇', '🍉', '🍒', '🍋', '🍓', '🥝', '🍍', '🥥', '🍑', '🍈'];
let symbols = [];
let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matches = 0;
let powerUpUsed = false;
let numPairs = 3;
let level = 1;
let attempts = 0;
let maxAttempts = 0;

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function getGridColumns() {
  if (numPairs === 3) return 3;
  if (numPairs === 6) return 4;
  if (numPairs === 8) return 4;
  return 3;
}

function getAttemptsForLevel(lvl) {
  if (lvl === 1) return 5;
  if (lvl === 2) return 10;
  if (lvl === 3) return 15;
  return 5;
}

function createBoard() {
  const board = document.getElementById('game-board');
  board.innerHTML = '';
  board.style.gridTemplateColumns = `repeat(${getGridColumns()}, 100px)`;
  // Select symbols based on level
  symbols = allSymbols.slice(0, numPairs);
  const pairSymbols = shuffle([...symbols, ...symbols]);
  cards = pairSymbols.map((symbol, idx) => ({
    id: idx,
    symbol,
    matched: false,
  }));
  cards.forEach((card, idx) => {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card';
    cardDiv.dataset.id = idx;
    cardDiv.innerHTML = '';
    cardDiv.addEventListener('click', onCardClick);
    board.appendChild(cardDiv);
  });
  matches = 0;
  powerUpUsed = false;
  maxAttempts = getAttemptsForLevel(level);
  attempts = maxAttempts;
  updateMatches();
  updateAttempts();
  document.getElementById('powerup').disabled = false;
  document.getElementById('win-overlay').style.display = 'none';
  stopConfetti();
}

function onCardClick(e) {
  if (lockBoard) return;
  const cardDiv = e.currentTarget;
  const idx = cardDiv.dataset.id;
  const card = cards[idx];
  if (card.matched || cardDiv.classList.contains('flipped')) return;
  flipCard(cardDiv, card);

  if (!firstCard) {
    firstCard = { card, cardDiv };
  } else if (!secondCard && cardDiv !== firstCard.cardDiv) {
    secondCard = { card, cardDiv };
    lockBoard = true;
    attempts--;
    updateAttempts();
    if (firstCard.card.symbol === secondCard.card.symbol) {
      // Match!
      firstCard.card.matched = true;
      secondCard.card.matched = true;
      firstCard.cardDiv.classList.add('matched');
      secondCard.cardDiv.classList.add('matched');
      matches++;
      updateMatches();
      resetTurn();
      if (matches === numPairs) {
        setTimeout(() => {
          if (level < 3) {
            alert(`Level ${level} complete! Proceeding to level ${level + 1}...`);
            level++;
            document.getElementById('level').value = level;
            if (level === 2) numPairs = 6;
            else if (level === 3) numPairs = 8;
            createBoard();
          } else {
            showWinOverlay();
          }
        }, 300);
      }
    } else {
      // Not a match
      setTimeout(() => {
        unflipCard(firstCard.cardDiv);
        unflipCard(secondCard.cardDiv);
        resetTurn();
        if (attempts === 0) {
          setTimeout(() => {
            alert('Game Over! Out of attempts. Returning to Level 1.');
            level = 1;
            numPairs = 3;
            document.getElementById('level').value = level;
            createBoard();
          }, 200);
        }
      }, 1000);
    }
  }
}

function flipCard(cardDiv, card) {
  cardDiv.classList.add('flipped');
  cardDiv.innerHTML = card.symbol;
}

function unflipCard(cardDiv) {
  cardDiv.classList.remove('flipped');
  cardDiv.innerHTML = '';
}

function resetTurn() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

function updateMatches() {
  document.getElementById('matches').textContent = `Matches: ${matches}/${numPairs}`;
}

function updateAttempts() {
  document.getElementById('attempts').textContent = `Attempts: ${attempts}`;
}

function usePowerUp() {
  if (powerUpUsed) return;
  // Find an unmatched pair
  let unmatched = {};
  cards.forEach((card, idx) => {
    if (!card.matched) {
      if (!unmatched[card.symbol]) unmatched[card.symbol] = [];
      unmatched[card.symbol].push(idx);
    }
  });
  let found = false;
  for (let symbol in unmatched) {
    if (unmatched[symbol].length === 2) {
      // Reveal both cards
      unmatched[symbol].forEach(idx => {
        const cardDiv = document.querySelector(`.card[data-id="${idx}"]`);
        if (!cardDiv.classList.contains('flipped')) {
          flipCard(cardDiv, cards[idx]);
          cardDiv.classList.add('matched');
          cards[idx].matched = true;
        }
      });
      matches++;
      updateMatches();
      found = true;
      break;
    }
  }
  powerUpUsed = true;
  document.getElementById('powerup').disabled = true;
  if (matches === numPairs) {
    setTimeout(() => {
      if (level < 3) {
        alert(`Level ${level} complete! Proceeding to level ${level + 1}...`);
        level++;
        document.getElementById('level').value = level;
        if (level === 2) numPairs = 6;
        else if (level === 3) numPairs = 8;
        createBoard();
      } else {
        showWinOverlay();
      }
    }, 300);
  }
}

function showWinOverlay() {
  document.getElementById('win-overlay').style.display = 'flex';
  startConfetti();
}
document.getElementById('play-again').onclick = function() {
  document.getElementById('win-overlay').style.display = 'none';
  stopConfetti();
  level = 1;
  numPairs = 3;
  document.getElementById('level').value = level;
  createBoard();
};

// Confetti effect
let confettiActive = false;
let confettiParticles = [];
let confettiCanvas, confettiCtx, confettiW, confettiH;
function startConfetti() {
  confettiCanvas = document.getElementById('confetti-canvas');
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  confettiCtx = confettiCanvas.getContext('2d');
  confettiW = confettiCanvas.width;
  confettiH = confettiCanvas.height;
  confettiParticles = [];
  for (let i = 0; i < 150; i++) {
    confettiParticles.push({
      x: Math.random() * confettiW,
      y: Math.random() * confettiH - confettiH,
      r: Math.random() * 6 + 4,
      d: Math.random() * 150 + 50,
      color: `hsl(${Math.random()*360},90%,60%)`,
      tilt: Math.random() * 20 - 10,
      tiltAngle: 0,
      tiltAngleIncremental: (Math.random() * 0.07) + 0.05
    });
  }
  confettiActive = true;
  requestAnimationFrame(drawConfetti);
}
function drawConfetti() {
  if (!confettiActive) return;
  confettiCtx.clearRect(0, 0, confettiW, confettiH);
  for (let i = 0; i < confettiParticles.length; i++) {
    let p = confettiParticles[i];
    confettiCtx.beginPath();
    confettiCtx.lineWidth = p.r;
    confettiCtx.strokeStyle = p.color;
    confettiCtx.moveTo(p.x + p.tilt + p.r/3, p.y);
    confettiCtx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
    confettiCtx.stroke();
  }
  updateConfetti();
  requestAnimationFrame(drawConfetti);
}
function updateConfetti() {
  for (let i = 0; i < confettiParticles.length; i++) {
    let p = confettiParticles[i];
    p.y += (Math.cos(p.d) + 3 + p.r/2) / 2;
    p.x += Math.sin(0.01 * p.d);
    p.tiltAngle += p.tiltAngleIncremental;
    p.tilt = Math.sin(p.tiltAngle - (i % 3)) * 15;
    if (p.y > confettiH) {
      p.x = Math.random() * confettiW;
      p.y = -10;
    }
  }
}
function stopConfetti() {
  confettiActive = false;
  if (confettiCanvas) confettiCtx.clearRect(0, 0, confettiW, confettiH);
}

document.getElementById('powerup').addEventListener('click', usePowerUp);
document.getElementById('restart').addEventListener('click', createBoard);
document.getElementById('level').addEventListener('change', function(e) {
  level = parseInt(e.target.value);
  if (level === 1) numPairs = 3;
  else if (level === 2) numPairs = 6;
  else if (level === 3) numPairs = 8;
  createBoard();
});

// Initialize game
createBoard();
