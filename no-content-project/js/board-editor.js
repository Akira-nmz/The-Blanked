export function initBoardEditor({ notify, load, save }) {
  const $ = id => document.getElementById(id);
  const editor = $("boardEditor"), preview = $("boardPreview"), canvas = $("boardCanvas");
  const ctx = canvas.getContext("2d");
  const image = $("boardImage"), defaultText = $("boardDefaultText");
  let drawing=false, erasing=false, pendingImage=null, cropMode=false, crop={zoom:1,x:0,y:0}, cropDragging=false, cropStart=null;
  const savedImage = load("board-image", null);
  const savedDrawing = load("board-drawing", null);
  function resizeCanvas() {
    const rect=canvas.getBoundingClientRect();
    const old=document.createElement("canvas"); old.width=canvas.width;old.height=canvas.height;
    if(old.width&&old.height) old.getContext("2d").drawImage(canvas,0,0);
    canvas.width=Math.max(1,Math.round(rect.width*devicePixelRatio));
    canvas.height=Math.max(1,Math.round(rect.height*devicePixelRatio));
    ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
    if(old.width&&old.height) ctx.drawImage(old,0,0,old.width,old.height,0,0,rect.width,rect.height);
    else if(savedDrawing){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,rect.width,rect.height);img.src=savedDrawing;}
  }
  function loadSavedImage(src) {
    if(!src){image.removeAttribute("src");image.classList.remove("visible");preview.classList.remove("has-image");defaultText.style.display="grid";return;}
    image.onload=()=>{image.classList.add("visible");preview.classList.add("has-image");defaultText.style.display="none";};
    image.src=src;
  }
  loadSavedImage(savedImage);
  requestAnimationFrame(resizeCanvas);
  window.addEventListener("resize", resizeCanvas);

  function point(event) {
    const rect=canvas.getBoundingClientRect();
    return {x:event.clientX-rect.left,y:event.clientY-rect.top};
  }
  canvas.addEventListener("pointerdown",event=>{
    if(cropMode)return;
    drawing=true;canvas.setPointerCapture(event.pointerId);
    const p=point(event);ctx.beginPath();ctx.moveTo(p.x,p.y);
  });
  canvas.addEventListener("pointermove",event=>{
    if(cropMode || !drawing)return;
    const p=point(event);
    ctx.lineCap="round";ctx.lineJoin="round";
    ctx.strokeStyle=erasing?"rgba(0,0,0,1)":$("brushColor").value;
    ctx.lineWidth=Number($("brushSize").value);
    if(erasing){ctx.globalCompositeOperation="destination-out";}else{ctx.globalCompositeOperation="source-over";}
    ctx.lineTo(p.x,p.y);ctx.stroke();
  });
  ["pointerup","pointercancel"].forEach(name=>canvas.addEventListener(name,()=>drawing=false));
  $("brushColor").addEventListener("input",()=>erasing=false);
  $("eraserBtn").addEventListener("click",()=>{erasing=!erasing;notify(erasing?"Borracha selecionada.":"Pincel selecionado.");});
  $("clearBoardBtn").addEventListener("click",()=>ctx.clearRect(0,0,canvas.width,canvas.height));
  $("resetBoardBtn").addEventListener("click",()=>{ctx.clearRect(0,0,canvas.width,canvas.height);loadSavedImage(null);pendingImage=null;cropMode=false;save("board-image",null);save("board-drawing",null);notify("Placa restaurada para o original.");window.dispatchEvent(new Event("board-updated"));});

  $("boardUpload").addEventListener("change",event=>{
    const file=event.target.files?.[0];if(!file)return;
    if(!file.type.startsWith("image/")){notify("Escolha um arquivo de imagem.");return;}
    const reader=new FileReader();
    reader.onload=()=>{const img=new Image();img.onload=()=>{pendingImage=img;cropMode=true;crop={zoom:1,x:0,y:0};$("cropZoom").value=100;drawCropPreview();$("applyImageBtn").disabled=false;};img.src=reader.result;};
    reader.readAsDataURL(file);
  });
  function drawCropPreview(){
    if(!pendingImage)return;
    const w=canvas.width,h=canvas.height;
    const off=document.createElement("canvas");off.width=w;off.height=h;
    const c=off.getContext("2d");
    const base=Math.max(w/pendingImage.width,h/pendingImage.height);
    const scale=base*crop.zoom;
    const dw=pendingImage.width*scale,dh=pendingImage.height*scale;
    const x=(w-dw)/2+crop.x,y=(h-dh)/2+crop.y;
    c.drawImage(pendingImage,x,y,dw,dh);
    image.src=off.toDataURL("image/png");image.classList.add("visible");preview.classList.add("has-image");defaultText.style.display="none";
  }
  $("cropZoom").addEventListener("input",()=>{if(!pendingImage)return;crop.zoom=Number($("cropZoom").value)/100;drawCropPreview();});
  preview.addEventListener("pointerdown",event=>{
    if(!pendingImage)return;cropDragging=true;cropStart={x:event.clientX,y:event.clientY,baseX:crop.x,baseY:crop.y};preview.setPointerCapture(event.pointerId);
  });
  preview.addEventListener("pointermove",event=>{
    if(!cropDragging||!pendingImage)return;
    const rect=preview.getBoundingClientRect();
    crop.x=cropStart.baseX+(event.clientX-cropStart.x)*canvas.width/rect.width;
    crop.y=cropStart.baseY+(event.clientY-cropStart.y)*canvas.height/rect.height;
    drawCropPreview();
  });
  ["pointerup","pointercancel"].forEach(name=>preview.addEventListener(name,()=>cropDragging=false));
  $("applyImageBtn").addEventListener("click",()=>{
    if(!pendingImage)return;
    drawCropPreview();
    image.dataset.pending="true";cropMode=false;
    notify("Recorte aplicado à prévia. Salve para manter a alteração.");
  });
  $("removeImageBtn").addEventListener("click",()=>{pendingImage=null;cropMode=false;loadSavedImage(null);$("boardUpload").value="";save("board-image",null);window.dispatchEvent(new Event("board-updated"));});
  $("saveBoardBtn").addEventListener("click",()=>{
    const drawingData=canvas.toDataURL("image/png");
    save("board-drawing",drawingData);
    if(image.classList.contains("visible")) save("board-image",image.src);
    else save("board-image",null);
    notify("Placa salva neste navegador.");
    window.dispatchEvent(new Event("board-updated"));
  });
  $("closeBoardEditor").addEventListener("click",()=>{editor.classList.remove("open");editor.setAttribute("aria-hidden","true");});
  $("openBoardEditor").addEventListener("click",()=>{editor.classList.add("open");editor.setAttribute("aria-hidden","false");requestAnimationFrame(resizeCanvas);});
}
