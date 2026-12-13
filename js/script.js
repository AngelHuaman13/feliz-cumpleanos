// ====== CONFIGURA AQUÍ ======
const CUMPLE = { mes: 12, dia: 13 };          // 13 de diciembre
const IMAGENES_GALERIA = [
  "img/killer2.jpg",
  "img/killer3.png",
  "img/killer4.png",
  "img/killer5.png",
  "img/killer6.png",
  "img/Killerchibi.PNG"
];
const MENSAJES = [
  { texto: "¡Feliz cumple! Gracias por hacernos reír en cada stream.", autor: "❤ Jumpi te Odia ❤" },
  { texto: "Que este año venga lleno de directos épicos.", autor: "Un amigo" },
];
// ============================

const $ = s => document.querySelector(s);

// Cuenta regresiva / día especial
function proximoCumple(){
  const ahora = new Date();
  let f = new Date(ahora.getFullYear(), CUMPLE.mes-1, CUMPLE.dia);
  const hoy = f.toDateString() === ahora.toDateString();
  if (!hoy && f < ahora) f = new Date(ahora.getFullYear()+1, CUMPLE.mes-1, CUMPLE.dia);
  return { f, hoy };
}
function actualizarContador(){
  const { f, hoy } = proximoCumple();
  const c = $('#contador');
  if (hoy){ c.innerHTML = '<h2 style="text-align:left;margin:0">¡Hoy es tu día! 🎉</h2>'; return true; }
  const d = f - new Date();
  const v = [['días',Math.floor(d/864e5)],['horas',Math.floor(d/36e5)%24],['min',Math.floor(d/6e4)%60],['seg',Math.floor(d/1e3)%60]];
  c.innerHTML = v.map(([n,x])=>`<div><b>${x}</b>${n}</div>`).join('');
  return false;
}
let esHoy = actualizarContador();
setInterval(()=>{ esHoy = actualizarContador(); }, 1000);

// Partículas (luciérnagas rojas y rosas)
const cv = $('#particulas'), cx = cv.getContext('2d');
let P = [];
function ajustar(){ cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', ajustar); ajustar();
for (let i=0;i<50;i++) P.push({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*2.5+1,v:Math.random()*.4+.15,c:Math.random()<.5?'#e0102a':'#ffc2d9',o:Math.random()*6});
(function animar(t=0){
  cx.clearRect(0,0,cv.width,cv.height);
  P.forEach(p=>{
    p.y -= p.v; p.x += Math.sin(t/1500+p.o)*.3;
    if (p.y < -10){ p.y = cv.height+10; p.x = Math.random()*cv.width; }
    cx.globalAlpha = .4+.4*Math.sin(t/600+p.o);
    cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 12;
    cx.beginPath(); cx.arc(p.x,p.y,p.r,0,7); cx.fill();
  });
  requestAnimationFrame(animar);
})();

// Confeti
function confeti(){
  const cols = ['#e0102a','#ffc2d9','#fff4f8','#1f6f73'];
  for (let i=0;i<90;i++){
    const e = document.createElement('i');
    Object.assign(e.style,{position:'fixed',zIndex:60,left:Math.random()*100+'vw',top:'-12px',width:'9px',height:'14px',
      background:cols[i%4],pointerEvents:'none',transition:`transform ${2+Math.random()*2}s ease-in, opacity 3.5s`});
    document.body.appendChild(e);
    requestAnimationFrame(()=>{ e.style.transform = `translate(${Math.random()*200-100}px,105vh) rotate(${Math.random()*900}deg)`; e.style.opacity = 0; });
    setTimeout(()=>e.remove(),4500);
  }
}
$('#btn-regalo').onclick = () => {
  confeti();
  $('#subtitulo').textContent = '¡Sorpresa! Sigue bajando 💖';
  setTimeout(()=>$('#galeria').scrollIntoView(),1200);
};
if (esHoy) confeti();

// Galería + visor
const grid = $('#grid-galeria');
if (!IMAGENES_GALERIA.length) grid.innerHTML = '<p style="grid-column:1/-1;text-align:center">Agrega tus imágenes en IMAGENES_GALERIA (js/script.js).</p>';
IMAGENES_GALERIA.forEach(src=>{
  const im = new Image(); im.src = src; im.alt = 'Imagen de la galería'; im.loading = 'lazy';
  im.onclick = () => { $('#visor img').src = src; $('#visor').hidden = false; };
  grid.appendChild(im);
});
$('#visor').onclick = () => $('#visor').hidden = true;

// Muro de mensajes
$('#muro').innerHTML = MENSAJES.map(m=>`<blockquote class="msg">${m.texto}<strong>${m.autor}</strong></blockquote>`).join('');

// Carta
$('#sobre').onclick = e => {
  $('#carta-texto').hidden = false;
  e.target.setAttribute('aria-expanded','true');
  e.target.hidden = true;
  confeti();
};

// Música
const audio = $('#audio'), bm = $('#btn-musica');
bm.onclick = () => {
  if (audio.paused){ audio.play().catch(()=>{}); bm.textContent = '⏸'; }
  else { audio.pause(); bm.textContent = '🎵'; }
};

// Minijuego
const lj = $('#lienzo-juego'), g = lj.getContext('2d');
let jugando=false, corazones=[], puntos=0, canastaX=lj.width/2, tiempo=0;
function posX(e){
  const r = lj.getBoundingClientRect(), px = (e.touches?e.touches[0].clientX:e.clientX);
  canastaX = (px - r.left) * lj.width / r.width;
}
lj.addEventListener('mousemove',posX);
lj.addEventListener('touchmove',posX,{passive:true});
function bucle(){
  if(!jugando) return;
  g.clearRect(0,0,lj.width,lj.height);
  tiempo++;
  if (tiempo%32===0) corazones.push({x:Math.random()*(lj.width-40)+20,y:-20,v:2.5+Math.random()*2+puntos/40});
  g.font='30px serif'; g.textAlign='center';
  corazones.forEach(h=>{ h.y+=h.v; g.fillText('❤️',h.x,h.y); });
  g.fillText('🧺',canastaX,lj.height-24);
  corazones = corazones.filter(h=>{
    if (h.y>lj.height-50 && Math.abs(h.x-canastaX)<38){ puntos++; $('#puntos').textContent=puntos; return false; }
    if (h.y>lj.height+10){ jugando=false; $('#btn-juego').textContent='Jugar otra vez'; $('#btn-juego').hidden=false; return false; }
    return true;
  });
  requestAnimationFrame(bucle);
}
$('#btn-juego').onclick = e => {
  corazones=[]; puntos=0; tiempo=0; $('#puntos').textContent=0;
  jugando=true; e.target.hidden=true; bucle();
};

// ===== QUIZ =====
const RESULTADOS = {
  a: { titulo: "Killercita misteriosa", img: "img/killer3.png",
       texto: "Elegante, callada y con un aire oscuro. Todos quieren saber qué estás pensando." },
  b: { titulo: "Killercita dulce", img: "img/killer2.jpg",
       texto: "Tierna, cálida y rodeada de flores. Tu cariño le alegra el día a cualquiera." },
  c: { titulo: "Killercita del bosque", img: "img/killer6.png",
       texto: "Tranquila, aventurera y siempre lista para explorar un lugar nuevo." },
  d: { titulo: "Killercita chibi", img: "img/Killerchibi.PNG",
       texto: "Pequeña, traviesa y llena de caos adorable. Imposible no sonreír contigo cerca." }
};
const PREGUNTAS = [
  { q: "¿Cuál es tu plan perfecto para esta noche?",
    o: [["Un stream tranquilo con música suave","a"],["Ver cosas bonitas y abrazar un peluche","b"],["Salir a caminar por la naturaleza","c"],["Jugar hasta la madrugada con amigos","d"]] },
  { q: "¿Qué color te representa más?",
    o: [["Negro","a"],["Rosa pastel","b"],["Verde bosque","c"],["Rojo carmesí","d"]] },
  { q: "¿Cómo te describen tus amigos?",
    o: [["Misteriosa pero leal","a"],["Muy cariñosa","b"],["Calmada y soñadora","c"],["Divertida y traviesa","d"]] }
];
const caja = $('#quiz-caja');
let paso = 0, votos = {};

function mostrarPregunta(){
  const p = PREGUNTAS[paso];
  caja.innerHTML = `<p class="progreso">Pregunta ${paso+1} de ${PREGUNTAS.length}</p>
    <p class="pregunta">${p.q}</p>
    <div class="opciones">${p.o.map(([t,k])=>`<button class="opcion" data-k="${k}">${t}</button>`).join('')}</div>`;
  caja.querySelectorAll('.opcion').forEach(b => b.onclick = () => {
    votos[b.dataset.k] = (votos[b.dataset.k]||0) + 1;
    paso++;
    paso < PREGUNTAS.length ? mostrarPregunta() : mostrarResultado();
  });
}
function mostrarResultado(){
  const ganador = Object.keys(votos).sort((x,y)=>votos[y]-votos[x])[0];
  const r = RESULTADOS[ganador];
  caja.innerHTML = `<div class="resultado">
    <h3>¡Eres la ${r.titulo}!</h3>
    <img src="${r.img}" alt="${r.titulo}">
    <p>${r.texto}</p>
    <button class="btn" id="repetir">Repetir quiz</button></div>`;
  confeti();
  $('#repetir').onclick = () => { paso = 0; votos = {}; mostrarPregunta(); };
}
mostrarPregunta();

// ===== 13 RAZONES =====
const RAZONES = [
  "Tu risa hace que cualquier stream sea mejor.",
  "Siempre tienes tiempo para tu comunidad.",
  "Tu estilo es único.",
  "Conviertes los días malos en buenos.",
  "Eres valiente al mostrarte tal como eres.",
  "Tu comunidad se siente en casa contigo.",
  "Tienes mucho talento y todavía te queda por mostrar.",
  "Eres leal con tus amigos.",
  "Tus chistes son malísimos y los amamos.",
  "Nunca dejas de mejorar.",
  "Haces que todos se sientan bienvenidos.",
  "Tu energía contagia a cualquiera.",
  "Porque eres tú, KillerUwU13_VT."
];
$('#razones-grid').innerHTML = RAZONES.map((t,i)=>
  `<button class="razon" data-t="${t}"><span class="num">${i+1}</span></button>`).join('');
document.querySelectorAll('.razon').forEach(b => b.onclick = () => {
  const abierta = b.classList.toggle('abierta');
  b.innerHTML = abierta ? b.dataset.t : `<span class="num">${[...b.parentNode.children].indexOf(b)+1}</span>`;
});

// ===== PASTEL CON 13 VELAS =====
const velas = $('#velas');
velas.innerHTML = '<button class="vela" aria-label="Apagar vela">🕯️</button>'.repeat(13);
let encendidas = 13;
velas.querySelectorAll('.vela').forEach(v => v.onclick = () => {
  if (v.classList.contains('apagada')) return;
  v.classList.add('apagada');
  encendidas--;
  if (!encendidas){
    $('#deseo').textContent = '¡Que se cumpla tu deseo! ✨';
    confeti();
  }
});

// ===== BIENVENIDA =====
$('#btn-entrar').onclick = () => {
  $('#bienvenida').classList.add('oculta');
  audio.play().then(() => { bm.textContent = '⏸'; }).catch(() => {});
  confeti();
  setTimeout(() => $('#bienvenida').remove(), 700);
};

// ===== CHAT FALSO =====
const USUARIOS = ["LunaRoja","Gatito_Nocturno","Kira_13","MiniKiller","Jumpi ❤","FanDelBosque","Pixel_Neko"];
const FRASES = [
  "¡FELIZ CUMPLEAÑOS! 🎉","KILLERCITAAAA 🖤❤️","13 de diciembre, día de leyendas",
  "Que no falte el pastel 🎂","KEKW te queremos","Jumpi te odia pero te quiere",
  "PETICIÓN: stream de cumple de 12 horas","Gracias por tanto 💖","¡Que cumplas muchísimos más!"
];
const COLORES = ['#ff6b81','#ffc2d9','#7ee3e8','#ffd166'];
const pick = a => a[Math.floor(Math.random() * a.length)];
const chatCaja = $('#chat-caja');
function nuevoMensaje(){
  const d = document.createElement('div'); d.className = 'chat-msg';
  const u = document.createElement('b');
  u.textContent = pick(USUARIOS) + ': ';
  u.style.color = pick(COLORES);
  d.append(u, pick(FRASES));
  chatCaja.appendChild(d);
  while (chatCaja.children.length > 8) chatCaja.firstChild.remove();
}
for (let i = 0; i < 4; i++) nuevoMensaje();
setInterval(nuevoMensaje, 1600);

// ===== CUPONES =====
const CUPONES = [
  "Vale por una partida contigo",
  "Vale por un meme gratis",
  "Vale por un perdón por trollearte",
  "Vale por una canción dedicada en stream",
  "Vale por un abrazo virtual 🤗",
  "Vale por un deseo (con letra pequeña)"
];
$('#cupones-grid').innerHTML = CUPONES.map(t =>
  `<button class="cupon"><span class="frente">🎁 Cupón</span><span class="reverso">${t}</span></button>`).join('');
document.querySelectorAll('.cupon').forEach(b => b.onclick = () => b.classList.toggle('abierto'));