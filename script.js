
/* STREET GARAGE — Phaser 3 */
"use strict";

const W = 960, H = 540;
const SAVE_KEY = "streetGaragePhaser_v1";

const VEHICLES = [
  {id:"gol",name:"VW Gol GTI Quadrado",year:1989,engine:"AP 2.0 8V",hp:120,torque:18.3,weight:980,price:0,color:0xc92f35,kind:"hatch",owned:true},
  {id:"uno",name:"Fiat Uno Mille",year:1995,engine:"Fiasa 1.0",hp:55,torque:8.2,weight:830,price:8500,color:0xd8dce0,kind:"box"},
  {id:"corsa",name:"Chevrolet Corsa Wind",year:1998,engine:"1.0 MPFI",hp:60,torque:8.3,weight:920,price:12500,color:0x2878b9,kind:"hatch"},
  {id:"saveiro",name:"VW Saveiro",year:1996,engine:"AP 1.8",hp:99,torque:15.3,weight:1050,price:18000,color:0x159d83,kind:"pickup"},
  {id:"civic",name:"Honda Civic Si",year:1999,engine:"B16A 1.6 VTEC",hp:160,torque:15.5,weight:1160,price:32000,color:0xe5e8e9,kind:"sedan"},
  {id:"opala",name:"Chevrolet Opala",year:1979,engine:"250 4.1",hp:140,torque:29,weight:1350,price:35000,color:0xd4a83a,kind:"classic"}
];

const PARTS = [
  {id:"filter",name:"Filtro esportivo",cat:"Motor",price:450,hp:3,tq:.3,desc:"Admissão de maior fluxo"},
  {id:"exhaust",name:"Escapamento dimensionado",cat:"Motor",price:1200,hp:6,tq:.8,desc:"Coletor e linha dimensionados"},
  {id:"ecu",name:"Injeção programável",cat:"Motor",price:3200,hp:12,tq:1.5,desc:"Acerto eletrônico do motor"},
  {id:"turbo",name:"Kit turbo",cat:"Motor",price:5200,hp:45,tq:7,desc:"Turbina, coletor e pressurização"},
  {id:"intercooler",name:"Intercooler",cat:"Motor",price:1800,hp:8,tq:1,desc:"Resfriamento do ar pressurizado"},
  {id:"forged",name:"Pistões e bielas forjados",cat:"Motor",price:5800,hp:5,tq:1,desc:"Conjunto interno reforçado"},
  {id:"clutch",name:"Embreagem reforçada",cat:"Transmissão",price:1600,hp:0,tq:0,desc:"Suporta mais torque"},
  {id:"gearbox",name:"Câmbio preparado",cat:"Transmissão",price:3800,hp:0,tq:0,desc:"Relações para arrancada"},
  {id:"coil",name:"Suspensão preparada",cat:"Suspensão",price:2100,hp:0,tq:0,desc:"Molas e amortecedores esportivos"},
  {id:"brakes",name:"Freios a disco esportivos",cat:"Suspensão",price:1900,hp:0,tq:0,desc:"Mais capacidade de frenagem"},
  {id:"wheels",name:"Rodas esportivas aro 15",cat:"Visual",price:2200,hp:0,tq:0,desc:"Jogo de rodas leves"}
];

const DEFAULT = {
  money:18000,
  garage:["gol"],
  active:"gol",
  parts:{},
  best:null,
  races:0
};

let saveData = loadSave();
let game, sceneRef;
let audioCtx=null, motorOsc=null, motorGain=null;
let activeTab="Motor";

function loadSave(){
  try {
    const s=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");
    if(!s) return structuredClone(DEFAULT);

    return {
      ...structuredClone(DEFAULT),
      ...s,
      garage:Array.isArray(s.garage)?s.garage:["gol"],
      parts:s.parts||{}
    };
  } catch(e) {
    return structuredClone(DEFAULT);
  }
}

function persist(){
  localStorage.setItem(SAVE_KEY,JSON.stringify(saveData));
}

function vehicle(){
  return VEHICLES.find(v=>v.id===saveData.active)||VEHICLES[0];
}

function installed(){
  return saveData.parts[saveData.active]||[];
}

function performanceData(v=vehicle()){
  let hp=v.hp,tq=v.torque;

  (saveData.parts[v.id]||[]).forEach(id=>{
    const p=PARTS.find(x=>x.id===id);
    if(p){
      hp+=p.hp;
      tq+=p.tq;
    }
  });

  return {
    hp:Math.round(hp),
    tq:Number(tq.toFixed(1)),
    weight:v.weight
  };
}

function fmt(n){
  return Number(n).toLocaleString("pt-BR");
}

function cash(n){
  return "R$ "+fmt(n);
}

/* ÁUDIO */

function soundStart(){
  try {
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();

    if(audioCtx.state==="suspended") audioCtx.resume();
    if(motorOsc) return;

    motorOsc=audioCtx.createOscillator();
    motorGain=audioCtx.createGain();

    motorOsc.type="sawtooth";
    motorOsc.frequency.value=75;
    motorGain.gain.value=.018;

    motorOsc.connect(motorGain);
    motorGain.connect(audioCtx.destination);
    motorOsc.start();
  } catch(e){}
}

function soundRPM(rpm){
  if(!motorOsc||!audioCtx) return;

  motorOsc.frequency.setTargetAtTime(
    Math.max(45,rpm/19),
    audioCtx.currentTime,
    .07
  );
}

function soundStop(){
  if(motorOsc){
    try{motorOsc.stop();}catch(e){}
    motorOsc=null;
    motorGain=null;
  }
}

function beep(freq=500,duration=.12){
  try {
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();

    if(audioCtx.state==="suspended") audioCtx.resume();

    const o=audioCtx.createOscillator();
    const g=audioCtx.createGain();

    o.type="triangle";
    o.frequency.value=freq;
    g.gain.value=.06;

    o.connect(g);
    g.connect(audioCtx.destination);

    g.gain.exponentialRampToValueAtTime(
      .001,
      audioCtx.currentTime+duration
    );

    o.start();
    o.stop(audioCtx.currentTime+duration);
  } catch(e){}
}

/* JOGO */

class GarageScene extends Phaser.Scene {

  constructor(){
    super("garage");
    this.screen="garage";
    this.ui=[];
    this.race=null;
  }

  create(){
    sceneRef=this;

    this.scale.on("resize",()=>this.draw());

    this.input.on("gameobjectdown",(pointer,obj)=>{
      if(obj.getData("action")){
        this.handle(obj.getData("action"));
      }
    });

    this.draw();
  }

  clear(){
    this.children.removeAll(true);
    this.ui=[];
  }

  rect(x,y,w,h,color,stroke=0,alpha=1){
    const r=this.add.rectangle(x,y,w,h,color,alpha);

    if(stroke){
      r.setStrokeStyle(1,stroke);
    }

    return r;
  }

  text(x,y,t,size=16,color="#f3f6fa",weight="normal",origin=.5){
    return this.add.text(x,y,t,{
      fontFamily:"Arial",
      fontSize:size+"px",
      color,
      fontStyle:weight,
      align:"center",
      wordWrap:{width:500}
    }).setOrigin(origin,.5);
  }

  button(x,y,w,h,label,action,primary=false){
    const bg=this.add.rectangle(
      x,y,w,h,
      primary?0x1bc995:0x263544
    );

    bg.setStrokeStyle(
      1,
      primary?0x42edbd:0x43576a
    );

    bg.setInteractive({useHandCursor:true});
    bg.setData("action",action);

    const txt=this.text(
      x,y,label,14,
      primary?"#061b16":"#eef4f8",
      "bold"
    );

    txt.setData("action",action);
    txt.setInteractive();

    this.ui.push(bg,txt);

    return bg;
  }

  panel(x,y,w,h){
    this.rect(x,y,w,h,0x17222d,0x34495b,.98);
  }

  draw(){
    this.clear();

    this.cameras.main.setBackgroundColor("#0b1118");

    this.rect(480,34,960,68,0x111a24);

    this.text(
      28,25,"STREET GARAGE",
      13,"#29d9a5","bold",0
    );

    this.text(
      28,49,"OFICINA & PERFORMANCE",
      21,"#f3f6fa","bold",0
    );

    this.rect(875,34,130,38,0x20382f,0x28634f);

    this.text(
      875,34,cash(saveData.money),
      17,"#45e6b4","bold"
    );

    this.rect(480,502,960,76,0x111a24);

    const nav=[
      ["GARAGEM","garage"],
      ["OFICINA","workshop"],
      ["LOJA","dealer"],
      ["DYNO","dyno"],
      ["ARRANCADA","drag"]
    ];

    nav.forEach((n,i)=>{
      const x=96+i*192;
      const selected=this.screen===n[1];

      this.button(
        x,502,174,48,n[0],
        {type:"screen",screen:n[1]},
        selected
      );
    });

    if(this.screen==="garage") this.garage();
    if(this.screen==="workshop") this.workshop();
    if(this.screen==="dealer") this.dealer();
    if(this.screen==="dyno") this.dyno();
    if(this.screen==="drag") this.drag();
  }

  heading(title,sub){
    this.text(30,96,title,27,"#f5f7fa","bold",0);
    this.text(30,126,sub,13,"#9cabb9","normal",0);
  }

  /* GARAGEM */

  garage(){
    const v=vehicle();
    const p=performanceData();

    this.heading(
      "MINHA GARAGEM",
      "Escolha um projeto e prepare seu carro."
    );

    this.drawGarageBackground(480,330);
    this.drawCar(475,335,v,1.05);

    this.panel(35,160,240,285);

    this.text(55,185,"PROJETO ATUAL",11,"#39dcb0","bold",0);
    this.text(55,222,v.name,20,"#ffffff","bold",0);

    this.text(
      55,251,
      v.year+" • "+v.engine,
      12,"#aebbc7","normal",0
    );

    this.text(
      55,300,p.hp+" cv",
      31,"#38dfae","bold",0
    );

    this.text(
      55,327,
      p.tq+" kgfm de torque",
      13,"#e1e8ef","normal",0
    );

    this.text(
      55,360,p.weight+" kg",
      13,"#aebbc7","normal",0
    );

    this.button(
      155,410,190,36,
      "TROCAR VEÍCULO",
      {type:"cycle"},
      true
    );

    this.panel(690,165,235,270);

    this.text(715,193,"ATALHOS",13,"#39dcb0","bold",0);

    this.button(
      807,242,190,42,
      "PREPARAR MOTOR",
      {type:"screen",screen:"workshop"},
      true
    );

    this.button(
      807,294,190,42,
      "COMPRAR CARRO",
      {type:"screen",screen:"dealer"}
    );

    this.button(
      807,346,190,42,
      "TESTAR NO DYNO",
      {type:"screen",screen:"dyno"}
    );

    this.button(
      807,398,190,42,
      "IR PARA A PISTA",
      {type:"screen",screen:"drag"}
    );
  }

  /* CENÁRIO DA OFICINA */

  drawGarageBackground(cx,cy){
    this.rect(cx,cy,620,285,0x202d39,0x425466);

    this.rect(cx,cy-110,620,65,0x273b4b);

    for(let i=0;i<7;i++){
      this.rect(cx-260+i*86,cy-110,3,65,0x506273);
    }

    this.rect(cx,cy+94,620,5,0x697786);
    this.rect(cx,cy+116,620,30,0x111820);
    this.rect(cx,cy-5,620,3,0x394a58);

    this.rect(cx-250,cy-80,90,5,0x9eafbd);
    this.rect(cx+245,cy-80,90,5,0x9eafbd);

    this.rect(cx,cy+75,600,2,0x89939c,.4);

    this.text(
      cx,cy-125,
      "BOX 01  •  OFICINA STREET GARAGE",
      10,"#b4c2ce","bold"
    );
  }

  /* DESENHO DOS CARROS */

  drawCar(cx,baseY,v,scale=1){
    const g=this.add.graphics();

    g.setPosition(cx,baseY);
    g.setScale(scale);

    const col=v.color;

    g.fillStyle(0x080c11,.55);
    g.fillEllipse(0,82,500,18);

    let points;

    if(v.kind==="box"){
      points=[
        [-245,28],[-230,-15],[-135,-17],
        [-120,-91],[105,-91],[155,-18],
        [235,0],[245,60],[-245,60]
      ];
    }else if(v.kind==="pickup"){
      points=[
        [-245,30],[-230,-10],[-125,-15],
        [-65,-86],[70,-86],[115,-14],
        [245,0],[245,60],[-245,60]
      ];
    }else if(v.kind==="sedan"){
      points=[
        [-245,30],[-225,-8],[-145,-15],
        [-75,-75],[115,-75],[185,-12],
        [240,0],[245,60],[-245,60]
      ];
    }else if(v.kind==="classic"){
      points=[
        [-245,30],[-230,-8],[-155,-12],
        [-85,-73],[110,-73],[175,-10],
        [240,0],[245,60],[-245,60]
      ];
    }else{
      points=[
        [-245,30],[-230,-10],[-145,-15],
        [-75,-82],[115,-82],[185,-12],
        [240,0],[245,60],[-245,60]
      ];
    }

    g.fillStyle(col,1);
    g.lineStyle(5,0x101820,1);

    g.beginPath();
    g.moveTo(points[0][0],points[0][1]);

    points.slice(1).forEach(q=>{
      g.lineTo(q[0],q[1]);
    });

    g.closePath();
    g.fillPath();
    g.strokePath();

    /* VIDROS */

    g.fillStyle(0x182b3b,1);
    g.lineStyle(4,0x101820,1);

    g.beginPath();
    g.moveTo(-125,-21);
    g.lineTo(-68,-75);
    g.lineTo(12,-75);
    g.lineTo(12,-21);
    g.closePath();
    g.fillPath();
    g.strokePath();

    g.beginPath();
    g.moveTo(24,-75);
    g.lineTo(110,-75);
    g.lineTo(169,-21);
    g.lineTo(24,-21);
    g.closePath();
    g.fillPath();
    g.strokePath();

    /* DETALHES */

    g.lineStyle(3,0x111820,1);
    g.lineBetween(17,-73,17,57);

    g.lineStyle(7,0x111820,1);
    g.lineBetween(-240,32,240,32);

    g.fillStyle(0xffe18a,1);
    g.fillRoundedRect(225,4,16,19,3);

    g.fillStyle(0xe64e54,1);
    g.fillRoundedRect(-244,5,15,24,3);

    g.fillStyle(0xe4edf4,1);
    g.fillRoundedRect(-3,-2,22,5,2);

    /* RODAS */

    [-145,145].forEach(x=>{
      g.fillStyle(0x080d14,1);
      g.fillCircle(x,55,43);

      g.lineStyle(6,0x394656,1);
      g.strokeCircle(x,55,39);

      g.fillStyle(0xbfcbd5,1);
      g.fillCircle(x,55,28);

      g.lineStyle(4,0x6e7d8b,1);
      g.strokeCircle(x,55,28);

      g.fillStyle(0x566676,1);
      g.fillCircle(x,55,8);

      for(let a=0;a<8;a++){
        const ang=a*Math.PI/4;

        g.lineBetween(
          x+Math.cos(ang)*9,
          55+Math.sin(ang)*9,
          x+Math.cos(ang)*25,
          55+Math.sin(ang)*25
        );
      }
    });

    /* TURBO */

    if((saveData.parts[v.id]||[]).includes("turbo")){
      g.fillStyle(0x20d69a,1);
      g.fillCircle(0,-105,7);

      g.lineStyle(3,0x20d69a,1);
      g.lineBetween(0,-105,0,-125);
    }

    return g;
  }

  /* OFICINA */

  workshop(){
    const v=vehicle();
    const p=performanceData();

    this.heading(
      "OFICINA DE PREPARAÇÃO",
      "Instale componentes e transforme o comportamento do projeto."
    );

    this.drawGarageBackground(480,340);
    this.drawCar(470,350,v,.83);

    this.panel(24,155,290,300);

    this.text(44,178,"SEU PROJETO",11,"#39dcb0","bold",0);
    this.text(44,211,v.name,17,"#fff","bold",0);

    this.text(
      44,251,
      p.hp+" cv  •  "+p.tq+" kgfm",
      17,"#39dcb0","bold",0
    );

    this.text(
      44,280,
      "PEÇAS INSTALADAS: "+installed().length,
      11,"#aab8c5","bold",0
    );

    this.button(
      165,405,235,35,
      "REMOVER ÚLTIMA PEÇA",
      {type:"removeLast"}
    );

    const cats=[
      "Motor",
      "Transmissão",
      "Suspensão",
      "Visual"
    ];

    cats.forEach((c,i)=>{
      this.button(
        390+i*135,166,125,32,c,
        {type:"cat",cat:c},
        activeTab===c
      );
    });

    const list=PARTS.filter(x=>x.cat===activeTab);

    list.slice(0,5).forEach((part,i)=>{
      const y=220+i*48;
      const has=installed().includes(part.id);

      this.rect(620,y,640,42,0x17232e,0x354a5c);

      this.text(
        315,y,part.name,
        13,"#f1f5f9","bold",0
      );

      this.text(
        315,y+16,
        part.desc+"  •  +"+part.hp+" cv",
        10,"#9eacba","normal",0
      );

      this.button(
        870,y,125,30,
        has?"INSTALADO":cash(part.price),
        {type:"part",id:part.id},
        !has
      );
    });
  }

  /* CONCESSIONÁRIA */

  dealer(){
    this.heading(
      "CONCESSIONÁRIA",
      "Compre carros reais e escolha seu próximo projeto."
    );

    const list=VEHICLES.filter(
      v=>!saveData.garage.includes(v.id)
    );

    if(!list.length){
      this.panel(480,300,500,120);

      this.text(
        480,300,
        "Você já comprou todos os veículos disponíveis!",
        18,"#42e4b4","bold"
      );

      return;
    }

    list.forEach((v,i)=>{
      const col=i%3;
      const row=Math.floor(i/3);

      const x=175+col*305;
      const y=245+row*185;

      this.panel(x,y,280,155);

      this.drawCar(x,y+15,v,.31);

      this.text(
        x,y+78,v.name,
        14,"#fff","bold"
      );

      this.text(
        x,y+101,
        v.year+" • "+v.engine+" • "+v.hp+" cv",
        10,"#aab8c5"
      );

      this.button(
        x,y+132,180,27,
        cash(v.price),
        {type:"buy",id:v.id},
        true
      );
    });
  }

  /* DINAMÔMETRO */

  dyno(){
    const v=vehicle();
    const p=performanceData();

    this.heading(
      "DINAMÔMETRO",
      "Teste de potência e torque do seu veículo."
    );

    this.panel(55,165,850,275);

    this.text(
      480,195,
      "ROLOS DE TESTE • "+v.name,
      15,"#aab8c5","bold"
    );

    this.rect(480,340,580,90,0x222f3a,0x526272);

    this.add.graphics()
      .lineStyle(4,0x27d5a0)
      .strokeCircle(340,340,45)
      .strokeCircle(620,340,45);

    this.add.graphics()
      .lineStyle(2,0x748797)
      .lineBetween(340,340,620,340);

    this.text(
      480,255,p.hp+" CV",
      42,"#38dfae","bold"
    );

    this.text(
      480,295,
      p.tq+" kgfm DE TORQUE",
      16,"#f2f6fa","bold"
    );

    this.button(
      480,405,230,40,
      "INICIAR TESTE",
      {type:"dynoRun"},
      true
    );
  }

  /* ARRANCADA */

  drag(){
    this.heading(
      "PISTA DE ARRANCADA",
      "Dispute uma puxada de 201 metros contra o adversário."
    );

    this.rect(480,325,890,270,0x273b2c);
    this.rect(480,342,890,150,0x303941);

    for(let x=40;x<920;x+=60){
      this.rect(x,342,30,5,0xe9e9e9);
    }

    this.text(
      480,195,
      "201 METROS  •  LARGADA",
      13,"#dce6ed","bold"
    );

    this.rect(480,430,890,4,0xf0f0f0);

    this.drawCar(150,325,vehicle(),.43);

    this.drawCar(
      150,420,
      {...vehicle(),color:0x4b91c5},
      .43
    );

    this.panel(720,185,190,250);

    this.text(720,210,"SEU CARRO",12,"#35dfae","bold");

    this.text(
      720,252,
      performanceData().hp+" cv",
      30,"#fff","bold"
    );

    this.text(
      720,281,
      performanceData().tq+" kgfm",
      14,"#aebbc7"
    );

    this.button(
      720,340,150,38,
      "ALINHAR E LARGAR",
      {type:"race"},
      true
    );

    this.text(
      720,395,
      saveData.best
        ?"Recorde: "+saveData.best.toFixed(2)+"s"
        :"Sem recorde ainda",
      11,"#c3ced8"
    );
  }

  /* AÇÕES DOS BOTÕES */

  handle(a){

    if(a.type==="screen"){
      this.screen=a.screen;
      this.draw();
    }

    if(a.type==="cycle"){
      const owned=saveData.garage;

      let i=owned.indexOf(saveData.active);

      saveData.active=owned[(i+1)%owned.length];

      persist();
      this.draw();
    }

    if(a.type==="cat"){
      activeTab=a.cat;
      this.draw();
    }

    if(a.type==="part"){
      this.install(a.id);
    }

    if(a.type==="removeLast"){
      const arr=installed();

      if(!arr.length){
        this.toast("Não há peças para remover.");
        return;
      }

      const id=arr.pop();
      const p=PARTS.find(x=>x.id===id);

      saveData.money+=Math.round(p.price*.5);

      persist();

      this.toast("Peça removida.");
      this.draw();
    }

    if(a.type==="buy"){
      this.buy(a.id);
    }

    if(a.type==="dynoRun"){
      this.runDyno();
    }

    if(a.type==="race"){
      this.startRace();
    }
  }

  install(id){
    const p=PARTS.find(x=>x.id===id);

    if(!p) return;

    if(installed().includes(id)){
      this.toast("Essa peça já está instalada.");
      return;
    }

    if(saveData.money<p.price){
      this.toast("Dinheiro insuficiente!");
      return;
    }

    saveData.money-=p.price;

    saveData.parts[saveData.active]=[
      ...installed(),
      id
    ];

    persist();
    beep(650);

    this.toast(p.name+" instalada!");
    this.draw();
  }

  buy(id){
    const v=VEHICLES.find(x=>x.id===id);

    if(!v) return;

    if(saveData.money<v.price){
      this.toast("Dinheiro insuficiente!");
      return;
    }

    saveData.money-=v.price;

    saveData.garage.push(id);
    saveData.parts[id]=[];
    saveData.active=id;

    persist();
    beep(720);

    this.toast(v.name+" comprado!");
    this.draw();
  }

  /* TESTE DE POTÊNCIA */

  runDyno(){
    soundStart();

    let n=0;
    const target=performanceData().hp;

    this.time.addEvent({
      delay:160,
      repeat:10,

      callback:()=>{
        n++;

        soundRPM(1200+n*480);

        this.text(
          480,255,
          Math.round(target*n/10)+" CV",
          42,"#38dfae","bold"
        );

        if(n===10){
          soundStop();
          beep(850,.25);

          this.toast(
            "Teste concluído! Potência estimada: "+target+" cv."
          );
        }
      }
    });
  }

  /* CORRIDA DE ARRANCADA */

  startRace(){
    if(this.race){
      this.toast("A prova já está em andamento.");
      return;
    }

    this.race={
      progress:0,
      start:0,
      hold:false,
      done:false,
      elapsed:0
    };

    this.toast("3... 2... 1... ACELERE!");

    soundStart();

    const start=this.time.now+1000;

    this.race.start=start;

    this.input.on(
      "pointerdown",
      this.accelDown,
      this
    );

    this.input.on(
      "pointerup",
      this.accelUp,
      this
    );

    this.raceTimer=this.time.addEvent({
      delay:50,
      loop:true,

      callback:()=>{
        if(!this.race||this.race.done) return;

        const now=this.time.now;

        if(now<start) return;

        const p=performanceData();
        const ratio=p.hp/p.weight;

        this.race.progress+=this.race.hold
          ?Math.max(.45,ratio*1.05)
          :.035;

        this.race.elapsed=(now-start)/1000;

        soundRPM(
          this.race.hold
            ?4500+this.race.progress*25
            :1300
        );

        if(this.race.progress>=100){
          this.race.done=true;

          const t=this.race.elapsed;

          saveData.races++;

          if(!saveData.best||t<saveData.best){
            saveData.best=t;
          }

          saveData.money+=350;

          persist();
          soundStop();
          beep(900,.3);

          this.toast(
            "CHEGADA! "+t.toFixed(2)+"s • Prêmio R$ 350"
          );

          this.time.delayedCall(1800,()=>{
            this.race=null;
            this.draw();
          });
        }
      }
    });
  }

  accelDown(){
    if(
      this.race&&
      !this.race.done&&
      this.time.now>=this.race.start
    ){
      this.race.hold=true;
    }
  }

  accelUp(){
    if(this.race){
      this.race.hold=false;
    }
  }

  toast(msg){
    const t=this.add.text(
      480,465,msg,
      {
        fontFamily:"Arial",
        fontSize:"16px",
        fontStyle:"bold",
        color:"#42e7b4",
        backgroundColor:"#13251f",
        padding:{x:14,y:9}
      }
    ).setOrigin(.5);

    this.time.delayedCall(1800,()=>t.destroy());
  }

  update(){
    if(this.race&&!this.race.done){

      const progress=Math.min(100,this.race.progress);

      this.children.list
        .filter(o=>
          o.type==="Text"&&
          o.text&&
          o.text.includes("ACELERE")
        )
        .forEach(o=>o.destroy());

      this.rect(480,475,400,5,0x263544);

      this.rect(
        280+progress*4,
        475,
        Math.max(3,progress*4),
        5,
        0x24d7a1
      );

      this.text(
        480,450,
        "SEGURE A TELA PARA ACELERAR  •  "+
        Math.round(progress*2.01)+" / 201 m",
        12,"#ffffff","bold"
      );
    }
  }
}

/* CONFIGURAÇÃO */

const config={
  type:Phaser.AUTO,
  parent:"game",
  width:W,
  height:H,

  backgroundColor:"#0b1118",

  scale:{
    mode:Phaser.Scale.FIT,
    autoCenter:Phaser.Scale.CENTER_BOTH
  },

  render:{
    antialias:true,
    pixelArt:false
  },

  input:{
    activePointers:2
  },

  scene:[GarageScene]
};

window.addEventListener("load",()=>{
  if(typeof Phaser==="undefined"){
    document.getElementById("game").innerHTML=
      "<p style='color:white;padding:30px'>"+
      "Não foi possível carregar Phaser. "+
      "Verifique sua conexão e recarregue a página.</p>";

    return;
  }

  game=new Phaser.Game(config);
});

window.addEventListener("pagehide",soundStop);
