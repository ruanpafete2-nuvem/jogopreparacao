(() => {
  "use strict";

  const SAVE_KEY = "br_garage_2d_etapa1_save";

  // Mapa lateral da cidade em metros (0m a 2400m) com estabelecimentos visitáveis
  const CITY_SPOTS = [
    { id: "garagem", label: "Garagem do Jogador", xMeters: 120, tab: "ficha", color: "#2ec4b6" },
    { id: "oficina", label: "Oficina & Preparação", xMeters: 520, tab: "pecas", color: "#e63946" },
    { id: "concessionaria", label: "Concessionária Usados", xMeters: 980, tab: "concessionaria", color: "#f4a261" },
    { id: "arrancada", label: "Pista de Arrancada (201m)", xMeters: 1560, tab: null, color: "#38bdf8" }
  ];

  const CARS = [
    {
      id: "gol_quadrado_88",
      name: "VW Gol CL 1988",
      style: "quadrado",
      engine: "AP 1.8",
      cyl: 4,
      hp: 92,
      torque: 15.2,
      weight: 920,
      drivetrain: "FWD",
      price: 16000,
      color: "#b8292f"
    },
    {
      id: "chevette_86",
      name: "Chevette SL 1986",
      style: "seda",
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
      style: "quadrado",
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
      style: "hatch",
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
      style: "hatch",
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
      style: "seda",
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
    { id: "filtro", name: "Filtro Esportivo Cônico", price: 650, hp: 4, torque: 0.5, weight: -1.5, tag: "filtro", desc: "Melhora a respiração do motor em giros altos." },
    { id: "escape", name: "Coletor & Escape Esportivo", price: 1850, hp: 9, torque: 1.5, weight: -6, tag: "escape", desc: "Reduz restrição de gases e deixa o som mais encorpado." },
    { id: "comando", name: "Comando de Válvulas 276°", price: 3100, hp: 16, torque: 2.0, weight: 0.5, tag: "comando", desc: "Aumenta fôlego em alta rotação e altera a lenta." },
    { id: "turbo", name: "Kit Turbo .50 + Intercooler", price: 6400, hp: 54, torque: 8.8, weight: 14, tag: "turbo", desc: "Pressurização com assobio de turbina e ganho forte de torque." },
    { id: "rosca", name: "Suspensão de Rosca", price: 2200, hp: 0, torque: 0, weight: -3, tag: "rosca", desc: "Baixa a altura do veículo e firma o comportamento." },
    { id: "rodas", name: "Rodas Aro 15\" Esportivas", price: 3200, hp: 2, torque: 0.4, weight: -7, tag: "rodas", desc: "Rodas mais leves com visual esportivo." }
  ];

  function createInitialState() {
    const startCar = CARS[0];
    return {
      version: 1,
      started: false,
      audio: true,
      money: 25000,
      worldMeters: 120,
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
    speedMps: 0, // positivo = frente, negativo = ré
    gear: 1, // -1 = Ré, 1..5 = Marchas
    rpm: 950,
    wheelAngle: 0,
    pitch: 0, // inclinação visual da suspensão (-1 freio, +1 aceleração)
    smoke: [],
    lastTime: performance.now(),
    soundTimer: 0,
    audioCtx: null,
    activeTab: "pecas",
    msg: "Use Acelerar / Freio / Marchas para dirigir pela cidade e encoste nos locais.",
    input: {
      gas: false,
      brake: false
    },
    dragRun: {
      active: false,
      meters: 0,
      target: 201,
      time: 0,
      bestTime: null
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
      if (notify) setMsg("Falha ao acessar armazenamento local.");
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

  function getNearbySpot() {
    let closest = null;
    let minDist = 65; // metros de tolerância para entrar
    for (const spot of CITY_SPOTS) {
      const d = Math.abs(state.worldMeters - spot.xMeters);
      if (d <= minDist) {
        minDist = d;
        closest = spot;
      }
    }
    return closest;
  }

  function gearLabel(g) {
    if (g === -1) return "R";
    return `${g}ª`;
  }

  function setGear(nextGear) {
    if (nextGear < -1) nextGear = -1;
    if (nextGear > 5) nextGear = 5;
    if (nextGear === 0) nextGear = sim.gear === -1 ? 1 : -1;
    sim.gear = nextGear;
    // Pequena queda de RPM na troca de marcha
    sim.rpm = Math.max(1100, sim.rpm - 1100);
    renderHUD();
  }

  function playEngineAudio(rpm, isTurbo, isRevving) {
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

      const osc1 = sim.audioCtx.createOscillator();
      const osc2 = sim.audioCtx.createOscillator();
      const filter = sim.audioCtx.createBiquadFilter();
      const gain = sim.audioCtx.createGain();

      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(220 + (rpm / 7400) * (isRevving ? 2200 : 1500), now);

      const amp = Math.min(0.085, 0.022 + (rpm / 7400) * 0.05 + (isRevving ? 0.015 : 0));
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(sim.audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.14);
      osc2.stop(now + 0.14);

      if (isTurbo && rpm > 3600 && (sim.input.gas || isRevving)) {
        const tOsc = sim.audioCtx.createOscillator();
        const tGain = sim.audioCtx.createGain();
        tOsc.type = "sine";
        tOsc.frequency.setValueAtTime(1350 + (rpm / 7400) * 1300, now);
        tOsc.frequency.exponentialRampToValueAtTime(750, now + 0.16);
        tGain.gain.setValueAtTime(0.02, now);
        tGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.16);
        tOsc.connect(tGain);
        tGain.connect(sim.audioCtx.destination);
        tOsc.start(now);
        tOsc.stop(now + 0.16);
      }
    } catch (_) {}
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
      if (!state.car.installed.includes(part.id)) {
        state.car.installed.push(part.id);
      }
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
    const value = part ? Math.round(part.price * 0.7) : 200;
    state.inventory.splice(idx, 1);
    state.money += value;
    setMsg(`Peça vendida por ${fmtBRL(value)}.`);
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
    sim.speedMps = 0;
    sim.gear = 1;
    setMsg(`Agora você está com ${target.name} (${target.engine})!`);
    saveGame(false);
    renderAll();
  }

  function openDrawer(tab = "pecas") {
    sim.activeTab = tab;
    sim.input.gas = false;
    sim.input.brake = false;
    document.getElementById("game-drawer")?.classList.remove("hidden");
    renderDrawer();
  }

  function closeDrawer() {
    document.getElementById("game-drawer")?.classList.add("hidden");
  }

  function handleEnterSpot() {
    const spot = getNearbySpot();
    if (!spot) {
      setMsg("Aproxime-se de Garagem, Oficina, Concessionária ou Pista de Arrancada para entrar.");
      openDrawer("pecas");
      return;
    }
    if (spot.id === "arrancada") {
      sim.dragRun.active = true;
      sim.dragRun.meters = 0;
      sim.dragRun.time = 0;
      sim.gear = 1;
      sim.speedMps = 0;
      setMsg("Pista de Arrancada (201m) liberada! Segure Acelerar e troque marchas com Marcha +.");
      return;
    }
    openDrawer(spot.tab || "pecas");
    setMsg(`Entrou em ${spot.label}.`);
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

    // Aba Peças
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

    // Aba Concessionária
    const concEl = document.getElementById("tab-concessionaria");
    if (concEl) {
      concEl.innerHTML = "";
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
        concEl.appendChild(card);
      });
    }

    // Aba Inventário
    const invEl = document.getElementById("tab-inventario");
    if (invEl) {
      invEl.innerHTML = `<div class="item-compat">INSTALADAS NO CARRO (${state.car.installed.length})</div>`;
      if (state.car.installed.length === 0) {
        invEl.innerHTML += `<div class="item-card"><span class="item-desc">Nenhuma peça extra instalada.</span></div>`;
      } else {
        state.car.installed.forEach((id) => {
          const p = PARTS.find((x) => x.id === id);
          if (!p) return;
          const card = document.createElement("div");
          card.className = "item-card";
          card.innerHTML = `
            <div class="item-top"><span class="item-title">${p.name}</span><span class="item-price">Instalada</span></div>
            <div class="item-actions"><button type="button" class="mini-btn remove">Remover para Inventário</button></div>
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

    // Aba Ficha & Save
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
          <div class="spec-row"><span>Posição na Cidade</span><strong>${Math.round(state.worldMeters)} m</strong></div>
          <div class="spec-row"><span>Último Save</span><strong>${state.lastSave || "Automático"}</strong></div>
        </div>
        <button type="button" class="btn-primary" id="btn-save-now">Salvar Agora</button>
      `;
      fichaEl.querySelector("#btn-save-now")?.addEventListener("click", () => {
        saveGame(true);
        renderDrawer();
      });
    }
  }

  function renderHUD() {
    const specs = getCarSpecs(state.car);
    const kmh = Math.round(Math.abs(sim.speedMps) * 3.6);
    const spot = getNearbySpot();

    document.getElementById("hud-top")?.classList.toggle("hud-hidden", !state.started);
    document.getElementById("drive-controls")?.classList.toggle("hud-hidden", !state.started);
    document.getElementById("start-overlay")?.classList.toggle("hidden", state.started);

    const nameEl = document.getElementById("hud-car-name");
    const specEl = document.getElementById("hud-car-spec");
    const moneyEl = document.getElementById("hud-money");
    const zoneEl = document.getElementById("hud-zone-badge");
    const gearEl = document.getElementById("gear-readout");
    const enterBtn = document.getElementById("btn-enter-spot");
    const audioBtn = document.getElementById("btn-audio");

    if (nameEl) nameEl.textContent = state.car.name;
    if (specEl) specEl.textContent = `${state.car.engine} • ${specs.hp} cv • ${kmh} km/h • ${gearLabel(sim.gear)}`;
    if (moneyEl) moneyEl.textContent = fmtBRL(state.money);
    if (zoneEl) zoneEl.textContent = spot ? `Perto: ${spot.label}` : `Rua • ${Math.round(state.worldMeters)}m`;
    if (gearEl) gearEl.textContent = gearLabel(sim.gear);

    if (enterBtn) {
      enterBtn.textContent = spot ? `Entrar: ${spot.label.split(" ")[0]}` : "Oficina";
      enterBtn.classList.toggle("highlight", Boolean(spot));
    }

    if (audioBtn) {
      audioBtn.textContent = state.audio ? "Som: ON" : "Som: OFF";
      audioBtn.classList.toggle("muted", !state.audio);
    }
  }

  // Física lateral de direção, marchas, ré, frenagem, arrasto e suspensão
  function updatePhysics(dt, specs) {
    const gearRatios = {
      [-1]: -3.3,
      1: 3.5,
      2: 2.1,
      3: 1.45,
      4: 1.05,
      5: 0.82
    };
    const ratio = gearRatios[sim.gear] || 2.1;
    const dir = sim.gear === -1 ? -1 : 1;

    // Força de tração baseada em potência, torque, peso e relação de marcha
    const powerFactor = (specs.hp * 0.65 + specs.torque * 8.5) / Math.max(600, specs.weight);
    const gearBoost = Math.min(2.2, Math.abs(ratio) * 0.62);
    const maxSpeedMps = sim.gear === -1 ? 10 : 28 + sim.gear * 7.5 + (specs.hp - 90) * 0.12;

    let accel = 0;

    if (sim.input.gas) {
      accel += dir * powerFactor * gearBoost * 8.2;
    }

    if (sim.input.brake) {
      if (Math.abs(sim.speedMps) > 0.4) {
        accel += -Math.sign(sim.speedMps) * 18.5;
      } else {
        // Se parado e segurar freio, recua suavemente
        accel += -3.5;
      }
    }

    // Arrasto aerodinâmico e resistência de rolagem
    const drag = -sim.speedMps * 0.48 - Math.sign(sim.speedMps) * 0.65;
    accel += drag;

    sim.speedMps += accel * dt;
    if (sim.speedMps > maxSpeedMps) sim.speedMps = maxSpeedMps;
    if (sim.speedMps < -11) sim.speedMps = -11;
    if (Math.abs(sim.speedMps) < 0.08 && !sim.input.gas && !sim.input.brake) {
      sim.speedMps = 0;
    }

    // Avanço no mapa da cidade (0m a 2400m)
    state.worldMeters += sim.speedMps * dt;
    if (state.worldMeters < 0) {
      state.worldMeters = 0;
      sim.speedMps = Math.max(0, sim.speedMps);
    } else if (state.worldMeters > 2400) {
      state.worldMeters = 2400;
      sim.speedMps = Math.min(0, sim.speedMps);
    }

    // Cálculo de RPM
    const speedRatio = Math.min(1, Math.abs(sim.speedMps) / Math.max(1, maxSpeedMps));
    const idleBase = specs.cam ? 1120 + Math.sin(performance.now() * 0.025) * 140 : 950;
    let targetRpm = idleBase + speedRatio * 5400;
    if (sim.input.gas) targetRpm += 950;
    if (sim.input.brake && Math.abs(sim.speedMps) < 1) targetRpm = idleBase;
    targetRpm = Math.min(7200, Math.max(idleBase, targetRpm));

    sim.rpm += (targetRpm - sim.rpm) * Math.min(1, dt * 9);
    sim.wheelAngle += sim.speedMps * dt * 2.4;

    // Inclinação visual da suspensão
    const targetPitch = sim.input.gas ? -0.022 : sim.input.brake ? 0.028 : 0;
    sim.pitch += (targetPitch - sim.pitch) * Math.min(1, dt * 10);

    // Pista de arrancada (201m)
    if (sim.dragRun.active) {
      if (sim.speedMps > 0.5) {
        sim.dragRun.time += dt;
        sim.dragRun.meters += sim.speedMps * dt;
      }
      if (sim.dragRun.meters >= sim.dragRun.target) {
        sim.dragRun.active = false;
        const tempo = sim.dragRun.time.toFixed(2);
        const prize = 2500 + Math.round(specs.hp * 8);
        state.money += prize;
        if (!sim.dragRun.bestTime || sim.dragRun.time < sim.dragRun.bestTime) {
          sim.dragRun.bestTime = sim.dragRun.time;
        }
        setMsg(`201m concluídos em ${tempo}s! Prêmio: ${fmtBRL(prize)}.`);
        saveGame(false);
        renderAll();
      }
    }

    // Fumaça no escapamento / arrancada
    if ((sim.input.gas && Math.abs(sim.speedMps) < 8) || (sim.input.gas && sim.rpm > 5200 && Math.random() < 0.35)) {
      sim.smoke.push({
        x: 255,
        y: 382,
        vx: -1.8 - Math.random() * 1.5,
        vy: -0.4 - Math.random() * 0.6,
        r: 5 + Math.random() * 4,
        alpha: 0.45
      });
    }

    // Áudio contínuo do motor
    sim.soundTimer -= dt;
    if (sim.soundTimer <= 0) {
      sim.soundTimer = Math.max(0.075, 0.15 - (sim.rpm / 7400) * 0.07);
      playEngineAudio(sim.rpm, specs.turbo, sim.input.gas);
    }
  }

  function drawCityAndCar(ctx, w, h, specs) {
    const groundY = h * 0.75;
    const sidewalkY = groundY - 22;

    // Céu / fundo urbano
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkY);
    sky.addColorStop(0, "#0c1424");
    sky.addColorStop(1, "#1b283d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, sidewalkY);

    // Prédios ao fundo com paralaxe
    const bgOffset = -(state.worldMeters * 18) % 260;
    for (let x = bgOffset - 260; x < w + 260; x += 260) {
      ctx.fillStyle = "#121a28";
      ctx.fillRect(x + 12, 110, 110, sidewalkY - 110);
      ctx.fillStyle = "#162032";
      ctx.fillRect(x + 136, 150, 104, sidewalkY - 150);

      // Janelas iluminadas
      ctx.fillStyle = "rgba(253, 230, 138, 0.16)";
      for (let wy = 135; wy < sidewalkY - 50; wy += 36) {
        ctx.fillRect(x + 28, wy, 18, 14);
        ctx.fillRect(x + 58, wy, 18, 14);
        ctx.fillRect(x + 88, wy, 18, 14);
      }
    }

    // Calçada
    ctx.fillStyle = "#2b3545";
    ctx.fillRect(0, sidewalkY, w, groundY - sidewalkY);

    // Estabelecimentos e placas ao longo do mapa (1 metro = 24 px na tela em relação ao carro)
    const pxPerMeter = 24;
    const carScreenX = 280;

    CITY_SPOTS.forEach((spot) => {
      const sx = carScreenX + (spot.xMeters - state.worldMeters) * pxPerMeter;
      if (sx < -220 || sx > w + 220) return;

      // Fachada / galpão do estabelecimento
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = spot.color;
      ctx.lineWidth = 2.5;
      ctx.fillRect(sx - 68, sidewalkY - 112, 136, 112);
      ctx.strokeRect(sx - 68, sidewalkY - 112, 136, 112);

      // Porta / portão
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(sx - 34, sidewalkY - 66, 68, 66);

      // Placa superior
      ctx.fillStyle = spot.color;
      ctx.fillRect(sx - 76, sidewalkY - 140, 152, 24);
      ctx.fillStyle = "#070b10";
      ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(spot.label.toUpperCase(), sx, sidewalkY - 124);
      ctx.textAlign = "left";
    });

    // Asfalto
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, groundY, w, h - groundY);

    // Faixa central da rua
    ctx.strokeStyle = "#f4a261";
    ctx.lineWidth = 4;
    ctx.setLineDash([36, 26]);
    ctx.lineDashOffset = state.worldMeters * pxPerMeter;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 42);
    ctx.lineTo(w, groundY + 42);
    ctx.stroke();
    ctx.setLineDash([]);

    // Partículas de fumaça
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

    // Carro do jogador na cena
    const wheelR = specs.sportWheels ? 42 : 39;
    const wheelY = groundY - wheelR;
    const dropPx = specs.lowered ? 10 : 0;
    const vib = Math.sin(performance.now() * 0.04) * (0.8 + sim.rpm / 4500);
    const bodyY = wheelY + dropPx + vib;

    ctx.save();
    ctx.translate(carScreenX, bodyY);
    ctx.rotate(sim.pitch);

    // Sombra no chão
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(0, groundY - bodyY + 3, 155, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Escapamento traseiro
    ctx.strokeStyle = specs.sportExhaust ? "#e2e8f0" : "#64748b";
    ctx.lineWidth = specs.sportExhaust ? 7 : 5;
    ctx.beginPath();
    ctx.moveTo(-148, -14);
    ctx.lineTo(-172, -14);
    ctx.stroke();

    // Carroceria desenhada por estilo
    ctx.fillStyle = state.car.color;
    ctx.strokeStyle = "#07090e";
    ctx.lineWidth = 3.5;
    ctx.beginPath();

    if (state.car.style === "seda") {
      ctx.moveTo(-152, -16);
      ctx.lineTo(-148, -64);
      ctx.lineTo(-82, -66);
      ctx.lineTo(-42, -114);
      ctx.lineTo(68, -114);
      ctx.lineTo(104, -64);
      ctx.lineTo(164, -56);
      ctx.lineTo(168, -18);
      ctx.lineTo(-148, -12);
    } else if (state.car.style === "hatch") {
      ctx.moveTo(-146, -16);
      ctx.quadraticCurveTo(-142, -68, -104, -108);
      ctx.lineTo(68, -110);
      ctx.quadraticCurveTo(108, -100, 134, -62);
      ctx.lineTo(162, -52);
      ctx.lineTo(166, -18);
      ctx.lineTo(-142, -12);
    } else {
      // Quadrado (Gol / Uno)
      ctx.moveTo(-146, -16);
      ctx.lineTo(-142, -68);
      ctx.lineTo(-114, -118);
      ctx.lineTo(66, -118);
      ctx.lineTo(108, -68);
      ctx.lineTo(162, -56);
      ctx.lineTo(166, -18);
      ctx.lineTo(-142, -12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vidros laterais
    ctx.fillStyle = "#0e1726";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-104, -70);
    ctx.lineTo(-88, -108);
    ctx.lineTo(-10, -108);
    ctx.lineTo(-10, -70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(2, -70);
    ctx.lineTo(2, -108);
    ctx.lineTo(58, -108);
    ctx.lineTo(92, -70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Intercooler frontal se tiver turbo
    if (specs.turbo) {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(162, -40, 9, 22);
    }

    // Farol e lanterna
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(148, -50, 12, 12);
    ctx.fillStyle = sim.input.brake ? "#ff2a2a" : "#b91c1c";
    ctx.fillRect(-150, -52, 9, 15);

    ctx.restore();

    // Rodas girando no chão
    [-86, 108].forEach((offsetX) => {
      const wx = carScreenX + offsetX;
      ctx.fillStyle = "#07090d";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR + 5, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = "#141a23";
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(wx, wheelY);
      ctx.rotate(sim.wheelAngle);
      ctx.fillStyle = specs.sportWheels ? "#e2e8f0" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(0, 0, wheelR * 0.58, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.8;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -wheelR * 0.48, Math.sin(a) * -wheelR * 0.48);
        ctx.lineTo(Math.cos(a) * wheelR * 0.48, Math.sin(a) * wheelR * 0.48);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Instrumento compacto de RPM / Velocidade / Arrancada no canto superior direito do Canvas
    ctx.fillStyle = "rgba(10, 14, 21, 0.82)";
    ctx.fillRect(w - 244, 14, 228, 42);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.strokeRect(w - 244, 14, 228, 42);

    const kmh = Math.round(Math.abs(sim.speedMps) * 3.6);
    ctx.fillStyle = "#f3f6fa";
    ctx.font = "700 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(`${kmh} km/h • ${Math.round(sim.rpm)} RPM`, w - 232, 32);

    ctx.fillStyle = sim.dragRun.active ? "#38bdf8" : "#96a4b8";
    ctx.font = "600 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      sim.dragRun.active
        ? `Arrancada: ${Math.min(201, Math.round(sim.dragRun.meters))}m / 201m (${sim.dragRun.time.toFixed(2)}s)`
        : `Via: ${Math.round(state.worldMeters)}m / 2400m`,
      w - 232,
      48
    );
  }

  function renderAll() {
    renderHUD();
    if (!document.getElementById("game-drawer")?.classList.contains("hidden")) {
      renderDrawer();
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - sim.lastTime) / 1000);
    sim.lastTime = now;

    const specs = getCarSpecs(state.car);
    if (state.started) {
      updatePhysics(dt, specs);
    }

    const canvas = document.getElementById("game-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        drawCityAndCar(ctx, canvas.width, canvas.height, specs);
      }
    }

    if (state.started) {
      renderHUD();
    }

    requestAnimationFrame(loop);
  }

  function bindHoldButton(id, propName) {
    const el = document.getElementById(id);
    if (!el) return;
    const press = (e) => {
      e.preventDefault();
      sim.input[propName] = true;
      el.classList.add("pressed");
    };
    const release = (e) => {
      e.preventDefault();
      sim.input[propName] = false;
      el.classList.remove("pressed");
    };
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerup", release);
    el.addEventListener("pointerleave", release);
    el.addEventListener("pointercancel", release);
  }

  function bindEvents() {
    document.getElementById("btn-start")?.addEventListener("click", () => {
      state.started = true;
      playEngineAudio(1400, false, true);
      saveGame(false);
      renderAll();
    });

    document.getElementById("btn-reset")?.addEventListener("click", () => {
      state = createInitialState();
      state.started = true;
      sim.speedMps = 0;
      sim.gear = 1;
      sim.dragRun.active = false;
      setMsg("Novo save iniciado com R$ 25.000 e VW Gol CL 1988.");
      saveGame(false);
      renderAll();
    });

    document.getElementById("btn-audio")?.addEventListener("click", () => {
      state.audio = !state.audio;
      if (state.audio) playEngineAudio(1500, false, true);
      saveGame(false);
      renderAll();
    });

    document.getElementById("btn-save")?.addEventListener("click", () => {
      saveGame(true);
      renderAll();
    });

    document.getElementById("btn-menu")?.addEventListener("click", () => openDrawer("pecas"));
    document.getElementById("btn-close-drawer")?.addEventListener("click", () => closeDrawer());
    document.getElementById("btn-enter-spot")?.addEventListener("click", () => handleEnterSpot());

    document.querySelectorAll(".drawer-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab) openDrawer(btn.dataset.tab);
      });
    });

    document.getElementById("btn-gear-up")?.addEventListener("click", () => setGear(sim.gear + 1));
    document.getElementById("btn-gear-down")?.addEventListener("click", () => setGear(sim.gear - 1));
    document.getElementById("btn-gear-rev")?.addEventListener("click", () => setGear(-1));

    bindHoldButton("btn-gas", "gas");
    bindHoldButton("btn-brake", "brake");
  }

  function init() {
    bindEvents();
    renderAll();
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
