import { load, save } from "./storage.js";
import { createSessionCodes } from "./codes.js";
import { initPhone } from "./phone.js";
import { initCar } from "./car.js";
import { initBoardEditor } from "./board-editor.js";
import { openPaper, initPaper } from "./paper.js";

const $ = id => document.getElementById(id);
const room = $("room");
const toast = $("toast");
const sessionCodes = createSessionCodes();
let fanOn = true;
let toastTimer;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function showMessage(title, body) {
  $("messageTitle").textContent = title;
  $("messageBody").textContent = body;
  $("messageModal").classList.add("open");
  $("messageModal").setAttribute("aria-hidden", "false");
}
function closeModal(id) {
  const modal = $(id);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.close)));
document.querySelectorAll(".modal").forEach(modal => modal.addEventListener("click", event => { if (event.target === modal) closeModal(modal.id); }));

$("fanHotspot").addEventListener("click", () => {
  fanOn = !fanOn;
  document.body.classList.toggle("fan-off", !fanOn);
  notify(fanOn ? "Ventilador ligado." : "Ventilador desligado.");
});
$("noteHotspot").addEventListener("click", () => openPaper());
$("plantHotspot").addEventListener("click", () => showMessage("PLANTA", "A planta parece precisar de água. Talvez seja melhor verificar isso depois."));
$("shelfHotspot").addEventListener("click", () => showMessage("ESTANTE", "Livros, caixas e um pequeno carrinho. Alguns objetos podem ser retirados e examinados."));
$("bookHotspot").addEventListener("click", () => $("bookModal").classList.add("open"));

room.addEventListener("mousemove", event => {
  if ($("phoneOverlay").classList.contains("open")) return;
  const x = (event.clientX / innerWidth - .5) * 12;
  const y = (event.clientY / innerHeight - .5) * 8;
  room.style.setProperty("--cam-x", `${x}px`);
  room.style.setProperty("--cam-y", `${y}px`);
});
room.addEventListener("mouseleave", () => {
  room.style.setProperty("--cam-x", "0px");
  room.style.setProperty("--cam-y", "0px");
});

initPaper({ sessionCodes, notify });
initCar({ notify });
initBoardEditor({ notify, load, save });
// Carrega a placa personalizada na sala inicial
const roomBoardImage = $("roomBoardImage");
const roomBoardCanvas = $("roomBoardCanvas");
const roomBoardCtx = roomBoardCanvas.getContext("2d");

function updateRoomBoard() {
  const savedImage = load("board-image", null);
  const savedDrawing = load("board-drawing", null);

  roomBoardImage.classList.remove("visible");

  if (savedImage) {
    roomBoardImage.onload = () => {
      roomBoardImage.classList.add("visible");
    };

    roomBoardImage.src = savedImage;
  } else {
    roomBoardImage.removeAttribute("src");
  }

  const rect = roomBoardCanvas.getBoundingClientRect();

  roomBoardCanvas.width = Math.round(rect.width * devicePixelRatio);
  roomBoardCanvas.height = Math.round(rect.height * devicePixelRatio);

  roomBoardCtx.clearRect(
    0, 0,
    roomBoardCanvas.width,
    roomBoardCanvas.height
  );

  if (savedDrawing) {
    const drawing = new Image();

    drawing.onload = () => {
      roomBoardCtx.drawImage(
        drawing,
        0, 0,
        roomBoardCanvas.width,
        roomBoardCanvas.height
      );
    };

    drawing.src = savedDrawing;
  }
}

updateRoomBoard();

window.addEventListener("board-updated", updateRoomBoard);
window.addEventListener("resize", updateRoomBoard);
initPhone({
  sessionCodes, notify,
  openBoardEditor: () => $("boardEditor").classList.add("open"),
  openPaper: () => openPaper()
});

$("savePaperBtn").addEventListener("click", () => {
  save("paper-text", $("paperText").value);
  notify("Anotação salva.");
});
$("paperText").value = load("paper-text", "");
$("paperCodeOne").textContent = sessionCodes.paper;
$("paperCodeTwo").textContent = sessionCodes.archive;

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal("messageModal");
    closeModal("paperModal");
    closeModal("bookModal");
    $("phoneOverlay").classList.remove("open");
    $("phoneOverlay").setAttribute("aria-hidden", "true");
    $("boardEditor").classList.remove("open");
    $("boardEditor").setAttribute("aria-hidden", "true");
  }
});
