
const menuScreen = document.getElementById("menu-screen");
const gameScreen = document.getElementById("game-screen");

const cpuButton = document.getElementById("cpu-button");
const localButton = document.getElementById("local-button");
const backButton = document.getElementById("back-button");
const restartButton = document.getElementById("restart-button");
const reverseAllButton = document.getElementById("reverse-all-button");
const reverseOneButton = document.getElementById("reverse-one-button");
const passButton = document.getElementById("pass-button");

const boardElement = document.getElementById("board");

const BLACK = 1;
const WHITE = -1;

let board = [];
let currentPlayer = BLACK;
let gameOver = false;
let reverseAllUsed = {
    [BLACK]: false,
    [WHITE]: false
};
let reverseOneUsed = {
    [BLACK]: 3,
    [WHITE]: 3
};
let reverseOneMode = false;
let selectedStone = null;
let abilityUsedThisTurn = false;
let normalMoves = {
    [BLACK]: 0,
    [WHITE]: 0
};

const cancelReverseOneButton = document.getElementById("cancel-reverse-one-button");
const abilityMessage = document.getElementById("ability-message");
const confirmOneArea = document.getElementById("confirm-one-area");
const confirmReverseOneButton = document.getElementById("confirm-reverse-one");
const cancelReverseOneConfirmButton = document.getElementById("cancel-reverse-one");
const confirmArea = document.getElementById("confirm-area");
const confirmReverseAllButton = document.getElementById("confirm-reverse-all");
const cancelReverseAllButton = document.getElementById("cancel-reverse-all");

// 2人対戦を開始
localButton.addEventListener("click", () => {
    menuScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    initializeGame();
});

// メニューに戻る
backButton.addEventListener("click", () => {
    gameScreen.classList.add("hidden");
    menuScreen.classList.remove("hidden");
});

// 最初からやり直す
restartButton.addEventListener("click",() => {
    const confirmed = confirm("最初からやり直す？");

    if (confirmed) {
        initializeGame();
    }
});

// 全体反転
reverseAllButton.addEventListener("click", () => {
    if (gameOver) return;
    if (normalMoves[currentPlayer] < 3) {
        alert(`あと${3 - normalMoves[currentPlayer]}ターン後に解禁`);
        return;
    }
    if (abilityUsedThisTurn) {
        alert("このターンはアビリティを使用済みです！");
        return;
    }
    
    if (reverseAllUsed[currentPlayer]) {
        alert("全体反転は既に使用済みです！");
        return;
    }

    confirmArea.classList.remove("hidden");
});

// 全体反転の確認
confirmReverseAllButton.addEventListener("click", () => {
    if (gameOver) return;

    confirmArea.classList.add("hidden");

    for (let row = 0; row < 8; row++) {
        for (let col =0; col < 8; col++) {
            if (board[row][col] !== 0) {
                board[row][col] *= -1;
            }
        }
    }

    reverseAllUsed[currentPlayer] = true;

    abilityUsedThisTurn = true;

    drawBoard();
});

// 全体反転のキャンセル
cancelReverseAllButton.addEventListener("click", () => {
    confirmArea.classList.add("hidden");
});

// 単体反転の確認
confirmReverseOneButton.addEventListener("click", () => {
    if (!selectedStone || gameOver) return;

    const { row, col } = selectedStone;

    board[row][col] *= -1;
    reverseOneUsed[currentPlayer]--;
    abilityUsedThisTurn = true;

    selectedStone = null;
    confirmOneArea.classList.add("hidden");

    drawBoard();
});

// 単体反転の確認キャンセル
cancelReverseOneConfirmButton.addEventListener("click", () => {
    selectedStone = null;
    confirmOneArea.classList.add("hidden");

    drawBoard();
});

// 単体反転
reverseOneButton.addEventListener("click", () => {
    if (gameOver) return;
    if (normalMoves[currentPlayer] < 3) {
        alert(`あと${3 - normalMoves[currentPlayer]}ターン後に解禁`);
        return;
    }
    if (abilityUsedThisTurn) {
        alert("このターンはアビリティを使用済みです！");
        return;
    }

    if (reverseOneUsed[currentPlayer] <= 0) {
        alert("単体反転は既に使用済みです！");
        return;
    }

    reverseOneMode = true;
    abilityMessage.textContent = "反転したい石を選んでください";
});

// パス
passButton.addEventListener("click", () => {
    if (gameOver) return;

    if (hasValidMove(currentPlayer)) {
        alert("まだ置ける場所があります！");
        return;
    }

    reverseOneMode = false;

    const nextPlayer = currentPlayer === BLACK ? WHITE : BLACK;

    if (hasValidMove(nextPlayer)) {
        currentPlayer = nextPlayer;
        alert("パスしました");
        drawBoard();
    } else {
        finishGame();
        drawBoard();
    }
});

// CPU対戦はまだ準備中
cpuButton.addEventListener("click", () => {
    alert("CPU対戦は準備中です！");
});

// ゲーム初期化
function initializeGame() {
    board = Array.from({ length: 8 }, () => Array(8).fill(0));
    gameOver = false;
    currentPlayer = BLACK;
    normalMoves = {
        [BLACK]: 0,
        [WHITE]: 0
    };
    reverseAllUsed = {
        [BLACK]: false,
        [WHITE]: false
    };
    reverseOneUsed = {
        [BLACK]: 3,
        [WHITE]: 3
    };

    reverseOneMode = false;
    abilityMessage.textContent = "";
    confirmArea.classList.add("hidden");
    confirmOneArea.classList.add("hidden");
    selectedStone = null;

    board[3][3] = WHITE;
    board[3][4] = BLACK;
    board[4][3] = BLACK;
    board[4][4] = WHITE;

    drawBoard();
}

// 盤面を表示
function drawBoard() {
    boardElement.innerHTML = "";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            // 選択中の石を強調表示
            if (
                selectedStone &&
                selectedStone.row === row &&
                selectedStone.col === col
            ) {
                cell.classList.add("selected-stone");
            }

            if (
                board[row][col] === 0 &&
                getFlippedStones(row, col, currentPlayer).length > 0
            ) {
                cell.classList.add("valid-move");
            }

            if (board[row][col] !== 0) {
                const stone = document.createElement("div");
                stone.classList.add("stone");

                if (board[row][col] === BLACK) {
                    stone.classList.add("black");
                } else {
                    stone.classList.add("white");
                }

                cell.appendChild(stone);
            }

            // マスをクリックしたときの処理
                cell.addEventListener("click", () => {
                    if (gameOver) {
                        return;
                    }

                    // 単体反転
                    if (reverseOneMode) {
                        // 空きマスは選べない
                        if (board[row][col] === 0) {
                            return;
                        }

                        // 選んだ石を記録
                        selectedStone = { row, col };

                        // 選択モードを解除
                        reverseOneMode = false;
                        abilityMessage.textContent = "";

                        // 確認画面を表示
                        confirmOneArea.classList.remove("hidden");

                        drawBoard();

                        return;
                    }

                    if (board[row][col] !== 0) {
                        return;
                    }

                    const flipped = getFlippedStones(row, col, currentPlayer);

                    // 裏返せる石がなければ置けない
                    if (flipped.length === 0) {
                        return;
                    }

                    // 石を置く
                    board[row][col] = currentPlayer;
                    normalMoves[currentPlayer]++;

                    // 相手の石を裏返す
                    for (const [r, c] of flipped) {
                        board[r][c] = currentPlayer;
                    }

                    // 手番交代                    
                    const nextPlayer = currentPlayer === BLACK ? WHITE : BLACK;
                
                    // 相手が置ける場所を持っているか確認
                    if (hasValidMove(nextPlayer)) {
                        currentPlayer = nextPlayer;

                        // 本当に手番が変わった時だけリセット
                        abilityUsedThisTurn = false;
                        
                    } else if (hasValidMove(currentPlayer)) {
                        alert("相手は置ける場所がないためパスします！");
                    } else {
                        gameOver = true;
                        finishGame();
                    }

                    drawBoard();
                });




            boardElement.appendChild(cell);
        }
    }

    updateGameInfo();
}

function getFlippedStones(row, col, player) {
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
    ];

    let flipped = [];

    for (const [dr, dc] of directions) {
        let r = row + dr;
        let c = col + dc;
        let line = [];

        while (
            r >= 0 && r < 8 &&
            c >= 0 && c < 8 &&
            board[r][c] === -player
        ) {
            line.push([r, c]);
            r += dr;
            c += dc;
        }

        if (
            line.length > 0 &&
            r >= 0 && r < 8 &&
            c >= 0 && c < 8 &&
            board[r][c] === player
        ) {
            flipped.push(...line);
        }
    }

    return flipped;
}

function updateGameInfo() {
    let blackCount = 0;
    let whiteCount = 0;

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (board[row][col] === BLACK) {
                blackCount++;
            } else if (board[row][col] === WHITE) {
                whiteCount++;
            }
        }
    }

    document.getElementById("black-count").textContent = blackCount;
    document.getElementById("white-count").textContent = whiteCount;

    document.getElementById("turn").textContent =
        gameOver ? "ゲーム終了" :
        currentPlayer === BLACK ? "黒の番" : "白の番";

    // 特殊能力の解禁状態
    const abilitiesUnlocked = normalMoves[currentPlayer] >=3;
    const remainingMoves = Math.max(0, 3 - normalMoves[currentPlayer]);

    // 特殊能力の残り回数を表示
    reverseAllButton.textContent = abilitiesUnlocked
        ? `全体反転（残り${reverseAllUsed[currentPlayer] ? 0 : 1}回）`
        : `全体反転（あと${remainingMoves}手で解禁）`;

    reverseOneButton.textContent = abilitiesUnlocked
        ? `単体反転（残り${reverseOneUsed[currentPlayer]}回）`
        : `単体反転（あと${remainingMoves}手で解禁）`;

    reverseAllButton.disabled =
        gameOver || !abilitiesUnlocked || reverseAllUsed[currentPlayer];

    reverseOneButton.disabled =
        gameOver || !abilitiesUnlocked || reverseOneUsed[currentPlayer] <= 0;
    passButton.disabled = gameOver;
}

function hasValidMove(player) {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (
                board[row][col] === 0 &&
                getFlippedStones(row, col, player).length > 0
            ) {
                return true;
            }
        }
    }

    return false;
}

function finishGame() {
    gameOver = true;

    updateGameInfo();

    const blackCount = board.flat().filter(stone => stone === BLACK).length;
    const whiteCount = board.flat().filter(stone => stone === WHITE).length;

    let result;

    if (blackCount > whiteCount) {
        result = "黒の勝ち！";
    } else if (whiteCount > blackCount) {
        result = "白の勝ち！";
    } else {
        result = "引き分け！";
    }

    alert(
        `ゲーム終了！\n\n${result}\n黒：${blackCount}個\n白：${whiteCount}個`
    );
}
