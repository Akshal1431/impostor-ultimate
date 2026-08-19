// ============================================================
// IMPOSTOR — APP LOGIC
// Vanilla JS, no framework, no build step, fully offline.
// ============================================================

const STORAGE_KEY = "impostor:settings";
const HISTORY_KEY = "impostor:history";
const HISTORY_LIMIT = 40; // how many recent single words to avoid repeating
const PAIR_HISTORY_LIMIT = 20;

const root = document.getElementById("app");

// ---------- Persisted settings ----------
function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw);
    return { ...defaultSettings(), ...parsed };
  } catch {
    return defaultSettings();
  }
}

function defaultSettings() {
  return {
    players: 6,
    mode: "classic", // "classic" | "different"
    hints: true,
    topics: [...CATEGORY_ORDER] // all selected by default
  };
}

function saveSettings(s) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        players: s.players,
        mode: s.mode,
        hints: s.hints,
        topics: s.topics
      })
    );
  } catch {
    /* localStorage unavailable — silently continue in-memory only */
  }
}

// ---------- Recent word history (avoid repeats) ----------
function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return { words: [], pairs: [] };
    const parsed = JSON.parse(raw);
    return { words: parsed.words || [], pairs: parsed.pairs || [] };
  } catch {
    return { words: [], pairs: [] };
  }
}

function saveHistory(h) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
  } catch {
    /* ignore */
  }
}

// ---------- Word / pair selection ----------
function buildWordPool(selectedTopics) {
  // Returns [{word, category}]
  const pool = [];
  const topics = selectedTopics.length ? selectedTopics : CATEGORY_ORDER;
  for (const topic of topics) {
    const words = CATEGORIES[topic] || [];
    for (const w of words) pool.push({ word: w, category: topic });
  }
  return pool;
}

function pickWord(selectedTopics) {
  const pool = buildWordPool(selectedTopics);
  const history = loadHistory();
  let candidates = pool.filter((p) => !history.words.includes(p.word));

  // Graceful reset if the pool is too small / exhausted
  if (candidates.length === 0) {
    candidates = pool;
    history.words = [];
  }

  const choice = candidates[Math.floor(Math.random() * candidates.length)];

  history.words.push(choice.word);
  if (history.words.length > HISTORY_LIMIT) {
    history.words = history.words.slice(-HISTORY_LIMIT);
  }
  saveHistory(history);

  return choice; // {word, category}
}

function pickPair(selectedTopics) {
  const topics = selectedTopics.length ? selectedTopics : CATEGORY_ORDER;
  const topicSet = new Set(topics);
  let pool = WORD_PAIRS.filter((p) => topicSet.has(p.category));

  const history = loadHistory();
  let candidates = pool.filter((p) => !history.pairs.includes(p.word1));

  if (candidates.length === 0) {
    // Not enough related pairs in the selected topics — widen to the full pair list.
    candidates = WORD_PAIRS.filter((p) => !history.pairs.includes(p.word1));
    if (candidates.length === 0) {
      candidates = WORD_PAIRS;
      history.pairs = [];
    }
  }

  const choice = candidates[Math.floor(Math.random() * candidates.length)];

  history.pairs.push(choice.word1);
  if (history.pairs.length > PAIR_HISTORY_LIMIT) {
    history.pairs = history.pairs.slice(-PAIR_HISTORY_LIMIT);
  }
  saveHistory(history);

  return choice; // {word1, word2, category}
}

const HINT_PHRASES = {
  animals: "An animal.",
  food: "Something you can eat.",
  places: "A place.",
  objects: "An everyday object.",
  sports: "A sport.",
  technology: "A piece of technology.",
  vehicles: "A way to travel.",
  nature: "Something found in nature.",
  school: "Something related to school.",
  entertainment: "A form of entertainment.",
  professions: "A job someone does.",
  household: "Something found at home.",
  clothing: "Something you can wear.",
  music: "Something musical.",
  hobbies: "Something people do for fun.",
  random: "Think broadly — it could be anything."
};

// ---------- Game setup ----------
function buildGame(settings) {
  const impostorIndex = Math.floor(Math.random() * settings.players);

  if (settings.mode === "different") {
    const pair = pickPair(settings.topics);
    // Randomly decide which word the majority gets, for variety.
    const majorityWord = Math.random() < 0.5 ? pair.word1 : pair.word2;
    const minorityWord = majorityWord === pair.word1 ? pair.word2 : pair.word1;
    return {
      mode: "different",
      impostorIndex,
      majorityWord,
      minorityWord,
      category: pair.category
    };
  }

  const choice = pickWord(settings.topics);
  const hintText = HINT_PHRASES[choice.category] || HINT_PHRASES.random;
  return {
    mode: "classic",
    impostorIndex,
    secretWord: choice.word,
    category: choice.category,
    hint: hintText,
    hintsEnabled: settings.hints
  };
}

// ---------- App state ----------
let state = {
  screen: "home", // home | topics | reveal | confirm | finalReveal | result
  settings: loadSettings(),
  currentPlayerIndex: 0,
  cardRevealed: false,
  locked: false, // prevents double-tap during transitions
  game: null,
  // scratch state for the topics sheet (edited copy, committed on DONE)
  topicsDraft: null
};

function setState(patch) {
  state = { ...state, ...patch };
  render();
}

// ---------- Rendering ----------
function render() {
  let html = "";
  switch (state.screen) {
    case "home":
      html = renderHome();
      break;
    case "topics":
      html = renderHome() + renderTopicsSheet();
      break;
    case "reveal":
      html = renderReveal();
      break;
    case "confirm":
      html = renderConfirm();
      break;
    case "finalReveal":
      html = renderFinalReveal();
      break;
    case "result":
      html = renderResult();
      break;
  }
  root.innerHTML = html;
  attachHandlers();
}

function topicsSummary(settings) {
  const total = CATEGORY_ORDER.length;
  const n = settings.topics.length;
  if (n === total) return "All topics";
  if (n === 0) return "None selected";
  if (n === 1) return CATEGORY_LABELS[settings.topics[0]];
  return `${n} topics selected`;
}

function renderHome() {
  const s = state.settings;
  return `
    <div class="screen home-screen">
      <div class="home-top">
        <h1 class="logo"><img src="./logo.png" alt="Impostor" /></h1>
        <p class="subtitle">Who is the fake?</p>
      </div>

      <div class="setup-card">
        <div class="setting-row">
          <span class="setting-label">Players</span>
          <div class="stepper">
            <button class="stepper-btn" data-action="dec-players" aria-label="Decrease players" ${s.players <= 3 ? "disabled" : ""}>−</button>
            <span class="stepper-value">${s.players}</span>
            <button class="stepper-btn" data-action="inc-players" aria-label="Increase players" ${s.players >= 20 ? "disabled" : ""}>+</button>
          </div>
        </div>

        <div class="setting-row">
          <span class="setting-label">Mode</span>
          <div class="segmented">
            <button class="segment ${s.mode === "classic" ? "active" : ""}" data-action="mode-classic">Classic</button>
            <button class="segment ${s.mode === "different" ? "active" : ""}" data-action="mode-different">Different Word</button>
          </div>
        </div>

        <div class="setting-row ${s.mode === "different" ? "disabled-row" : ""}">
          <span class="setting-label">Impostor hint</span>
          <button class="toggle ${s.hints && s.mode === "classic" ? "on" : ""}" data-action="toggle-hints" ${s.mode === "different" ? "disabled" : ""} aria-label="Toggle impostor hint">
            <span class="toggle-knob"></span>
          </button>
        </div>

        <button class="setting-row link-row" data-action="open-topics">
          <span class="setting-label">Topics</span>
          <span class="setting-value">${topicsSummary(s)} <span class="chevron">›</span></span>
        </button>
      </div>

      <div class="home-spacer"></div>

      <div class="home-actions">
        <button class="play-btn" data-action="play">Play</button>
        <p class="pass-note">Pass the phone once everyone's ready.</p>
      </div>
    </div>
  `;
}

function renderTopicsSheet() {
  const draft = state.topicsDraft || state.settings.topics;
  const allSelected = draft.length === CATEGORY_ORDER.length;
  const pills = CATEGORY_ORDER.map((key) => {
    const selected = draft.includes(key);
    return `<button class="topic-pill ${selected ? "selected" : ""}" data-action="toggle-topic" data-topic="${key}">
      <span class="topic-check">${selected ? "✓" : ""}</span>${CATEGORY_LABELS[key]}
    </button>`;
  }).join("");

  return `
    <div class="sheet-backdrop" data-action="close-topics">
      <div class="sheet" data-stop="1">
        <div class="sheet-handle"></div>
        <h2 class="sheet-title">Topics</h2>
        <p class="sheet-subtitle">Select the categories you want in this game.</p>
        <div class="sheet-actions">
          <button class="text-btn" data-action="select-all-topics">Select all</button>
          <button class="text-btn" data-action="clear-all-topics">Clear all</button>
        </div>
        <div class="topic-grid">${pills}</div>
        ${draft.length === 0 ? '<p class="sheet-warning">Pick at least one topic.</p>' : ""}
        <button class="done-btn" data-action="done-topics" ${draft.length === 0 ? "disabled" : ""}>Done</button>
      </div>
    </div>
  `;
}

function renderReveal() {
  const { currentPlayerIndex, cardRevealed, game, settings } = state;
  const playerNum = currentPlayerIndex + 1;
  const isImpostor = currentPlayerIndex === game.impostorIndex;
  const total = settings.players;

  const frontContent = `
    <div class="card-face card-front">
      <span class="player-tag">Player ${playerNum}</span>
      <span class="tap-instruction">Tap to reveal</span>
    </div>
  `;

  let backContent = "";
  if (isImpostor && game.mode === "classic") {
    const showHint = game.hintsEnabled;
    backContent = `
      <div class="card-face card-back impostor">
        <span class="reveal-eyebrow">You are the</span>
        <span class="reveal-word impostor-word">IMPOSTOR</span>
        ${showHint ? `<div class="hint-block"><span class="hint-label">Hint</span><span class="hint-text">${game.hint}</span></div>` : ""}
        <span class="tap-instruction">Tap to hide</span>
      </div>
    `;
  } else {
    // In DIFFERENT WORD mode, the odd player must see their DIFFERENT WORD,
    // not an explicit "IMPOSTOR" label. This preserves the secret role.
    const word = game.mode === "different"
      ? (isImpostor ? game.minorityWord : game.majorityWord)
      : game.secretWord;
    backContent = `
      <div class="card-face card-back">
        <span class="reveal-eyebrow">Your word</span>
        <span class="reveal-word">${word}</span>
        <span class="tap-instruction">Tap to hide</span>
      </div>
    `;
  }

  const progressPct = Math.round((currentPlayerIndex / total) * 100);

  return `
    <div class="screen reveal-screen">
      <div class="progress-wrap">
        <span class="progress-label">Player ${playerNum} of ${total}</span>
        <div class="progress-bar"><div class="progress-fill" style="width:${progressPct}%"></div></div>
      </div>

      <p class="pass-instruction">${cardRevealed ? `Only Player ${playerNum} should look.` : `Pass the phone to Player ${playerNum}.`}</p>

      <div class="card-stage">
        <button class="reveal-card ${cardRevealed ? "flipped" : ""}" data-action="tap-card" aria-label="Reveal card">
          <div class="card-inner">
            ${frontContent}
            ${backContent}
          </div>
        </button>
      </div>

      <div class="stage-spacer"></div>
    </div>
  `;
}

function renderConfirm() {
  return `
    <div class="screen confirm-screen">
      <div class="confirm-content">
        <span class="confirm-check">✓</span>
        <h2 class="confirm-title">Everyone has their word</h2>
        <p class="confirm-subtitle">Discuss, ask questions, and try to figure out who the impostor is. When you're ready...</p>
        <button class="reveal-impostor-btn" data-action="reveal-impostor">Reveal Impostor</button>
      </div>
    </div>
  `;
}

function renderFinalReveal() {
  const { game } = state;
  return `
    <div class="screen final-reveal-screen">
      <div class="final-reveal-content">
        <span class="reveal-eyebrow">The impostor was...</span>
        <span class="impostor-number">Player ${game.impostorIndex + 1}</span>
      </div>
    </div>
  `;
}

function renderResult() {
  const { game, settings } = state;
  let wordsBlock = "";
  if (game.mode === "different") {
    wordsBlock = `
      <div class="result-words">
        <div class="result-word-block">
          <span class="result-word-label">Most players had</span>
          <span class="result-word-value">${game.majorityWord}</span>
        </div>
        <div class="result-word-block accent">
          <span class="result-word-label">Player ${game.impostorIndex + 1} had</span>
          <span class="result-word-value">${game.minorityWord}</span>
        </div>
      </div>
    `;
  } else {
    wordsBlock = `
      <div class="result-words">
        <div class="result-word-block">
          <span class="result-word-label">Secret word</span>
          <span class="result-word-value">${game.secretWord}</span>
        </div>
      </div>
    `;
  }

  return `
    <div class="screen result-screen">
      <div class="result-content">
        <span class="result-eyebrow">Impostor</span>
        <span class="impostor-number result-impostor">Player ${game.impostorIndex + 1}</span>
        ${wordsBlock}
      </div>
      <div class="result-actions">
        <button class="play-btn" data-action="play-again">Play Again</button>
        <button class="ghost-btn" data-action="go-home">Home</button>
      </div>
    </div>
  `;
}

// ---------- Event handling ----------
function attachHandlers() {
  root.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", onAction);
  });
  const backdrop = root.querySelector(".sheet-backdrop");
  if (backdrop) {
    const sheet = backdrop.querySelector(".sheet");
    sheet.addEventListener("click", (e) => e.stopPropagation());
  }
}

function onAction(e) {
  const action = e.currentTarget.dataset.action;
  switch (action) {
    case "dec-players":
      updatePlayers(-1);
      break;
    case "inc-players":
      updatePlayers(1);
      break;
    case "mode-classic":
      setSettings({ mode: "classic" });
      break;
    case "mode-different":
      setSettings({ mode: "different" });
      break;
    case "toggle-hints":
      if (state.settings.mode === "classic") {
        setSettings({ hints: !state.settings.hints });
      }
      break;
    case "open-topics":
      setState({ screen: "topics", topicsDraft: [...state.settings.topics] });
      break;
    case "close-topics":
    case "done-topics":
      if (state.topicsDraft.length > 0) {
        setSettings({ topics: state.topicsDraft });
      }
      setState({ screen: "home", topicsDraft: null });
      break;
    case "toggle-topic": {
      const topic = e.currentTarget.dataset.topic;
      const draft = state.topicsDraft.includes(topic)
        ? state.topicsDraft.filter((t) => t !== topic)
        : [...state.topicsDraft, topic];
      setState({ topicsDraft: draft });
      break;
    }
    case "select-all-topics":
      setState({ topicsDraft: [...CATEGORY_ORDER] });
      break;
    case "clear-all-topics":
      setState({ topicsDraft: [] });
      break;
    case "play":
      startGame();
      break;
    case "tap-card":
      handleCardTap();
      break;
    case "reveal-impostor":
      setState({ screen: "finalReveal" });
      setTimeout(() => setState({ screen: "result" }), 1600);
      break;
    case "play-again":
      startGame();
      break;
    case "go-home":
      setState({ screen: "home", game: null, currentPlayerIndex: 0, cardRevealed: false });
      break;
  }
}

function updatePlayers(delta) {
  const next = Math.min(20, Math.max(3, state.settings.players + delta));
  setSettings({ players: next });
}

function setSettings(patch) {
  const next = { ...state.settings, ...patch };
  saveSettings(next);
  setState({ settings: next });
}

function startGame() {
  const game = buildGame(state.settings);
  setState({
    screen: "reveal",
    game,
    currentPlayerIndex: 0,
    cardRevealed: false,
    locked: false
  });
}

const FLIP_DURATION = 420;

function handleCardTap() {
  if (state.locked) return;

  // Flip the EXISTING card element directly instead of going through
  // setState()/render(). A full re-render replaces the button with a brand
  // new DOM node that already has (or lacks) the "flipped" class the instant
  // it's created — the browser has nothing to transition from, so the card
  // just snaps to its new state instead of animating. Toggling the class on
  // the node that's already on screen lets the CSS transition actually run.
  const cardEl = root.querySelector(".reveal-card");
  const instructionEl = root.querySelector(".pass-instruction");
  const playerNum = state.currentPlayerIndex + 1;

  if (!state.cardRevealed) {
    state = { ...state, cardRevealed: true, locked: true };
    if (cardEl) cardEl.classList.add("flipped");
    if (instructionEl) instructionEl.textContent = `Only Player ${playerNum} should look.`;
    setTimeout(() => {
      state = { ...state, locked: false };
    }, FLIP_DURATION);
    return;
  }

  // Hiding the card — lock immediately so the outgoing word can't linger,
  // then advance to next player or move to confirmation once the flip-back
  // animation has actually finished playing.
  state = { ...state, locked: true, cardRevealed: false };
  if (cardEl) cardEl.classList.remove("flipped");
  setTimeout(() => {
    const nextIndex = state.currentPlayerIndex + 1;
    if (nextIndex >= state.settings.players) {
      setState({ screen: "confirm", locked: false });
    } else {
      setState({ currentPlayerIndex: nextIndex, locked: false });
    }
  }, FLIP_DURATION);
}

// ---------- Init ----------
render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* offline caching is a bonus, not required for the game to work */
    });
  });
}
