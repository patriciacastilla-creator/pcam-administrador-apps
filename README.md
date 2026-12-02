<p align="center">
  <img src="assets/logo-horizontal.svg" alt="PCAM · Administrador de aplicaciones" width="560" />
</p>

# PCAM · Administrador de aplicaciones

Un panel personal, elegante y en tonos pastel, para tener **todas mis aplicaciones en un solo lugar**: qué hace cada una, en qué estado está, dónde se abre y dónde está su código.

🌐 **Ver el panel:** https://patriciacastilla-creator.github.io/pcam-administrador-apps/

---

## ¿Qué puedo hacer?

| Función | Para qué sirve |
|---|---|
| ➕ **Nueva aplicación** | Registrar una app con nombre, descripción, enlace, repositorio, categoría, ícono, color y etiquetas. |
| 🏷️ **Estados** | Idea · En desarrollo · Publicada · Pausada · Archivada. |
| 🔎 **Buscar y filtrar** | Encontrar apps por texto, categoría o estado. |
| ★ **Favoritas** | Destacar las más importantes. |
| ▦ / ☰ **Vistas** | Ver en tarjetas o en lista. |
| ⬇️ **Exportar / Importar** | Descargar una copia (`apps.json`) o cargar una copia guardada. |

## ¿Dónde se guardan mis datos?

1. **En el navegador** (automático): cada cambio queda guardado en la computadora y el navegador donde lo hiciste.
2. **En GitHub** (permanente): para que tu lista sea la misma en cualquier dispositivo:
   1. Tocá **Exportar** → se descarga `apps.json`.
   2. En este repositorio, abrí `apps.json` → ícono del lápiz ✏️ (o *Add file → Upload files*) y reemplazalo por el nuevo.
   3. Guardá con **Commit changes**.

> 💡 La primera vez que alguien abre el panel, se cargan las apps de `apps.json`.

## Publicar el panel (GitHub Pages)

Si el enlace de arriba todavía no funciona:
**Settings → Pages → Source: “Deploy from a branch” → Branch: `main` / `(root)` → Save.**
En 1–2 minutos queda online.

## Estructura del proyecto

```
├── index.html        → la página
├── styles.css        → colores y diseño (paleta pastel)
├── app.js            → funcionamiento (agregar, editar, filtrar…)
├── apps.json         → lista de aplicaciones
└── assets/
    ├── logo.svg              → logo circular PCAM
    ├── logo.png              → logo en PNG (512 px)
    ├── logo-horizontal.svg   → logo con nombre
    └── favicon.svg           → ícono de la pestaña
```

## Paleta de colores

| Lavanda | Rosa | Celeste | Salvia | Manteca | Durazno | Ciruela (texto) | Oro rosa (detalles) |
|---|---|---|---|---|---|---|---|
| `#E1DAF0` | `#F3D9D7` | `#D6E5EF` | `#D8E6D3` | `#F5EACB` | `#F7DCCB` | `#5B4E6B` | `#C9A48F` |

Tipografías: *Cormorant Garamond* (títulos) e *Inter* (texto).

---

<p align="center"><img src="assets/favicon.svg" width="28" alt="" /><br/>PCAM</p>
