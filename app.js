/* ==========================================================
   PCAM · Administrador de aplicaciones
   Todo funciona en el navegador. Los datos se guardan en
   localStorage y se pueden exportar/importar como JSON.
   La primera vez se cargan desde apps.json.
   ========================================================== */

const CLAVE = "pcam-apps-v1";

const ESTADOS = [
  { id: "idea", nombre: "Idea" },
  { id: "desarrollo", nombre: "En desarrollo" },
  { id: "publicada", nombre: "Publicada" },
  { id: "pausada", nombre: "Pausada" },
  { id: "archivada", nombre: "Archivada" },
];

const COLORES = {
  lavanda: "#E1DAF0",
  rosa: "#F3D9D7",
  celeste: "#D6E5EF",
  salvia: "#D8E6D3",
  manteca: "#F5EACB",
  durazno: "#F7DCCB",
};

const EMOJIS = {
  "Educación": ["📚", "📘", "📖", "📝", "✏️", "🖊️", "🎓", "🏫", "🧑‍🏫", "👩‍🎓", "📋", "✅", "📅", "🗓️", "📊", "📈", "🧮", "📐", "🔬", "🧪", "🧬", "🌍", "🗺️", "🎨"],
  "Tecnología": ["💻", "🖥️", "📱", "⌨️", "🖱️", "🤖", "🧠", "⚙️", "🛠️", "🔧", "🔌", "💾", "🗄️", "☁️", "🔒", "🔑", "🌐", "📡", "🧩", "🕹️", "🎮", "🔍", "📦", "🚀"],
  "Comunicación": ["💬", "🗨️", "📣", "📢", "✉️", "📨", "📞", "🔔", "👥", "🤝", "🙋", "👋"],
  "Organización": ["📁", "🗂️", "📌", "📎", "🏷️", "⏰", "⏳", "🎯", "🏆", "⭐", "✨", "✦"],
  "Naturaleza y más": ["🌸", "🌷", "🌿", "🍀", "🌱", "🌙", "☀️", "🌈", "🦋", "🐝", "🎵", "❤️", "💜", "💡", "🔥", "🎁"],
};

// Copia de respaldo por si la página se abre directamente desde el disco (file://)
const APPS_INICIALES = [
  {
    id: "ejemplo-1",
    nombre: "Planificador STEAM Maker",
    descripcion: "Diseña proyectos ABP STEAM con cultura maker para secundaria.",
    url: "",
    repo: "",
    categoria: "Educación",
    estado: "desarrollo",
    icono: "🛠️",
    color: "lavanda",
    etiquetas: ["ABP", "STEAM", "secundaria"],
    fecha: "2026-11-15",
    notas: "Ejemplo: editá o eliminá esta tarjeta.",
    favorita: true,
  },
];

let apps = [];
let vista = localStorage.getItem(CLAVE + "-vista") || "grid";
let editandoId = null;

const $ = (s) => document.querySelector(s);
const esc = (t = "") =>
  String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nombreEstado = (id) => (ESTADOS.find((e) => e.id === id) || ESTADOS[0]).nombre;
const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const linkSeguro = (u) => (/^https?:\/\//i.test(u || "") ? u : "");

/* ---------- Datos ---------- */
async function cargar() {
  let locales = null;
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) locales = JSON.parse(guardado);
  } catch { /* almacenamiento no disponible */ }

  let delArchivo = APPS_INICIALES;
  try {
    const r = await fetch("apps.json", { cache: "no-store" });
    if (r.ok) delArchivo = await r.json();
  } catch { /* se usa la copia de respaldo */ }

  if (!locales) {
    apps = delArchivo;
  } else {
    // Suma las apps nuevas de apps.json que este navegador todavía no tiene
    // (sin volver a traer las que se eliminaron a propósito).
    const borradas = leerBorradas();
    const ids = new Set(locales.map((a) => a.id));
    apps = locales.concat(delArchivo.filter((a) => !ids.has(a.id) && !borradas.includes(a.id)));
  }
  guardar();
}

function leerBorradas() {
  try { return JSON.parse(localStorage.getItem(CLAVE + "-borradas") || "[]"); } catch { return []; }
}

function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(apps)); } catch { /* sin almacenamiento */ }
}

/* ---------- Interfaz ---------- */
function llenarSelects() {
  const cats = [...new Set(apps.map((a) => a.categoria).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  const fc = $("#filtroCategoria");
  const prev = fc.value;
  fc.innerHTML = `<option value="">Todas las categorías</option>` + cats.map((c) => `<option>${esc(c)}</option>`).join("");
  fc.value = cats.includes(prev) ? prev : "";
  $("#listaCategorias").innerHTML = cats.map((c) => `<option value="${esc(c)}">`).join("");

  const fe = $("#filtroEstado");
  if (!fe.options.length) {
    fe.innerHTML = `<option value="">Todos los estados</option>` + ESTADOS.map((e) => `<option value="${e.id}">${e.nombre}</option>`).join("");
    $("#formApp").estado.innerHTML = ESTADOS.map((e) => `<option value="${e.id}">${e.nombre}</option>`).join("");
  }
}

function pintarStats() {
  const cuenta = (id) => apps.filter((a) => a.estado === id).length;
  const items = [
    { n: apps.length, l: "Aplicaciones", c: "var(--lavanda)" },
    { n: cuenta("publicada"), l: "Publicadas", c: "var(--salvia)" },
    { n: cuenta("desarrollo"), l: "En desarrollo", c: "var(--celeste)" },
    { n: cuenta("idea"), l: "Ideas", c: "var(--manteca)" },
    { n: apps.filter((a) => a.favorita).length, l: "Favoritas", c: "var(--rosa)" },
  ];
  $("#stats").innerHTML = items
    .map((i) => `<div class="stat" style="--c:${i.c}"><div class="num">${i.n}</div><div class="lbl">${i.l}</div></div>`)
    .join("");
}

function filtradas() {
  const q = $("#buscar").value.trim().toLowerCase();
  const cat = $("#filtroCategoria").value;
  const est = $("#filtroEstado").value;
  const orden = $("#orden").value;
  let lista = apps.filter((a) => {
    const texto = [a.nombre, a.descripcion, a.categoria, a.notas, ...(a.etiquetas || [])].join(" ").toLowerCase();
    return (!q || texto.includes(q)) && (!cat || a.categoria === cat) && (!est || a.estado === est);
  });
  const porFecha = (a, b) => (b.fecha || "").localeCompare(a.fecha || "");
  if (orden === "reciente") lista.sort(porFecha);
  if (orden === "antigua") lista.sort((a, b) => -porFecha(a, b));
  if (orden === "nombre") lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  if (orden === "favoritas") lista.sort((a, b) => (b.favorita ? 1 : 0) - (a.favorita ? 1 : 0) || porFecha(a, b));
  return lista;
}

function tarjeta(a) {
  const url = linkSeguro(a.url), repo = linkSeguro(a.repo);
  const fecha = a.fecha ? new Date(a.fecha + "T12:00").toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" }) : "";
  return `
  <article class="card" style="--c:${COLORES[a.color] || COLORES.lavanda}">
    <div class="card-top">
      <div class="card-icon">${esc(a.icono || "✦")}</div>
      <div class="card-title">
        <h3>${esc(a.nombre)}</h3>
        <span class="cat">${esc(a.categoria || "Sin categoría")}</span>
      </div>
      <button class="fav ${a.favorita ? "on" : ""}" data-fav="${a.id}" title="Favorita" aria-label="Marcar como favorita">★</button>
    </div>
    <div class="card-body">
      ${a.descripcion ? `<p>${esc(a.descripcion)}</p>` : ""}
      ${(a.etiquetas || []).length ? `<div class="tags">${a.etiquetas.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
      <div class="meta"><span class="badge ${esc(a.estado)}">${nombreEstado(a.estado)}</span><span>${fecha}</span></div>
    </div>
    <div class="card-actions">
      ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Abrir ↗</a>` : ""}
      ${repo ? `<a href="${esc(repo)}" target="_blank" rel="noopener">Código</a>` : ""}
      <span class="grow"></span>
      <button data-editar="${a.id}">Editar</button>
    </div>
  </article>`;
}

function pintar() {
  llenarSelects();
  pintarStats();
  const lista = filtradas();
  const cont = $("#listado");
  cont.className = "grid" + (vista === "list" ? " list" : "");
  cont.innerHTML = lista.map(tarjeta).join("");
  $("#vacio").hidden = lista.length > 0;
  document.querySelectorAll(".view-toggle button").forEach((b) => b.classList.toggle("active", b.dataset.vista === vista));
}

function aviso(texto) {
  const t = $("#toast");
  t.textContent = texto;
  t.classList.add("show");
  clearTimeout(aviso._t);
  aviso._t = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Selector de emojis ---------- */
function elegirEmoji(e) {
  $("#formApp").icono.value = e;
  $("#emojiActual").textContent = e || "✦";
  document.querySelectorAll(".emoji-op").forEach((b) => b.setAttribute("aria-selected", b.dataset.emoji === e));
}

function abrirPanelEmoji(abrir) {
  const panel = $("#panelEmoji");
  panel.hidden = !abrir;
  $("#btnEmoji").setAttribute("aria-expanded", abrir);
  if (abrir) (panel.querySelector('[aria-selected="true"]') || panel.querySelector(".emoji-op")).focus();
}

function armarPanelEmoji() {
  $("#panelEmoji").innerHTML = Object.entries(EMOJIS)
    .map(([grupo, lista]) => `<div class="emoji-grupo">${grupo}</div><div class="emoji-grid" role="listbox" aria-label="${grupo}">${
      lista.map((e) => `<button type="button" class="emoji-op" role="option" data-emoji="${e}" aria-selected="false" title="${e}">${e}</button>`).join("")
    }</div>`)
    .join("");
}

/* ---------- Formulario ---------- */
function pintarColores(sel) {
  $("#selectorColor").innerHTML = Object.entries(COLORES)
    .map(([k, v]) => `<button type="button" class="swatch" role="radio" aria-label="${k}" aria-checked="${k === sel}" data-color="${k}" style="background:${v}"></button>`)
    .join("");
}

function abrirFormulario(id = null) {
  editandoId = id;
  const f = $("#formApp");
  const a = apps.find((x) => x.id === id) || { estado: "idea", color: "lavanda", fecha: new Date().toISOString().slice(0, 10) };
  $("#dlgTitulo").textContent = id ? "Editar aplicación" : "Nueva aplicación";
  f.nombre.value = a.nombre || "";
  f.descripcion.value = a.descripcion || "";
  f.url.value = a.url || "";
  f.repo.value = a.repo || "";
  f.categoria.value = a.categoria || "";
  f.estado.value = a.estado || "idea";
  elegirEmoji(a.icono || "");
  abrirPanelEmoji(false);
  f.fecha.value = a.fecha || "";
  f.etiquetas.value = (a.etiquetas || []).join(", ");
  f.notas.value = a.notas || "";
  f.favorita.checked = !!a.favorita;
  pintarColores(a.color || "lavanda");
  $("#btnEliminar").hidden = !id;
  $("#dlgApp").showModal();
  f.nombre.focus();
}

function guardarFormulario(e) {
  e.preventDefault();
  const f = $("#formApp");
  const datos = {
    nombre: f.nombre.value.trim(),
    descripcion: f.descripcion.value.trim(),
    url: f.url.value.trim(),
    repo: f.repo.value.trim(),
    categoria: f.categoria.value.trim(),
    estado: f.estado.value,
    icono: f.icono.value.trim(),
    fecha: f.fecha.value,
    etiquetas: f.etiquetas.value.split(",").map((t) => t.trim()).filter(Boolean),
    notas: f.notas.value.trim(),
    favorita: f.favorita.checked,
    color: document.querySelector('.swatch[aria-checked="true"]')?.dataset.color || "lavanda",
  };
  if (!datos.nombre) return;
  if (editandoId) {
    apps = apps.map((a) => (a.id === editandoId ? { ...a, ...datos } : a));
    aviso("Cambios guardados");
  } else {
    apps.push({ id: nuevoId(), ...datos });
    aviso("Aplicación agregada");
  }
  guardar();
  $("#dlgApp").close();
  pintar();
}

/* ---------- Exportar / importar ---------- */
function exportar() {
  const blob = new Blob([JSON.stringify(apps, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "apps.json";
  a.click();
  URL.revokeObjectURL(a.href);
  aviso("Copia descargada (apps.json)");
}

function importar(e) {
  const archivo = e.target.files[0];
  if (!archivo) return;
  const lector = new FileReader();
  lector.onload = () => {
    try {
      const datos = JSON.parse(lector.result);
      if (!Array.isArray(datos)) throw new Error();
      apps = datos.map((a) => ({ id: a.id || nuevoId(), etiquetas: [], ...a }));
      guardar();
      pintar();
      aviso(`Se importaron ${apps.length} aplicaciones`);
    } catch {
      aviso("El archivo no tiene el formato correcto");
    }
    e.target.value = "";
  };
  lector.readAsText(archivo);
}

/* ---------- Eventos ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  await cargar();
  armarPanelEmoji();
  pintar();

  $("#btnEmoji").addEventListener("click", () => abrirPanelEmoji($("#panelEmoji").hidden));
  $("#panelEmoji").addEventListener("click", (e) => {
    const op = e.target.closest(".emoji-op");
    if (!op) return;
    elegirEmoji(op.dataset.emoji);
    abrirPanelEmoji(false);
    $("#btnEmoji").focus();
  });
  $("#panelEmoji").addEventListener("keydown", (e) => {
    const ops = [...document.querySelectorAll(".emoji-op")];
    const i = ops.indexOf(document.activeElement);
    const salto = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 8, ArrowUp: -8 }[e.key];
    if (salto && i >= 0) { e.preventDefault(); ops[Math.max(0, Math.min(ops.length - 1, i + salto))].focus(); }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); abrirPanelEmoji(false); $("#btnEmoji").focus(); }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".emoji-picker")) abrirPanelEmoji(false);
  });

  ["#buscar", "#filtroCategoria", "#filtroEstado", "#orden"].forEach((s) => $(s).addEventListener("input", pintar));
  $("#btnNueva").addEventListener("click", () => abrirFormulario());
  $("#btnExportar").addEventListener("click", exportar);
  $("#inputImportar").addEventListener("change", importar);
  $("#formApp").addEventListener("submit", guardarFormulario);
  document.querySelectorAll("[data-cerrar]").forEach((b) => b.addEventListener("click", () => $("#dlgApp").close()));

  $("#btnEliminar").addEventListener("click", () => {
    const a = apps.find((x) => x.id === editandoId);
    if (a && confirm(`¿Eliminar "${a.nombre}"? Esta acción no se puede deshacer.`)) {
      apps = apps.filter((x) => x.id !== editandoId);
      try { localStorage.setItem(CLAVE + "-borradas", JSON.stringify([...leerBorradas(), editandoId])); } catch {}
      guardar();
      $("#dlgApp").close();
      pintar();
      aviso("Aplicación eliminada");
    }
  });

  $("#selectorColor").addEventListener("click", (e) => {
    const s = e.target.closest(".swatch");
    if (!s) return;
    document.querySelectorAll(".swatch").forEach((x) => x.setAttribute("aria-checked", x === s));
  });

  $("#listado").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-editar]");
    if (ed) return abrirFormulario(ed.dataset.editar);
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const a = apps.find((x) => x.id === fav.dataset.fav);
      a.favorita = !a.favorita;
      guardar();
      pintar();
    }
  });

  document.querySelectorAll(".view-toggle button").forEach((b) =>
    b.addEventListener("click", () => {
      vista = b.dataset.vista;
      try { localStorage.setItem(CLAVE + "-vista", vista); } catch {}
      pintar();
    })
  );
});
