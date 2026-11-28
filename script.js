
window.addEventListener("load",()=>{
  const loading = document.getElementById("loading");

  if(typeof Phaser === "undefined"){
    if(loading){
      loading.innerHTML =
        "<h2>ERRO AO CARREGAR</h2>" +
        "<p>Verifique sua conexão com a internet.</p>";
    }
    return;
  }

  try {
    game = new Phaser.Game(config);

    if(loading){
      loading.remove();
    }

  } catch(error) {
    console.error("Erro ao iniciar o jogo:", error);

    if(loading){
      loading.innerHTML =
        "<h2>ERRO NO JOGO</h2>" +
        "<p>Verifique o console e o script.js</p>";
    }
  }
});

window.addEventListener("pagehide",soundStop);
