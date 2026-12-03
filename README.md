# MyRacing - Frontend

Este es el repositorio del frontend para el proyecto MyRacing, trabajo práctico para la materia Desarrollo de Software de la UTN FRRO Comisión 301.

## Integrantes

- Chiesa, Máximo
- Goya, Santiago
- Marini, Luciano
- Teglia, Lisandro

## Tablero Kanban

Las issues de los repos se siguen en el tablero **MyRacing** de GitHub
Projects. Además de actualizar la issue, cada integrante mueve su tarjeta
cuando cambia de estado:

| Columna | Cuándo |
| ------- | ------ |
| **Backlog** | Sin priorizar, o bloqueada (etiqueta `bloqueada` + comentario `Bloqueada por #N`). |
| **Ready** | Lista para tomar, sin bloqueos. |
| **In progress** | Al empezar a trabajarla, o cuando la revisión deja correcciones pendientes. |
| **In review** | Al terminar y abrir la PR contra `develop`. |
| **Done** | Al mergearse la PR. Cerrar la issue a mano: contra `develop` no se cierra sola. |

Al mergear una issue que bloquea a otras, sacarles la etiqueta `bloqueada` a
las que quedan libres y pasarlas a **Ready**.

---

## 🛠️ Tecnologías Utilizadas

- **Framework:** React 19
- **Bundler:** Vite
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS
- **Componentes:** Tremor (para UI)
- **Routing:** React Router DOM
- **Gestor de Paquetes:** pnpm

---

## 🚀 Instalación y Ejecución

Pasos para instalar y ejecutar el proyecto frontend. **Asegurarse de que el Backend esté corriendo antes de iniciar el frontend.**

### Formas de levantar

Hay dos opciones, documentadas en el README de
[`MyRacing-DevOps`](https://github.com/goya02-ops/MyRacing-DevOps#formas-de-levantar-el-proyecto):

- **(A) Local por consola** (recomendada para iterar): MySQL y backend
  según DevOps, y `pnpm dev` acá. Son los pasos de abajo.
- **(B) Todo en Docker**: desde DevOps, `cp .env.example .env` (completar
  JWT y token de MP) y después `docker compose up --build` levanta MySQL,
  backend y frontend con hot reload. No necesita Node ni pnpm locales.

### 1. Requisitos Previos

- **Node.js:** v22 (la misma versión que fija el CI).
- **pnpm:** v12, fijado en `packageManager` de `package.json`; con `corepack enable` se resuelve solo.

### 2. Obtener el Código e Instalar Dependencias

1.  **Clonar y Acceder:**
    ```bash
    git clone [URL_DEL_REPOSITORIO_FRONTEND]
    cd myracing-frontend
    ```
2.  **Instalar Dependencias:**
    ```bash
    pnpm install
    ```

### 3. Configurar la URL de la API (Backend)

La aplicación necesita la dirección del backend.

1.  **Crear** un archivo llamado **`.env.local`** en la **raíz del proyecto** (al mismo nivel que `package.json`).
2.  Copiar la siguiente línea, adaptando la URL si el backend no corre en `http://localhost:3000`:
    ```ini
    VITE_API_BASE_URL=http://localhost:3000/api
    ```
    _(El código fuente utiliza esta variable de entorno para configurar `API_BASE_URL`.)_

### 4. Ejecutar el Proyecto

Utilizar el script de desarrollo para iniciar la aplicación:

```bash
pnpm dev
```
