// ── Meow sound clip ───────────────────────────────────────────────
const meowAudio = new Audio('meow.mp3');
meowAudio.loop = true;

function startMeowing() {
  meowAudio.currentTime = 0;
  meowAudio.play();
}

function stopMeowing() {
  meowAudio.pause();
  meowAudio.currentTime = 0;
}

// Press "4" to stop the meowing
document.addEventListener('keydown', (e) => {
  if (e.key === '4') stopMeowing();
});

// ── Floating emoji background ──────────────────────────────────────
(function () {
  const bg = document.getElementById('emoji-bg');
  const others = ['😆','😂','🤣','😸','🐾','😄','🤪','😝','😜','🐶','🐱'];

  // Regular floating emojis (no 😹 here)
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('span');
    el.className = 'float-emoji';
    el.textContent = others[Math.floor(Math.random() * others.length)];
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      font-size: ${1 + Math.random() * 2.2}rem;
      animation-duration: ${8 + Math.random() * 18}s;
      animation-delay: ${-Math.random() * 25}s;
    `;
    bg.appendChild(el);
  }

  // 😹 emojis: fixed position, always visible, blinking, clickable
  const spots = [
    { top: '18%',  left: '4%'  },
    { top: '55%',  left: '6%'  },
    { top: '80%',  left: '30%' },
    { top: '20%',  right: '5%' },
    { top: '65%',  right: '4%' },
  ];

  spots.forEach(pos => {
    const el = document.createElement('span');
    el.className = 'meow-emoji';
    el.textContent = '😹';
    el.title = 'Click me! Press 4 to stop.';
    Object.assign(el.style, pos);
    el.addEventListener('click', startMeowing);
    document.body.appendChild(el);
  });
})();

// ── Meme captions ──────────────────────────────────────────────────
const CAPTIONS = {
  cat: [
    { top: 'Me at 3am',             bot: 'looking for snacks 🌙' },
    { top: 'My face when',          bot: 'someone touches my food 😾' },
    { top: 'This is my house now',  bot: 'you just live here 🏠' },
    { top: 'Working from home',     bot: 'my cat is "helping" me type 😸' },
    { top: '5 more minutes',        bot: 'said every cat ever 😴' },
    { top: 'That look when',        bot: 'the treat bag rattles 🎉' },
    { top: 'Mondays be like',       bot: 'nope. going back to bed. 🛏️' },
    { top: 'I was not doing that',  bot: 'you saw nothing 😇' },
    { top: 'Permission to exist?',  bot: 'denied. move. 😼' },
    { top: 'When the homework',     bot: 'can wait just a little longer 📚' },
  ],
  dog: [
    { top: 'Did someone say',       bot: 'W-A-L-K-I-E-S?!? 🎾' },
    { top: 'This is fine',          bot: 'everything is totally fine 🔥' },
    { top: 'When you get home',     bot: 'and your dog greets you 🥳' },
    { top: 'I am a good boy',       bot: 'I deserve ALL the treats 🦴' },
    { top: 'Zoomies o\'clock',      bot: 'no reason. just zooming. 💨' },
    { top: 'The suspect',           bot: 'claims he did nothing wrong 🐶' },
    { top: 'Ball?',                 bot: 'BALL!!! BALL!!! BALL!!! 🏈' },
    { top: 'My face when',          bot: 'someone opens the fridge 🧀' },
    { top: 'I help',                bot: 'you\'re welcome 🐾' },
    { top: 'Waiting for dad',       bot: 'for exactly 47 years 😭' },
  ],
};

// ── Helpers ────────────────────────────────────────────────────────
let turnIndex = 0;

function nextCategory() {
  const cat = turnIndex % 2 === 0 ? 'cat' : 'dog';
  turnIndex++;
  return cat;
}

function getCaption(category) {
  const list = CAPTIONS[category];
  return list[Math.floor(Math.random() * list.length)];
}

// ── Fetch GIF URLs ─────────────────────────────────────────────────
async function getCatGif() {
  return `https://cataas.com/cat/gif?t=${Date.now()}`;
}

async function getDogGif() {
  try {
    const r = await fetch('https://api.thedogapi.com/v1/images/search?mime_types=gif&limit=1');
    const d = await r.json();
    return d[0]?.url ?? null;
  } catch { return null; }
}

async function fetchMedia(category) {
  return category === 'cat' ? getCatGif() : getDogGif();
}

// ── Build a card ──────────────────────────────────────────────────
async function buildCard() {
  const category = nextCategory();
  const cap  = getCaption(category);
  const icon = category === 'cat' ? '😸' : '🐶';

  const card = document.createElement('div');
  card.className = 'meme-card';

  const inner = document.createElement('div');
  inner.className = 'card-inner';

  const badge = document.createElement('div');
  badge.className = 'badge';
  badge.textContent = `${icon} ${category.toUpperCase()} GIF`;
  inner.appendChild(badge);

  const topEl = document.createElement('div');
  topEl.className = 'caption-top';
  topEl.textContent = cap.top;
  inner.appendChild(topEl);

  const wrap = document.createElement('div');
  wrap.className = 'media-wrap';
  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  wrap.appendChild(spinner);
  inner.appendChild(wrap);

  const botEl = document.createElement('div');
  botEl.className = 'caption-bot';
  botEl.textContent = cap.bot;
  inner.appendChild(botEl);

  card.appendChild(inner);

  const hint = document.createElement('div');
  hint.className = 'scroll-hint';
  hint.textContent = '▼';
  card.appendChild(hint);

  // Fetch image asynchronously
  const url = await fetchMedia(category);
  spinner.remove();

  if (url) {
    const img = document.createElement('img');
    img.alt = `Funny ${category} GIF`;
    img.loading = 'lazy';
    img.src = url;
    img.onerror = () => img.replaceWith(makeError(icon));
    wrap.appendChild(img);
  } else {
    wrap.appendChild(makeError(icon));
  }

  return card;
}

function makeError(icon) {
  const d = document.createElement('div');
  d.className = 'error-state';
  d.innerHTML = `<div style="font-size:4rem">${icon}</div>
    <p style="margin-top:10px">Couldn't load GIF — scroll for the next one!</p>`;
  return d;
}

// ── Feed management ───────────────────────────────────────────────
let busy = false;
const feed = document.getElementById('feed');

async function addCard() {
  if (busy) return;
  busy = true;
  const card = await buildCard();
  feed.appendChild(card);
  lazyObserver.observe(card);
  busy = false;
}

// Load the next card when the user reaches the last one
const lazyObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const cards = feed.querySelectorAll('.meme-card');
    if (e.target === cards[cards.length - 1]) addCard();
  });
}, { threshold: 0.4 });

// Seed 3 cards on load
(async () => {
  await addCard();
  await addCard();
  await addCard();
})();
