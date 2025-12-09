# Plan de desarrollo: Web App ligera para crear y gestionar un servidor OPC‑UA local

---

## 1. Resumen del objetivo
Crear una aplicación web **ligera** (HTML, CSS y JavaScript) que permita al usuario:
- Definir variables del servidor OPC‑UA (tipo, modo de acceso – lectura‑escritura o solo‑lectura – y valor inicial).
- Iniciar/ detener un servidor OPC‑UA local.
- Visualizar en tiempo real el estado del servidor y el valor de cada variable.

## 2. Viabilidad
Sí, el objetivo es **totalmente realizable**. La arquitectura más sencilla combina:
- **Backend**: Node.js con la librería `node-opcua` (≈ 1 MB) que expone una API REST para crear el servidor y manipular variables.
- **Frontend**: HTML + vanilla CSS + vanilla JS que consume la API REST.

> **Nota**: No es posible ejecutar un servidor OPC‑UA directamente en el navegador (por falta de sockets TCP y acceso a hardware), por lo que se necesita un proceso backend ligero.

## 3. Stack tecnológico recomendado
| Capa | Tecnologías | Por qué es ligera |
|------|--------------|-------------------|
| **Backend** | Node.js (v20) + `node-opcua` (solo lo necesario) + `express` (para servir archivos estáticos) | Node.js es multiplataforma y la librería es modular; no requiere compilación ni dependencias pesadas. |
| **Frontend** | HTML5, CSS3 (vanilla), JavaScript (ES6) | No se usan frameworks ni bundlers; todo se sirve como archivos estáticos. |
| **Despliegue** | `npm start` (dev) → opcional `pm2` para producción | Simple script de inicio. |

## 4. Estructura de archivos propuesta
```
project-root/
│   package.json
│   server.js               # Backend (express + OPC‑UA)
│   README.md
│
├─ public/                  # Frontend estático
│   │   index.html
│   │   style.css
│   │   app.js            # lógica UI + llamadas a la API
│   │
│   └─ assets/            # iconos, imágenes (generados con generate_image si se desea)
│
└─ .gitignore
```

## 5. Pasos de implementación
### 5.1 Backend
1. **Inicializar proyecto**: `npm init -y`.
2. **Instalar dependencias**: `npm i express node-opcua cors`.
3. **Crear `server.js`**:
   - Configurar Express y habilitar CORS.
   - Exponer endpoints REST:
     - `POST /api/server/start` – recibe JSON con lista de variables y crea el servidor.
     - `POST /api/server/stop` – detiene el servidor.
     - `GET /api/variables` – devuelve el estado actual de todas las variables.
     - `PUT /api/variable/:nodeId` – actualiza valor (solo si es RW).
   - Mantener una instancia global del servidor OPC‑UA para que la UI pueda consultar su estado.
4. **Añadir manejo de errores y logs mínimos**.

### 5.2 Frontend
1. **`index.html`**: layout con dos secciones principales:
   - **Configuración**: formulario para añadir variables (tipo, modo, valor).
   - **Panel de estado**: tabla que muestra `NodeId`, `Tipo`, `Modo`, `Valor` y un botón *Refresh*.
2. **`style.css`**: diseño *glassmorphism* y tipografía Google Font **Inter** para un look premium, usando gradientes y sombras suaves.
3. **`app.js`**:
   - Funciones `startServer()`, `stopServer()`, `fetchVariables()`, `updateVariable()`.
   - Uso de `fetch` con `async/await`.
   - Actualización automática cada 2 s (polling) para reflejar cambios en tiempo real.
   - Validaciones de formulario y feedback visual (toasts).
4. **Interactividad**: micro‑animaciones CSS (`transition`, `transform`) para botones y filas de tabla.

### 5.3 Pruebas rápidas
- Ejecutar `node server.js` y abrir `http://localhost:3000`.
- Verificar que al crear variables aparecen en el panel y que los valores pueden modificarse según el modo.

## 6. Sugerencias críticas y optimizaciones
| Área | Mejora propuesta | Impacto |
|------|------------------|---------|
| **Peso del bundle** | Servir los archivos estáticos sin bundler; usar **ES modules** nativos. | Reduce tiempo de carga y evita herramientas de compilación. |
| **Dependencias** | Sólo `node-opcua` y `express`. Evitar `socket.io` (no necesario). | Menor consumo de memoria. |
| **Comunicación** | Polling cada 2 s es suficiente para una demo; para producción usar **Server‑Sent Events (SSE)** o **WebSocket** solo si se necesita alta frecuencia. | Reduce tráfico HTTP. |
| **Seguridad** | - **Seguridad** | Permitir acceso desde la red local mediante una **lista blanca de IPs** configurada en `config.json`. El servidor verificará la IP del cliente contra la lista antes de responder; CORS seguirá restringido a esas IPs. | Permite acceso controlado sin exponer el servidor a toda la red. | Evita accesos externos. |
| **Persistencia** | Si se requiere guardar la configuración, usar un pequeño archivo JSON en disco en vez de una base de datos. | Simplicidad y menor overhead. |
| **UI** | Utilizar **CSS variables** para cambiar entre modo claro/oscuro sin recargar. | Mejora experiencia de usuario. |

## 7. Posibles alternativas más ligeras
- **Python + FastAPI** + `freeopcua` (≈ 2 MB) – similar peso, pero requeriría empaquetar Python runtime.
- **Rust** con `opcua` crate y servir archivos estáticos con `warp` – extremadamente rápido, pero mayor complejidad de desarrollo.
- **Electron** (para una app de escritorio) – **no recomendado** por el peso (≈ 100 MB). 

## 8. Conclusión
El plan propuesto permite crear una **web app ligera**, con **solo 3 archivos estáticos** y un **backend Node.js** de menos de 5 MB. Cumple con los requisitos de crear y gestionar variables OPC‑UA y ofrece una UI moderna y responsiva. Las sugerencias de optimización garantizan que el proyecto se mantenga lo más liviano posible.

---
*Este documento está listo para ser guardado como `opcua_webapp_plan.md` en la raíz del proyecto.*
