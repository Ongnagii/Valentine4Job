let board = Array(9).fill("");
let player = "❌";
let bot = "❤️";
let gameOver = false;
let isBotThinking = false;
let bgmStarted = false;
let isMuted = false;

const loveMessages = [
  "ของขวัญวาเลนไทน์จากนานานะคะ ไอดิน🎁",
  "ไม่ว่าผลจะเป็นยังไง ก็รักจ๊อบน้า❤️",
  "ลองเล่นดูนะ ถ้าแพ้…😘",
  "XOX เกมนี้มีไว้เพื่อเธอคนเดียวเลยนะ💖",
  "กดเริ่มเกม แล้วมาวัดกัน ว่าใครน่ารักกว่ากัน😼"
];

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// เริ่มเกม
function startGame() {
  const startScreen = document.getElementById("start-screen");
  const gameScreen = document.getElementById("game-screen");

  // ใส่ animation
  // กัน animation ค้าง
  startScreen.classList.remove("fade-in");
  startScreen.classList.add("fade-out");

  // เริ่มเพลง
  startBGM();

  // รอ animation จบก่อนเข้าเกม
  setTimeout(() => {
    startScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetGame();
  }, 600);
}

function findWinningMove(symbol) {
  for (let pattern of winPatterns) {
    const cells = pattern.map(i => board[i]);

    // มี 2 ตัวเหมือนกัน + 1 ช่องว่าง
    if (
      cells.filter(v => v === symbol).length === 2 &&
      cells.includes("")
    ) {
      return pattern[cells.indexOf("")];
    }
  }
  return null;
}

function playClickSound(type) {
  if (isMuted) return;

  let sound = null;

  if (type === "player") {
    sound = document.getElementById("player-click-sound");
  } else if (type === "bot") {
    sound = document.getElementById("bot-click-sound");
  }

  if (sound) {
    sound.currentTime = 0;
    sound.play();
  }
}

function playerMove(index) {
    
  if (board[index] !== "" || gameOver || isBotThinking) return;
        startBGM();
        playClickSound("player");

  board[index] = player;
  render();

  if (checkWin(player)) {
    gameOver = true;
    showPopup("win", "เธอชนะแล้ว💘",
      "เอาใจเค้าไปเลย❤️",
      "image/VLT_2026_player_win.png");
    return;
  }

  if (isDraw()) {
    gameOver = true;
    showPopup("draw", "เสมอกันนะ😘",
      "มาวัดกันอีกรอบป่าว😎",
      "image/VLT_2026_player_draw1.png");
    return;
  }

  // 👉 ล็อกกระดานเฉพาะตอนถึงตาบอท
  isBotThinking = true;
  setBoardDisabled(true);
  showBotThinking(true);

  setTimeout(botMove, 600);
}

function botMove() {
  if (gameOver) return;

  let move = null;

  // 1️⃣ บอทชนะได้ไหม
  move = findWinningMove(bot);

  // 2️⃣ บล็อกผู้เล่น
  if (move === null) {
    move = findWinningMove(player);
  }

  // 3️⃣ สุ่ม
  if (move === null) {
    let emptyCells = board
      .map((v, i) => v === "" ? i : null)
      .filter(v => v !== null);

    move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  // ❤️ บอทลง
  board[move] = bot;
  render();

  playClickSound("bot");

  // 🔓 ปลดล็อกกระดาน
  isBotThinking = false;
  setBoardDisabled(false);
  showBotThinking(false);

  if (checkWin(bot)) {
    gameOver = true;
    showPopup(
      "lose",
      "เค้าชนะ❤️",
      "เธอแพ้เค้าแล้ว เอาใจมาให้หมด💕",
      "image/VLT_2026_player_lose.png"
    );
    return;
  }

  if (isDraw()) {
    gameOver = true;
    showPopup(
      "draw",
      "เสมอกันอีกแล้ว💕",
      "มาเล่นกันอีกนะคะ😘",
      "image/VLT_2026_player_draw2.png"
    );
  }
}

function checkWin(symbol) {
  return winPatterns.some(pattern =>
    pattern.every(index => board[index] === symbol)
  );
}

function isDraw() {
  return board.every(cell => cell !== "");
}

function render() {
  const cells = document.querySelectorAll(".cell");

  cells.forEach((cell, index) => {
    cell.innerHTML = ""; // ล้างก่อน

    if (board[index] === player) {
      const img = document.createElement("img");
      img.src = "image/VLT_2026_mark_Player.png";
      img.className = "mark";
      cell.appendChild(img);
    }

    if (board[index] === bot) {
      const img = document.createElement("img");
      img.src = "image/VLT_2026_mark_bot.png";
      img.className = "mark";
      cell.appendChild(img);
    }
  });
}

function showMessage(text) {
  document.getElementById("status").textContent = text;
}

function resetGame() {
  board = Array(9).fill("");
  gameOver = false;
  isBotThinking = false;
  setBoardDisabled(false);
  showBotThinking(false);
  render();
  showMessage("ไม่ไหวแย้ว😭");
}

function setBoardDisabled(disabled) {
  const boardElement = document.getElementById("board");
  if (disabled) {
    boardElement.classList.add("disabled");
  } else {
    boardElement.classList.remove("disabled");
  }
}

function showBotThinking(show) {
  const heart = document.getElementById("bot-thinking");
  heart.style.display = show ? "block" : "none";
}

function showPopup(type, title, message, image) {
  const popup = document.getElementById("popup");

  popup.classList.remove("hidden", "win", "lose", "draw");
  popup.classList.add(type);

  document.getElementById("popup-title").textContent = title;
  document.getElementById("popup-message").textContent = message;
  document.getElementById("popup-image").src = image;

  playSound(type);
}

function closePopup() {
  const popup = document.getElementById("popup");
  popup.classList.add("hidden");
  popup.classList.remove("win", "lose", "draw");

  resetGame();
}

function startBGM() {
  const bgm = document.getElementById("bgm");
  if (!bgm) return; // ⛑️ กัน JS พัง

  bgm.volume = 0.25;

  if (!bgmStarted) {
    bgm.play().catch(() => {}); // กัน error บนมือถือ
    bgmStarted = true;
  }
}

function toggleMute() {
  const bgm = document.getElementById("bgm");
  isMuted = !isMuted;
  bgm.muted = isMuted;

  document.getElementById("mute-btn").textContent =
    isMuted ? "🔇" : "🔊";
}

window.onload = () => {
  setBoardDisabled(false);
  isBotThinking = false;

  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("start-screen").classList.remove("hidden");
  randomLoveMessage(); // ✨ สุ่มครั้งแรก

    const msg = loveMessages[
    Math.floor(Math.random() * loveMessages.length)
  ];
  document.getElementById("love-message").textContent = msg;
};

function goHome() {
  const popup = document.getElementById("popup");
  const startScreen = document.getElementById("start-screen");
  const gameScreen = document.getElementById("game-screen");

  // ปิด popup
  popup.classList.add("hidden");
  popup.classList.remove("win", "lose", "draw");

  // ซ่อนหน้าเกม
  gameScreen.classList.add("hidden");

  // รีเซ็ต animation เดิมก่อน ⭐
  startScreen.classList.remove("fade-out");
  startScreen.classList.remove("fade-in");

  // แสดงหน้าหลัก
  startScreen.classList.remove("hidden");

  // บังคับ reflow เพื่อให้ animation ทำงาน
  void startScreen.offsetWidth;

  // fade in ✨
  startScreen.classList.add("fade-in");

  randomLoveMessage();

  gameOver = true;
}

function randomLoveMessage() {
  const msg = loveMessages[
    Math.floor(Math.random() * loveMessages.length)
  ];
  document.getElementById("love-message").textContent = msg;
}
