/* ==========================================================
   PCAM · Administrador de aplicaciones
   Todos pueden ver la lista (apps.json). Solo la dueña del
   repositorio, con su llave de GitHub, puede modificarla.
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

/* ---------- Seguridad y datos ----------
   · Visitantes: solo ven la lista publicada en apps.json.
   · Administradora: entra con su llave de GitHub (token) y cada
     cambio se guarda directamente en apps.json del repositorio.
   GitHub rechaza cualquier cambio hecho sin una llave con permiso
   de escritura, así que nadie más puede modificar la lista. */
const GITHUB = { duena: "patriciacastilla-creator", repo: "pcam-administrador-apps", rama: "main", archivo: "apps.json" };
const API = `https://api.github.com/repos/${GITHUB.duena}/${GITHUB.repo}/contents/${GITHUB.archivo}`;
const CLAVE_TOKEN = CLAVE + "-token";

let token = null;
let esAdmin = false;
let shaArchivo = null; // versión de apps.json en GitHub (evita pisar cambios)

const leerToken = () => { try { return localStorage.getItem(CLAVE_TOKEN); } catch { return null; } };
const encabezados = () => ({ Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" });
const aBase64 = (texto) => { const b = new TextEncoder().encode(texto); let s = ""; b.forEach((x) => (s += String.fromCharCode(x))); return btoa(s); };
const deBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

// Comprueba que la llave sea de la dueña del repositorio y que pueda escribir en él.
async function verificarToken(t) {
  const h = { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json" };
  const ru = await fetch("https://api.github.com/user", { headers: h });
  if (ru.status === 401) throw new Error("La llave no es válida o ya venció.");
  if (!ru.ok) throw new Error("No se pudo comprobar la llave. Probá de nuevo en un momento.");
  const usuario = await ru.json();
  if ((usuario.login || "").toLowerCase() !== GITHUB.duena.toLowerCase())
    throw new Error("Esta llave no pertenece a la cuenta dueña del panel.");
}

const MSG_SIN_PERMISO =
  "Tu llave sirve para entrar pero NO para guardar. En GitHub, editá la llave: " +
  "en “Repository access” elegí “Only select repositories” → pcam-administrador-apps, " +
  "y en “Permissions → Contents” elegí “Read and write”. Después guardá y volvé a intentar.";

// Prueba real de escritura: crea una rama temporal y la borra enseguida.
// No cambia ningún archivo ni la lista de aplicaciones.
async function probarEscritura(t) {
  const h = { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json" };
  const base = `https://api.github.com/repos/${GITHUB.duena}/${GITHUB.repo}/git`;
  const rm = await fetch(`${base}/ref/heads/${GITHUB.rama}?t=${Date.now()}`, { headers: h, cache: "no-store" });
  if (rm.status === 401) throw new Error("La llave no es válida o ya venció. Creá una nueva.");
  if (rm.status === 403 || rm.status === 404) throw new Error(MSG_SIN_PERMISO);
  if (!rm.ok) throw new Error("No se pudo comprobar la llave. Probá de nuevo en un momento.");
  const sha = (await rm.json()).object.sha;
  const rama = `pcam-prueba-${Date.now()}`;
  const rc = await fetch(`${base}/refs`, { method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: JSON.stringify({ ref: `refs/heads/${rama}`, sha }) });
  if (rc.status === 401) throw new Error("La llave no es válida o ya venció. Creá una nueva.");
  if (rc.status === 403 || rc.status === 404) throw new Error(MSG_SIN_PERMISO);
  if (!rc.ok) throw new Error("No se pudo comprobar el permiso de escritura. Probá de nuevo.");
  await fetch(`${base}/refs/heads/${rama}`, { method: "DELETE", headers: h }).catch(() => {});
}

async function cargarDesdeGitHub() {
  const r = await fetch(`${API}?ref=${GITHUB.rama}&t=${Date.now()}`, { headers: encabezados(), cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo leer la lista desde GitHub.");
  const datos = await r.json();
  shaArchivo = datos.sha;
  apps = JSON.parse(deBase64(datos.content));
}

async function cargar() {
  token = leerToken();
  if (token) {
    try {
      await verificarToken(token);
      esAdmin = true;
      await cargarDesdeGitHub();
      return;
    } catch (e) {
      esAdmin = false;
      if (/válida|venció|pertenece/.test(e.message)) cerrarSesion(true);
      aviso(e.message);
    }
  }
  try {
    const r = await fetch("apps.json?t=" + Date.now(), { cache: "no-store" });
    apps = r.ok ? await r.json() : APPS_INICIALES;
  } catch {
    apps = APPS_INICIALES;
  }
}

// Guarda la lista completa en GitHub. Devuelve "ok", "recargado" o "error".
async function guardar(mensaje = "Actualiza la lista de aplicaciones") {
  if (!esAdmin) { aviso("Solo la administradora puede hacer cambios"); return "error"; }
  aviso("Guardando en GitHub…", true);
  const cuerpo = { message: mensaje, content: aBase64(JSON.stringify(apps, null, 2) + "\n"), branch: GITHUB.rama, sha: shaArchivo };
  try {
    const r = await fetch(API, { method: "PUT", headers: { ...encabezados(), "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
    if (r.status === 409 || r.status === 422) {
      await cargarDesdeGitHub();
      pintar();
      aviso("La lista cambió desde otro dispositivo. Se recargó: repetí el cambio.");
      return "recargado";
    }
    if (r.status === 401) { cerrarSesion(true); throw new Error("La llave venció o fue borrada en GitHub. Creá una nueva y volvé a ingresar."); }
    if (r.status === 403 || r.status === 404) throw new Error(MSG_SIN_PERMISO);
    if (!r.ok) throw new Error("No se pudo guardar. Revisá tu conexión.");
    shaArchivo = (await r.json()).content.sha;
    aviso("Guardado ✓ · La página pública se actualiza en 1–2 minutos");
    return "ok";
  } catch (e) {
    aviso(e.message);
    return "error";
  }
}

// Aplica un cambio y lo guarda; si GitHub lo rechaza, lo deshace.
async function cambiar(modificar, mensaje) {
  if (!esAdmin) return aviso("Solo la administradora puede hacer cambios");
  const antes = structuredClone(apps);
  modificar();
  pintar();
  const r = await guardar(mensaje);
  if (r === "error") { apps = antes; pintar(); }
  return r;
}

function aplicarModo() {
  document.body.classList.toggle("admin", esAdmin);
}

function cerrarSesion(silencioso = false) {
  try { localStorage.removeItem(CLAVE_TOKEN); } catch {}
  token = null;
  esAdmin = false;
  shaArchivo = null;
  aplicarModo();
  if (!silencioso) aviso("Sesión cerrada en este dispositivo");
}

async function ingresar(e) {
  e.preventDefault();
  const t = $("#inputToken").value.trim();
  const err = $("#loginError");
  const btn = $("#btnLoginOk");
  err.hidden = true;
  btn.disabled = true;
  btn.textContent = "Comprobando…";
  try {
    await verificarToken(t);
    await probarEscritura(t);
    token = t;
    try { localStorage.setItem(CLAVE_TOKEN, t); } catch {}
    esAdmin = true;
    await cargarDesdeGitHub();
    aplicarModo();
    pintar();
    $("#dlgLogin").close();
    aviso("¡Hola! Ya podés agregar y editar aplicaciones");
  } catch (ex) {
    err.textContent = ex.message;
    err.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Ingresar";
    $("#inputToken").value = esAdmin ? "" : $("#inputToken").value;
  }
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
      <button class="fav ${a.favorita ? "on" : ""}" data-fav="${esc(a.id)}" title="Favorita" aria-label="Marcar como favorita">★</button>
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
      <button class="solo-admin" data-editar="${esc(a.id)}">Editar</button>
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

function aviso(texto, fijo = false) {
  const t = $("#toast");
  t.textContent = texto;
  t.classList.add("show");
  clearTimeout(aviso._t);
  if (!fijo) aviso._t = setTimeout(() => t.classList.remove("show"), texto.length > 80 ? 12000 : 3200);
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

async function guardarFormulario(e) {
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
  const id = editandoId;
  $("#dlgApp").close();
  if (id) {
    await cambiar(() => { apps = apps.map((a) => (a.id === id ? { ...a, ...datos } : a)); }, `Edita la aplicación «${datos.nombre}»`);
  } else {
    await cambiar(() => { apps.push({ id: nuevoId(), ...datos }); }, `Agrega la aplicación «${datos.nombre}»`);
  }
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
  lector.onload = async () => {
    e.target.value = "";
    let datos;
    try {
      datos = JSON.parse(lector.result);
      if (!Array.isArray(datos)) throw new Error();
    } catch {
      return aviso("El archivo no tiene el formato correcto");
    }
    if (!confirm(`Se va a reemplazar la lista actual por ${datos.length} aplicaciones del archivo. ¿Continuar?`)) return;
    await cambiar(() => { apps = datos.map((a) => ({ id: a.id || nuevoId(), etiquetas: [], ...a })); }, "Importa una lista de aplicaciones");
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

  $("#btnEliminar").addEventListener("click", async () => {
    const id = editandoId;
    const a = apps.find((x) => x.id === id);
    if (a && confirm(`¿Eliminar "${a.nombre}"?`)) {
      $("#dlgApp").close();
      await cambiar(() => { apps = apps.filter((x) => x.id !== id); }, `Elimina la aplicación «${a.nombre}»`);
    }
  });

  // Ingreso / salida de la administradora
  aplicarModo();
  $("#btnIngresar").addEventListener("click", () => {
    $("#loginError").hidden = true;
    $("#dlgLogin").showModal();
    $("#inputToken").focus();
  });
  $("#formLogin").addEventListener("submit", ingresar);
  document.querySelectorAll("[data-cerrar-login]").forEach((b) => b.addEventListener("click", () => $("#dlgLogin").close()));
  $("#btnSalir").addEventListener("click", () => {
    if (confirm("¿Cerrar la sesión en este dispositivo? Para volver a editar vas a necesitar tu llave.")) cerrarSesion();
  });

  $("#selectorColor").addEventListener("click", (e) => {
    const s = e.target.closest(".swatch");
    if (!s) return;
    document.querySelectorAll(".swatch").forEach((x) => x.setAttribute("aria-checked", x === s));
  });

  $("#listado").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-editar]");
    if (ed) return esAdmin && abrirFormulario(ed.dataset.editar);
    const fav = e.target.closest("[data-fav]");
    if (fav && esAdmin) {
      const id = fav.dataset.fav;
      cambiar(() => { const a = apps.find((x) => x.id === id); a.favorita = !a.favorita; }, "Cambia una favorita");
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
