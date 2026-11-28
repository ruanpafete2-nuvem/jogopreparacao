
"use strict";

/* STREET GARAGE - primeira versão jogável */

const $ = (id) => document.getElementById(id);

const cars = [
  {id:"gol", name:"Volkswagen Gol Quadrado", year:1988, engine:"AP 1.6", hp:90, torque:13.2, weight:890, price:0, color:"#d92c32", owned:true, shape:"gol"},
  {id:"uno", name:"Fiat Uno Mille", year:1995, engine:"Fiasa 1.0", hp:55, torque:8.2, weight:830, price:8500, color:"#e9e9e9", shape:"uno"},
  {id:"corsa", name:"Chevrolet Corsa Wind", year:1998, engine:"1.0 MPFI", hp:60, torque:8.3, weight:920, price:12500, color:"#2877bf", shape:"corsa"},
  {id:"civic", name:"Honda Civic", year:1999, engine:"D16 VTEC", hp:127, torque:14.8, weight:1150, price:28000, color:"#eeeeee", shape:"civic"},
  {id:"saveiro", name:"Volkswagen Saveiro", year:1996, engine:"AP 1.8", hp:99, torque:15.3, weight:1050, price:18000, color:"#20a58e", shape:"saveiro"},
  {id:"opala", name:"Chevrolet Opala", year:1979, engine:"250 4.1", hp:140, torque:29, weight:1350, price:35000, color:"#d8b23d", shape:"opala"}
];

const parts = [
  {id:"turbo", name:"Kit turbo básico", category:"Motor", icon:"🌀", price:4500, hp:35, torque:5, description:"Turbina, coletor e pressurização."},
  {id:"intercooler", name:"Intercooler", category:"Motor", icon:"❄️", price:1800, hp:8, torque:1, description:"Resfriamento do ar pressurizado."},
  {id:"intake", name:"Filtro esportivo", category:"Motor", icon:"🌪️", price:450, hp:3, torque:0.3, description:"Admissão de maior fluxo."},
  {id:"exhaust", name:"Escapamento dimensionado", category:"Motor", icon:"🔊", price:1200, hp:6, torque:0.8, description:"Coletor e linha de escape."},
  {id:"ecu", name:"Injeção programável", category:"Motor", icon:"💻", price:3200, hp:12, torque:1.5, description:"Controle eletrônico do motor."},
  {id:"forged", name:"Kit interno forjado", category:"Motor", icon:"⚙️", price:5200, hp:10, torque:2, description:"Pistões e bielas reforçados."},
  {id:"clutch", name:"Embreagem reforçada", category:"Transmissão", icon:"🔩", price:1600, hp:0, torque:0, description:"Maior capacidade de transmissão de torque."},
  {id:"gearbox", name:"Câmbio preparado", category:"Transmissão", icon:"🔧", price:3800, hp:0, torque:0, description:"Relações ajustadas para desempenho."},
  {id:"suspension", name:"Suspensão esportiva", category:"Suspensão", icon:"🏎️", price:1800, hp:0, torque:0, description:"Conjunto de suspensão rebaixada."},
  {id:"wheels", name:"Rodas esportivas aro 15", category:"Visual", icon:"⭕", price:2200, hp:0, torque:0, description:"Jogo de rodas esportivas."},
  {id:"brakes", name:"Freios esportivos", category:"Suspensão", icon:"🛑", price:1900, hp:0, torque:0, description:"Discos e pastilhas de maior desempenho."}
];

const initialState = {
  money: 12000,
  currentCar: "gol",
  ownedCars: ["gol"],
  installed: {},
  bestTime: null,
  races: 0
};

let state;

try {
  state = {...initialState, ...JSON.parse(localStorage.getItem("streetGarageSave") || "{}")};
} catch {
  state = {...initialState};
}

let currentScreen = "garage";
let category = "Motor";
let audioContext = null;
let engineOscillator = null;
let engineGain = null;
let raceRunning = false;
let raceProgress = 0;
let raceInterval = null;
let raceStartedAt = 0;
let raceHold = false;
let racePower = 0;

function save() {
  localStorage.setItem("streetGarageSave", JSON.stringify(state));
  updateMoney();
}

function updateMoney() {
  $("money").textContent = money(state.money);
}

function money(value) {
  return Number(value).toLocaleString("pt-BR", {
    style:"currency", currency:"BRL", maximumFractionDigits:0
  });
}

function car() {
  return cars.find(c => c.id === state.currentCar) || cars[0];
}

function installedParts() {
  return state.installed[state.currentCar] || [];
}

function stats() {
  const c = car();
  let hp = c.hp;
  let torque = c.torque;

  installedParts().forEach(id => {
    const p = parts.find(x => x.id === id);
    if (p) {
      hp += p.hp;
      torque += p.torque;
    }
  });

  return {
    hp:Math.round(hp),
    torque:torque.toFixed(1),
    weight:c.weight
  };
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2200);
}

function carSVG(vehicle, size = "normal") {
  const c = vehicle;
  const color = c.color;
  const shape = c.shape;

  let roof = "155,103 220,35 410,35 478,103";
  let body = "32,103 155,103 220,35 410,35 478,103 525,113 530,175 22,175 22,125";
  let window1 = "169,96 225,44 310,44 310,96";
  let window2 = "319,44 404,44 457,96 319,96";

  if (shape === "uno") {
    roof = "155,98 170,25 380,25 445,98";
    body = "25,105 155,98 170,25 380,25 445,98 515,110 525,175 22,175";
    window1 = "174,91 185,35 295,35 295,91";
    window2 = "305,35 370,35 430,91 305,91";
  }

  if (shape === "corsa") {
    roof = "145,105 205,43 405,43 460,105";
    body = "25,112 145,105 205,43 405,43 460,105 520,112 530,175 20,175";
    window1 = "160,98 212,52 300,52 300,98";
    window2 = "310,52 398,52 445,98 310,98";
  }

  if (shape === "civic") {
    roof = "135,107 220,47 395,47 465,107";
    body = "25,112 135,107 220,47 395,47 465,107 520,115 530,175 20,175";
    window1 = "151,100 225,56 300,56 300,100";
    window2 = "310,56 389,56 450,100 310,100";
  }

  if (shape === "saveiro") {
    roof = "155,103 220,35 350,35 410,103";
    body = "25,112 155,103 220,35 350,35 410,103 525,110 530,175 20,175";
    window1 = "169,96 225,44 310,44 310,96";
    window2 = "319,44 344,44 385,96 319,96";
  }

  if (shape === "opala") {
    roof = "145,103 220,42 405,42 460,103";
    body = "25,112 145,103 220,42 405,42 460,103 530,112 530,175 20,175";
    window1 = "160,96 225,50 305,50 305,96";
    window2 = "315,50 399,50 447,96 315,96";
  }

  const installed = state.installed[c.id] || [];
  const hasTurbo = installed.includes("turbo");
  const hasWheels = installed.includes("wheels");
  const lowered = installed.includes("suspension");
  const wheelY = lowered ? 153 : 145;
  const wheelRadius = hasWheels ? 29 : 25;

  return `
  <svg class="car-svg" viewBox="0 0 560 220" role="img" aria-label="${c.name}">
    <ellipse cx="275" cy="183" rx="250" ry="8" fill="#080c11" opacity=".65"/>
    <path d="${body}" fill="${color}" stroke="#111820" stroke-width="5" stroke-linejoin="round"/>
    <path d="${roof}" fill="none" stroke="#111820" stroke-width="7" stroke-linejoin="round"/>
    <path d="${window1}" fill="#172638" stroke="#111820" stroke-width="5"/>
    <path d="${window2}" fill="#172638" stroke="#111820" stroke-width="5"/>
    <path d="M312 43 L312 170" stroke="#17202a" stroke-width="5"/>
    <path d="M30 133 L520 133" stroke="#111820" stroke-width="7"/>
    <rect x="20" y="112" width="13" height="26" rx="3" fill="#e94b51"/>
    <rect x="515" y="113" width="14" height="18" rx="3" fill="#ffdf73"/>
    <rect x="265" y="108" width="22" height="5" rx="2" fill="#e5edf5"/>
    ${hasTurbo ? '<path d="M80 65 Q45 38 70 20" stroke="#20d69a" stroke-width="3" fill="none"/>' : ""}
    ${[130,420].map(x => `
      <circle cx="${x}" cy="${wheelY}" r="${wheelRadius+9}" fill="#080d14" stroke="#202c3a" stroke-width="5"/>
      <circle cx="${x}" cy="${wheelY}" r="${wheelRadius}" fill="#b9c5d1" stroke="#697888" stroke-width="4"/>
      <circle cx="${x}" cy="${wheelY}" r="8" fill="#647485"/>
      ${[0,45,90,135].map(a => `<path d="M${x} ${wheelY-wheelRadius+3} L${x} ${wheelY+wheelRadius-3}" stroke="#677787" stroke-width="3" transform="rotate(${a} ${x} ${wheelY})"/>`).join("")}
    `).join("")}
    ${hasTurbo ? '<text x="275" y="17" text-anchor="middle" font-size="12" fill="#20d69a" font-weight="bold">TURBO</text>' : ""}
  </svg>`;
}

function pageHeader(title, description) {
  return `<div class="page-heading"><h1>${title}</h1><p>${description}</p></div>`;
}

function statsHTML() {
  const s = stats();
  return `
  <div class="stats">
    <div class="stat"><span>POTÊNCIA</span><strong>${s.hp}</strong> <small>cv</small></div>
    <div class="stat"><span>TORQUE</span><strong>${s.torque}</strong> <small>kgfm</small></div>
    <div class="stat"><span>PESO</span><strong>${s.weight}</strong> <small>kg</small></div>
  </div>`;
}

function garageScreen() {
  const c = car();
  const s = stats();

  return `
    ${pageHeader("Minha garagem","Seus projetos e veículos preparados.")}
    <div class="scene garage-scene">
      <div class="scene-label">GARAGEM PARTICULAR • BOX 01</div>
      <div class="car-stage">${carSVG(c)}</div>
    </div>
    <div class="vehicle-info">
      <div><h2>${c.name}</h2><p>${c.year} • ${c.engine}</p></div>
      <span class="tag">PROJETO ATIVO</span>
    </div>
    ${statsHTML()}
    <h3 class="section-title">O que deseja fazer?</h3>
    <div class="action-grid">
      <button class="action-card" data-screen="workshop"><span class="emoji">🔧</span><strong>Preparar veículo</strong><small>Instalar e remover peças</small></button>
      <button class="action-card" data-screen="dyno"><span class="emoji">📊</span><strong>Dinamômetro</strong><small>Medir potência e torque</small></button>
      <button class="action-card" data-screen="shop"><span class="emoji">🚘</span><strong>Comprar veículos</strong><small>Expandir sua garagem</small></button>
      <button class="action-card" data-screen="drag"><span class="emoji">🏁</span><strong>Arrancada</strong><small>Testar seu projeto</small></button>
    </div>
    <div class="panel">
      <h3>Projeto atual</h3>
      <p>Motor: ${c.engine} • Potência: ${s.hp} cv</p>
      <p>Peças instaladas: ${installedParts().length}</p>
    </div>`;
}

function shopScreen() {
  const available = cars.filter(c => !state.ownedCars.includes(c.id));

  return `
    ${pageHeader("Concessionária","Escolha seu próximo projeto.")}
    <div class="panel"><h3>Seus veículos</h3><p>Você possui ${state.ownedCars.length} veículo(s).</p></div>
    <div class="item-list">
      ${available.map(c => `
        <div class="panel">
          <div class="scene garage-scene" style="min-height:120px">
            <div class="car-stage" style="min-height:120px;padding:15px">${carSVG(c)}</div>
          </div>
          <h3>${c.name}</h3>
          <p>${c.year} • ${c.engine}</p>
          <p>${c.hp} cv • ${c.weight} kg</p>
          <div class="vehicle-info">
            <strong style="color:var(--green)">${money(c.price)}</strong>
            <button class="btn" data-buy-car="${c.id}">Comprar</button>
          </div>
        </div>
      `).join("") || '<div class="empty">Você já comprou todos os veículos disponíveis.</div>'}
    </div>`;
}

function workshopScreen() {
  const installed = installedParts();

  return `
    ${pageHeader("Oficina de preparação","Monte seu projeto e acompanhe as modificações.")}
    <div class="scene garage-scene">
      <div class="scene-label">BOX DE PREPARAÇÃO</div>
      <div class="car-stage">${carSVG(car())}</div>
    </div>
    ${statsHTML()}
    <div class="tabs">
      ${["Motor","Transmissão","Suspensão","Visual"].map(cat => `
        <button class="tab ${category===cat?"active":""}" data-category="${cat}">${cat}</button>
      `).join("")}
    </div>
    <div class="item-list">
      ${parts.filter(p => p.category === category).map(p => {
        const has = installed.includes(p.id);
        return `
          <div class="item">
            <div class="item-icon">${p.icon}</div>
            <div class="item-info">
              <strong>${p.name}</strong>
              <small>${p.description}<br>+${p.hp} cv • +${p.torque} kgfm</small>
              <small>${has ? "INSTALADO" : money(p.price)}</small>
            </div>
            <button class="btn ${has?"red":""}" data-part="${p.id}" data-action="${has?"remove":"install"}">${has?"Remover":"Instalar"}</button>
          </div>`;
      }).join("")}
    </div>
    <div class="panel">
      <h3>Peças instaladas</h3>
      <p>${installed.length ? installed.map(id => parts.find(p=>p.id===id)?.name).join(" • ") : "Nenhuma peça instalada."}</p>
    </div>`;
}

function dynoScreen() {
  const s = stats();

  return `
    ${pageHeader("Dinamômetro","Teste o desempenho do seu veículo.")}
    <div class="panel">
      <h3>${car().name}</h3>
      <p>Motor: ${car().engine}</p>
      <div class="dyno-gauge">
        <strong id="dynoHP">${s.hp}</strong>
        <span>CV ESTIMADOS</span>
      </div>
      <div class="stats">
        <div class="stat"><span>POTÊNCIA</span><strong>${s.hp}</strong><small>cv</small></div>
        <div class="stat"><span>TORQUE</span><strong>${s.torque}</strong><small>kgfm</small></div>
        <div class="stat"><span>PESO</span><strong>${s.weight}</strong><small>kg</small></div>
      </div>
      <button class="btn" style="width:100%" data-dyno>▶ REALIZAR TESTE</button>
      <p id="dynoResult">Realize o teste para analisar seu projeto.</p>
    </div>`;
}

function dragScreen() {
  return `
    ${pageHeader("Pista de arrancada","Prepare seu carro e teste seu tempo.")}
    <div class="panel">
      <div class="vehicle-info">
        <div><h3>${car().name}</h3><p>${stats().hp} cv • ${stats().torque} kgfm</p></div>
        <span class="tag">201 METROS</span>
      </div>
      <div class="race-track">
        <div class="race-car" id="raceCar">${carSVG(car())}</div>
      </div>
      <div class="stats">
        <div class="stat"><span>VELOCIDADE</span><strong id="raceSpeed">0</strong><small>km/h</small></div>
        <div class="stat"><span>RPM</span><strong id="raceRPM">900</strong></div>
        <div class="stat"><span>DISTÂNCIA</span><strong id="raceDistance">0</strong><small>m</small></div>
      </div>
      <div class="bar"><div class="bar-fill" id="raceBar" style="width:0%"></div></div>
      <div class="race-controls">
        <button class="btn orange" data-race-start>🏁 INICIAR</button>
        <button class="btn" id="accelerator" data-accelerate>ACELERAR</button>
      </div>
      <p id="raceMessage">Toque em iniciar e segure o acelerador durante a prova.</p>
    </div>
    <div class="panel">
      <h3>Recorde pessoal</h3>
      <p>${state.bestTime ? state.bestTime.toFixed(2)+" segundos" : "Nenhum tempo registrado."}</p>
      <p>Provas concluídas: ${state.races}</p>
    </div>`;
}

function render() {
  const screens = {
    garage:garageScreen,
    shop:shopScreen,
    workshop:workshopScreen,
    dyno:dynoScreen,
    drag:dragScreen
  };

  $("screen").innerHTML = (screens[currentScreen] || garageScreen)();
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.screen === currentScreen);
  });
  updateMoney();
}

function switchScreen(screen) {
  stopRace();
  currentScreen = screen;
  render();
}

function buyCar(id) {
  const c = cars.find(x => x.id === id);
  if (!c || state.ownedCars.includes(id)) return;

  if (state.money < c.price) {
    toast("Dinheiro insuficiente!");
    return;
  }

  state.money -= c.price;
  state.ownedCars.push(id);
  state.installed[id] = [];
  save();
  toast(c.name + " comprado!");
  render();
}

function buyOrRemovePart(id, action) {
  const p = parts.find(x => x.id === id);
  if (!p) return;

  if (!state.installed[state.currentCar]) {
    state.installed[state.currentCar] = [];
  }

  const list = state.installed[state.currentCar];
  const index = list.indexOf(id);

  if (action === "install") {
    if (index >= 0) return;
    if (state.money < p.price) {
      toast("Dinheiro insuficiente!");
      return;
    }

    state.money -= p.price;
    list.push(id);
    toast(p.name + " instalado!");
  } else {
    if (index < 0) return;
    list.splice(index, 1);
    state.money += Math.round(p.price * 0.5);
    toast("Peça removida. Você recebeu 50% do valor.");
  }

  save();
  render();
}

function playSound(frequency = 440, duration = .12, type = "sine") {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + duration);
  } catch(e) {}
}

function engineSound() {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();

    if (engineOscillator) return;

    engineOscillator = audioContext.createOscillator();
    engineGain = audioContext.createGain();

    engineOscillator.type = "sawtooth";
    engineOscillator.frequency.value = 75;
    engineGain.gain.value = .025;

    engineOscillator.connect(engineGain);
    engineGain.connect(audioContext.destination);
    engineOscillator.start();
  } catch(e) {}
}

function setEngineRPM(rpm) {
  if (!engineOscillator || !audioContext) return;
  engineOscillator.frequency.setTargetAtTime(rpm / 18, audioContext.currentTime, .06);
}

function stopEngine() {
  if (engineOscillator) {
    try { engineOscillator.stop(); } catch(e) {}
    engineOscillator = null;
    engineGain = null;
  }
}

function runDyno() {
  const s = stats();
  const button = document.querySelector("[data-dyno]");
  const result = $("dynoResult");
  if (!button || !result) return;

  button.disabled = true;
  result.textContent = "Motor acelerando...";

  engineSound();
  let count = 0;
  const timer = setInterval(() => {
    count++;
    setEngineRPM(1000 + count * 550);
    $("dynoHP").textContent = Math.round(s.hp * count / 5);

    if (count >= 5) {
      clearInterval(timer);
      stopEngine();
      $("dynoHP").textContent = s.hp;
      result.textContent = `Teste concluído! ${s.hp} cv e ${s.torque} kgfm estimados.`;
      button.disabled = false;
      playSound(700, .2);
    }
  }, 350);
}

function startRace() {
  if (raceRunning) return;

  raceProgress = 0;
  racePower = 0;
  raceRunning = true;
  raceStartedAt = performance.now();
  raceHold = false;

  const msg = $("raceMessage");
  if (msg) msg.textContent = "LARGADA! Segure o acelerador!";
  engineSound();

  raceInterval = setInterval(() => {
    if (!raceRunning) return;

    const s = stats();
    const acceleration = (s.hp / car().weight) * .55;
    const gain = raceHold ? acceleration * 1.5 : acceleration * .12;

    raceProgress += gain;
    raceProgress = Math.min(100, raceProgress);

    const speed = Math.round(raceProgress * 2.1);
    const rpm = Math.round(900 + raceProgress * (raceHold ? 70 : 20));

    const position = Math.min(30 + raceProgress * .62, 90);

    const raceCar = $("raceCar");
    if (raceCar) raceCar.style.left = position + "%";

    $("raceSpeed").textContent = speed;
    $("raceRPM").textContent = Math.min(rpm, 7500);
    $("raceDistance").textContent = Math.round(raceProgress * 2.01);
    $("raceBar").style.width = raceProgress + "%";

    setEngineRPM(rpm);

    if (raceProgress >= 100) finishRace();
  }, 100);
}

function finishRace() {
  if (!raceRunning) return;

  raceRunning = false;
  clearInterval(raceInterval);
  stopEngine();

  const elapsed = (performance.now() - raceStartedAt) / 1000;
  state.races++;

  if (!state.bestTime || elapsed < state.bestTime) {
    state.bestTime = elapsed;
  }

  const reward = 350;
  state.money += reward;
  save();

  $("raceMessage").textContent =
    `Chegada! Tempo: ${elapsed.toFixed(2)}s. Prêmio: ${money(reward)}.`;

  toast("Arrancada concluída!");
  playSound(800, .3);
  render();
}

function stopRace() {
  raceRunning = false;
  raceHold = false;
  clearInterval(raceInterval);
  stopEngine();
}

$("screen").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.screen) {
    switchScreen(button.dataset.screen);
  }

  if (button.dataset.buyCar) {
    buyCar(button.dataset.buyCar);
  }

  if (button.dataset.part) {
    buyOrRemovePart(button.dataset.part, button.dataset.action);
  }

  if (button.dataset.category) {
    category = button.dataset.category;
    render();
  }

  if (button.hasAttribute("data-dyno")) {
    runDyno();
  }

  if (button.hasAttribute("data-race-start")) {
    startRace();
  }
});

document.querySelector(".navigation").addEventListener("click", event => {
  const button = event.target.closest("[data-screen]");
  if (button) switchScreen(button.dataset.screen);
});

$("screen").addEventListener("pointerdown", event => {
  if (event.target.closest("[data-accelerate]")) {
    if (!raceRunning) {
      toast("Inicie a prova primeiro!");
      return;
    }
    raceHold = true;
  }
});

$("screen").addEventListener("pointerup", () => {
  raceHold = false;
});

$("screen").addEventListener("pointercancel", () => {
  raceHold = false;
});

$("screen").addEventListener("pointerleave", () => {
  raceHold = false;
});

updateMoney();
render();
