(() => {
  "use strict";

  const SAVE_KEY = "br_garage_2d_v4_save";

  // Locais com viagem direta ao abrir o Mapa
  const MAP_LOCATIONS = [
    {
      id: "garagem",
      name: "Minha Garagem",
      subtitle: "Ver carro, ligar motor e testar giro",
      mode: "garagem",
      tab: null
    },
    {
      id: "oficina",
      name: "Oficina & Preparação",
      subtitle: "Comprar e instalar peças de motor e suspensão",
      mode: "garagem",
      tab: "pecas"
    },
    {
      id: "concessionaria",
      name: "Loja de Usados",
      subtitle: "Trocar ou comprar carros clássicos e esportivos",
      mode: "garagem",
      tab: "carros"
    },
    {
      id: "arrancada",
      name: "Pista de Arrancada (201m)",
      subtitle: "Largada, troca de marcha e prêmio em dinheiro",
      mode: "arrancada",
      tab: null
    }
  ];

  const CARS = [
    {
      id: "gol_quadrado_88",
      name: "VW Gol CL 1988",
      bodyType: "quadrado",
      engine: "AP 1.8",
      cyl: 4,
      hp: 92,
      torque: 15.2,
      weight: 920,
      drivetrain: "FWD",
      price: 16000,
      color: "#b9282e"
    },
    {
      id: "chevette_86",
      name: "Chevette SL 1986",
      bodyType: "seda",
      engine: "OHC 1.6",
      cyl: 4,
      hp: 75,
      torque: 12.6,
      weight: 910,
      drivetrain: "RWD",
      price: 14500,
      color: "#2563eb"
    },
    {
      id: "uno_94",
      name: "Fiat Uno Mille 1994",
      bodyType: "quadrado",
      engine: "Fire 1.0",
      cyl: 4,
      hp: 58,
      torque: 8.5,
      weight: 810,
      drivetrain: "FWD",
      price: 12000,
      color: "#e2e8f0"
    },
    {
      id: "corsa_98",
      name: "Corsa Wind 1.6 1998",
      bodyType: "hatch",
      engine: "Família I 1.6",
      cyl: 4,
      hp: 92,
      torque: 13.0,
      weight: 895,
      drivetrain: "FWD",
      price: 16500,
      color: "#64748b"
    },
    {
      id: "civic_vti_95",
      name: "Civic VTi 1995",
      bodyType: "hatch",
      engine: "B16A2 VTEC",
      cyl: 4,
      hp: 160,
      torque: 15.3,
      weight: 1080,
      drivetrain: "FWD",
      price: 36000,
      color: "#1e293b"
    },
    {
      id: "opala_84",
      name: "Opala Comodoro 4.1 1984",
      bodyType: "seda",
      engine: "250-S 6 Cil",
      cyl: 6,
      hp: 148,
      torque: 29.5,
      weight: 1290,
      drivetrain: "RWD",
      price: 34000,
      color: "#7f1d1d"
    }
  ];

  const PARTS = [
    { id: "filtro", name: "Filtro Esportivo Cônico", price: 650, hp: 4, torque: 0.5, weight: -1.5, tag: "filtro", desc: "Melhora fluxo de ar em giros altos." },
    { id: "escape", name: "Coletor & Escape Esportivo", price: 1850, hp: 9, torque: 1.5, weight: -6, tag: "escape", desc: "Som mais encorpado e ponteira esportiva." },
    { id: "comando", name: "Comando de Válvulas 276°", price: 3100, hp: 16, torque: 2.0, weight: 0.5, tag: "comando", desc: "Mais fôlego em giro alto e lenta mais nervosa." },
    { id: "turbo", name: "Kit Turbo .50 + Intercooler", price: 6400, hp: 54, torque: 8.8, weight: 14, tag: "turbo", desc: "Pressurização com assobio de turbina e intercooler." },
    { id: "rosca", name: "Suspensão de Rosca", price: 2200, hp: 0, torque: 0, weight: -3, tag: "rosca", desc: "Rebaixa a altura do carro na garagem e pista." },
    { id: "rodas", name: "Rodas Aro 15\" Esportivas", price: 3200, hp: 2, torque: 0.4, weight: -7, tag: "rodas", desc: "Rodas mais leves e detalhadas." }
  ];

  function createInitialState() {
    const startCar = CARS[0];
    return {
      version: 4,
      started: false,
      audio: true,
      money: 25000,
      currentSpot: "garagem",
      mode: "garagem", // "garagem" | "arrancada"
      inventory: [],
      car: {
        ...startCar,
        installed: []
      },
      lastSave: null
    };
  }

  let state = loadState();

  const sim = {
    engineOn: false,
    rpm: 0,
    targetRpm: 0,
    revTimer: 0,
    wheelAngle: 0,
    trackScroll: 0,
    smoke: [],
    flame: 0,
    lastTime: performance.now(),
    soundCooldown: 0,
    audioCtx: null,
    activeTab: "pecas",
    msg: "Abra o Mapa para ir direto para Oficina, Loja de Usados ou Pista de Arrancada.",
    drag: {
      running: false,
      holdingGas: false,
      meters: 0,
      target: 201,
      speedKmh: 0,
      gear: 1,
      elapsed: 0,
      rivalMeters: 0,
      rivalSpeedKmh: 0,
      status: "Evento 201m • Toque em Largar / Acelerar"
    }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      return {
        ...base,
        ...parsed,
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
        car: {
          ...base.car,
          ...(parsed.car || {}),
          installed: Array.isArray(parsed.car?.installed) ? parsed.car.installed : []
        }
      };
    } catch (_) {
      return createInitialState();
    }
  }

  function saveGame(notify = false) {
    state.lastSave = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      if (notify) setMsg(`Progresso salvo às ${state.lastSave}.`);
    } catch (_) {
      if (notify) setMsg("Falha ao salvar localmente.");
    }
  }

  function setMsg(text) {
    sim.msg = text;
    const el = document.getElementById("drawer-msg");
    if (el) el.textContent = text;
  }

  function fmtBRL(val) {
    return Number(val || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    });
  }

  function getCarSpecs(car) {
    let hp = car.hp;
    let torque = car.torque;
    let weight = car.weight;
    let lowered = false;
    let sportWheels = false;
    let sportExhaust = false;
    let turbo = false;
    let cam = false;

    for (const id of car.installed) {
      const p = PARTS.find((x) => x.id === id);
      if (!p) continue;
      hp += p.hp;
      torque += p.torque;
      weight += p.weight;
      if (p.tag === "rosca") lowered = true;
      if (p.tag === "rodas") sportWheels = true;
      if (p.tag === "escape") sportExhaust = true;
      if (p.tag === "turbo") turbo = true;
      if (p.tag === "comando") cam = true;
    }

    return {
      hp: Math.round(hp),
      torque: Number(torque.toFixed(1)),
      weight: Math.round(weight),
      lowered,
      sportWheels,
      sportExhaust,
      turbo,
      cam
    };
  }

  function playEngineAudio(rpm, hasTurbo, isPop) {
    if (!state.audio) return;
    try {
      if (!sim.audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        sim.audioCtx = new Ctx();
      }
      if (sim.audioCtx.state === "suspended") {
        sim.audioCtx.resume();
      }
      const now = sim.audioCtx.currentTime;
      const cylMult = state.car.cyl === 6 ? 0.8 : 1.0;
      const freq = (26 + (rpm / 7400) * 145) * cylMult;

      const osc = sim.audioCtx.createOscillator();
      const sub = sim.audioCtx.createOscillator();
      const filter = sim.audioCtx.createBiquadFilter();
      const gain = sim.audioCtx.createGain();

      osc.type = "sawtooth";
      sub.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      sub.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(230 + (rpm / 7400) * 1900, now);

      const amp = Math.min(0.085, 0.024 + (rpm / 7400) * 0.048);
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.15);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(sim.audioCtx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.15);
      sub.stop(now + 0.15);

      if (hasTurbo && rpm > 3600) {
        const tOsc = sim.audioCtx.createOscillator();
        const tGain = sim.audioCtx.createGain();
        tOsc.type = "sine";
        tOsc.frequency.setValueAtTime(1300 + (rpm / 7400) * 1350, now);
        tOsc.frequency.exponentialRampToValueAtTime(720, now + 0.18);
        tGain.gain.setValueAtTime(0.022, now);
        tGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.18);
        tOsc.connect(tGain);
        tGain.connect(sim.audioCtx.destination);
        tOsc.start(now);
        tOsc.stop(now + 0.18);
      }

      if (isPop) {
        const pOsc = sim.audioCtx.createOscillator();
        const pGain = sim.audioCtx.createGain();
        pOsc.type = "square";
        pOsc.frequency.setValueAtTime(160, now);
        pOsc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
        pGain.gain.setValueAtTime(0.045, now);
        pGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
        pOsc.connect(pGain);
        pGain.connect(sim.audioCtx.destination);
        pOsc.start(now);
        pOsc.stop(now + 0.09);
      }
    } catch (_) {}
  }

  function travelToSpot(spotId) {
    const loc = MAP_LOCATIONS.find((m) => m.id === spotId);
    if (!loc) return;

    state.currentSpot = loc.id;
    state.mode = loc.mode;
    closeMapModal();

    if (loc.mode === "arrancada") {
      closeDrawer();
      resetDragEvent("Pista de Arrancada 201m • Toque em Largar / Acelerar");
    } else {
      sim.drag.running = false;
      sim.drag.holdingGas = false;
      if (loc.tab) {
        openDrawer(loc.tab);
      } else {
        closeDrawer();
      }
    }

    saveGame(false);
    renderAll();
  }

  function openMapModal() {
    closeDrawer();
    renderMapModal();
    document.getElementById("map-modal")?.classList.remove("hidden");
  }

  function closeMapModal() {
    document.getElementById("map-modal")?.classList.add("hidden");
  }

  function renderMapModal() {
    const grid = document.getElementById("map-spots-grid");
    if (!grid) return;
    grid.innerHTML = "";

    MAP_LOCATIONS.forEach((loc) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `map-spot-btn ${state.currentSpot === loc.id ? "current" : ""}`;
      btn.innerHTML = `
        <span class="map-spot-title">${loc.name}</span>
        <span class="map-spot-sub">${loc.subtitle}</span>
      `;
      btn.addEventListener("click", () => travelToSpot(loc.id));
      grid.appendChild(btn);
    });
  }

  function resetDragEvent(msgText) {
    sim.drag.running = false;
    sim.drag.holdingGas = false;
    sim.drag.meters = 0;
    sim.drag.speedKmh = 0;
    sim.drag.gear = 1;
    sim.drag.elapsed = 0;
    sim.drag.rivalMeters = 0;
    sim.drag.rivalSpeedKmh = 0;
    if (msgText) sim.drag.status = msgText;
    updateDragUI();
  }

  function startOrHoldDragGas(pressed) {
    const specs = getCarSpecs(state.car);
    sim.drag.holdingGas = pressed;
    if (pressed) {
      sim.engineOn = true;
      if (!sim.drag.running && sim.drag.meters < sim.drag.target) {
        sim.drag.running = true;
        sim.drag.elapsed = 0;
        sim.drag.meters = 0;
        sim.drag.rivalMeters = 0;
        sim.drag.speedKmh = 14;
        sim.drag.rivalSpeedKmh = 13;
        sim.drag.gear = 1;
        playEngineAudio(5400, specs.turbo, false);
      }
    }
  }

  function shiftDragGear() {
    if (!sim.drag.running) return;
    if (sim.drag.gear < 5) {
      sim.drag.gear += 1;
      sim.rpm = Math.max(3200, sim.rpm - 1400);
      sim.flame = 0.22;
      playEngineAudio(sim.rpm, getCarSpecs(state.car).turbo, true);
      updateDragUI();
    }
  }

  function updateDragUI() {
    const el = document.getElementById("drag-info");
    if (!el) return;
    const d = sim.drag;
    if (d.running) {
      el.textContent = `${Math.min(201, Math.round(d.meters))}m / 201m • ${Math.round(d.speedKmh)} km/h • ${d.gear}ª • ${d.elapsed.toFixed(2)}s`;
    } else {
      el.textContent = d.status;
    }
  }

  function buyPart(partId, installDirect) {
    const part = PARTS.find((p) => p.id === partId);
    if (!part) return;
    if (state.money < part.price) {
      setMsg(`Saldo insuficiente para ${part.name}.`);
      return;
    }
    state.money -= part.price;
    if (installDirect) {
      if (!state.car.installed.includes(part.id)) state.car.installed.push(part.id);
      setMsg(`Comprado e instalado: ${part.name}.`);
    } else {
      state.inventory.push(part.id);
      setMsg(`Adicionado ao inventário: ${part.name}.`);
    }
    saveGame(false);
    renderAll();
  }

  function installPartFromInv(idx) {
    if (idx < 0 || idx >= state.inventory.length) return;
    const id = state.inventory[idx];
    if (state.car.installed.includes(id)) {
      setMsg("Essa peça já está instalada.");
      return;
    }
    const part = PARTS.find((p) => p.id === id);
    state.inventory.splice(idx, 1);
    state.car.installed.push(id);
    setMsg(`Instalado: ${part ? part.name : id}.`);
    saveGame(false);
    renderAll();
  }

  function removePartToInv(partId) {
    const idx = state.car.installed.indexOf(partId);
    if (idx === -1) return;
    const part = PARTS.find((p) => p.id === partId);
    state.car.installed.splice(idx, 1);
    state.inventory.push(partId);
    setMsg(`Removido para o inventário: ${part ? part.name : partId}.`);
    saveGame(false);
    renderAll();
  }

  function sellPartFromInv(idx) {
    if (idx < 0 || idx >= state.inventory.length) return;
    const id = state.inventory[idx];
    const part = PARTS.find((p) => p.id === id);
    const refund = part ? Math.round(part.price * 0.7) : 200;
    state.inventory.splice(idx, 1);
    state.money += refund;
    setMsg(`Peça vendida por ${fmtBRL(refund)}.`);
    saveGame(false);
    renderAll();
  }

  function buyOrSwapCar(carId) {
    const target = CARS.find((c) => c.id === carId);
    if (!target) return;
    if (state.car.id === target.id) {
      setMsg(`Você já está com ${target.name}.`);
      return;
    }
    const tradeIn = Math.round(state.car.price * 0.75);
    const available = state.money + tradeIn;
    if (available < target.price) {
      setMsg(`Falta dinheiro: ${target.name} custa ${fmtBRL(target.price)} (saldo + troca = ${fmtBRL(available)}).`);
      return;
    }
    state.money = available - target.price;
    state.car = {
      ...target,
      installed: []
    };
    sim.engineOn = true;
    sim.rpm = 1200;
    playEngineAudio(1500, false, false);
    setMsg(`Agora você está com ${target.name} (${target.engine})!`);
    saveGame(false);
    renderAll();
  }

  function openDrawer(tab = "pecas") {
    sim.activeTab = tab;
    document.getElementById("game-drawer")?.classList.remove("hidden");
    renderDrawer();
  }

  function closeDrawer() {
    document.getElementById("game-drawer")?.classList.add("hidden");
  }

  function renderDrawer() {
    const specs = getCarSpecs(state.car);

    document.querySelectorAll(".drawer-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === sim.activeTab);
    });
    document.querySelectorAll(".drawer-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${sim.activeTab}`);
    });

    const msgEl = document.getElementById("drawer-msg");
    if (msgEl) msgEl.textContent = sim.msg;

    // Peças
    const pecasEl = document.getElementById("tab-pecas");
    if (pecasEl) {
      pecasEl.innerHTML = "";
      PARTS.forEach((p) => {
        const installed = state.car.installed.includes(p.id);
        const inInv = state.inventory.includes(p.id);
        const canBuy = state.money >= p.price;
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-top">
            <span class="item-title">${p.name}</span>
            <span class="item-price">${fmtBRL(p.price)}</span>
          </div>
          <div class="item-desc">${p.desc}</div>
          <div class="item-compat">${p.hp >= 0 ? "+" : ""}${p.hp} cv • ${p.torque >= 0 ? "+" : ""}${p.torque.toFixed(1)} kgfm • ${p.weight >= 0 ? "+" : ""}${p.weight} kg</div>
          <div class="item-actions">
            <button type="button" class="mini-btn" data-act="buy" ${!canBuy || installed ? "disabled" : ""}>
              ${installed ? "Instalado" : inInv ? "Comprar +1" : "Comprar"}
            </button>
            <button type="button" class="mini-btn install" data-act="buyinst" ${!canBuy || installed ? "disabled" : ""}>
              Comprar e Instalar
            </button>
          </div>
        `;
        card.querySelector('[data-act="buy"]')?.addEventListener("click", () => buyPart(p.id, false));
        card.querySelector('[data-act="buyinst"]')?.addEventListener("click", () => buyPart(p.id, true));
        pecasEl.appendChild(card);
      });
    }

    // Carros
    const carrosEl = document.getElementById("tab-carros");
    if (carrosEl) {
      carrosEl.innerHTML = "";
      const tradeVal = Math.round(state.car.price * 0.75);
      CARS.forEach((c) => {
        const current = state.car.id === c.id;
        const affordable = state.money + tradeVal >= c.price;
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
          <div class="item-top">
            <span class="item-title">${c.name}</span>
            <span class="item-price">${fmtBRL(c.price)}</span>
          </div>
          <div class="item-desc">${c.engine} • ${c.hp} cv • ${c.torque.toFixed(1)} kgfm • ${c.weight} kg • ${c.drivetrain}</div>
          <div class="item-compat">Troca do atual vale ~${fmtBRL(tradeVal)}</div>
          <div class="item-actions">
            <button type="button" class="mini-btn ${current ? "" : "install"}" ${current || !affordable ? "disabled" : ""}>
              ${current ? "Veículo Atual" : "Comprar / Trocar"}
            </button>
          </div>
        `;
        if (!current) {
          card.querySelector("button")?.addEventListener("click", () => buyOrSwapCar(c.id));
        }
        carrosEl.appendChild(card);
      });
    }

    // Inventário
    const invEl = document.getElementById("tab-inventario");
    if (invEl) {
      invEl.innerHTML = `<div class="item-compat">INSTALADAS (${state.car.installed.length})</div>`;
      if (state.car.installed.length === 0) {
        invEl.innerHTML += `<div class="item-card"><span class="item-desc">Nenhuma peça extra instalada.</span></div>`;
      } else {
        state.car.installed.forEach((id) => {
          const p = PARTS.find((x) => x.id === id);
          if (!p) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top"><span class="item-title">${p.name}</span><span class="item-price">Ativa</span></div>
            <div class="item-actions"><button type="button" class="mini-btn remove">Remover p/ Inventário</button></div>
          `;
          card.querySelector("button")?.addEventListener("click", () => removePartToInv(id));
          invEl.appendChild(card);
        });
      }

      invEl.innerHTML += `<div class="item-compat" style="margin-top:6px;">NO INVENTÁRIO (${state.inventory.length})</div>`;
      if (state.inventory.length === 0) {
        invEl.innerHTML += `<div class="item-card"><span class="item-desc">Inventário vazio.</span></div>`;
      } else {
        state.inventory.forEach((id, i) => {
          const p = PARTS.find((x) => x.id === id);
          if (!p) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top"><span class="item-title">${p.name}</span><span class="item-price">Guardada</span></div>
            <div class="item-actions">
              <button type="button" class="mini-btn install" data-k="inst">Instalar</button>
              <button type="button" class="mini-btn remove" data-k="sell">Vender (${fmtBRL(Math.round(p.price * 0.7))})</button>
            </div>
          `;
          card.querySelector('[data-k="inst"]')?.addEventListener("click", () => installPartFromInv(i));
          card.querySelector('[data-k="sell"]')?.addEventListener("click", () => sellPartFromInv(i));
          invEl.appendChild(card);
        });
      }
    }

    // Ficha
    const fichaEl = document.getElementById("tab-ficha");
    if (fichaEl) {
      fichaEl.innerHTML = `
        <div class="spec-box">
          <div class="spec-row"><span>Veículo</span><strong>${state.car.name}</strong></div>
          <div class="spec-row"><span>Motor</span><strong>${state.car.engine} (${state.car.cyl} cil.)</strong></div>
          <div class="spec-row"><span>Tração</span><strong>${state.car.drivetrain}</strong></div>
          <div class="spec-row"><span>Potência</span><strong>${specs.hp} cv</strong></div>
          <div class="spec-row"><span>Torque</span><strong>${specs.torque.toFixed(1)} kgfm</strong></div>
          <div class="spec-row"><span>Peso</span><strong>${specs.weight} kg</strong></div>
          <div class="spec-row"><span>Último Save</span><strong>${state.lastSave || "Auto"}</strong></div>
        </div>
        <button type="button" class="btn-primary" id="btn-save-now">Salvar Agora</button>
      `;
      fichaEl.querySelector("#btn-save-now")?.addEventListener("click", () => {
        saveGame(true);
        renderDrawer();
      });
    }
  }

  function renderAll() {
    const isDrag = state.mode === "arrancada";
    document.getElementById("hud-top")?.classList.toggle("hud-hidden", !state.started);
    document.getElementById("start-overlay")?.classList.toggle("hidden", state.started);
    document.getElementById("garage-dock")?.classList.toggle("hud-hidden", !state.started || isDrag);
    document.getElementById("drag-dock")?.classList.toggle("hud-hidden", !state.started || !isDrag);

    const specs = getCarSpecs(state.car);
    const nameEl = document.getElementById("hud-car-name");
    const specEl = document.getElementById("hud-car-spec");
    const moneyEl = document.getElementById("hud-money");
    const audioBtn = document.getElementById("btn-audio");
    const engBtn = document.getElementById("btn-engine-toggle");

    if (nameEl) nameEl.textContent = state.car.name;
    if (specEl) specEl.textContent = `${state.car.engine} • ${specs.hp} cv • ${specs.torque.toFixed(1)} kgfm • ${specs.weight} kg`;
    if (moneyEl) moneyEl.textContent = fmtBRL(state.money);

    if (audioBtn) {
      audioBtn.textContent = state.audio ? "Som: ON" : "Som: OFF";
      audioBtn.classList.toggle("muted", !state.audio);
    }

    if (engBtn) {
      engBtn.textContent = sim.engineOn ? "Desligar" : "Ligar Motor";
      engBtn.classList.toggle("active", sim.engineOn);
    }

    if (!document.getElementById("game-drawer")?.classList.contains("hidden")) {
      renderDrawer();
    }
  }

  function drawDetailedCar(ctx, car, specs, centerX, bodyY, wheelY, wheelR, isRival = false) {
    ctx.save();
    ctx.translate(centerX, bodyY);

    // Sombra realista no piso
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(0, wheelY - bodyY + wheelR + 2, 178, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Labareda de escape em corte/troca
    if (!isRival && sim.flame > 0) {
      ctx.fillStyle = `rgba(251, 146, 60, ${Math.min(1, sim.flame * 3.5)})`;
      ctx.beginPath();
      ctx.ellipse(-182, -14, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Escapamento traseiro
    ctx.strokeStyle = specs.sportExhaust ? "#e2e8f0" : "#64748b";
    ctx.lineWidth = specs.sportExhaust ? 8 : 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-154, -14);
    ctx.lineTo(-174, -14);
    ctx.stroke();

    // Carroceria detalhada com proporções distintas
    ctx.fillStyle = isRival ? "#475569" : car.color;
    ctx.strokeStyle = "#06080c";
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.beginPath();

    if (car.bodyType === "seda") {
      ctx.moveTo(-156, -18);
      ctx.lineTo(-152, -68);
      ctx.lineTo(-82, -70);
      ctx.lineTo(-40, -120);
      ctx.lineTo(74, -120);
      ctx.lineTo(114, -68);
      ctx.lineTo(172, -58);
      ctx.lineTo(176, -20);
      ctx.lineTo(164, -12);
      ctx.lineTo(-148, -12);
    } else if (car.bodyType === "hatch") {
      ctx.moveTo(-150, -18);
      ctx.quadraticCurveTo(-146, -72, -104, -114);
      ctx.lineTo(72, -116);
      ctx.quadraticCurveTo(116, -106, 142, -64);
      ctx.lineTo(170, -54);
      ctx.lineTo(174, -20);
      ctx.lineTo(162, -12);
      ctx.lineTo(-144, -12);
    } else {
      // Quadrado clássico (Gol / Uno)
      ctx.moveTo(-152, -18);
      ctx.lineTo(-148, -72);
      ctx.lineTo(-116, -124);
      ctx.lineTo(68, -124);
      ctx.lineTo(112, -72);
      ctx.lineTo(168, -58);
      ctx.lineTo(172, -20);
      ctx.lineTo(160, -12);
      ctx.lineTo(-146, -12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Friso lateral e maçaneta
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(-146, -42, 312, 4);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-12, -74, 22, 6);

    // Vidros com moldura e reflexo
    ctx.fillStyle = "#0d1624";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-106, -74);
    ctx.lineTo(-88, -114);
    ctx.lineTo(-8, -114);
    ctx.lineTo(-8, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(4, -74);
    ctx.lineTo(4, -114);
    ctx.lineTo(60, -114);
    ctx.lineTo(96, -74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reflexo diagonal no vidro
    ctx.strokeStyle = "rgba(186, 230, 253, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-74, -108);
    ctx.lineTo(-92, -78);
    ctx.moveTo(22, -108);
    ctx.lineTo(6, -78);
    ctx.stroke();

    // Intercooler frontal se tiver kit turbo
    if (!isRival && specs.turbo) {
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.fillRect(166, -44, 10, 24);
      ctx.strokeRect(166, -44, 10, 24);
    }

    // Para-choques, farol e lanterna
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(166, -24, 12, 12);
    ctx.fillRect(-162, -24, 12, 12);

    ctx.fillStyle = "#fde68a";
    ctx.fillRect(154, -52, 13, 13);

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-155, -56, 10, 18);

    ctx.restore();

    // Rodas girando com pneu e aro
    [-90, 112].forEach((offsetX) => {
      const wx = centerX + offsetX;

      // Cavidade escura da roda
      ctx.fillStyle = "#06080c";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR + 6, Math.PI, 0);
      ctx.fill();

      // Pneu
      ctx.fillStyle = "#121720";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#06080c";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Aro giratório
      ctx.save();
      ctx.translate(wx, wheelY);
      ctx.rotate(sim.wheelAngle);

      ctx.fillStyle = specs.sportWheels ? "#e2e8f0" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, wheelR * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.5;
      const spokes = specs.sportWheels ? 6 : 4;
      for (let i = 0; i < spokes; i++) {
        const ang = (i * Math.PI * 2) / spokes;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * wheelR * 0.56, Math.sin(ang) * wheelR * 0.56);
        ctx.stroke();
      }

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawScene(ctx, w, h, specs, now) {
    const groundY = h * 0.76;

    if (state.mode === "arrancada") {
      // Cenário de Arrancada (201m)
      const sky = ctx.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, "#141018");
      sky.addColorStop(1, "#251922");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, groundY);

      // Pórtico de largada
      ctx.fillStyle = "#27272a";
      ctx.fillRect(110, groundY - 190, 12, 190);
      ctx.fillRect(92, groundY - 198, 48, 26);
      ctx.fillStyle = sim.drag.running ? "#22c55e" : "#ef4444";
      ctx.beginPath();
      ctx.arc(116, groundY - 185, 7, 0, Math.PI * 2);
      ctx.fill();

      // Pista preparada
      ctx.fillStyle = "#11151d";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      ctx.strokeStyle = "#f4a261";
      ctx.lineWidth = 3;
      ctx.setLineDash([34, 24]);
      ctx.lineDashOffset = sim.trackScroll;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 42);
      ctx.lineTo(w, groundY + 42);
      ctx.stroke();
      ctx.setLineDash([]);

      // Barra de progresso 201m
      const pct = Math.min(1, sim.drag.meters / sim.drag.target);
      ctx.fillStyle = "rgba(10,14,21,0.84)";
      ctx.fillRect(20, 14, 250, 26);
      ctx.fillStyle = "#e63946";
      ctx.fillRect(22, 16, 246 * pct, 22);
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`ARRANCADA 201m: ${Math.min(201, Math.round(sim.drag.meters))}m`, 30, 31);
    } else {
      // Cenário de Garagem / Oficina / Preparação
      const wall = ctx.createLinearGradient(0, 0, 0, groundY);
      wall.addColorStop(0, "#141c28");
      wall.addColorStop(1, "#0c1118");
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, w, groundY);

      // Faixa decorativa da garagem
      ctx.fillStyle = "#192332";
      ctx.fillRect(0, groundY - 140, w, 140);
      ctx.fillStyle = state.currentSpot === "concessionaria" ? "#f4a261" : "#e63946";
      ctx.fillRect(0, groundY - 144, w, 4);

      // Bancada de oficina à esquerda
      ctx.fillStyle = "#222e42";
      ctx.fillRect(42, groundY - 125, 195, 125);
      ctx.fillStyle = "#364661";
      ctx.fillRect(36, groundY - 133, 207, 10);

      // Piso da garagem
      ctx.fillStyle = "#181e29";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Badge do local atual no canto superior esquerdo
      const loc = MAP_LOCATIONS.find((m) => m.id === state.currentSpot) || MAP_LOCATIONS[0];
      ctx.fillStyle = "rgba(10,14,21,0.82)";
      ctx.fillRect(20, 14, 240, 26);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.strokeRect(20, 14, 240, 26);
      ctx.fillStyle = "#f4a261";
      ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`LOCAL: ${loc.name.toUpperCase()}`, 30, 31);
    }

    // Fumaça
    for (let i = sim.smoke.length - 1; i >= 0; i--) {
      const p = sim.smoke[i];
      p.x += p.vx;
      p.y += p.vy;
      p.r += 0.32;
      p.alpha -= 0.015;
      if (p.alpha <= 0) {
        sim.smoke.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(215, 224, 235, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const wheelR = specs.sportWheels ? 44 : 41;
    const wheelY = groundY - wheelR;
    const dropPx = specs.lowered ? 11 : 0;
    const vib = sim.engineOn ? Math.sin(now * 0.04) * (1 + sim.rpm / 3800) : 0;
    const bodyY = wheelY + dropPx + vib;

    if (state.mode === "arrancada") {
      const diffMeters = sim.drag.rivalMeters - sim.drag.meters;
      const rivalX = Math.min(680, Math.max(260, 490 + diffMeters * 9));
      drawDetailedCar(ctx, CARS[3], { sportWheels: false, sportExhaust: false, turbo: false }, rivalX, bodyY - 12, wheelY - 8, wheelR - 2, true);
    }

    drawDetailedCar(ctx, state.car, specs, 490, bodyY, wheelY, wheelR, false);

    // RPM no canto superior direito
    ctx.fillStyle = "rgba(10,14,21,0.82)";
    ctx.fillRect(w - 224, 14, 208, 30);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.strokeRect(w - 224, 14, 208, 30);
    ctx.fillStyle = sim.engineOn ? "#2ec4b6" : "#98a6ba";
    ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      sim.engineOn ? `${state.car.engine} • ${Math.round(sim.rpm)} RPM` : "MOTOR DESLIGADO",
      w - 212,
      33
    );
  }

  function step(now) {
    const dt = Math.min(0.05, (now - sim.lastTime) / 1000);
    sim.lastTime = now;

    const specs = getCarSpecs(state.car);
    if (sim.flame > 0) sim.flame = Math.max(0, sim.flame - dt);

    if (state.mode === "arrancada" && sim.drag.running) {
      sim.drag.elapsed += dt;
      const gasMult = sim.drag.holdingGas ? 1.0 : 0.25;
      const powerRatio = (specs.hp * 0.72 + specs.torque * 9.2) / Math.max(550, specs.weight);
      const gearCap = 58 + sim.drag.gear * 38;

      sim.drag.speedKmh = Math.min(gearCap, sim.drag.speedKmh + powerRatio * 145 * gasMult * dt);
      sim.drag.meters += (sim.drag.speedKmh / 3.6) * dt;

      sim.drag.rivalSpeedKmh = Math.min(168, sim.drag.rivalSpeedKmh + 64 * dt);
      sim.drag.rivalMeters += (sim.drag.rivalSpeedKmh / 3.6) * dt;

      sim.targetRpm = Math.min(7200, 2600 + (sim.drag.speedKmh / gearCap) * 4400);
      sim.rpm += (sim.targetRpm - sim.rpm) * Math.min(1, dt * 10);
      sim.wheelAngle += dt * (sim.drag.speedKmh * 0.45);
      sim.trackScroll += dt * (sim.drag.speedKmh * 13);

      if (sim.drag.meters >= sim.drag.target) {
        sim.drag.running = false;
        sim.drag.holdingGas = false;
        const won = sim.drag.meters >= sim.drag.rivalMeters;
        const prize = won ? 3000 + Math.round(specs.hp * 10) : 1000;
        state.money += prize;
        sim.drag.status = won
          ? `Vitória em ${sim.drag.elapsed.toFixed(2)}s! +${fmtBRL(prize)}`
          : `201m em ${sim.drag.elapsed.toFixed(2)}s • Prêmio ${fmtBRL(prize)}`;
        saveGame(false);
        renderAll();
      }
      updateDragUI();
    } else if (sim.engineOn) {
      const idleBase = specs.cam ? 1100 + Math.sin(now * 0.025) * 140 : 940;
      if (sim.revTimer > 0) {
        sim.revTimer -= dt;
        sim.targetRpm = 6900;
        if (sim.rpm > 6500 && Math.random() < 0.25) {
          sim.flame = 0.14;
          playEngineAudio(sim.rpm, specs.turbo, true);
        }
      } else {
        sim.targetRpm = idleBase;
      }
      sim.rpm += (sim.targetRpm - sim.rpm) * Math.min(1, dt * 9);
      sim.wheelAngle += dt * (sim.rpm / 1600);
    } else {
      sim.rpm += (0 - sim.rpm) * Math.min(1, dt * 10);
      if (sim.rpm < 20) sim.rpm = 0;
    }

    sim.soundCooldown -= dt;
    if (sim.engineOn && sim.rpm > 200 && sim.soundCooldown <= 0) {
      sim.soundCooldown = Math.max(0.075, 0.15 - (sim.rpm / 7400) * 0.07);
      playEngineAudio(sim.rpm, specs.turbo, false);
    }

    if (sim.engineOn && Math.random() < (sim.rpm > 3500 ? 0.45 : 0.14)) {
      sim.smoke.push({
        x: 315,
        y: 386,
        vx: -1.5 - Math.random() * 1.6,
        vy: -0.35 - Math.random() * 0.5,
        r: 4 + Math.random() * 3,
        alpha: 0.4
      });
    }

    const canvas = document.getElementById("game-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        drawScene(ctx, canvas.width, canvas.height, specs, now);
      }
    }

    requestAnimationFrame(step);
  }

  function bindEvents() {
    document.getElementById("btn-start")?.addEventListener("click", () => {
      state.started = true;
      sim.engineOn = true;
      sim.rpm = 1150;
      playEngineAudio(1500, false, false);
      saveGame(false);
      renderAll();
    });

    document.getElementById("btn-reset")?.addEventListener("click", () => {
      state = createInitialState();
      state.started = true;
      sim.engineOn = true;
      sim.rpm = 1050;
      resetDragEvent("Evento 201m • Toque em Largar / Acelerar");
      setMsg("Novo save criado com R$ 25.000 e VW Gol CL 1988.");
      saveGame(false);
      renderAll();
    });

    document.getElementById("btn-open-map")?.addEventListener("click", openMapModal);
    document.getElementById("btn-dock-map")?.addEventListener("click", openMapModal);
    document.getElementById("btn-close-map")?.addEventListener("click", closeMapModal);

    document.getElementById("btn-audio")?.addEventListener("click", () => {
      state.audio = !state.audio;
      if (state.audio) playEngineAudio(1500, false, false);
      saveGame(false);
      renderAll();
    });

    document.getElementById("btn-save")?.addEventListener("click", () => {
      saveGame(true);
      renderAll();
    });

    document.getElementById("btn-open-garage")?.addEventListener("click", () => openDrawer("pecas"));
    document.getElementById("btn-dock-workshop")?.addEventListener("click", () => openDrawer("pecas"));
    document.getElementById("btn-close-drawer")?.addEventListener("click", closeDrawer);

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab) openDrawer(btn.dataset.tab);
      });
    });

    document.getElementById("btn-engine-toggle")?.addEventListener("click", () => {
      sim.engineOn = !sim.engineOn;
      if (sim.engineOn) {
        sim.rpm = 1150;
        playEngineAudio(1500, getCarSpecs(state.car).turbo, false);
      } else {
        sim.revTimer = 0;
      }
      renderAll();
    });

    document.getElementById("btn-rev-once")?.addEventListener("click", () => {
      const specs = getCarSpecs(state.car);
      sim.engineOn = true;
      sim.revTimer = 0.85;
      sim.flame = 0.16;
      playEngineAudio(6600, specs.turbo, true);
      renderAll();
    });

    const launchBtn = document.getElementById("btn-drag-launch");
    if (launchBtn) {
      launchBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        startOrHoldDragGas(true);
      });
      launchBtn.addEventListener("pointerup", (e) => {
        e.preventDefault();
        startOrHoldDragGas(false);
      });
      launchBtn.addEventListener("pointerleave", () => startOrHoldDragGas(false));
      launchBtn.addEventListener("pointercancel", () => startOrHoldDragGas(false));
    }

    document.getElementById("btn-drag-shift")?.addEventListener("click", shiftDragGear);
    document.getElementById("btn-drag-retry")?.addEventListener("click", () => {
      resetDragEvent("Evento 201m • Pronto para largar");
    });
  }

  function init() {
    bindEvents();
    renderAll();
    requestAnimationFrame(step);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
