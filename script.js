(() => {
  "use strict";

  const SAVE_KEY = "ap_garage_2d_v2_save";

  const CARS_CATALOG = [
    {
      id: "vw_gol_cl_1988",
      name: "VW Gol CL 1988",
      silhouette: "gol",
      platform: "VW_BX_AP",
      gearbox: "MQ_5M",
      drivetrain: "FWD",
      engineName: "AP 1.8",
      baseHp: 92,
      baseTorque: 15.2,
      baseWeight: 920,
      price: 16000,
      bodyColor: "#b8292f",
      cylinders: 4
    },
    {
      id: "chevette_sl_1986",
      name: "Chevette SL 1986",
      silhouette: "sedan",
      platform: "GM_RWD",
      gearbox: "GM_4M",
      drivetrain: "RWD",
      engineName: "OHC 1.6",
      baseHp: 75,
      baseTorque: 12.6,
      baseWeight: 910,
      price: 14000,
      bodyColor: "#2563eb",
      cylinders: 4
    },
    {
      id: "uno_mille_1994",
      name: "Fiat Uno Mille 1994",
      silhouette: "uno",
      platform: "FIAT_FWD",
      gearbox: "FIAT_5M",
      drivetrain: "FWD",
      engineName: "Fire 1.0",
      baseHp: 58,
      baseTorque: 8.5,
      baseWeight: 810,
      price: 11500,
      bodyColor: "#e2e8f0",
      cylinders: 4
    },
    {
      id: "corsa_wind_1998",
      name: "Corsa Wind 1.6 1998",
      silhouette: "hatch",
      platform: "GM_FWD",
      gearbox: "GM_F17",
      drivetrain: "FWD",
      engineName: "Família I 1.6",
      baseHp: 92,
      baseTorque: 13.0,
      baseWeight: 895,
      price: 15500,
      bodyColor: "#64748b",
      cylinders: 4
    },
    {
      id: "civic_vti_1995",
      name: "Honda Civic VTi 1995",
      silhouette: "hatch",
      platform: "HONDA_B",
      gearbox: "HONDA_5M",
      drivetrain: "FWD",
      engineName: "B16A2 VTEC",
      baseHp: 160,
      baseTorque: 15.3,
      baseWeight: 1080,
      price: 36000,
      bodyColor: "#1e293b",
      cylinders: 4
    },
    {
      id: "opala_41_1984",
      name: "Opala Comodoro 4.1 1984",
      silhouette: "opala",
      platform: "GM_6CYL",
      gearbox: "GM_4M",
      drivetrain: "RWD",
      engineName: "GM 250-S 6Cil",
      baseHp: 148,
      baseTorque: 29.5,
      baseWeight: 1290,
      price: 32000,
      bodyColor: "#7f1d1d",
      cylinders: 6
    }
  ];

  const PARTS_CATALOG = [
    {
      id: "filtro_conico",
      name: "Filtro Esportivo Cônico",
      price: 700,
      weightDelta: -1.5,
      hpDelta: 4,
      torqueDelta: 0.5,
      compatiblePlatforms: "ALL",
      visualTag: "filtro",
      desc: "Melhora a admissão em giro alto."
    },
    {
      id: "escape_dimensionado",
      name: "Escapamento Dimensionado Esportivo",
      price: 1900,
      weightDelta: -6,
      hpDelta: 9,
      torqueDelta: 1.5,
      compatiblePlatforms: "ALL",
      visualTag: "escape",
      desc: "Libera o escape e deixa o ronco mais presente."
    },
    {
      id: "comando_276",
      name: "Comando Esportivo 276°",
      price: 3100,
      weightDelta: 0.5,
      hpDelta: 16,
      torqueDelta: 2.0,
      compatiblePlatforms: "ALL",
      visualTag: "comando",
      desc: "Sobe mais forte em alta rotação e altera a lenta."
    },
    {
      id: "kit_turbo_07",
      name: "Kit Turbo .50/.48 + Intercooler",
      price: 6200,
      weightDelta: 14,
      hpDelta: 52,
      torqueDelta: 8.5,
      compatiblePlatforms: "ALL",
      visualTag: "turbo",
      desc: "Adiciona turbina com assobio e intercooler frontal."
    },
    {
      id: "suspensao_rosca",
      name: "Suspensão de Rosca Esportiva",
      price: 2200,
      weightDelta: -3,
      hpDelta: 0,
      torqueDelta: 0,
      compatiblePlatforms: "ALL",
      visualTag: "rebaixado",
      desc: "Rebaixa a altura do carro na cena."
    },
    {
      id: "rodas_esportivas",
      name: "Rodas Aro 15\" Esportivas",
      price: 3300,
      weightDelta: -7,
      hpDelta: 2,
      torqueDelta: 0.4,
      compatiblePlatforms: "ALL",
      visualTag: "rodas15",
      desc: "Rodas mais leves com visual esportivo."
    }
  ];

  const SCENES = ["garagem", "estrada", "arrancada"];
  const SCENE_LABELS = {
    garagem: "Garagem",
    estrada: "Estrada",
    arrancada: "Arrancada"
  };

  function createDefaultState() {
    const gol = CARS_CATALOG[0];
    return {
      version: 2,
      started: false,
      audioEnabled: true,
      scene: "garagem",
      money: 22000,
      inventory: [],
      car: {
        ...gol,
        installedParts: []
      },
      lastSavedAt: null
    };
  }

  let state = loadState();

  const runtime = {
    engineOn: false,
    rpm: 0,
    targetRpm: 0,
    revTimer: 0,
    wheelAngle: 0,
    roadScroll: 0,
    smokeParticles: [],
    flameTimer: 0,
    lastFrame: performance.now(),
    soundCooldown: 0,
    audioCtx: null,
    activeDrawerTab: "loja",
    feedbackText: "Bem-vindo! Escolha peças, troque de carro ou vá para a Arrancada.",
    // Estado da corrida de arrancada (201m)
    drag: {
      active: false,
      countdown: 0,
      distance: 0,
      targetMeters: 201,
      speedKmh: 0,
      gear: 1,
      elapsed: 0,
      rivalDistance: 0,
      rivalSpeedKmh: 0,
      resultText: "Pronto para largar (201m)"
    }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
        car: {
          ...def.car,
          ...(parsed.car || {}),
          installedParts: Array.isArray(parsed.car?.installedParts) ? parsed.car.installedParts : []
        }
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState(showNotice = false) {
    state.lastSavedAt = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    });
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      if (showNotice) setFeedback(`Jogo salvo às ${state.lastSavedAt}.`);
    } catch (_) {
      if (showNotice) setFeedback("Erro ao salvar no navegador.");
    }
  }

  function setFeedback(msg) {
    runtime.feedbackText = msg;
    const el = document.getElementById("drawer-feedback");
    if (el) el.textContent = msg;
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    });
  }

  function computeCarStats(car) {
    let hp = car.baseHp;
    let torque = car.baseTorque;
    let weight = car.baseWeight;
    let lowered = false;
    let sportWheels = false;
    let sportExhaust = false;
    let hasTurbo = false;
    let hasCommand = false;

    for (const partId of car.installedParts) {
      const part = PARTS_CATALOG.find((p) => p.id === partId);
      if (!part) continue;
      hp += part.hpDelta;
      torque += part.torqueDelta;
      weight += part.weightDelta;
      if (part.visualTag === "rebaixado") lowered = true;
      if (part.visualTag === "rodas15") sportWheels = true;
      if (part.visualTag === "escape") sportExhaust = true;
      if (part.visualTag === "turbo") hasTurbo = true;
      if (part.visualTag === "comando") hasCommand = true;
    }

    return {
      hp: Math.round(hp),
      torque: Number(torque.toFixed(1)),
      weight: Math.round(weight),
      lowered,
      sportWheels,
      sportExhaust,
      hasTurbo,
      hasCommand
    };
  }

  // Síntese de som contínua e reativa em Web Audio API
  function triggerEngineSound(rpm, withTurbo = false, withPop = false) {
    if (!state.audioEnabled) return;
    try {
      if (!runtime.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        runtime.audioCtx = new AudioCtx();
      }
      if (runtime.audioCtx.state === "suspended") {
        runtime.audioCtx.resume();
      }
      const now = runtime.audioCtx.currentTime;
      const cylFactor = state.car.cylinders === 6 ? 0.82 : 1.0;
      const baseFreq = (28 + (rpm / 7500) * 140) * cylFactor;

      const osc = runtime.audioCtx.createOscillator();
      const sub = runtime.audioCtx.createOscillator();
      const filter = runtime.audioCtx.createBiquadFilter();
      const gain = runtime.audioCtx.createGain();

      osc.type = "sawtooth";
      sub.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      sub.frequency.setValueAtTime(baseFreq * 0.5, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(240 + (rpm / 7500) * 1800, now);

      const vol = Math.min(0.08, 0.025 + (rpm / 7500) * 0.045);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(runtime.audioCtx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.16);
      sub.stop(now + 0.16);

      if (withTurbo && rpm > 3600) {
        const turboOsc = runtime.audioCtx.createOscillator();
        const turboGain = runtime.audioCtx.createGain();
        turboOsc.type = "sine";
        turboOsc.frequency.setValueAtTime(1250 + (rpm / 7500) * 1400, now);
        turboOsc.frequency.exponentialRampToValueAtTime(680, now + 0.19);
        turboGain.gain.setValueAtTime(0.022, now);
        turboGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.19);
        turboOsc.connect(turboGain);
        turboGain.connect(runtime.audioCtx.destination);
        turboOsc.start(now);
        turboOsc.stop(now + 0.19);
      }

      if (withPop) {
        const popOsc = runtime.audioCtx.createOscillator();
        const popGain = runtime.audioCtx.createGain();
        popOsc.type = "square";
        popOsc.frequency.setValueAtTime(150, now);
        popOsc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
        popGain.gain.setValueAtTime(0.045, now);
        popGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
        popOsc.connect(popGain);
        popGain.connect(runtime.audioCtx.destination);
        popOsc.start(now);
        popOsc.stop(now + 0.09);
      }
    } catch (_) {}
  }

  function buyCar(carId) {
    const chosen = CARS_CATALOG.find((c) => c.id === carId);
    if (!chosen) return;
    if (state.car.id === chosen.id) {
      setFeedback(`${chosen.name} já é o seu carro atual.`);
      return;
    }

    const tradeInValue = Math.round(state.car.price * 0.75);
    const effectiveMoney = state.money + tradeInValue;

    if (effectiveMoney < chosen.price) {
      setFeedback(`Você precisa de ${formatBRL(chosen.price)} (saldo + troca atual = ${formatBRL(effectiveMoney)}).`);
      return;
    }

    state.money = effectiveMoney - chosen.price;
    state.car = {
      ...chosen,
      installedParts: []
    };
    runtime.engineOn = true;
    runtime.rpm = 1100;
    triggerEngineSound(1400, false, false);
    setFeedback(`Você trocou para ${chosen.name} (${chosen.engineName})! Peças anteriores voltaram ao estoque/troca.`);
    saveState(false);
    renderUI();
  }

  function buyPart(partId, installNow = false) {
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    if (!part) return;
    if (state.money < part.price) {
      setFeedback(`Dinheiro insuficiente para ${part.name}.`);
      return;
    }
    state.money -= part.price;
    if (installNow) {
      if (!state.car.installedParts.includes(part.id)) {
        state.car.installedParts.push(part.id);
      }
      setFeedback(`Instalado no ${state.car.name}: ${part.name}.`);
    } else {
      state.inventory.push(part.id);
      setFeedback(`Guardado no inventário: ${part.name}.`);
    }
    saveState(false);
    renderUI();
  }

  function installFromInventory(idx) {
    if (idx < 0 || idx >= state.inventory.length) return;
    const partId = state.inventory[idx];
    if (state.car.installedParts.includes(partId)) {
      setFeedback("Essa peça já está instalada no carro.");
      return;
    }
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    state.inventory.splice(idx, 1);
    state.car.installedParts.push(partId);
    setFeedback(`Instalado: ${part ? part.name : partId}.`);
    saveState(false);
    renderUI();
  }

  function removeInstalledPart(partId) {
    const idx = state.car.installedParts.indexOf(partId);
    if (idx === -1) return;
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    state.car.installedParts.splice(idx, 1);
    state.inventory.push(partId);
    setFeedback(`Removido para o inventário: ${part ? part.name : partId}.`);
    saveState(false);
    renderUI();
  }

  function sellInventoryItem(idx) {
    if (idx < 0 || idx >= state.inventory.length) return;
    const partId = state.inventory[idx];
    const part = PARTS_CATALOG.find((p) => p.id === partId);
    const refund = part ? Math.round(part.price * 0.7) : 250;
    state.inventory.splice(idx, 1);
    state.money += refund;
    setFeedback(`Peça vendida por ${formatBRL(refund)}.`);
    saveState(false);
    renderUI();
  }

  function setScene(nextScene) {
    if (!SCENES.includes(nextScene)) return;
    state.scene = nextScene;
    if (nextScene === "arrancada") {
      resetDragRace("Toque em Largada / Acelerar para iniciar os 201m!");
    } else {
      runtime.drag.active = false;
      runtime.drag.speedKmh = 0;
    }
    saveState(false);
    renderUI();
  }

  function cycleScene() {
    const idx = SCENES.indexOf(state.scene);
    const next = SCENES[(idx + 1) % SCENES.length];
    setScene(next);
  }

  function resetDragRace(statusMsg) {
    runtime.drag.active = false;
    runtime.drag.countdown = 0;
    runtime.drag.distance = 0;
    runtime.drag.speedKmh = 0;
    runtime.drag.gear = 1;
    runtime.drag.elapsed = 0;
    runtime.drag.rivalDistance = 0;
    runtime.drag.rivalSpeedKmh = 0;
    runtime.drag.resultText = statusMsg || "Pronto para largar (201m)";
    updateDragStatusUI();
  }

  function startDragRace() {
    const stats = computeCarStats(state.car);
    runtime.engineOn = true;
    runtime.drag.active = true;
    runtime.drag.distance = 0;
    runtime.drag.speedKmh = 18;
    runtime.drag.gear = 1;
    runtime.drag.elapsed = 0;
    runtime.drag.rivalDistance = 0;
    runtime.drag.rivalSpeedKmh = 16;
    runtime.targetRpm = 6200;
    runtime.drag.resultText = `Largou! • ${stats.hp} cv • 1ª Marcha`;
    triggerEngineSound(5400, stats.hasTurbo, false);
    updateDragStatusUI();
  }

  function shiftDragGear() {
    if (!runtime.drag.active) return;
    if (runtime.drag.gear < 5) {
      runtime.drag.gear += 1;
      runtime.rpm = Math.max(3200, runtime.rpm - 1500);
      const stats = computeCarStats(state.car);
      runtime.flameTimer = 0.25;
      triggerEngineSound(runtime.rpm, stats.hasTurbo, true);
      updateDragStatusUI();
    }
  }

  function updateDragStatusUI() {
    const el = document.getElementById("drag-status");
    if (!el) return;
    const d = runtime.drag;
    if (d.active) {
      el.textContent = `${Math.min(201, Math.round(d.distance))}m / 201m • ${Math.round(d.speedKmh)} km/h • ${d.gear}ª • ${d.elapsed.toFixed(2)}s`;
    } else {
      el.textContent = d.resultText;
    }
  }

  function openDrawer(tab = "loja") {
    runtime.activeDrawerTab = tab;
    document.getElementById("workshop-drawer")?.classList.remove("hidden");
    renderDrawer();
  }

  function closeDrawer() {
    document.getElementById("workshop-drawer")?.classList.add("hidden");
  }

  function renderDrawer() {
    const stats = computeCarStats(state.car);

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === runtime.activeDrawerTab);
    });
    document.querySelectorAll(".drawer-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${runtime.activeDrawerTab}`);
    });

    const fb = document.getElementById("drawer-feedback");
    if (fb) fb.textContent = runtime.feedbackText;

    // Aba 1: Peças
    const lojaEl = document.getElementById("tab-loja");
    if (lojaEl) {
      lojaEl.innerHTML = "";
      PARTS_CATALOG.forEach((part) => {
        const installed = state.car.installedParts.includes(part.id);
        const inInv = state.inventory.includes(part.id);
        const canAfford = state.money >= part.price;

        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-top">
            <span class="item-title">${part.name}</span>
            <span class="item-price">${formatBRL(part.price)}</span>
          </div>
          <div class="item-desc">${part.desc}</div>
          <div class="item-compat ok">
            ${part.hpDelta >= 0 ? "+" : ""}${part.hpDelta} cv • ${part.torqueDelta >= 0 ? "+" : ""}${part.torqueDelta.toFixed(1)} kgfm • ${part.weightDelta >= 0 ? "+" : ""}${part.weightDelta} kg
          </div>
          <div class="item-actions">
            <button type="button" class="mini-action-btn" data-a="buy" ${!canAfford || installed ? "disabled" : ""}>
              ${installed ? "Instalado" : inInv ? "Comprar +1" : "Comprar"}
            </button>
            <button type="button" class="mini-action-btn install" data-a="buyinst" ${!canAfford || installed ? "disabled" : ""}>
              Comprar e Instalar
            </button>
          </div>
        `;
        card.querySelector('[data-a="buy"]')?.addEventListener("click", () => buyPart(part.id, false));
        card.querySelector('[data-a="buyinst"]')?.addEventListener("click", () => buyPart(part.id, true));
        lojaEl.appendChild(card);
      });
    }

    // Aba 2: Carros da Vida Real
    const carrosEl = document.getElementById("tab-carros");
    if (carrosEl) {
      carrosEl.innerHTML = "";
      const tradeIn = Math.round(state.car.price * 0.75);

      CARS_CATALOG.forEach((c) => {
        const isCurrent = state.car.id === c.id;
        const canBuy = state.money + tradeIn >= c.price;
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-top">
            <span class="item-title">${c.name}</span>
            <span class="item-price">${formatBRL(c.price)}</span>
          </div>
          <div class="item-desc">Motor ${c.engineName} • ${c.baseHp} cv • ${c.baseTorque.toFixed(1)} kgfm • ${c.baseWeight} kg • ${c.drivetrain}</div>
          <div class="item-compat ok">Troca atual vale ~${formatBRL(tradeIn)}</div>
          <div class="item-actions">
            <button type="button" class="mini-action-btn ${isCurrent ? "" : "install"}" ${isCurrent || !canBuy ? "disabled" : ""}>
              ${isCurrent ? "Carro Atual" : "Comprar / Trocar"}
            </button>
          </div>
        `;
        if (!isCurrent) {
          card.querySelector("button")?.addEventListener("click", () => buyCar(c.id));
        }
        carrosEl.appendChild(card);
      });
    }

    // Aba 3: Inventário
    const invEl = document.getElementById("tab-inventario");
    if (invEl) {
      invEl.innerHTML = `<div class="item-compat ok">INSTALADAS (${state.car.installedParts.length})</div>`;
      if (state.car.installedParts.length === 0) {
        invEl.innerHTML += `<div class="item-card"><span class="item-desc">Nenhuma peça extra instalada.</span></div>`;
      } else {
        state.car.installedParts.forEach((id) => {
          const p = PARTS_CATALOG.find((x) => x.id === id);
          if (!p) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top"><span class="item-title">${p.name}</span><span class="item-price">No Carro</span></div>
            <div class="item-actions"><button type="button" class="mini-action-btn remove">Remover p/ Inventário</button></div>
          `;
          card.querySelector("button")?.addEventListener("click", () => removeInstalledPart(id));
          invEl.appendChild(card);
        });
      }

      invEl.innerHTML += `<div class="item-compat" style="margin-top:6px;">NO INVENTÁRIO (${state.inventory.length})</div>`;
      if (state.inventory.length === 0) {
        invEl.innerHTML += `<div class="item-card"><span class="item-desc">Inventário vazio.</span></div>`;
      } else {
        state.inventory.forEach((id, idx) => {
          const p = PARTS_CATALOG.find((x) => x.id === id);
          if (!p) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top"><span class="item-title">${p.name}</span><span class="item-price">Guardada</span></div>
            <div class="item-actions">
              <button type="button" class="mini-action-btn install" data-i="inst">Instalar</button>
              <button type="button" class="mini-action-btn remove" data-i="sell">Vender (${formatBRL(Math.round(p.price * 0.7))})</button>
            </div>
          `;
          card.querySelector('[data-i="inst"]')?.addEventListener("click", () => installFromInventory(idx));
          card.querySelector('[data-i="sell"]')?.addEventListener("click", () => sellInventoryItem(idx));
          invEl.appendChild(card);
        });
      }
    }

    // Aba 4: Ficha
    const fichaEl = document.getElementById("tab-ficha");
    if (fichaEl) {
      fichaEl.innerHTML = `
        <div class="spec-box">
          <div class="spec-row"><span>Carro</span><strong>${state.car.name}</strong></div>
          <div class="spec-row"><span>Motor</span><strong>${state.car.engineName}</strong></div>
          <div class="spec-row"><span>Tração</span><strong>${state.car.drivetrain}</strong></div>
          <div class="spec-row"><span>Potência</span><strong>${stats.hp} cv</strong></div>
          <div class="spec-row"><span>Torque</span><strong>${stats.torque.toFixed(1)} kgfm</strong></div>
          <div class="spec-row"><span>Peso</span><strong>${stats.weight} kg</strong></div>
          <div class="spec-row"><span>Cenário Atual</span><strong>${SCENE_LABELS[state.scene]}</strong></div>
          <div class="spec-row"><span>Último Save</span><strong>${state.lastSavedAt || "Auto"}</strong></div>
        </div>
        <button type="button" class="btn-primary" id="btn-save-now">Salvar Progresso</button>
      `;
      fichaEl.querySelector("#btn-save-now")?.addEventListener("click", () => {
        saveState(true);
        renderDrawer();
      });
    }
  }

  function renderUI() {
    const stats = computeCarStats(state.car);
    const isDrag = state.scene === "arrancada";

    document.getElementById("hud-top")?.classList.toggle("hud-hidden", !state.started);
    document.getElementById("start-overlay")?.classList.toggle("hidden", state.started);
    document.getElementById("garage-dock")?.classList.toggle("hud-hidden", !state.started || isDrag);
    document.getElementById("drag-hud")?.classList.toggle("hud-hidden", !state.started || !isDrag);

    const nameEl = document.getElementById("hud-car-name");
    const specEl = document.getElementById("hud-car-spec");
    const moneyEl = document.getElementById("hud-money");
    const audioBtn = document.getElementById("btn-hud-audio");
    const sceneBtn = document.getElementById("btn-cycle-scene");
    const engBtn = document.getElementById("btn-toggle-engine");

    if (nameEl) nameEl.textContent = state.car.name;
    if (specEl) specEl.textContent = `${state.car.engineName} • ${stats.hp} cv • ${stats.torque.toFixed(1)} kgfm • ${stats.weight} kg`;
    if (moneyEl) moneyEl.textContent = formatBRL(state.money);

    if (audioBtn) {
      audioBtn.textContent = state.audioEnabled ? "Som: ON" : "Som: OFF";
      audioBtn.classList.toggle("muted", !state.audioEnabled);
    }

    if (sceneBtn) {
      sceneBtn.textContent = `Cena: ${SCENE_LABELS[state.scene]}`;
    }

    if (engBtn) {
      engBtn.textContent = runtime.engineOn ? "Desligar" : "Ligar Motor";
      engBtn.classList.toggle("active-state", runtime.engineOn);
    }

    if (!document.getElementById("workshop-drawer")?.classList.contains("hidden")) {
      renderDrawer();
    }
  }

  function drawScenario(ctx, w, h, sceneName) {
    const groundY = h * 0.76;

    if (sceneName === "garagem") {
      const grad = ctx.createLinearGradient(0, 0, 0, groundY);
      grad.addColorStop(0, "#151d2a");
      grad.addColorStop(1, "#0d121a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, groundY);

      ctx.fillStyle = "#222d3f";
      ctx.fillRect(46, 150, 175, 10);
      ctx.fillRect(42, 290, 210, 120);
      ctx.fillStyle = "#34435c";
      ctx.fillRect(36, 282, 222, 10);

      ctx.fillStyle = "#1a202c";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();
    } else if (sceneName === "estrada") {
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#091324");
      sky.addColorStop(1, "#1e293b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, groundY);

      // Horizonte / postes passando
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, groundY - 40, w, 40);
      for (let i = 0; i < 6; i++) {
        const px = ((i * 210 - runtime.roadScroll * 0.45) % (w + 210) + (w + 210)) % (w + 210) - 90;
        ctx.fillStyle = "#334155";
        ctx.fillRect(px, groundY - 130, 5, 130);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(px - 4, groundY - 132, 14, 5);
      }

      // Asfalto da estrada
      ctx.fillStyle = "#111620";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = "#f4a261";
      ctx.lineWidth = 4;
      ctx.setLineDash([36, 28]);
      ctx.lineDashOffset = runtime.roadScroll;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 42);
      ctx.lineTo(w, groundY + 42);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Cenário de Arrancada (201m)
      const bg = ctx.createLinearGradient(0, 0, 0, groundY);
      bg.addColorStop(0, "#191318");
      bg.addColorStop(1, "#271c22");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, groundY);

      // Pórtico / Semáforo de largada
      ctx.fillStyle = "#292524";
      ctx.fillRect(120, groundY - 190, 12, 190);
      ctx.fillRect(104, groundY - 196, 44, 24);
      const lightColor = runtime.drag.active ? "#22c55e" : "#ef4444";
      ctx.fillStyle = lightColor;
      ctx.beginPath();
      ctx.arc(126, groundY - 184, 7, 0, Math.PI * 2);
      ctx.fill();

      // Pista preparada
      ctx.fillStyle = "#14171f";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.moveTo(0, groundY + 45);
      ctx.lineTo(w, groundY + 45);
      ctx.stroke();

      // Barra de progresso dos 201m no topo do canvas
      const pct = Math.min(1, runtime.drag.distance / runtime.drag.targetMeters);
      ctx.fillStyle = "rgba(10,14,21,0.8)";
      ctx.fillRect(24, 16, 260, 26);
      ctx.fillStyle = "#e63946";
      ctx.fillRect(26, 18, 256 * pct, 22);
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`PISTA 201m: ${Math.min(201, Math.round(runtime.drag.distance))}m`, 34, 33);
    }
  }

  function drawCarSilhouette(ctx, car, stats, xOffset, yBase, wheelY, wheelRadius, isRival = false) {
    ctx.save();
    ctx.translate(xOffset, 0);

    // Sombra
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(230, wheelY + wheelRadius + 3, 180, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chama de escape
    if (!isRival && runtime.flameTimer > 0) {
      ctx.fillStyle = `rgba(251, 146, 60, ${Math.min(1, runtime.flameTimer * 3)})`;
      ctx.beginPath();
      ctx.ellipse(38, yBase - 14, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ponteira escape
    ctx.strokeStyle = stats.sportExhaust ? "#e2e8f0" : "#64748b";
    ctx.lineWidth = stats.sportExhaust ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(72, yBase - 14);
    ctx.lineTo(46, yBase - 14);
    ctx.stroke();

    // Carroceria por modelo
    ctx.fillStyle = isRival ? "#475569" : car.bodyColor;
    ctx.strokeStyle = "#090c10";
    ctx.lineWidth = 3.5;
    ctx.beginPath();

    if (car.silhouette === "sedan" || car.silhouette === "opala") {
      const len = car.silhouette === "opala" ? 415 : 385;
      ctx.moveTo(70, yBase - 16);
      ctx.lineTo(76, yBase - 68);
      ctx.lineTo(155, yBase - 70);
      ctx.lineTo(195, yBase - 122);
      ctx.lineTo(315, yBase - 122);
      ctx.lineTo(355, yBase - 70);
      ctx.lineTo(70 + len, yBase - 62);
      ctx.lineTo(74 + len, yBase - 20);
      ctx.lineTo(66 + len, yBase - 12);
      ctx.lineTo(74, yBase - 12);
    } else if (car.silhouette === "hatch") {
      ctx.moveTo(76, yBase - 16);
      ctx.quadraticCurveTo(80, yBase - 72, 125, yBase - 116);
      ctx.lineTo(315, yBase - 118);
      ctx.quadraticCurveTo(360, yBase - 108, 392, yBase - 68);
      ctx.lineTo(454, yBase - 58);
      ctx.lineTo(458, yBase - 18);
      ctx.lineTo(80, yBase - 12);
    } else {
      // Gol Quadrado / Uno
      ctx.moveTo(76, yBase - 16);
      ctx.lineTo(82, yBase - 72);
      ctx.lineTo(112, yBase - 126);
      ctx.lineTo(318, yBase - 126);
      ctx.lineTo(365, yBase - 72);
      ctx.lineTo(448, yBase - 62);
      ctx.lineTo(452, yBase - 20);
      ctx.lineTo(438, yBase - 12);
      ctx.lineTo(82, yBase - 12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vidros
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(124, yBase - 76);
    ctx.lineTo(142, yBase - 116);
    ctx.lineTo(232, yBase - 116);
    ctx.lineTo(232, yBase - 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(244, yBase - 76);
    ctx.lineTo(244, yBase - 116);
    ctx.lineTo(310, yBase - 116);
    ctx.lineTo(348, yBase - 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Intercooler frontal se tiver turbo
    if (!isRival && stats.hasTurbo) {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(450, yBase - 42, 11, 24);
    }

    // Rodas
    [148, 372].forEach((wx) => {
      ctx.fillStyle = "#07090d";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelRadius + 6, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = "#151b24";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(wx, wheelY);
      ctx.rotate(runtime.wheelAngle);
      ctx.fillStyle = stats.sportWheels ? "#e2e8f0" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, wheelRadius * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(18, 0);
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function stepFrame(now) {
    const dt = Math.min(0.05, (now - runtime.lastFrame) / 1000);
    runtime.lastFrame = now;

    const stats = computeCarStats(state.car);
    const idleRpm = stats.hasCommand ? 1080 + Math.sin(now * 0.025) * 140 : 900;

    if (runtime.flameTimer > 0) runtime.flameTimer = Math.max(0, runtime.flameTimer - dt);

    if (state.scene === "arrancada" && runtime.drag.active) {
      runtime.drag.elapsed += dt;
      const accelFactor = (stats.hp / Math.max(500, stats.weight)) * 220;
      const gearCap = 55 + runtime.drag.gear * 38;
      runtime.drag.speedKmh = Math.min(gearCap, runtime.drag.speedKmh + accelFactor * dt);
      const speedMps = runtime.drag.speedKmh / 3.6;
      runtime.drag.distance += speedMps * dt;

      // Oponente de arrancada
      runtime.drag.rivalSpeedKmh = Math.min(165, runtime.drag.rivalSpeedKmh + 62 * dt);
      runtime.drag.rivalDistance += (runtime.drag.rivalSpeedKmh / 3.6) * dt;

      runtime.targetRpm = Math.min(7200, 2600 + (runtime.drag.speedKmh / gearCap) * 4400);
      runtime.rpm += (runtime.targetRpm - runtime.rpm) * Math.min(1, dt * 10);
      runtime.wheelAngle += dt * (runtime.drag.speedKmh * 0.45);
      runtime.roadScroll += dt * (runtime.drag.speedKmh * 12);

      if (runtime.drag.distance >= runtime.drag.targetMeters) {
        runtime.drag.active = false;
        const won = runtime.drag.distance >= runtime.drag.rivalDistance;
        const prize = won ? 2800 + Math.round(stats.hp * 10) : 900;
        state.money += prize;
        runtime.drag.resultText = won
          ? `Vitória em ${runtime.drag.elapsed.toFixed(2)}s! +${formatBRL(prize)}`
          : `Chegou em ${runtime.drag.elapsed.toFixed(2)}s! Prêmio ${formatBRL(prize)}`;
        saveState(false);
        renderUI();
      }
      updateDragStatusUI();
    } else {
      if (runtime.engineOn) {
        if (runtime.revTimer > 0) {
          runtime.revTimer -= dt;
          runtime.targetRpm = 6900;
          if (runtime.rpm > 6500 && Math.random() < 0.25) {
            runtime.flameTimer = 0.14;
            triggerEngineSound(runtime.rpm, stats.hasTurbo, true);
          }
        } else {
          runtime.targetRpm = idleRpm;
        }
        runtime.rpm += (runtime.targetRpm - runtime.rpm) * Math.min(1, dt * 8.5);
        const moveSpeed = state.scene === "estrada" ? (runtime.rpm / 900) * 140 : 0;
        runtime.wheelAngle += dt * (state.scene === "estrada" ? moveSpeed * 0.35 : runtime.rpm / 1500);
        runtime.roadScroll += dt * moveSpeed * 2.2;
      } else {
        runtime.rpm += (0 - runtime.rpm) * Math.min(1, dt * 10);
        if (runtime.rpm < 20) runtime.rpm = 0;
      }
    }

    // Som contínuo em intervalos curtos quando o motor está ligado
    runtime.soundCooldown -= dt;
    if (runtime.engineOn && runtime.rpm > 200 && runtime.soundCooldown <= 0) {
      runtime.soundCooldown = Math.max(0.075, 0.16 - (runtime.rpm / 7500) * 0.08);
      triggerEngineSound(runtime.rpm, stats.hasTurbo, false);
    }

    // Fumaça do escapamento
    if (runtime.engineOn && Math.random() < (runtime.rpm > 3500 ? 0.5 : 0.15)) {
      runtime.smokeParticles.push({
        x: 245,
        y: 385,
        vx: -1.5 - Math.random() * 1.8,
        vy: -0.35 - Math.random() * 0.5,
        r: 4 + Math.random() * 3,
        alpha: 0.42
      });
    }

    const canvas = document.getElementById("game-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const w = canvas.width;
        const h = canvas.height;
        drawScenario(ctx, w, h, state.scene);

        for (let i = runtime.smokeParticles.length - 1; i >= 0; i--) {
          const p = runtime.smokeParticles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.r += 0.3;
          p.alpha -= 0.015;
          if (p.alpha <= 0) {
            runtime.smokeParticles.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(210, 220, 232, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        const groundY = h * 0.76;
        const wheelRadius = stats.sportWheels ? 45 : 42;
        const wheelY = groundY - wheelRadius;
        const vibY = runtime.engineOn ? Math.sin(now * 0.04) * (1 + runtime.rpm / 3200) : 0;
        const bodyBaseY = wheelY + (stats.lowered ? 11 : 0) + vibY;

        if (state.scene === "arrancada") {
          const deltaMeters = runtime.drag.rivalDistance - runtime.drag.distance;
          const rivalX = Math.min(540, Math.max(120, 220 + deltaMeters * 8));
          drawCarSilhouette(ctx, CARS_CATALOG[3], { sportWheels: false, sportExhaust: false, hasTurbo: false }, rivalX, bodyBaseY - 12, wheelY - 8, wheelRadius - 2, true);
        }

        drawCarSilhouette(ctx, state.car, stats, 210, bodyBaseY, wheelY, wheelRadius, false);

        // HUD compacto de RPM dentro do Canvas
        ctx.fillStyle = "rgba(10, 14, 21, 0.78)";
        ctx.fillRect(w - 224, 16, 208, 34);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.strokeRect(w - 224, 16, 208, 34);
        ctx.fillStyle = runtime.engineOn ? "#2ec4b6" : "#9aa7b8";
        ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(
          runtime.engineOn
            ? `${state.car.engineName} • ${Math.round(runtime.rpm)} RPM`
            : "MOTOR DESLIGADO",
          w - 212,
          38
        );
      }
    }

    requestAnimationFrame(stepFrame);
  }

  function bindEvents() {
    document.getElementById("btn-start-game")?.addEventListener("click", () => {
      state.started = true;
      runtime.engineOn = true;
      runtime.rpm = 1100;
      triggerEngineSound(1400, false, false);
      saveState(false);
      renderUI();
    });

    document.getElementById("btn-reset-save")?.addEventListener("click", () => {
      state = createDefaultState();
      state.started = true;
      runtime.engineOn = true;
      runtime.rpm = 1000;
      setFeedback("Novo jogo iniciado com R$ 22.000 e VW Gol CL 1988.");
      saveState(false);
      renderUI();
    });

    document.getElementById("btn-hud-audio")?.addEventListener("click", () => {
      state.audioEnabled = !state.audioEnabled;
      if (state.audioEnabled) triggerEngineSound(1500, false, false);
      saveState(false);
      renderUI();
    });

    document.getElementById("btn-hud-save")?.addEventListener("click", () => {
      saveState(true);
      renderUI();
    });

    document.getElementById("btn-hud-menu")?.addEventListener("click", () => openDrawer("loja"));
    document.getElementById("btn-open-workshop")?.addEventListener("click", () => openDrawer("loja"));
    document.getElementById("btn-close-drawer")?.addEventListener("click", () => closeDrawer());
    document.getElementById("btn-cycle-scene")?.addEventListener("click", () => cycleScene());

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab) openDrawer(btn.dataset.tab);
      });
    });

    document.getElementById("btn-toggle-engine")?.addEventListener("click", () => {
      runtime.engineOn = !runtime.engineOn;
      if (runtime.engineOn) {
        runtime.rpm = 1150;
        triggerEngineSound(1500, computeCarStats(state.car).hasTurbo, false);
      } else {
        runtime.revTimer = 0;
      }
      renderUI();
    });

    document.getElementById("btn-rev-engine")?.addEventListener("click", () => {
      const stats = computeCarStats(state.car);
      runtime.engineOn = true;
      runtime.revTimer = 0.85;
      triggerEngineSound(6500, stats.hasTurbo, true);
      renderUI();
    });

    document.getElementById("btn-drag-start")?.addEventListener("click", () => startDragRace());
    document.getElementById("btn-drag-shift")?.addEventListener("click", () => shiftDragGear());
    document.getElementById("btn-drag-exit")?.addEventListener("click", () => setScene("garagem"));
  }

  function init() {
    bindEvents();
    renderUI();
    requestAnimationFrame(stepFrame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
