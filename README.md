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
| ⬇️ **Exportar / Importar** | Descargar una copia de respaldo (`apps.json`) o cargar una copia guardada (solo en modo edición). |
| 🔒 **Ingresar** | Entrar en modo edición con tu llave de GitHub. |

## 🔒 Seguridad: quién puede cambiar la lista

- **Cualquier persona** que abra el panel puede **ver** las aplicaciones, buscarlas y abrirlas.
- **Solo la dueña** (la cuenta `patriciacastilla-creator`) puede **agregar, editar, borrar o marcar favoritas**.
- Para editar hay que tocar **🔒 Ingresar** y pegar la **llave de acceso de GitHub** (token). El panel comprueba que la llave sea de la cuenta dueña.
- Cada cambio se guarda **directamente en `apps.json` de este repositorio**. GitHub rechaza cualquier cambio hecho sin una llave con permiso, así que nadie más puede modificar la lista.

### Cómo crear tu llave (una sola vez por dispositivo)

1. Abrí https://github.com/settings/personal-access-tokens/new (con tu cuenta iniciada).
2. **Token name:** PCAM panel · **Expiration:** la fecha que quieras (por ejemplo, 1 año).
3. **Repository access:** cambiá la opción que viene marcada (*Public repositories*) por **Only select repositories** → `pcam-administrador-apps`.
4. **Permissions:** tocá *Add permissions* (o *Repository permissions*), buscá **Contents** y elegí **Read and write**.
5. **Generate token** → copiá la llave → en el panel tocá **🔒 Ingresar** y pegala.

> ⚠️ La llave es como una contraseña: no la compartas. Queda guardada solo en el navegador donde la pegaste. En una computadora compartida, tocá **Salir** al terminar.
> **¿El panel dice que tu llave “sirve para entrar pero no para guardar”?** Le faltan los pasos 3 o 4. No hace falta crear otra: en https://github.com/settings/personal-access-tokens abrí la llave, tocá **Edit**, corregí esos pasos y guardá.
>
> Si la llave vence o la borrás en GitHub, el panel vuelve a modo visita: creá una nueva y volvé a ingresar.

Después de guardar, la página pública tarda **1–2 minutos** en mostrar el cambio.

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
