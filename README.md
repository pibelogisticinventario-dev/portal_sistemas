# PIBE Hub TI

Portal interno del Departamento de Sistemas de PIBE LOGISTIC / CLOC LOGISTIC: inicio con dashboard, inventario de equipos y responsivas, e inventario de correos.

## Estructura

```
index.html                         ← Inicio (dashboard)
manifest.json  sw.js               ← Instalación como programa (deben estar en la raíz)
js/
  config.js                        ← AQUÍ se pega la URL de la nube (ver abajo)
  nube.js                          ← Guardado compartido en la nube
imagenes/
  logos/                           ← Logos PIBE y CLOC (se usan en las responsivas)
  iconos/                          ← Iconos de cada apartado e iconos de la app
paginas/
  correos/correos.html             ← Inventario de correos
  inventario/inventario.html       ← Inventario de equipos, teléfonos, llaves Yubikey y responsivas
  permisos/permisos.html           ← Permisos de salida de equipo de cómputo (Sistemas y Seguridad)
```

## Guardar los datos para todos (IMPORTANTE)

GitHub Pages solo muestra páginas: **no guarda datos**. Sin configurar la nube, lo que captures se queda
únicamente en el navegador de quien lo escribió y no lo verá nadie más (por eso se perdía al compartir el enlace).
Con la nube activada todo se guarda solo y lo ve cualquier persona que abra el enlace.

Pasos (5 minutos, gratis):

1. Entra a https://console.firebase.google.com con una cuenta de Google y crea un proyecto (puedes desactivar Analytics).
2. Menú **Build → Realtime Database → Create Database**. Elige la ubicación y empieza en modo bloqueado.
3. En la pestaña **Rules** pega esto y pulsa **Publish**:
   ```json
   {
     "rules": {
       "pibe": { ".read": true, ".write": true }
     }
   }
   ```
4. En la pestaña **Data** copia la URL de arriba (algo como `https://mi-proyecto-default-rtdb.firebaseio.com`).
5. Abre `js/config.js`, pégala en `databaseURL`, guarda y sube el cambio a GitHub.
6. Abre la página: abajo aparece **☁️ Sincronizado**. Lo que ya tenías capturado en ese navegador se sube automáticamente.

Cómo funciona:
- Cada cambio se guarda en la nube solo (indicador al pie: ☁️ Sincronizado / Guardando / Sin conexión).
- Al abrir o refrescar la página se carga lo guardado; no se pierde nada.
- Si otra persona guarda cambios mientras tienes la página abierta, aparece un aviso con el botón **Actualizar**.
- Si dos personas guardan al mismo tiempo, los registros se combinan. Un registro eliminado por una persona podría reaparecer si la otra lo tenía abierto.
- Sin internet, los cambios quedan en el navegador y se suben al reconectar.

### Seguridad: léelo antes de usarlo con datos reales
- Con esas reglas, **cualquiera que conozca la URL de la base de datos puede leer y modificar los datos**. La URL queda visible en `js/config.js`, y si el repositorio es público, para todos.
- Ahí se guardan, entre otros, las contraseñas de las cuentas de correo y las de los usuarios normales (las de administrador van cifradas). El acceso con usuario y contraseña de la página protege la pantalla, **no** la base de datos.
- Recomendado: usa un repositorio privado, no compartas la URL, haz respaldos con **Respaldo global (.json)** y, si manejarás información sensible, pide agregar autenticación real con Firebase Authentication y reglas que exijan inicio de sesión.

## Permisos de salida de equipo de cómputo
Página nueva (`paginas/permisos/`) con su propia lista de usuarios y tres roles:
- **Sistemas:** genera el permiso (permanente, o temporal eligiendo salida y regreso), lo firma en pantalla y se guarda solo. Imprime el formato FO-SIS-03/PR01.
- **Seguridad (vigilancia):** abre el permiso, toma una foto del formato con todas las firmas y confirma. El sistema marca que la persona **ya puede salir**. En los temporales también se registra el regreso.
- **Administrador:** crea usuarios y puede hacer todo.

Las fotos se comprimen (~100-250 KB cada una) y se guardan junto con el permiso. El navegador tiene un límite de unos 5 MB en total; la página muestra el porcentaje usado. Si vas a generar muchos permisos con foto, avísame para pasar las fotos a un almacenamiento aparte.

## Eliminar registros
En Correos y en el Inventario (equipos, teléfonos, llaves Yubikey y responsivas) hay casillas para **eliminar los seleccionados** o **eliminar toda la base**. Para borrar toda la base se pide escribir ELIMINAR y antes se descarga un respaldo (.json). Lo eliminado no reaparece al sincronizar con otras personas.

## Publicar en GitHub Pages
1. Sube todo el contenido de esta carpeta a tu repositorio (el `index.html` queda en la raíz).
2. **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. Tu sitio queda en `https://TU-USUARIO.github.io/TU-REPOSITORIO/`. Para actualizar, vuelve a subir los archivos cambiados.

## Accesos iniciales
Inventario y Correos tienen cada uno su lista de usuarios. El administrador inicial es `admin` / `admin123`: **cámbiala al entrar por primera vez**.

## Notas
- Mantén las carpetas tal como están: las páginas buscan sus archivos con rutas relativas.
- Los estilos e iconos de interfaz requieren internet.

## 🎫 Tickets de Sistemas (`paginas/tickets/tickets.html`)

**Esta es la liga que compartes con los usuarios y directivos** (no necesitan cuenta; también la copias con el botón "🔗 Copiar liga de tickets" del dashboard):
`https://TU-USUARIO.github.io/TU-REPO/paginas/tickets/tickets.html`

- **Público (sin cuenta):** captura nombre, plaza, contacto, elige la problemática (la prioridad es automática), describe y **adjunta de 1 a 3 fotos/capturas (obligatorio)**. Recibe un folio `SIS-AAAA-NNNNN` (contador atómico de Firebase, sin duplicados) y una **clave de seguimiento**. Con folio + clave consulta su ticket; los suyos quedan listados en su navegador. Solo la clave permite ver/cancelar un ticket propio.
- **WhatsApp:** el solicitante captura su WhatsApp (10 dígitos). Al asignar, Sistemas elige **quién atiende y a qué hora** (el sistema no permite horas dentro del horario de comida de esa persona) y se abre WhatsApp con el mensaje listo (nombre de quien atiende, día y hora) para presionar **Enviar**. El usuario ve en "Mis solicitudes" quién lo atiende, la hora y el horario de comida para no interrumpir. El horario de comida de cada persona se captura en Usuarios.
- **Seguridad (Permisos de salida):** solo ve folio/nombre/equipo y el botón **Registrar salida (foto)**. No puede ver ni imprimir el permiso ni ver las fotos guardadas.
- **Personal de Sistemas (ADMIN / SISTEMAS)**: botón "Acceso Sistemas". Panel con todos los tickets, fotos, cambio de estatus con historial completo. Pueden **generar tickets a nombre de otra persona** (p. ej. un directivo), con foto opcional.
- **Solo ADMIN:** Administración de tokens (crear/editar/desactivar/eliminar, categorías, prioridad) y Usuarios.
- **Dashboard (Inicio), Inventario y Correos: solo el ADMIN de Sistemas.** Al abrir el inicio aparece el **acceso de administrador en la misma página** (no te manda a Tickets). Si no eres admin no pasas de ahí. El acceso dura 8 h o hasta "Cerrar sesión" (botón abajo a la derecha, junto a **🔗 Copiar liga de tickets**).
- **SEGURIDAD** (Permisos de salida) sigue restringido a Permisos de salida.
- Acceso inicial: `admin` / `admin123` → **cámbiala al primer ingreso** (Usuarios → editar).

### ⚠️ Límite de seguridad importante
Todas las restricciones (dashboard solo admin, tickets ajenos, edición de tokens) se aplican **en el navegador**. Como el sitio es estático y las reglas de Firebase están abiertas (`pibe: .read/.write true`), alguien con conocimientos técnicos podría leer o modificar datos —incluidas las fotos— directamente. La protección real requiere **Firebase Authentication + reglas de seguridad**. Hasta entonces no uses el sistema para información sensible.

> **Sobre WhatsApp:** un mensaje que llegue *solo*, sin presionar Enviar, requiere la API oficial de WhatsApp Business (Meta/Twilio) con un servidor o Cloud Function; un sitio estático en GitHub Pages no puede enviarlo por sí mismo. La solución actual abre el chat con el mensaje ya redactado.

## 📱 Adaptable a cualquier dispositivo
- Todas las páginas se ajustan a celular, tablet y escritorio (probado a 360, 390, 768 y 1280 px sin desbordes horizontales).
- `css/responsive.css` + `js/responsive.js` (compartidos): campos a 16 px en celular (el iPhone ya no hace zoom), botones táctiles de 40 px, pestañas con desplazamiento lateral, y las tablas de Tickets, Permisos y Correos se muestran como **tarjetas** en celular. Las tablas grandes de Inventario se desplazan de lado.
- El formato del permiso de salida se reduce para verse completo en el celular y **vuelve a tamaño normal al imprimir**.
- Se puede instalar como app (Android/iPhone: "Agregar a pantalla de inicio").
