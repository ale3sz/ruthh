// Motor principal de Atlas Interactivo — Juego de Geografía
(function () {
  const STORAGE_KEY = "atlas_geo_ar_v1";

  const MODE_LABELS = {
    "arg-map": "Ubicar Provincias",
    "arg-capitals": "Capitales de Argentina",
    "world-geo": "Continentes y Océanos",
    "world-lines": "Líneas Imaginarias",
    "trivia": "Trivia Relámpago",
    "exam": "Simulacro de Examen",
    "review": "Repasar mis Errores",
  };

  const DIFF_CONFIG = {
    facil: { label: "Fácil", timer: 0, mult: 1.0, count: 10, examCount: 12, showHints: true, showLabels: true, typeCapitals: false },
    medio: { label: "Medio", timer: 20, mult: 1.25, count: 12, examCount: 15, showHints: true, showLabels: false, typeCapitals: false },
    dificil: { label: "Difícil", timer: 12, mult: 1.6, count: 15, examCount: 18, showHints: false, showLabels: false, typeCapitals: true },
  };

  // --- PERSISTENCE ---
  function loadProgress() {
    const fallback = {
      sound: true,
      bestByMode: {},
      history: [],
      weakItems: [], // array of { key, label, topic, misses }
      topicStats: {
        provincias: { ok: 0, total: 0 },
        capitales: { ok: 0, total: 0 },
        continentes: { ok: 0, total: 0 },
        oceanos: { ok: 0, total: 0 },
        lineas: { ok: 0, total: 0 },
        trivia: { ok: 0, total: 0 },
      },
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        ...fallback,
        ...parsed,
        topicStats: { ...fallback.topicStats, ...(parsed.topicStats || {}) },
      };
    } catch {
      return fallback;
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {}
  }

  let progress = loadProgress();
  let selectedDiff = "facil";

  // Active game state
  let game = null;
  let timerInterval = null;
  let currentMapHandle = null;

  // --- AUDIO (Web Audio API — zero external assets) ---
  let audioCtx = null;
  function playTone(type) {
    if (!progress.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "ok") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === "wrong") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(165, now + 0.2);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "finish") {
        osc.type = "triangle";
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        });
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
      }
    } catch {}
  }

  // --- HELPERS ---
  const $ = (id) => document.getElementById(id);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function switchView(viewId) {
    clearTimer();
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    $(viewId).classList.add("active");

    document.querySelectorAll(".topbar-actions .btn-ghost").forEach((b) => b.classList.remove("active-nav"));
    if (viewId === "view-home") $("btn-nav-home").classList.add("active-nav");
    if (viewId === "view-atlas") $("btn-nav-atlas").classList.add("active-nav");
    if (viewId === "view-progress") $("btn-nav-progress").classList.add("active-nav");

    // Sync mobile bottom nav and hide it during active gameplay
    const mbNav = $("mobile-bottom-nav");
    if (mbNav) {
      mbNav.classList.toggle("hidden", viewId === "view-game");
      mbNav.querySelectorAll(".mb-tab").forEach((t) => {
        const match =
          (t.dataset.nav === "home" && (viewId === "view-home" || viewId === "view-summary")) ||
          (t.dataset.nav === "atlas" && viewId === "view-atlas") ||
          (t.dataset.nav === "progress" && viewId === "view-progress");
        t.classList.toggle("active", match);
      });
    }

    document.body.classList.toggle("in-game", viewId === "view-game");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // --- QUESTION BUILDERS ---
  function makeArgMapQuestion(prov) {
    return {
      key: `arg-prov:${prov.id}`,
      topicKey: "provincias",
      type: "map-arg",
      targetId: prov.id,
      kicker: "MAPA DE ARGENTINA · UBICACIÓN",
      prompt: `Señalá en el mapa: ${prov.name}`,
      sub: "Hacé clic sobre la provincia correcta en el mapa.",
      hint: `Región: ${prov.region}. Limita con: ${prov.neighbors}.`,
      correctLabel: prov.name,
      explanation: `${prov.name} tiene como capital a ${prov.capital}. ${prov.tip}`,
      meta: prov,
    };
  }

  function makeArgCapitalQuestion(prov, forceType = false) {
    const distractors = shuffle(window.GEO_DATA.provinces.filter((p) => p.id !== prov.id && p.capital !== prov.capital))
      .slice(0, 3)
      .map((p) => p.capital);
    const options = shuffle([prov.capital, ...distractors]);

    return {
      key: `arg-cap:${prov.id}`,
      topicKey: "capitales",
      type: forceType ? "cap-type" : "cap-mc",
      targetId: prov.id,
      kicker: "ARGENTINA · CAPITALES",
      prompt: `¿Cuál es la capital de ${prov.name}?`,
      sub: "Mirá la provincia resaltada en amarillo en el mapa.",
      hint: `Región ${prov.region}. Empieza con la letra "${prov.capital[0]}".`,
      options,
      correctAnswer: prov.capital,
      accepted: prov.accepted,
      correctLabel: `${prov.name} → ${prov.capital}`,
      explanation: `La capital de ${prov.name} es ${prov.capital}. ${prov.tip}`,
      meta: prov,
    };
  }

  function makeWorldContinentQuestion(cont) {
    return {
      key: `world-cont:${cont.id}`,
      topicKey: "continentes",
      type: "map-world-cont",
      targetId: cont.id,
      kicker: "PLANISFERIO · CONTINENTES",
      prompt: `Señalá el continente: ${cont.name}`,
      sub: "Hacé clic sobre el continente correcto en el planisferio.",
      hint: `Hemisferios: ${cont.hemispheres}.`,
      correctLabel: cont.name,
      explanation: `${cont.name}: ${cont.tip}`,
      meta: cont,
    };
  }

  function makeWorldOceanQuestion(ocean) {
    return {
      key: `world-ocean:${ocean.id}`,
      topicKey: "oceanos",
      type: "map-world-ocean",
      targetId: ocean.id,
      kicker: "PLANISFERIO · OCÉANOS",
      prompt: `Señalá el océano: ${ocean.name}`,
      sub: "Hacé clic en la zona de agua que corresponde a este océano.",
      hint: ocean.tip.split(".")[0] + ".",
      correctLabel: ocean.name,
      explanation: `${ocean.name}: ${ocean.tip}`,
      meta: ocean,
    };
  }

  function makeWorldLineQuestion(line) {
    return {
      key: `world-line:${line.id}`,
      topicKey: "lineas",
      type: "map-world-line",
      targetId: line.id,
      kicker: "PLANISFERIO · LÍNEAS IMAGINARIAS",
      prompt: `Señalá en el mapa: ${line.name}`,
      sub: "Hacé clic directamente sobre la línea punteada o continua correcta.",
      hint: `Es un ${line.kind.toLowerCase()} ubicado a ${line.degrees}.`,
      correctLabel: `${line.name} (${line.degrees})`,
      explanation: `${line.name} (${line.degrees}): ${line.tip}`,
      meta: line,
    };
  }

  function makeTriviaQuestion(item) {
    const correctText = item.options[item.answer];
    const shuffledOpts = shuffle(item.options);
    return {
      key: `trivia:${item.id}`,
      topicKey: "trivia",
      type: "trivia-mc",
      kicker: `TRIVIA · ${item.topic.toUpperCase()}`,
      prompt: item.q,
      sub: "Elegí la respuesta correcta.",
      hint: `Tema: ${item.topic}. Pensá bien antes de elegir.`,
      options: shuffledOpts,
      correctAnswer: correctText,
      correctLabel: correctText,
      explanation: item.explanation,
      meta: item,
    };
  }

  function questionFromKey(key, typeCapitals) {
    const [prefix, id] = key.split(":");
    if (prefix === "arg-prov") {
      const p = window.GEO_DATA.provinces.find((x) => x.id === id);
      return p ? makeArgMapQuestion(p) : null;
    }
    if (prefix === "arg-cap") {
      const p = window.GEO_DATA.provinces.find((x) => x.id === id);
      return p ? makeArgCapitalQuestion(p, typeCapitals) : null;
    }
    if (prefix === "world-cont") {
      const c = window.GEO_DATA.continents.find((x) => x.id === id);
      return c ? makeWorldContinentQuestion(c) : null;
    }
    if (prefix === "world-ocean") {
      const o = window.GEO_DATA.oceans.find((x) => x.id === id);
      return o ? makeWorldOceanQuestion(o) : null;
    }
    if (prefix === "world-line") {
      const l = window.GEO_DATA.imaginaryLines.find((x) => x.id === id);
      return l ? makeWorldLineQuestion(l) : null;
    }
    if (prefix === "trivia") {
      const t = window.GEO_DATA.trivia.find((x) => x.id === id);
      return t ? makeTriviaQuestion(t) : null;
    }
    return null;
  }

  function buildQuestions(mode, diffKey) {
    const cfg = DIFF_CONFIG[diffKey];
    const D = window.GEO_DATA;

    if (mode === "arg-map") {
      return shuffle(D.provinces).slice(0, cfg.count).map(makeArgMapQuestion);
    }
    if (mode === "arg-capitals") {
      // Prioritize tricky capitals (different from province name) in Medio/Difícil
      const pool = shuffle(D.provinces).slice(0, cfg.count);
      return pool.map((p) => makeArgCapitalQuestion(p, cfg.typeCapitals));
    }
    if (mode === "world-geo") {
      const all = [
        ...D.continents.map(makeWorldContinentQuestion),
        ...D.oceans.map(makeWorldOceanQuestion),
      ];
      return shuffle(all);
    }
    if (mode === "world-lines") {
      const mapQs = shuffle(D.imaginaryLines).map(makeWorldLineQuestion);
      const lineTrivia = shuffle(D.trivia.filter((t) => t.topic === "Líneas Imaginarias"))
        .slice(0, Math.min(4, cfg.count - mapQs.length))
        .map(makeTriviaQuestion);
      return shuffle([...mapQs, ...lineTrivia]);
    }
    if (mode === "trivia") {
      return shuffle(D.trivia).slice(0, Math.min(cfg.count, D.trivia.length)).map(makeTriviaQuestion);
    }
    if (mode === "exam") {
      const qArg = shuffle(D.provinces).slice(0, 4).map(makeArgMapQuestion);
      const qCap = shuffle(D.provinces).slice(0, 4).map((p) => makeArgCapitalQuestion(p, cfg.typeCapitals));
      const qCont = shuffle(D.continents).slice(0, 2).map(makeWorldContinentQuestion);
      const qOcean = shuffle(D.oceans).slice(0, 2).map(makeWorldOceanQuestion);
      const qLines = shuffle(D.imaginaryLines).slice(0, 3).map(makeWorldLineQuestion);
      const qTriv = shuffle(D.trivia).slice(0, 3).map(makeTriviaQuestion);
      return shuffle([...qArg, ...qCap, ...qCont, ...qOcean, ...qLines, ...qTriv]).slice(0, cfg.examCount);
    }
    if (mode === "review") {
      const qs = progress.weakItems
        .map((w) => questionFromKey(w.key, cfg.typeCapitals))
        .filter(Boolean);
      return shuffle(qs).slice(0, 15);
    }
    return [];
  }

  // --- START GAME ---
  function startGame(mode) {
    if (mode === "review" && progress.weakItems.length === 0) return;
    const cfg = DIFF_CONFIG[selectedDiff];
    const questions = buildQuestions(mode, selectedDiff);
    if (!questions.length) return;

    game = {
      mode,
      diff: selectedDiff,
      cfg,
      questions,
      index: 0,
      score: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      answered: false,
      hintUsed: false,
      timeLeft: cfg.timer,
      mistakes: [],
    };

    $("hud-mode-label").textContent = MODE_LABELS[mode];
    $("hud-diff-label").textContent = cfg.label;
    $("hud-timer-box").classList.toggle("hidden", cfg.timer === 0);

    switchView("view-game");
    renderCurrentQuestion();
  }

  function clearTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer() {
    clearTimer();
    const tBox = $("hud-timer-box");
    tBox.classList.remove("timer-urgent");
    if (game.cfg.timer === 0) {
      $("hud-timer").textContent = "∞";
      return;
    }
    game.timeLeft = game.cfg.timer;
    $("hud-timer").textContent = `${game.timeLeft}s`;
    timerInterval = setInterval(() => {
      if (game.answered) {
        clearTimer();
        return;
      }
      game.timeLeft -= 1;
      $("hud-timer").textContent = `${game.timeLeft}s`;
      if (game.timeLeft <= 5) tBox.classList.add("timer-urgent");
      if (game.timeLeft <= 0) {
        clearTimer();
        handleAnswer({ isTimeout: true });
      }
    }, 1000);
  }

  function updateHud() {
    const total = game.questions.length;
    $("hud-question-num").textContent = `${game.index + 1} / ${total}`;
    $("hud-progress-fill").style.width = `${(game.index / total) * 100}%`;
    $("hud-score").textContent = game.score;
    $("hud-streak").textContent = game.streak;
  }

  function renderCurrentQuestion() {
    const q = game.questions[game.index];
    game.answered = false;
    game.hintUsed = false;
    currentMapHandle = null;

    updateHud();
    $("feedback-card").classList.add("hidden");
    $("feedback-card").classList.remove("is-correct", "is-wrong");

    $("prompt-kicker").textContent = q.kicker;
    $("prompt-text").textContent = q.prompt;
    $("prompt-sub").textContent = q.sub;

    // Hint button
    const btnHint = $("btn-hint");
    const hintText = $("hint-text");
    hintText.textContent = "";
    hintText.classList.remove("visible");
    btnHint.classList.toggle("hidden", !game.cfg.showHints);
    btnHint.disabled = false;

    const mapViewport = $("game-map-viewport");
    const answerPanel = $("answer-panel");
    answerPanel.innerHTML = "";

    // Render appropriate stage & answer controls
    if (q.type === "map-arg") {
      mapViewport.classList.remove("hidden");
      currentMapHandle = window.MapsUI.renderArgentina(mapViewport, {
        interactive: true,
        showShortLabels: game.cfg.showLabels,
        showTooltips: false,
        onSelect: (clickedId) => {
          if (game.answered) return;
          const clickedMeta = window.GEO_DATA.provinces.find((p) => p.id === clickedId);
          handleAnswer({
            isCorrect: clickedId === q.targetId,
            chosenId: clickedId,
            chosenLabel: clickedMeta ? clickedMeta.name : clickedId,
          });
        },
      });
      answerPanel.innerHTML = `
        <div class="map-instruction-box">
          <div class="big-icon">📍</div>
          <h3>Tocá el mapa de Argentina</h3>
          <p>Hacé clic directamente sobre la provincia correcta. ${game.cfg.showLabels ? "En modo Fácil ves las siglas de ayuda." : "Mapa mudo: sin etiquetas."}</p>
        </div>`;
    } else if (q.type === "cap-mc" || q.type === "cap-type") {
      mapViewport.classList.remove("hidden");
      currentMapHandle = window.MapsUI.renderArgentina(mapViewport, {
        interactive: false,
        showShortLabels: game.cfg.showLabels,
        showTooltips: false,
        highlightId: q.targetId,
      });
      if (q.type === "cap-mc") {
        renderMultipleChoice(answerPanel, q.options, (opt, btn) => {
          handleAnswer({
            isCorrect: opt === q.correctAnswer,
            chosenLabel: opt,
            clickedBtn: btn,
          });
        });
      } else {
        renderCapitalInput(answerPanel, q);
      }
    } else if (q.type === "map-world-cont") {
      mapViewport.classList.remove("hidden");
      currentMapHandle = window.MapsUI.renderWorld(mapViewport, {
        activeLayer: "continents",
        interactive: true,
        showLabels: false,
        showTooltips: false,
        showReferenceLines: game.cfg.showLabels,
        onSelect: (clickedId) => {
          if (game.answered) return;
          const clickedMeta = window.GEO_DATA.continents.find((c) => c.id === clickedId);
          handleAnswer({
            isCorrect: clickedId === q.targetId,
            chosenId: clickedId,
            chosenLabel: clickedMeta ? clickedMeta.name : clickedId,
          });
        },
      });
      answerPanel.innerHTML = `
        <div class="map-instruction-box">
          <div class="big-icon">🌍</div>
          <h3>Tocá el continente</h3>
          <p>Hacé clic sobre el continente pedido en el planisferio (América, Europa, Asia, África, Oceanía o Antártida).</p>
        </div>`;
    } else if (q.type === "map-world-ocean") {
      mapViewport.classList.remove("hidden");
      currentMapHandle = window.MapsUI.renderWorld(mapViewport, {
        activeLayer: "oceans",
        interactive: true,
        showLabels: false,
        showTooltips: false,
        onSelect: (clickedId) => {
          if (game.answered) return;
          const clickedMeta = window.GEO_DATA.oceans.find((o) => o.id === clickedId);
          handleAnswer({
            isCorrect: clickedId === q.targetId,
            chosenId: clickedId,
            chosenLabel: clickedMeta ? clickedMeta.name : clickedId,
          });
        },
      });
      answerPanel.innerHTML = `
        <div class="map-instruction-box">
          <div class="big-icon">🌊</div>
          <h3>Tocá el océano</h3>
          <p>Hacé clic sobre la zona azul correspondiente. Recordá que el Océano Pacífico aparece en ambos bordes del planisferio.</p>
        </div>`;
    } else if (q.type === "map-world-line") {
      mapViewport.classList.remove("hidden");
      currentMapHandle = window.MapsUI.renderWorld(mapViewport, {
        activeLayer: "lines",
        interactive: true,
        showLabels: false,
        showDegreeHints: game.cfg.showLabels,
        showTooltips: false,
        onSelect: (clickedId) => {
          if (game.answered) return;
          const clickedMeta = window.GEO_DATA.imaginaryLines.find((l) => l.id === clickedId);
          handleAnswer({
            isCorrect: clickedId === q.targetId,
            chosenId: clickedId,
            chosenLabel: clickedMeta ? `${clickedMeta.name} (${clickedMeta.degrees})` : clickedId,
          });
        },
      });
      answerPanel.innerHTML = `
        <div class="map-instruction-box">
          <div class="big-icon">🧭</div>
          <h3>Tocá la línea imaginaria</h3>
          <p>Hacé clic sobre el paralelo (horizontal) o meridiano (vertical) que corresponde. ${game.cfg.showLabels ? "En modo Fácil ves los grados de ayuda." : "En este nivel no se muestran los grados."}</p>
        </div>`;
    } else if (q.type === "trivia-mc") {
      // Show a clean reference planisferio with lines for context!
      mapViewport.classList.remove("hidden");
      window.MapsUI.renderWorld(mapViewport, {
        activeLayer: "lines",
        interactive: false,
        showLabels: false,
        showDegreeHints: game.cfg.showLabels,
        showTooltips: false,
      });
      renderMultipleChoice(answerPanel, q.options, (opt, btn) => {
        handleAnswer({
          isCorrect: opt === q.correctAnswer,
          chosenLabel: opt,
          clickedBtn: btn,
        });
      });
    }

    startTimer();
  }

  function renderMultipleChoice(container, options, onPick) {
    const list = document.createElement("div");
    list.className = "options-list";
    options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.dataset.value = opt;
      btn.innerHTML = `<span class="option-key">${i + 1}</span><span>${opt}</span>`;
      btn.addEventListener("click", () => {
        if (game.answered) return;
        onPick(opt, btn);
      });
      list.appendChild(btn);
    });
    container.appendChild(list);
  }

  function renderCapitalInput(container, q) {
    const form = document.createElement("form");
    form.className = "type-form";
    form.innerHTML = `
      <label for="capital-input" style="font-weight:700;font-size:0.9rem;">Escribí el nombre de la capital:</label>
      <input id="capital-input" class="type-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" enterkeyhint="send" placeholder="Ej: La Plata, Rawson, Ushuaia..." />
      <button type="submit" class="btn-primary">Comprobar respuesta</button>
      <small class="muted">No hace falta poner tildes ni mayúsculas.</small>
    `;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (game.answered) return;
      const val = form.querySelector("#capital-input").value.trim();
      if (!val) return;
      const norm = normalizeText(val);
      const isOk = q.accepted.some((acc) => normalizeText(acc) === norm);
      form.querySelector("#capital-input").disabled = true;
      form.querySelector("button").disabled = true;
      handleAnswer({ isCorrect: isOk, chosenLabel: val });
    });
    container.appendChild(form);
    setTimeout(() => {
      const inp = form.querySelector("#capital-input");
      if (inp) inp.focus();
    }, 60);
  }

  // --- HANDLE ANSWER & RICH LEARNING FEEDBACK ---
  function handleAnswer({ isCorrect = false, chosenId = null, chosenLabel = "", clickedBtn = null, isTimeout = false }) {
    if (game.answered) return;
    game.answered = true;
    clearTimer();

    const q = game.questions[game.index];

    // Record topic mastery stats
    const ts = progress.topicStats[q.topicKey];
    if (ts) {
      ts.total += 1;
      if (isCorrect) ts.ok += 1;
    }

    // Visual feedback on map or MC buttons
    if (currentMapHandle) {
      if (q.type.startsWith("map-")) {
        window.MapsUI.markResult(currentMapHandle, {
          correctId: q.targetId,
          wrongId: isCorrect ? null : chosenId,
          correctLabel: `✓ ${q.correctLabel}`,
          wrongLabel: isCorrect || !chosenId ? null : `✗ ${chosenLabel}`,
        });
      } else if (q.type.startsWith("cap-")) {
        window.MapsUI.markResult(currentMapHandle, {
          correctId: q.targetId,
          correctLabel: `${q.meta.name} (${q.meta.capital})`,
        });
      }
    }

    if (q.type === "cap-mc" || q.type === "trivia-mc") {
      document.querySelectorAll("#answer-panel .option-btn").forEach((btn) => {
        btn.disabled = true;
        if (btn.dataset.value === q.correctAnswer) {
          btn.classList.add("correct");
        } else if (btn === clickedBtn && !isCorrect) {
          btn.classList.add("wrong");
        }
      });
    }

    // Score & Streak & Weak-items queue
    let pointsEarned = 0;
    let masteredNotice = "";

    if (isCorrect) {
      playTone("ok");
      game.correct += 1;
      game.streak += 1;
      if (game.streak > game.bestStreak) game.bestStreak = game.streak;

      const base = 100;
      const speedBonus = game.cfg.timer > 0 ? game.timeLeft * 4 : 0;
      const streakBonus = Math.min(game.streak - 1, 5) * 15;
      const hintPenalty = game.hintUsed ? 20 : 0;
      pointsEarned = Math.max(25, Math.round((base + speedBonus + streakBonus - hintPenalty) * game.cfg.mult));
      game.score += pointsEarned;

      // If it was in weakItems, remove it (mastered!)
      const idx = progress.weakItems.findIndex((w) => w.key === q.key);
      if (idx !== -1) {
        progress.weakItems.splice(idx, 1);
        masteredNotice = " · ¡Lo sacamos de tu lista de errores!";
      }
    } else {
      playTone("wrong");
      game.streak = 0;
      game.mistakes.push({
        prompt: q.prompt,
        chosen: isTimeout ? "Se acabó el tiempo" : chosenLabel,
        correct: q.correctLabel,
        explanation: q.explanation,
      });

      // Add/update weakItems so the user can review it next time
      const existing = progress.weakItems.find((w) => w.key === q.key);
      if (existing) {
        existing.misses += 1;
      } else {
        progress.weakItems.push({ key: q.key, label: q.correctLabel, topic: q.topicKey, misses: 1 });
      }
    }

    saveProgress();
    updateHud();

    // Show Feedback Card
    const card = $("feedback-card");
    card.classList.remove("hidden", "is-correct", "is-wrong");
    card.classList.add(isCorrect ? "is-correct" : "is-wrong");

    $("feedback-status").textContent = isCorrect
      ? `✅ ¡Correcto! +${pointsEarned} pts${masteredNotice}`
      : isTimeout
      ? "⏰ Se acabó el tiempo"
      : "❌ No era esa — mirá la correcta";

    const comp = $("feedback-comparison");
    if (isCorrect) {
      comp.innerHTML = `<div class="row-right">Respuesta correcta: ${q.correctLabel}</div>`;
    } else {
      comp.innerHTML = `
        <div class="row-wrong">Tu respuesta: ${isTimeout ? "Sin responder (tiempo agotado)" : chosenLabel}</div>
        <div class="row-right">La correcta es: ${q.correctLabel}</div>
      `;
    }

    $("feedback-explanation").textContent = q.explanation;

    const isLast = game.index >= game.questions.length - 1;
    $("btn-next-question").textContent = isLast ? "Ver resultados y nota →" : "Siguiente pregunta →";
  }

  function nextQuestion() {
    if (!game) return;
    if (game.index < game.questions.length - 1) {
      game.index += 1;
      renderCurrentQuestion();
    } else {
      finishGame();
    }
  }

  function finishGame() {
    clearTimer();
    playTone("finish");

    const total = game.questions.length;
    const accuracy = Math.round((game.correct / total) * 100);
    const grade = Math.max(1, Math.round((game.correct / total) * 10));

    // Compare with previous attempt of same mode
    const prevSame = progress.history.find((h) => h.mode === game.mode);
    const prevBest = progress.bestByMode[game.mode] || 0;
    const isNewRecord = game.score > prevBest;
    if (isNewRecord) progress.bestByMode[game.mode] = game.score;

    progress.history.unshift({
      date: new Date().toISOString(),
      mode: game.mode,
      diff: game.diff,
      score: game.score,
      accuracy,
      grade,
      correct: game.correct,
      total,
    });
    if (progress.history.length > 30) progress.history.pop();
    saveProgress();

    // Populate Summary View
    $("summary-mode-badge").textContent = `${MODE_LABELS[game.mode]} · Nivel ${game.cfg.label}`;
    $("summary-headline").textContent =
      grade >= 9 ? "¡Excelente, estás listo para aprobar!"
      : grade >= 7 ? "¡Muy bien! Vas por gran camino"
      : grade >= 5 ? "Bien, pero conviene repasar los errores"
      : "Buen intento: repasá las explicaciones y probá de nuevo";

    $("summary-subline").textContent = `Respondiste bien ${game.correct} de ${total} preguntas (${accuracy}% de precisión).`;

    const gradeCircle = $("summary-grade-circle");
    gradeCircle.classList.remove("mid", "low");
    if (grade < 6) gradeCircle.classList.add("low");
    else if (grade < 8) gradeCircle.classList.add("mid");
    $("summary-grade").textContent = grade;

    $("sum-score").textContent = game.score;
    const deltaEl = $("sum-score-delta");
    deltaEl.className = "";
    if (prevSame) {
      const diffAcc = accuracy - prevSame.accuracy;
      if (diffAcc > 0) {
        deltaEl.textContent = `▲ +${diffAcc}% mejor que tu anterior`;
        deltaEl.classList.add("delta-up");
      } else if (diffAcc < 0) {
        deltaEl.textContent = `▼ ${diffAcc}% vs tu anterior`;
        deltaEl.classList.add("delta-down");
      } else {
        deltaEl.textContent = "Igual precisión que tu anterior";
      }
    } else {
      deltaEl.textContent = "Primera partida en este modo";
    }

    $("sum-accuracy").textContent = `${accuracy}%`;
    $("sum-correct-ratio").textContent = `${game.correct} de ${total} aciertos`;
    $("sum-streak").textContent = game.bestStreak;
    $("sum-record").textContent = progress.bestByMode[game.mode];
    $("sum-record-note").textContent = isNewRecord ? "🏆 ¡Nuevo récord!" : "Tu mejor puntaje";

    // Mistakes review list
    const mistakesBox = $("summary-mistakes");
    const mistakesList = $("mistakes-list");
    const btnReviewNow = $("btn-review-now");
    mistakesList.innerHTML = "";
    if (game.mistakes.length > 0) {
      mistakesBox.classList.remove("hidden");
      btnReviewNow.classList.remove("hidden");
      game.mistakes.forEach((m) => {
        const div = document.createElement("div");
        div.className = "mistake-item";
        div.innerHTML = `
          <div><strong>${m.prompt}</strong></div>
          <div>Elegiste: <span style="color:var(--crimson)">${m.chosen}</span> · Correcta: <span class="m-fix">${m.correct}</span></div>
          <span class="m-tip">💡 ${m.explanation}</span>
        `;
        mistakesList.appendChild(div);
      });
    } else {
      mistakesBox.classList.add("hidden");
      btnReviewNow.classList.add("hidden");
    }

    switchView("view-summary");
  }

  // --- HOME & PROGRESS RENDERERS ---
  function renderHome() {
    // Update best scores per mode
    Object.keys(MODE_LABELS).forEach((m) => {
      const el = $(`best-${m}`);
      if (!el) return;
      const best = progress.bestByMode[m];
      el.textContent = best ? `Récord: ${best} pts` : "Sin partidas aún";
    });

    // Review card state
    const weakCount = progress.weakItems.length;
    const revCard = $("card-mode-review");
    $("review-count-badge").textContent = weakCount === 1 ? "1 pendiente" : `${weakCount} pendientes`;
    if (weakCount === 0) {
      revCard.classList.add("disabled-card");
      $("review-card-desc").textContent = "¡No tenés errores pendientes! Cuando te equivoques en una partida aparecerán acá.";
    } else {
      revCard.classList.remove("disabled-card");
      $("review-card-desc").textContent = `Tenés ${weakCount} tema${weakCount > 1 ? "s" : ""} guardado${weakCount > 1 ? "s" : ""} para repasar hasta dominarlos.`;
    }

    // Hero stats card
    const gamesPlayed = progress.history.length;
    const avgAcc = gamesPlayed
      ? Math.round(progress.history.reduce((s, h) => s + h.accuracy, 0) / gamesPlayed)
      : 0;
    const lastGrade = gamesPlayed ? progress.history[0].grade : "—";

    let trendMsg = "Jugá tu primera partida para empezar a medir tu progreso.";
    if (gamesPlayed >= 2) {
      const recent = progress.history[0].accuracy;
      const older = progress.history[1].accuracy;
      if (recent > older) trendMsg = `📈 ¡Vas mejorando! Subiste +${recent - older}% respecto a la partida anterior.`;
      else if (recent === older) trendMsg = `📊 Mantuviste ${recent}% de precisión. ¡Intentá superar tu récord!`;
      else trendMsg = `🎯 Última precisión: ${recent}%. Usá "Repasar mis Errores" para subir tu nota.`;
    } else if (gamesPlayed === 1) {
      trendMsg = `✨ Primera partida completada (${progress.history[0].accuracy}%). ¡Jugá otra para ver tu evolución!`;
    }

    $("home-stats-summary").innerHTML = `
      <div>
        <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.08em;opacity:0.78;font-weight:700;">Tu resumen de estudio</div>
        <div class="hero-stats-grid">
          <div class="hero-stat-item"><strong>${gamesPlayed}</strong><span>Partidas</span></div>
          <div class="hero-stat-item"><strong>${gamesPlayed ? avgAcc + "%" : "—"}</strong><span>Promedio</span></div>
          <div class="hero-stat-item"><strong>${lastGrade}</strong><span>Última nota</span></div>
        </div>
      </div>
      <div class="hero-trend">${trendMsg}</div>
    `;
  }

  function renderProgressView() {
    // Mastery bars
    const labels = {
      provincias: "📍 Provincias de Argentina",
      capitales: "🏛️ Capitales de Argentina",
      continentes: "🌍 Continentes",
      oceanos: "🌊 Océanos",
      lineas: "🧭 Líneas Imaginarias",
      trivia: "⚡ Trivia y Ciencia Geográfica",
    };
    const barsEl = $("mastery-bars");
    barsEl.innerHTML = "";
    Object.entries(labels).forEach(([k, label]) => {
      const st = progress.topicStats[k] || { ok: 0, total: 0 };
      const pct = st.total > 0 ? Math.round((st.ok / st.total) * 100) : 0;
      const row = document.createElement("div");
      row.innerHTML = `
        <div class="mastery-row-head">
          <span>${label}</span>
          <span>${st.total > 0 ? `${pct}% (${st.ok}/${st.total})` : "Sin datos"}</span>
        </div>
        <div class="mastery-track"><div class="mastery-fill" style="width:${pct}%"></div></div>
      `;
      barsEl.appendChild(row);
    });

    // Bar chart of last 10 games (oldest -> newest left to right)
    const chartEl = $("history-chart");
    chartEl.innerHTML = "";
    const recent = progress.history.slice(0, 10).reverse();
    if (!recent.length) {
      chartEl.innerHTML = `<p class="muted" style="margin:auto;">Todavía no hay partidas registradas. ¡Jugá una para ver tu gráfico de mejora!</p>`;
    } else {
      recent.forEach((h, idx) => {
        const cls = h.accuracy >= 80 ? "high" : h.accuracy >= 55 ? "mid" : "low";
        const col = document.createElement("div");
        col.className = "chart-bar-col";
        col.innerHTML = `
          <span class="chart-val">${h.accuracy}%</span>
          <div class="chart-bar ${cls}" style="height:${Math.max(8, h.accuracy * 1.4)}px" title="${MODE_LABELS[h.mode]} · ${h.score} pts"></div>
          <span class="chart-lbl">#${idx + 1}</span>
        `;
        chartEl.appendChild(col);
      });
    }

    // History table
    const wrap = $("history-table-wrap");
    if (!progress.history.length) {
      wrap.innerHTML = `<p class="muted">Sin partidas todavía.</p>`;
    } else {
      const rows = progress.history
        .slice(0, 15)
        .map((h) => {
          const d = new Date(h.date);
          const dateStr = d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
          return `
            <tr>
              <td>${dateStr}</td>
              <td><strong>${MODE_LABELS[h.mode] || h.mode}</strong></td>
              <td>${DIFF_CONFIG[h.diff]?.label || h.diff}</td>
              <td style="font-family:var(--font-mono);font-weight:700;">${h.score}</td>
              <td>${h.accuracy}% (${h.correct}/${h.total})</td>
              <td><strong>${h.grade}/10</strong></td>
            </tr>`;
        })
        .join("");
      wrap.innerHTML = `
        <table class="history-table">
          <thead><tr><th>Fecha</th><th>Modo</th><th>Nivel</th><th>Puntaje</th><th>Aciertos</th><th>Nota</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    }
  }

  // --- ATLAS STUDY MODE ---
  let activeAtlasTab = "argentina";
  let atlasMapHandle = null;

  function renderAtlas(tab) {
    activeAtlasTab = tab;
    document.querySelectorAll(".atlas-tab").forEach((b) => b.classList.toggle("active", b.dataset.atlas === tab));
    const vp = $("atlas-map-viewport");
    const insp = $("atlas-inspector");

    insp.innerHTML = `
      <div class="inspector-placeholder">
        <h3>Tocá un elemento en el mapa</h3>
        <p>Hacé clic sobre cualquier ${
          tab === "argentina" ? "provincia o CABA" : tab === "continents" ? "continente" : tab === "oceans" ? "océano" : "línea imaginaria"
        } para ver su ficha completa de estudio.</p>
      </div>`;

    if (tab === "argentina") {
      atlasMapHandle = window.MapsUI.renderArgentina(vp, {
        interactive: true,
        showShortLabels: true,
        showTooltips: true,
        onSelect: (id) => {
          window.MapsUI.setSelected(atlasMapHandle.svg, id);
          const p = window.GEO_DATA.provinces.find((x) => x.id === id);
          if (!p) return;
          insp.innerHTML = `
            <span class="inspector-badge">${p.region}</span>
            <h2>${p.name}</h2>
            <div class="inspector-dl">
              <div class="inspector-row"><span>Capital</span><strong>${p.capital}</strong></div>
              <div class="inspector-row"><span>Límites / Vecinos</span><strong>${p.neighbors}</strong></div>
            </div>
            <div class="feedback-tip">
              <div class="tip-title">💡 Cómo recordarla</div>
              <p>${p.tip}</p>
            </div>`;
        },
      });
    } else if (tab === "continents") {
      atlasMapHandle = window.MapsUI.renderWorld(vp, {
        activeLayer: "continents",
        interactive: true,
        showLabels: true,
        showTooltips: true,
        showReferenceLines: true,
        onSelect: (id) => {
          window.MapsUI.setSelected(atlasMapHandle.svg, id);
          const c = window.GEO_DATA.continents.find((x) => x.id === id);
          if (!c) return;
          insp.innerHTML = `
            <span class="inspector-badge">Continente</span>
            <h2>${c.name}</h2>
            <div class="inspector-dl">
              <div class="inspector-row"><span>Hemisferios</span><strong>${c.hemispheres}</strong></div>
              <div class="inspector-row"><span>Océanos que lo rodean</span><strong>${c.oceans}</strong></div>
            </div>
            <div class="feedback-tip">
              <div class="tip-title">💡 Dato clave de examen</div>
              <p>${c.tip}</p>
            </div>`;
        },
      });
    } else if (tab === "oceans") {
      atlasMapHandle = window.MapsUI.renderWorld(vp, {
        activeLayer: "oceans",
        interactive: true,
        showLabels: true,
        showTooltips: true,
        onSelect: (id) => {
          window.MapsUI.setSelected(atlasMapHandle.svg, id);
          const o = window.GEO_DATA.oceans.find((x) => x.id === id);
          if (!o) return;
          insp.innerHTML = `
            <span class="inspector-badge">Océano</span>
            <h2>${o.name}</h2>
            <div class="feedback-tip" style="margin-top:14px;">
              <div class="tip-title">💡 Ubicación y dato clave</div>
              <p>${o.tip}</p>
            </div>`;
        },
      });
    } else if (tab === "lines") {
      atlasMapHandle = window.MapsUI.renderWorld(vp, {
        activeLayer: "lines",
        interactive: true,
        showLabels: true,
        showTooltips: true,
        onSelect: (id) => {
          window.MapsUI.setSelected(atlasMapHandle.svg, id);
          const l = window.GEO_DATA.imaginaryLines.find((x) => x.id === id);
          if (!l) return;
          insp.innerHTML = `
            <span class="inspector-badge">${l.kind}</span>
            <h2>${l.name}</h2>
            <div class="inspector-dl">
              <div class="inspector-row"><span>Coordenada</span><strong>${l.degrees}</strong></div>
              <div class="inspector-row"><span>Qué divide / marca</span><strong>${l.divides}</strong></div>
            </div>
            <div class="feedback-tip">
              <div class="tip-title">💡 Cómo recordarla</div>
              <p>${l.tip}</p>
            </div>`;
        },
      });
    }
  }

  // --- EVENT WIRING ---
  function init() {
    // Sound toggle
    const updateSoundIcon = () => {
      $("btn-sound-toggle").textContent = progress.sound ? "🔊" : "🔇";
    };
    updateSoundIcon();
    $("btn-sound-toggle").addEventListener("click", () => {
      progress.sound = !progress.sound;
      saveProgress();
      updateSoundIcon();
    });

    // Topbar navigation
    const goHome = () => { renderHome(); switchView("view-home"); };
    $("btn-home-logo").addEventListener("click", goHome);
    $("btn-nav-home").addEventListener("click", goHome);
    $("btn-summary-home").addEventListener("click", goHome);
    $("btn-quit-game").addEventListener("click", goHome);

    $("btn-nav-atlas").addEventListener("click", () => {
      switchView("view-atlas");
      renderAtlas(activeAtlasTab);
    });
    $("btn-open-atlas-from-home").addEventListener("click", () => {
      switchView("view-atlas");
      renderAtlas("argentina");
    });

    $("btn-nav-progress").addEventListener("click", () => {
      renderProgressView();
      switchView("view-progress");
    });

    // Mobile bottom tab bar
    document.querySelectorAll("#mobile-bottom-nav .mb-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const dest = tab.dataset.nav;
        if (dest === "home") goHome();
        else if (dest === "atlas") {
          switchView("view-atlas");
          renderAtlas(activeAtlasTab);
        } else if (dest === "progress") {
          renderProgressView();
          switchView("view-progress");
        }
      });
    });

    $("btn-reset-progress").addEventListener("click", () => {
      if (confirm("¿Seguro que querés borrar todo tu historial de puntuaciones y errores guardados?")) {
        localStorage.removeItem(STORAGE_KEY);
        progress = loadProgress();
        renderProgressView();
        renderHome();
      }
    });

    // Difficulty selector
    document.querySelectorAll(".diff-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".diff-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        selectedDiff = pill.dataset.diff;
      });
    });

    // Mode cards
    document.querySelectorAll(".mode-card").forEach((card) => {
      card.addEventListener("click", () => {
        if (card.classList.contains("disabled-card")) return;
        startGame(card.dataset.mode);
      });
    });

    // Atlas tabs
    document.querySelectorAll(".atlas-tab").forEach((tab) => {
      tab.addEventListener("click", () => renderAtlas(tab.dataset.atlas));
    });

    // Game controls
    $("btn-hint").addEventListener("click", () => {
      if (!game || game.answered) return;
      game.hintUsed = true;
      const q = game.questions[game.index];
      const ht = $("hint-text");
      ht.textContent = `💡 Pista: ${q.hint}`;
      ht.classList.add("visible");
      $("btn-hint").disabled = true;
    });

    $("btn-next-question").addEventListener("click", nextQuestion);

    // Summary controls
    $("btn-play-again").addEventListener("click", () => game && startGame(game.mode));
    $("btn-review-now").addEventListener("click", () => startGame("review"));

    // Keyboard shortcuts during gameplay
    document.addEventListener("keydown", (e) => {
      if (!$("view-game").classList.contains("active") || !game) return;
      if (e.key === "Enter" && game.answered) {
        e.preventDefault();
        nextQuestion();
        return;
      }
      if (!game.answered && ["1", "2", "3", "4"].includes(e.key)) {
        const btns = document.querySelectorAll("#answer-panel .option-btn");
        const idx = parseInt(e.key, 10) - 1;
        if (btns[idx] && !btns[idx].disabled) {
          btns[idx].click();
        }
      }
    });

    renderHome();
    $("btn-nav-home").classList.add("active-nav");
  }

  init();
})();
