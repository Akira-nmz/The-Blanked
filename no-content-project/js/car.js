export function initCar({ notify }) {
  const $ = id => document.getElementById(id);
  const car = $("toyCar"), sprite = $("carSprite"), shelf = $("carShelfHotspot");
  const store = $("storeCarBtn"), falling = $("fallingCar");
  const sprites = {
    right:"assets/car/placeholder-right.png",
    left:"assets/car/placeholder-left.png",
    up:"assets/car/placeholder-up.png",
    down:"assets/car/placeholder-down.png"
  };
  let dragging = false, fallen = false, offsetX = 0, offsetY = 0, lastX = 0, lastY = 0;
  let position = {x:innerWidth*.39,y:innerHeight*.78};
  const desk = () => ({left:innerWidth*.105,right:innerWidth*.91,top:innerHeight*.735,bottom:innerHeight*.865});
  function render() { car.style.left = `${position.x}px`; car.style.top = `${position.y}px`; }
  function takeCar() {
    shelf.classList.add("is-hidden");
    car.classList.add("active");
    store.classList.add("visible");
    falling.classList.remove("active");
    fallen = false;
    position = {x:innerWidth*.39,y:innerHeight*.78};
    render();
    notify("Carrinho retirado da estante.");
  }
  function putAway() {
    car.classList.remove("active","dragging");
    store.classList.remove("visible");
    shelf.classList.remove("is-hidden");
    falling.classList.remove("active");
    fallen = false; dragging = false;
    notify("Carrinho guardado na estante.");
  }
  function direction(dx,dy) {
    if (Math.abs(dx) > Math.abs(dy)) return dx >= 0 ? "right" : "left";
    return dy >= 0 ? "down" : "up";
  }
  function fall() {
    dragging = false; fallen = true;
    const rect = car.getBoundingClientRect();
    falling.style.left = `${rect.left}px`;
    falling.style.top = `${rect.top}px`;
    falling.classList.remove("active");
    void falling.offsetWidth;
    falling.classList.add("active");
    car.classList.remove("active");
    notify("O carrinho caiu da mesa. Você pode guardá-lo na estante.");
  }
  shelf.addEventListener("click", takeCar);
  store.addEventListener("click", putAway);
  car.addEventListener("pointerdown", event => {
    if (fallen) return;
    dragging = true;
    car.classList.add("dragging");
    car.setPointerCapture(event.pointerId);
    const rect = car.getBoundingClientRect();
    offsetX = event.clientX - rect.left; offsetY = event.clientY - rect.top;
    lastX = event.clientX; lastY = event.clientY;
  });
  car.addEventListener("pointermove", event => {
    if (!dragging) return;
    const dx = event.clientX-lastX, dy = event.clientY-lastY;
    if (Math.abs(dx)+Math.abs(dy)>1) sprite.src = sprites[direction(dx,dy)];
    lastX=event.clientX; lastY=event.clientY;
    position.x = event.clientX-offsetX; position.y = event.clientY-offsetY;
    const bounds=desk();
    const centerX=position.x+car.offsetWidth/2, centerY=position.y+car.offsetHeight/2;
    if(centerX<bounds.left || centerX>bounds.right || centerY<bounds.top-20 || centerY>bounds.bottom+10){fall();return;}
    render();
  });
  car.addEventListener("pointerup", () => { dragging=false; car.classList.remove("dragging"); });
  car.addEventListener("pointercancel", () => { dragging=false; car.classList.remove("dragging"); });
  window.addEventListener("resize", () => { if(car.classList.contains("active")) { position.x=Math.min(position.x,innerWidth-car.offsetWidth); render(); } });
}
