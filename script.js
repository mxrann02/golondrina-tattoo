/* =========================================================
   JAVASCRIPT - Golondrina Tattoo & Piercing
   ========================================================= */

const WHATSAPP = "526531124779";   // 52 + lada + número


/* ----- 1. Menú de celular ----- */
const botonMenu = document.getElementById("boton-menu");
const navegacion = document.getElementById("navegacion");
botonMenu.addEventListener("click", () => {
  const abierto = navegacion.classList.toggle("abierta");
  botonMenu.setAttribute("aria-expanded", abierto);
});
navegacion.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navegacion.classList.remove("abierta");
    botonMenu.setAttribute("aria-expanded", "false");
  })
);


/* ----- 2. Filtros de la galería ----- */
const filtros = document.querySelectorAll(".filtro");
const fotos = document.querySelectorAll(".foto-galeria");

filtros.forEach((filtro) => {
  filtro.addEventListener("click", () => {
    const elegido = filtro.dataset.filtro;

    filtros.forEach((f) => {
      f.classList.remove("activo");
      f.setAttribute("aria-pressed", "false");
    });
    filtro.classList.add("activo");
    filtro.setAttribute("aria-pressed", "true");

    // Muestra solo las fotos del estilo elegido
    fotos.forEach((foto) => {
      const coincide = elegido === "todos" || foto.dataset.estilo === elegido;
      foto.classList.toggle("oculta", !coincide);
    });
  });
});


/* ----- 3. Visor de fotos en grande ----- */
const visor = document.getElementById("visor");
const visorImagen = document.getElementById("visor-imagen");
const visorTexto = document.getElementById("visor-texto");
let indiceActual = 0;

// Solo navegamos entre las fotos visibles (respeta el filtro)
// isConnected: ignora las fotos que quitamos porque no existían
function fotosVisibles() {
  return [...fotos].filter((f) => f.isConnected && !f.classList.contains("oculta"));
}

// Si a una foto de la galería le falta su archivo (el onerror del HTML quita la imagen),
// quitamos todo el recuadro para que el visitante no vea huecos vacíos.
window.addEventListener("load", () => {
  fotos.forEach((foto) => {
    if (!foto.querySelector("img")) foto.remove();
  });
});

function abrirVisor(foto) {
  const visibles = fotosVisibles();
  indiceActual = visibles.indexOf(foto);
  mostrarEnVisor(visibles[indiceActual]);
  visor.showModal();
}

function mostrarEnVisor(foto) {
  const img = foto.querySelector("img");
  visorImagen.innerHTML = img ? `<img src="${img.src}" alt="${img.alt}">` : "";
  visorTexto.innerHTML = foto.querySelector("figcaption").innerHTML;
}

function moverVisor(paso) {
  const visibles = fotosVisibles();
  indiceActual = (indiceActual + paso + visibles.length) % visibles.length;
  mostrarEnVisor(visibles[indiceActual]);
}

fotos.forEach((foto) => {
  foto.addEventListener("click", () => abrirVisor(foto));
  foto.addEventListener("keydown", (e) => { if (e.key === "Enter") abrirVisor(foto); });
});

document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());
document.getElementById("visor-anterior").addEventListener("click", () => moverVisor(-1));
document.getElementById("visor-siguiente").addEventListener("click", () => moverVisor(1));

// Flechas del teclado y clic afuera para cerrar
visor.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") moverVisor(-1);
  if (e.key === "ArrowRight") moverVisor(1);
});
visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });


/* ----- 4. Cotizador ----- */
// Rango base según el tamaño [mínimo, máximo] y horas aproximadas
const base = {
  chico:   { rango: [800, 1200],  horas: "1 a 2 horas" },
  mediano: { rango: [1500, 2800], horas: "2 a 4 horas" },
  grande:  { rango: [3500, 7000], horas: "una o varias sesiones de 4 a 5 horas" }
};
// Ajustes: multiplican el precio
const ajusteZona = { brazo: 1, espalda: 1.1, detalle: 1.25 };
const ajusteTinta = { negro: 1, color: 1.3 };

const textosZona = { brazo: "brazo o pierna", espalda: "espalda o pecho", detalle: "mano, cuello o costillas" };

// Redondea a cientos: 1,234 -> 1,200
const redondear = (n) => Math.round(n / 100) * 100;
const dinero = (n) => "$" + n.toLocaleString("es-MX");

function cotizar() {
  const datos = new FormData(document.getElementById("cotizador"));
  const tamano = datos.get("tamano");
  const zona = datos.get("zona");
  const tinta = datos.get("tinta");

  const factor = ajusteZona[zona] * ajusteTinta[tinta];
  const minimo = redondear(base[tamano].rango[0] * factor);
  const maximo = redondear(base[tamano].rango[1] * factor);

  document.getElementById("resultado-precio").textContent = dinero(minimo) + " a " + dinero(maximo);
  document.getElementById("resultado-detalle").textContent = "Aproximadamente " + base[tamano].horas;

  const mensaje =
    "Hola, quiero cotizar un tatuaje " + tamano +
    " en " + textosZona[zona] +
    (tinta === "color" ? ", con color" : ", solo en negro") +
    ". Estimado en la página: " + dinero(minimo) + " a " + dinero(maximo) +
    ". Les mando mi idea:";
  document.getElementById("resultado-boton").href =
    "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
}

document.getElementById("cotizador").addEventListener("change", cotizar);
cotizar();   // calcula al abrir la página


/* ----- 5. Horario: marcar hoy ----- */
// Hora del negocio: siempre usamos la hora de Sonora (America/Hermosillo),
// aunque quien visite la página esté en otra ciudad o en Estados Unidos.
// toLocaleString convierte la hora actual a la zona de Sonora y new Date la vuelve a leer.
const ZONA_NEGOCIO = "America/Hermosillo";
function horaDelNegocio() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: ZONA_NEGOCIO }));
}

const hoy = horaDelNegocio().getDay();
document.querySelectorAll("#horario tr").forEach((fila) => {
  if (fila.dataset.dias.split(",").map(Number).includes(hoy)) fila.classList.add("hoy");
});
