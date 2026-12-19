document.addEventListener('DOMContentLoaded', () => {
  const cells = document.querySelectorAll('.cell');
  const statusBanner = document.getElementById('status-banner');
  const modeBtns = document.querySelectorAll('.mode-btn');
  const newRoundBtn = document.getElementById('new-round-btn');
  const resetScoresBtn = document.getElementById('reset-scores-btn');

  const labelX = document.getElementById('label-x');
  const labelO = document.getElementById('label-o');
  const scoreXEl = document.getElementById('score-x');
  const scoreOEl = document.getElementById('score-o');
  const scoreDrawEl = document.getElementById('score-draw');

  const WIN_PATTERNS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  let board = Array(9).fill('');
  let currentPlayer = 'X';
  let gameMode = 'pvp'; // 'pvp' or 'ai'
  let isGameActive = true;
  let aiTimeout = null;

  let scores = {
    X: 0,
    O: 0,
    draw: 0,
  };

  // Check if a board state has a winner
  const checkWinner = (currentBoard) => {
    for (const pattern of WIN_PATTERNS) {
      const [a, b, c] = pattern;
      if (
        currentBoard[a] &&
        currentBoard[a] === currentBoard[b] &&
        currentBoard[a] === currentBoard[c]
      ) {
        return { winner: currentBoard[a], pattern };
      }
    }

    if (!currentBoard.includes('')) {
      return { winner: 'draw', pattern: null };
    }

    return null;
  };

  // Minimax Algorithm for Unbeatable AI ('O')
  const minimax = (testBoard, depth, isMaximizing) => {
    const result = checkWinner(testBoard);
    if (result) {
      if (result.winner === 'O') return 10 - depth;
      if (result.winner === 'X') return depth - 10;
      return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (testBoard[i] === '') {
          testBoard[i] = 'O';
          const score = minimax(testBoard, depth + 1, false);
          testBoard[i] = '';
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (testBoard[i] === '') {
          testBoard[i] = 'X';
          const score = minimax(testBoard, depth + 1, true);
          testBoard[i] = '';
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getBestAIMove = () => {
    let bestScore = -Infinity;
    let move = -1;

    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'O';
        const score = minimax(board, 0, false);
        board[i] = '';
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  const updateScoreboard = () => {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
  };

  const updateTurnBanner = () => {
    if (gameMode === 'ai') {
      statusBanner.innerHTML =
        currentPlayer === 'X'
          ? `Your Turn (<span class="turn-x">X</span>)`
          : `AI (<span class="turn-o">O</span>) is thinking...`;
    } else {
      const turnClass = currentPlayer === 'X' ? 'turn-x' : 'turn-o';
      statusBanner.innerHTML = `Player <span class="${turnClass}">${currentPlayer}</span>'s Turn`;
    }
  };

  const endGame = (result) => {
    isGameActive = false;
    cells.forEach((cell) => (cell.disabled = true));

    if (result.winner === 'draw') {
      scores.draw += 1;
      statusBanner.innerHTML = `<span class="turn-win">It's a Draw!</span>`;
    } else {
      scores[result.winner] += 1;
      result.pattern.forEach((index) => {
        cells[index].classList.add('winner');
      });

      if (gameMode === 'ai') {
        statusBanner.innerHTML =
          result.winner === 'X'
            ? `<span class="turn-win">You Win!</span>`
            : `<span class="turn-o">AI Wins!</span>`;
      } else {
        const winClass = result.winner === 'X' ? 'turn-x' : 'turn-o';
        statusBanner.innerHTML = `Player <span class="${winClass}">${result.winner}</span> Wins!`;
      }
    }

    updateScoreboard();
  };

  const makeMove = (index, player) => {
    board[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player.toLowerCase());
    cell.disabled = true;

    const result = checkWinner(board);
    if (result) {
      endGame(result);
      return;
    }

    currentPlayer = player === 'X' ? 'O' : 'X';
    updateTurnBanner();
  };

  const handleCellClick = (e) => {
    const index = Number(e.target.dataset.index);
    if (!isGameActive || board[index] !== '') return;
    if (gameMode === 'ai' && currentPlayer === 'O') return;

    makeMove(index, currentPlayer);

    // Trigger AI move if game is still running in AI mode
    if (isGameActive && gameMode === 'ai' && currentPlayer === 'O') {
      aiTimeout = setTimeout(() => {
        const aiMove = getBestAIMove();
        if (aiMove !== -1 && isGameActive) {
          makeMove(aiMove, 'O');
        }
      }, 280);
    }
  };

  const startNewRound = () => {
    clearTimeout(aiTimeout);
    board = Array(9).fill('');
    currentPlayer = 'X';
    isGameActive = true;

    cells.forEach((cell) => {
      cell.textContent = '';
      cell.disabled = false;
      cell.classList.remove('x', 'o', 'winner');
    });

    updateTurnBanner();
  };

  const switchMode = (newMode) => {
    if (gameMode === newMode) return;
    gameMode = newMode;

    modeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === newMode);
    });

    if (newMode === 'ai') {
      labelX.textContent = 'You (X)';
      labelO.textContent = 'AI (O)';
    } else {
      labelX.textContent = 'Player X';
      labelO.textContent = 'Player O';
    }

    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    startNewRound();
  };

  // Event Listeners
  cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
  newRoundBtn.addEventListener('click', startNewRound);

  resetScoresBtn.addEventListener('click', () => {
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    startNewRound();
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode));
  });
});