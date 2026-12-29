var cells = Array.from(document.querySelectorAll(".cell"));
var statusText = document.getElementById("statusText");
var resetBtn = document.getElementById("resetBtn");
var pvpBtn = document.getElementById("pvpBtn");
var aiBtn = document.getElementById("aiBtn");
var resetScoreBtn = document.getElementById("resetScoreBtn");
var scoreXEl = document.getElementById("scoreX");
var scoreOEl = document.getElementById("scoreO");
var scoreDrawEl = document.getElementById("scoreDraw");
var WINNING_COMBOS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];
let board = Array(9).fill(null);
let currentPlayer = "X";
let gameOver = false;
let vsAI = false;
let scores = JSON.parse(localStorage.getItem("ttt-scores")) || { X: 0, O: 0, draw: 0 };
function updateScoreUI() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
}
function saveScores() {
    localStorage.setItem("ttt-scores", JSON.stringify(scores));
}
function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    saveScores();
    updateScoreUI();
}
function resetGame() {
    board = Array(9).fill(null);
    currentPlayer = "X";
    gameOver = false;
    statusText.textContent = "Player 1 (X) turn";
    cells.forEach((cell) => {
        cell.textContent = "";
        cell.className = "cell";
        cell.disabled = false;
    });
}
function checkWinner() {
    for (var [a, b, c] of WINNING_COMBOS) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a], combo: [a, b, c] };
        }
    }
    if (board.every((cell) => cell !== null)) return { winner: "draw", combo: null };
    return null;
}
function makeMove(index, symbol) {
    board[index] = symbol;
    cells[index].textContent = symbol;
    cells[index].classList.add(symbol.toLowerCase());
    cells[index].disabled = true;
    var result = checkWinner();
    if (result) {
        gameOver = true;
        cells.forEach((cell) => (cell.disabled = true));
        if (result.combo) result.combo.forEach((i) => cells[i].classList.add("win"));
        scores[result.winner]++;
        saveScores();
        updateScoreUI();
        statusText.textContent =
            result.winner === "X"
                ? "Player 1 (X) wins! 🎉"
                : result.winner === "O"
                    ? "Player 2 (O) wins! 🎉"
                    : "It's a draw!";
        return true;
    }
    return false;
}
function getComputerMove() {
    for (var i = 0; i < 9; i++) {
        if (!board[i]) {
            board[i] = "O";
            if (checkWinner()?.winner === "O") {
                board[i] = null;
                return i;
            }
            board[i] = null;
        }
    }
    for (var i = 0; i < 9; i++) {
        if (!board[i]) {
            board[i] = "X";
            if (checkWinner()?.winner === "X") {
                board[i] = null;
                return i;
            }
            board[i] = null;
        }
    }
    var empty = board
        .map((val, idx) => (val === null ? idx : null))
        .filter((val) => val !== null);
    return empty[Math.floor(Math.random() * empty.length)];
}
function computerTurn() {
    if (gameOver) return;
    var move = getComputerMove();
    var finished = makeMove(move, "O");
    if (!finished) {
        currentPlayer = "X";
        statusText.textContent = "Player 1 (X) turn";
    }
}
cells.forEach((cell) => {
    cell.addEventListener("click", () => {
        if (gameOver) return;
        if (vsAI && currentPlayer === "O") return;
        var finished = makeMove(Number(cell.dataset.index), currentPlayer);
        if (!finished) {
            currentPlayer = currentPlayer === "X" ? "O" : "X";
            if (vsAI && currentPlayer === "O") {
                statusText.textContent = "Computer (O) thinking...";
                setTimeout(computerTurn, 400);
            } else {
                statusText.textContent = `Player ${currentPlayer === "X" ? "1" : "2"} (${currentPlayer}) turn`;
            }
        }
    });
});
pvpBtn.addEventListener("click", () => {
    vsAI = false;
    pvpBtn.classList.add("active");
    aiBtn.classList.remove("active");
    resetGame();
});
aiBtn.addEventListener("click", () => {
    vsAI = true;
    aiBtn.classList.add("active");
    pvpBtn.classList.remove("active");
    resetGame();
});
resetBtn.addEventListener("click", resetGame);
resetScoreBtn.addEventListener("click", resetScores);
updateScoreUI();
resetGame();