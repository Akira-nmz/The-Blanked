export function openPaper() {
  const modal = document.getElementById("paperModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("paperText").focus();
}
export function initPaper() {
  // A abertura e o salvamento são conectados no main.js.
}
