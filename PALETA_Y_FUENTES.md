# Paleta de Colores y Fuentes — MyRacing Frontend

Guía de referencia rápida con los colores, tipografías y estilos definidos en la rama `feature/palette-and-profile-redesign`.

---

## 1. Paleta de colores

| Rol | Color / Clase | Hex / Valor | Dónde se usa |
| :--- | :--- | :--- | :--- |
| **Fondo base** | Negro carbón | `#050608` | Fondo global por defecto (`body`, `html`, `DecorativeBackground`) |
| **Degradado fondo** | Carbón oscuro | `#050608` → `#0B0C10` → `#141416` | Fondo general de todas las pantallas y cargas |
| **Destello cálido fondo** | Gris cálido translúcido | `rgba(218, 210, 200, 0.12)` | Difuminado radial superior izquierdo |
| **Destello acento fondo** | Amarillo translúcido | `rgba(246, 187, 32, 0.13)` | Destello radial sutil inferior derecho |
| **Superficie vidrio** | Vidrio oscuro | `bg-black/45` + `backdrop-blur-md` + `border-white/15` | Cards de `Mi Perfil`, `Membresía` y contenedores flotantes |
| **Títulos principales** | Blanco puro | `#FFFFFF` | Títulos en Oswald (`DATOS PERSONALES`, `HISTORIAL DE CARRERAS`, categorías, circuitos, link activo de navbar) |
| **Textos secundarios y UI** | Gris cálido | `#DAD2C8` | Textos en Poppins, labels de formularios, links inactivos de navbar, loader `.loader` y botón `Iniciar Sesión` / `Cerrar Sesión` |
| **Texto sobre `#DAD2C8`** | Negro puro | `#000000` | Texto de botones con fondo `#DAD2C8` (`Iniciar Sesión`, `Editar Perfil`, `Guardar Cambios`) |
| **Acento principal** | Amarillo racing | `#F6BB20` | Nombre del simulador seleccionado en `SimulatorArcSelector`, punto activo de la timeline de carreras, victorias, precio de membresía y Auth |
| **Degradado / Hover amarillo** | Amarillo medio / claro | `#D99B0C` / `#F8CB4C` | Gradiente del overlay en Auth (`#F6BB20` → `#D99B0C`) y hover de botones principales (`#F8CB4C`) |
| **Tarjeta protagonista 3D** | Claro contraste | `#F5F3FF` (texto `#120F24`) | Tarjeta activa central en `Combination3DSlider` |
| **Estados** | Éxito / Error | `emerald-400` / `rose-400` | Variación positiva/negativa de posiciones (`▲ +N` / `▼ -N`) y mensajes de validación |

---

## 2. Tipografías

Definidas en `index.html`, `tailwind.config.js` y `src/index.css`:

| Familia | Token Tailwind | Uso |
| :--- | :--- | :--- |
| **Oswald** | `font-heading` | Títulos de impacto en mayúsculas: simuladores, categorías, circuitos, `DATOS PERSONALES`, `HISTORIAL DE CARRERAS`, `MEMBRESÍA PREMIUM`. Siempre en `#FFFFFF`, excepto el simulador seleccionado en `#F6BB20`. |
| **Poppins** | `font-poppins` | Textos de interfaz, subtítulos, metadatos de carreras, links de `NavBar`, botones, labels y telemetría. Color base `#DAD2C8` (valores destacados en `#FFFFFF`). |
| **Geist Sans** | `font-sans` | Fuente local (`src/assets/fonts/Geist-Light.woff2`) usada como base general de la app. |
| **Merriweather** | `font-merriweather` | Detalle editorial en el overlay de Auth (`Hola!` / `Bienvenido!`). |

---

## 3. Animaciones y carga

- **Navegación entre páginas (`src/App.tsx`, `src/index.css`):** slide horizontal sutil direccional (`18px` + fade, `240ms cubic-bezier(0.22, 1, 0.36, 1)`) al moverse entre secciones de la navbar; respeta `prefers-reduced-motion`.
- **Navbar (`src/components/NavBar.tsx`):** línea fija de ancho completo bajo el link activo y línea centrada más corta (`60%`) que se expande y contrae en `200ms` al pasar el cursor sobre links inactivos.
- **Auth (`AuthOverlay.tsx`, `AuthFormPanel.tsx`):** transición suave de `300ms` al alternar entre Login y Registro.
- **Loader (`src/components/Spinner.tsx`, `src/index.css`):** spinner `.loader` (`50px`, borde `#DAD2C8 #0000`, rotación `1s`) acompañado del texto de estado correspondiente.
