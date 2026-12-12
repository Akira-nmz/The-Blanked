export function initPhone({ sessionCodes, notify, openBoardEditor, openPaper }) {
  const $ = id => document.getElementById(id);
  const overlay = $("phoneOverlay");
  const pinInput = $("pinInput");
  const pages = [...document.querySelectorAll(".phone-page")];
  let currentCamera = 1;
  let unlocked = false;

  function showPage(id) {
    pages.forEach(page => page.classList.toggle("active", page.id === id));
  }
  function openPhone() {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("phone-in-use");
    unlocked = false;
    pinInput.value = "";
    $("pinMessage").textContent = "";
    showPage("pinPage");
    setTimeout(() => pinInput.focus(), 250);
  }
  function closePhone() {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("phone-in-use");
  }
  function unlock() {
    const code = pinInput.value;
    const routes = {
      "1987": () => { unlocked = true; showPage("homePage"); notify("Menu principal desbloqueado."); },
      "2026": () => { unlocked = true; showPage("cameraPage"); notify("Câmeras liberadas."); },
      "0404": () => { unlocked = true; showPage("filesPage"); notify("Arquivos liberados."); },
      "1212": () => { unlocked = true; showPage("messagesPage"); notify("Mensagens liberadas."); },
      "1212": () => { unlocked = true; showPage("messagesPage"); notify("Mensagens liberadas."); },
      "0007": () => { unlocked = true; showPage("boardPage"); notify("Editor da placa liberado."); },
      [sessionCodes.paper]: () => { unlocked = true; showPage("paperPage"); notify("Anotações liberadas."); },
      [sessionCodes.archive]: () => { unlocked = true; $("secretCodeText").textContent = `Código temporário reconhecido: ${sessionCodes.archive}. Este registro só vale nesta sessão.`; showPage("secretPage"); notify("Arquivo temporário aberto."); }
    };
    if (routes[code]) {
      $("pinMessage").textContent = "";
      routes[code]();
    } else {
      $("pinMessage").textContent = "CÓDIGO NÃO RECONHECIDO";
      pinInput.value = "";
    }
  }
  $("phoneHotspot").addEventListener("click", openPhone);
  $("closePhone").addEventListener("click", closePhone);
  $("unlockBtn").addEventListener("click", unlock);
  pinInput.addEventListener("keydown", event => { if (event.key === "Enter") unlock(); });
  document.querySelectorAll("[data-home]").forEach(button => button.addEventListener("click", () => { if (unlocked) showPage("homePage"); }));
  document.querySelectorAll("[data-app]").forEach(button => button.addEventListener("click", () => {
    if (!unlocked) return;
    const target = button.dataset.app;
    // O menu só mostra atalhos; as funções protegidas continuam exigindo o próprio código.
    const required = { cameraPage:"2026", messagesPage:"1212", filesPage:"0404", boardPage:"0007", paperPage:sessionCodes.paper, secretPage:sessionCodes.archive };
    const code = required[target];
    if (code) {
      const entered = prompt(`Digite o código desta função (${target.replace("Page","").toUpperCase()}).`);
      if (entered !== code) { notify("Código incorreto."); return; }
    }
    showPage(target);
  }));
  $("openBoardEditor").addEventListener("click", () => { openBoardEditor(); });
  $("openPaperFromPhone").addEventListener("click", openPaper);
  $("prevCamera").addEventListener("click", () => changeCamera(-1));
  $("nextCamera").addEventListener("click", () => changeCamera(1));
  function changeCamera(delta) {
    currentCamera = ((currentCamera - 1 + delta + 3) % 3) + 1;
    $("cameraNumber").textContent = `CAM 0${currentCamera}`;
    $("cameraLabel").textContent = `CAM 0${currentCamera} / LIVE`;
    const palettes = [["#242642","#111426"],["#30263d","#11101c"],["#202e3c","#080e18"]];
    $("cameraScene").style.background = `linear-gradient(${palettes[currentCamera-1][0]},${palettes[currentCamera-1][1]})`;
  }
  $("cameraScene").addEventListener("mousemove", event => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    event.currentTarget.style.setProperty("--mx", `${x*30}px`);
    event.currentTarget.style.setProperty("--my", `${y*20}px`);
  });
  $("cameraScene").addEventListener("mouseleave", event => {
    event.currentTarget.style.setProperty("--mx","0px");
    event.currentTarget.style.setProperty("--my","0px");
  });
  $("phoneClock").textContent = new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
}
