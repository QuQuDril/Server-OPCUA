<div align="center">

# 🔧 Server-OPCUA

### Aplicación Web Ligera para Gestión de Servidores OPC-UA

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![npm](https://img.shields.io/badge/npm-10+-red.svg)](https://www.npmjs.com/)
[![OPC-UA](https://img.shields.io/badge/OPC--UA-Compliant-blue.svg)](https://opcfoundation.org/)

**[Demo en Vivo](https://qququdril.github.io/Server-OPCUA/)** | **[Documentación](#-documentación)** | **[Instalación](#-instalación)**

---

Una aplicación web moderna y ligera que te permite crear, configurar y gestionar un servidor OPC-UA local con una interfaz visual premium. Perfecta para pruebas, desarrollo y monitoreo industrial.

![Server-OPCUA Screenshot](docs/assets/screenshot.png)

</div>

---

## ✨ Características Principales

### 🎯 **Gestión Completa de Variables**
- ✅ Crear variables OPC-UA con tipos personalizados (Boolean, Int32, Double, Float, String, UInt32)
- ✅ Definir modos de acceso: **Lectura/Escritura** o **Solo Lectura**
- ✅ Establecer valores iniciales personalizados
- ✅ Eliminar y modificar variables dinámicamente

### 🖥️ **Servidor OPC-UA Local**
- ✅ Iniciar/detener servidor OPC-UA en `opc.tcp://localhost:4840`
- ✅ Configuración automática de namespace y estructura de nodos
- ✅ Compatible con clientes OPC-UA estándar (UaExpert, Prosys, etc.)
- ✅ Gestión de estado en tiempo real

### 📊 **Monitoreo en Tiempo Real**
- ✅ Actualización automática cada 2 segundos (polling)
- ✅ Visualización de valores actuales de todas las variables
- ✅ Edición de variables de lectura/escritura desde la interfaz
- ✅ Feedback visual instantáneo con notificaciones toast

### 🎨 **Interfaz Premium**
- ✅ Diseño **Glassmorphism** moderno y elegante
- ✅ Gradientes dinámicos y animaciones suaves
- ✅ Tipografía profesional (Google Font Inter)
- ✅ Modo oscuro optimizado
- ✅ Diseño responsive (móvil, tablet, desktop)
- ✅ Micro-animaciones CSS para mejor UX

---

## 🚀 Inicio Rápido

### **Prerrequisitos**

Asegúrate de tener instalado:
- **Node.js** v20 o superior ([Descargar](https://nodejs.org/))
- **npm** v10 o superior (incluido con Node.js)
- **Git** (opcional, para clonar el repositorio)

### **Instalación**

#### **Opción 1: Clonar desde GitHub**
```bash
# Clonar el repositorio
git clone https://github.com/QuQuDril/Server-OPCUA.git

# Navegar al directorio
cd Server-OPCUA

# Instalar dependencias
npm install
```

#### **Opción 2: Descargar ZIP**
1. Descarga el proyecto desde [GitHub](https://github.com/QuQuDril/Server-OPCUA/archive/refs/heads/main.zip)
2. Extrae el archivo ZIP
3. Abre una terminal en la carpeta extraída
4. Ejecuta `npm install`

### **Ejecutar la Aplicación**

```bash
npm start
```

La aplicación estará disponible en: **http://localhost:3000**

El servidor OPC-UA se iniciará en: **opc.tcp://localhost:4840/UA/MyServer** (cuando lo actives desde la interfaz)

---

## 📖 Guía de Uso

### **1. Configurar Variables**

1. En la sección **"Variable Configuration"**, completa el formulario:
   - **Variable Name**: Nombre descriptivo (ej. `Temperature`)
   - **Data Type**: Tipo de dato (Boolean, Int32, Double, etc.)
   - **Access Mode**: `Read/Write` o `Read Only`
   - **Initial Value**: Valor inicial (ej. `25.5`)

2. Haz clic en **"Add Variable"**

3. La variable aparecerá en la lista de **"Configured Variables"**

4. Repite el proceso para añadir más variables

### **2. Iniciar el Servidor**

1. Una vez configuradas las variables, haz clic en **"Start Server"**

2. El servidor OPC-UA se iniciará automáticamente

3. Verás el estado cambiar a **"Online"** en la esquina superior derecha

4. Se mostrará el endpoint: `opc.tcp://localhost:4840/UA/MyServer`

### **3. Monitorear Variables**

1. En la sección **"Real-Time Monitoring"**, verás todas las variables activas

2. Los valores se actualizan automáticamente cada 2 segundos

3. Para variables **Read/Write**, puedes hacer clic en **"Edit"** para modificar su valor

4. Usa el botón **"Refresh"** para actualizar manualmente

### **4. Editar Valores**

1. Haz clic en **"Edit"** junto a una variable RW

2. Ingresa el nuevo valor en el modal

3. Haz clic en **"Save Changes"**

4. El valor se actualizará en el servidor OPC-UA

### **5. Detener el Servidor**

1. Haz clic en **"Stop Server"**

2. El servidor OPC-UA se detendrá

3. El estado cambiará a **"Offline"**

---

## 🛠️ Stack Tecnológico

### **Backend**
| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Node.js** | v20+ | Runtime de JavaScript |
| **Express** | ^4.18.2 | Framework web y servidor HTTP |
| **node-opcua** | ^2.119.0 | Librería OPC-UA completa |
| **CORS** | ^2.8.5 | Middleware para Cross-Origin |

### **Frontend**
| Tecnología | Descripción |
|------------|-------------|
| **HTML5** | Estructura semántica y accesible |
| **CSS3** | Diseño glassmorphism con variables CSS |
| **Vanilla JavaScript** | Lógica sin frameworks (ES6+) |
| **Google Fonts (Inter)** | Tipografía profesional |

### **Arquitectura**
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend      │         │   Backend       │         │   OPC-UA        │
│   (Browser)     │◄───────►│   (Express)     │◄───────►│   Server        │
│                 │  HTTP   │                 │  API    │   (Port 4840)   │
│  HTML/CSS/JS    │  REST   │  server.js      │  Calls  │   node-opcua    │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

---

## 📋 API REST

### **Endpoints Disponibles**

#### **1. Iniciar Servidor**
```http
POST /api/server/start
Content-Type: application/json

{
  "variables": [
    {
      "name": "Temperature",
      "type": "Double",
      "mode": "rw",
      "value": "25.5"
    }
  ]
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Servidor OPC-UA iniciado correctamente",
  "endpoint": "opc.tcp://localhost:4840/UA/MyServer",
  "variableCount": 1
}
```

#### **2. Detener Servidor**
```http
POST /api/server/stop
```

#### **3. Obtener Variables**
```http
GET /api/variables
```

**Respuesta:**
```json
{
  "success": true,
  "serverRunning": true,
  "variables": [
    {
      "nodeId": "ns=1;s=Temperature",
      "name": "Temperature",
      "type": "Double",
      "mode": "rw",
      "value": 25.5
    }
  ]
}
```

#### **4. Actualizar Variable**
```http
PUT /api/variable/ns=1;s=Temperature
Content-Type: application/json

{
  "value": "30.0"
}
```

#### **5. Estado del Servidor**
```http
GET /api/status
```

---

## 📁 Estructura del Proyecto

```
Server-OPCUA/
├── 📄 package.json          # Dependencias y scripts
├── 📄 server.js             # Backend (Express + OPC-UA)
├── 📄 README.md             # Este archivo
├── 📄 LICENSE               # Licencia MIT
├── 📄 .gitignore           # Archivos ignorados por Git
├── 📂 public/               # Frontend estático
│   ├── 📄 index.html        # Interfaz principal
│   ├── 📄 style.css         # Estilos glassmorphism
│   ├── 📄 app.js            # Lógica de la aplicación
│   └── 📂 assets/           # Recursos (iconos, imágenes)
└── 📂 docs/                 # GitHub Pages
    ├── 📄 index.html        # Página de presentación
    ├── 📄 style.css         # Estilos de la página
    └── 📂 assets/           # Capturas de pantalla
```

---

## 🎨 Características de Diseño

### **Glassmorphism**
- Tarjetas con efecto de vidrio esmerilado (`backdrop-filter: blur()`)
- Bordes sutiles con transparencia
- Sombras suaves y profundidad

### **Sistema de Colores**
```css
--primary: hsl(260, 85%, 65%)      /* Púrpura vibrante */
--secondary: hsl(190, 85%, 55%)    /* Cyan brillante */
--success: hsl(140, 70%, 55%)      /* Verde éxito */
--danger: hsl(0, 85%, 60%)         /* Rojo alerta */
```

### **Animaciones**
- Transiciones suaves en botones y tarjetas
- Efectos hover con transformaciones
- Gradientes animados en el fondo
- Toasts con animación de entrada/salida

---

## 🔧 Configuración Avanzada

### **Cambiar Puerto del Servidor Web**
Edita `server.js`:
```javascript
const PORT = 3000; // Cambiar a tu puerto preferido
```

### **Cambiar Puerto del Servidor OPC-UA**
Edita `server.js`:
```javascript
opcuaServer = new OPCUAServer({
    port: 4840, // Cambiar a tu puerto preferido
    // ...
});
```

### **Modificar Intervalo de Polling**
Edita `public/app.js`:
```javascript
state.pollingInterval = setInterval(fetchVariables, 2000); // ms
```

---

## 🐛 Solución de Problemas

### **Error: Puerto 3000 ya en uso**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### **Error: node-opcua no se instala**
```bash
# Limpiar caché de npm
npm cache clean --force

# Reinstalar
rm -rf node_modules package-lock.json
npm install
```

### **El servidor OPC-UA no inicia**
- Verifica que el puerto 4840 esté disponible
- Revisa los logs en la consola del servidor
- Asegúrate de haber añadido al menos una variable

---

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si quieres mejorar este proyecto:

1. Haz un **Fork** del repositorio
2. Crea una **rama** para tu feature (`git checkout -b feature/AmazingFeature`)
3. Haz **commit** de tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Haz **push** a la rama (`git push origin feature/AmazingFeature`)
5. Abre un **Pull Request**

---

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Consulta el archivo [LICENSE](LICENSE) para más detalles.

---

## 👤 Autor

**QuQuDril**
- GitHub: [@QuQuDril](https://github.com/QuQuDril)
- Proyecto: [Server-OPCUA](https://github.com/QuQuDril/Server-OPCUA)

---

## 🙏 Agradecimientos

- [node-opcua](https://github.com/node-opcua/node-opcua) - Librería OPC-UA para Node.js
- [Express](https://expressjs.com/) - Framework web minimalista
- [Google Fonts](https://fonts.google.com/) - Tipografía Inter

---

## 📊 Estadísticas del Proyecto

- **Peso total**: < 5 MB
- **Dependencias**: 3 directas, 271 totales
- **Líneas de código**: ~1,500
- **Tiempo de carga**: < 1 segundo
- **Compatibilidad**: Node.js 20+

---

<div align="center">

**⭐ Si este proyecto te resultó útil, considera darle una estrella en GitHub ⭐**

[⬆ Volver arriba](#-server-opcua)

</div>
