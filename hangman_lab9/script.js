'use strict';

// Асуулт болон хариултуудыг нэг массивт хадгалсан.
const wordBank = [
  { question: 'Вэб хуудас бүтээхэд ашигладаг markup хэл?', answer: 'HTML' },
  { question: 'Вэб хуудасны загвар, өнгийг тодорхойлдог хэл?', answer: 'CSS' },
  { question: 'Вэб хуудсыг интерактив болгодог програмчлалын хэл?', answer: 'JAVASCRIPT' },
  { question: 'Компьютерийн үндсэн тооцоолох төхөөрөмж?', answer: 'CPU' },
  { question: 'Өгөгдөл хадгалах зохион байгуулалттай цуглуулга?', answer: 'DATABASE' },
  { question: 'Интернэтэд холбогдсон төхөөрөмжүүдийн сүлжээ?', answer: 'INTERNET' },
  { question: 'Програмын алдааг илрүүлж засах үйл явц?', answer: 'DEBUG' },
  { question: 'Хоёртын тооллын системд ашиглагддаг цифр?', answer: 'BINARY' },
  { question: 'Вэб сайт байршуулдаг компьютер эсвэл үйлчилгээ?', answer: 'SERVER' },
  { question: 'Алгоритмыг дүрслэхэд ашигладаг график?', answer: 'FLOWCHART' }
];

const MAX_MISTAKES = 5;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const questionElement = document.getElementById('question');
const wordElement = document.getElementById('word');
const keyboardElement = document.getElementById('keyboard');
const livesElement = document.getElementById('lives');
const messageElement = document.getElementById('message');
const restartButton = document.getElementById('restart');
const bodyParts = [...document.querySelectorAll('.part')];

let currentEntry;
let guessedLetters;
let mistakes;
let gameOver;

function startGame() {
  currentEntry = wordBank[Math.floor(Math.random() * wordBank.length)];
  guessedLetters = new Set();
  mistakes = 0;
  gameOver = false;

  questionElement.textContent = currentEntry.question;
  messageElement.textContent = 'Амжилт хүсье! Үсгээ сонгоорой.';
  messageElement.className = 'message';

  renderWord();
  renderKeyboard();
  updateLives();
  updateDrawing();
}

function renderWord() {
  wordElement.replaceChildren();

  for (const letter of currentEntry.answer) {
    const slot = document.createElement('span');
    slot.className = 'letter-slot';
    slot.textContent = guessedLetters.has(letter) ? letter : '_';
    wordElement.appendChild(slot);
  }
}

function renderKeyboard() {
  keyboardElement.replaceChildren();

  ALPHABET.forEach(letter => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'key';
    button.textContent = letter;
    button.disabled = guessedLetters.has(letter) || gameOver;
    button.setAttribute('aria-label', `${letter} үсэг`);

    if (guessedLetters.has(letter)) {
      button.classList.add(currentEntry.answer.includes(letter) ? 'correct' : 'wrong');
    }

    button.addEventListener('click', () => guessLetter(letter));
    keyboardElement.appendChild(button);
  });
}

function guessLetter(letter) {
  // Сонгосон үсэг эсвэл дууссан тоглоомд дахин үйлдэл хийхгүй.
  if (gameOver || guessedLetters.has(letter)) return;

  guessedLetters.add(letter);

  if (currentEntry.answer.includes(letter)) {
    messageElement.textContent = `Зөв байна! "${letter}" үсэг байна.`;
    messageElement.className = 'message success';
  } else {
    mistakes += 1;
    messageElement.textContent = `Буруу байна. "${letter}" үсэг алга.`;
    messageElement.className = 'message error';
  }

  renderWord();
  renderKeyboard();
  updateLives();
  updateDrawing();
  checkGameStatus();
}

function updateLives() {
  livesElement.textContent = MAX_MISTAKES - mistakes;
}

function updateDrawing() {
  // Шаардлагын дагуу таван алдаанд дүрс бүрэн зурагдана.
  // Дүрсэнд 6 хэсэг байгаа тул тав дахь алдаанд толгой болон биеийн
  // хэсгүүдийн сүүлийн хоёрыг хамтад нь харуулна.
  const visibleCount = mistakes === MAX_MISTAKES ? 6 : mistakes;
  bodyParts.forEach((part, index) => {
    part.classList.toggle('visible', index < visibleCount);
  });
}

function checkGameStatus() {
  const won = [...currentEntry.answer].every(letter => guessedLetters.has(letter));

  if (won) {
    endGame(true);
  } else if (mistakes >= MAX_MISTAKES) {
    endGame(false);
  }
}

function endGame(won) {
  gameOver = true;
  renderKeyboard();

  if (won) {
    messageElement.textContent = '🎉 Та хожлоо! Маш сайн!';
    messageElement.className = 'message success';
  } else {
    messageElement.textContent = `Та хожигдлоо! Зөв хариулт: ${currentEntry.answer}`;
    messageElement.className = 'message error';

    // Хожигдсон үед нуугдсан үгийг бүтнээр нь харуулна.
    wordElement.querySelectorAll('.letter-slot').forEach((slot, index) => {
      slot.textContent = currentEntry.answer[index];
    });
  }
}

restartButton.addEventListener('click', startGame);

// Хуудсыг нээхэд тоглоом автоматаар эхэлнэ.
startGame();
