# login-recuperacion

![Angular](https://img.shields.io/badge/Angular-7.2-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3.2-3178C6?logo=typescript&logoColor=white)
![Firebase Auth](https://img.shields.io/badge/Firebase-Authentication%20(REST)-FFCA28?logo=firebase&logoColor=black)
![SweetAlert2](https://img.shields.io/badge/SweetAlert2-9.13.0-f27474)

Aplicación web en **Angular 7** que implementa el ciclo completo de acceso de un usuario: **registro**, **inicio de sesión**, **recuperación de contraseña por correo** y una **zona privada protegida** por un guard de rutas. La autenticación la resuelve **Firebase Authentication** a través de su API REST (Identity Toolkit), sin SDK de Firebase ni backend propio.

---

## Índice

1. [Características](#características)
2. [Pantallas y rutas](#pantallas-y-rutas)
3. [Flujo de la aplicación](#flujo-de-la-aplicación)
4. [Tecnologías](#tecnologías)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Requisitos previos](#requisitos-previos)
7. [Configuración de Firebase](#configuración-de-firebase)
8. [Instalación y ejecución](#instalación-y-ejecución)
9. [Scripts disponibles](#scripts-disponibles)
10. [Cómo funciona la autenticación](#cómo-funciona-la-autenticación)
11. [Recuperación de contraseña](#recuperación-de-contraseña)
12. [Validaciones y mensajes de error](#validaciones-y-mensajes-de-error)
13. [Despliegue](#despliegue)
14. [Tests](#tests)
15. [Limitaciones conocidas y mejoras sugeridas](#limitaciones-conocidas-y-mejoras-sugeridas)
16. [Solución de problemas](#solución-de-problemas)
17. [Créditos y licencias de terceros](#créditos-y-licencias-de-terceros)
18. [Autor y licencia](#autor-y-licencia)

---

## Características

- **Registro** de usuarios nuevos con email y contraseña (mínimo 6 caracteres).
- **Login** con email y contraseña contra Firebase Authentication.
- **Recuperación de contraseña**: envío de un enlace de restablecimiento al correo del usuario.
- **Zona privada** (`/home`) accesible solo con sesión válida, protegida por `AuthGuard`.
- **Sesión persistente** mediante el `idToken` guardado en `localStorage`, con control de caducidad en el cliente.
- Opción **«Recordar mi usuario»**, que guarda el email para precargarlo en el login.
- **Validación de formularios** con template-driven forms (`required`, `email`, `minlength`).
- **Avisos y diálogos de carga** con SweetAlert2 («Espere por favor…», errores, confirmaciones).
- Cierre de sesión desde la zona privada.

## Pantallas y rutas

| Ruta         | Componente             | Acceso     | Descripción                                                                 |
| ------------ | ---------------------- | ---------- | --------------------------------------------------------------------------- |
| `/registro`  | `RegistroComponent`    | Público    | Crear cuenta nueva (email, nombre y contraseña).                            |
| `/login`     | `LoginComponent`       | Público    | Iniciar sesión. Incluye enlaces a «¿No tienes cuenta?» y «¿Olvidaste tu contraseña?». |
| `/recuperar` | `RecuperarComponent`   | Público    | Solicitar el enlace para restablecer la contraseña.                         |
| `/home`      | `HomeComponent`        | **Privado** (`AuthGuard`) | Zona privada de ejemplo («Mi aplicación Secreta») con botón **Salir**. |
| `**`         | —                      | —          | Cualquier otra URL redirige a `/registro`.                                  |

Si un usuario sin sesión (o con la sesión caducada) intenta entrar en `/home`, el guard lo redirige a `/login`.

## Flujo de la aplicación

```mermaid
flowchart TD
    A["Cualquier URL desconocida"] --> R["/registro"]
    R -->|"Crear cuenta correcta"| H["/home (privada)"]
    R -->|"Ya tengo cuenta"| L["/login"]
    L -->|"Credenciales correctas"| H
    L -->|"¿Olvidaste tu contraseña?"| P["/recuperar"]
    P -->|"Enviar enlace"| M[("Correo de Firebase")]
    P -->|"Volver al login"| L
    M -.->|"Restablecer contraseña"| L
    H -->|"Salir"| L
    X["Acceso a /home sin sesión válida"] -->|"AuthGuard"| L
```

## Tecnologías

| Tecnología / librería        | Versión (según `package.json`) | Uso                                              |
| ---------------------------- | ------------------------------ | ------------------------------------------------ |
| Angular (core, router, forms, common) | `~7.2.0`              | Framework de la aplicación                       |
| Angular CLI                  | `~7.3.9`                       | Compilación, servidor de desarrollo, tests       |
| TypeScript                   | `~3.2.2`                       | Lenguaje                                         |
| RxJS                         | `~6.3.3`                       | Peticiones HTTP y operadores (`map`)             |
| SweetAlert2                  | `9.13.0`                       | Diálogos de carga, error y confirmación          |
| Firebase Authentication (API REST) | —                        | `signUp`, `signInWithPassword`, `sendOobCode`    |
| Bootstrap                    | `4.3.1` (CDN en `index.html`)  | Utilidades de maquetación                        |
| Font Awesome                 | `4.7.0` (local en `assets`)    | Iconos                                           |
| animate.css                  | local en `assets/vendor`       | Animaciones de entrada de los formularios        |
| Karma + Jasmine / Protractor | `~4.0.0` / `~2.99.1` / `~5.4.0`| Tests unitarios y e2e                            |

## Estructura del proyecto

```
login-recuperacion/
├── e2e/                          # Tests end-to-end (Protractor)
├── src/
│   ├── app/
│   │   ├── guards/
│   │   │   └── auth.guard.ts           # Protege /home (CanActivate)
│   │   ├── models/
│   │   │   └── usuario.model.ts        # UsuarioModel { email, password, nombre }
│   │   ├── pages/
│   │   │   ├── home/                   # Zona privada
│   │   │   ├── login/                  # Inicio de sesión
│   │   │   ├── recuperar/              # Recuperar contraseña
│   │   │   └── registro/               # Alta de usuarios
│   │   ├── services/
│   │   │   └── auth.service.ts         # Comunicación con Firebase y gestión del token
│   │   ├── app-routing.module.ts       # Rutas
│   │   ├── app.component.*             # Contiene solo <router-outlet>
│   │   └── app.module.ts
│   ├── assets/
│   │   ├── css/                        # main.css y util.css (estilos de los formularios)
│   │   ├── fonts/                      # Poppins, Montserrat, Ubuntu, Font Awesome, Linearicons
│   │   ├── images/                     # Iconos e imágenes
│   │   └── vendor/animate/             # animate.css
│   ├── environments/                   # environment.ts / environment.prod.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── angular.json
├── package.json
└── tsconfig.json
```

## Requisitos previos

- **Node.js y npm.** Este proyecto usa Angular 7 (2018), pensado para versiones de Node de la época (8/10). Con Node actual funciona añadiendo una opción de OpenSSL (ver [Instalación y ejecución](#instalación-y-ejecución)).
- **Una cuenta de Google y un proyecto de Firebase** con la autenticación por email/contraseña activada (ver siguiente sección).
- Navegador **Chrome** si quieres ejecutar los tests con Karma (`ng test`).
- No hace falta instalar Angular CLI de forma global: los scripts usan la versión local del proyecto (`npx ng ...`).

## Configuración de Firebase

La aplicación no funciona hasta que le indiques la clave de API de **tu** proyecto de Firebase.

1. Entra en la [consola de Firebase](https://console.firebase.google.com/) y crea un proyecto (o usa uno existente).
2. Ve a **Authentication → Sign-in method** y habilita el proveedor **Correo electrónico/contraseña**.
3. Ve a **Configuración del proyecto → General** y copia la **Clave de API web** (*Web API Key*).
4. Abre `src/app/services/auth.service.ts` y sustituye el valor de ejemplo:

   ```ts
   private apiKey = 'APIKEY' // Clave de API web
   ```

   por tu clave.

> Los nombres exactos de los menús de la consola de Firebase pueden variar con el tiempo.

### Recomendación: sacar la clave del servicio

Mejor que dejar la clave escrita en el servicio, guárdala en los ficheros de entorno:

```ts
// src/environments/environment.ts (y environment.prod.ts)
export const environment = {
  production: false,
  firebaseApiKey: 'TU_CLAVE_DE_API_WEB'
};
```

```ts
// auth.service.ts
import { environment } from '../../environments/environment';
...
private apiKey = environment.firebaseApiKey;
```

La clave web de Firebase forma parte del código que se descarga en el navegador, así que cualquiera que abra la app puede verla: no es un secreto. La protección real está en la configuración del proyecto (por ejemplo, restringir la clave por dominios en Google Cloud Console y ajustar las opciones de Authentication). Aun así, no es buena idea subir al repositorio una clave sin restricciones.

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/jsersan/login-recuperacion.git
cd login-recuperacion

# 2. Instalar dependencias
npm install

# 3. Configurar la clave de Firebase (ver sección anterior)

# 4. Arrancar el servidor de desarrollo
npm start
```

La aplicación queda disponible en <http://localhost:4200/> y se recarga automáticamente al cambiar el código.

### Con Node.js moderno (17 o superior)

Angular 7 usa webpack 4, que falla con las versiones recientes de Node y muestra este error:

```
Error: error:0308010C:digital envelope routines::unsupported
code: 'ERR_OSSL_EVP_UNSUPPORTED'
```

Solución: activar el proveedor OpenSSL heredado al ejecutar los comandos.

```bash
# macOS / Linux
NODE_OPTIONS=--openssl-legacy-provider npm start
NODE_OPTIONS=--openssl-legacy-provider npm run build
```

```powershell
# Windows PowerShell
$env:NODE_OPTIONS="--openssl-legacy-provider"; npm start
```

```bat
:: Windows (cmd)
set NODE_OPTIONS=--openssl-legacy-provider && npm start
```

> Comprobado con Node 22: `npm install`, `ng build`, `ng build --prod` y `ng serve` funcionan con esa opción. Sin ella, la compilación falla con el error anterior. Otra alternativa es usar una versión antigua de Node (por ejemplo con `nvm`).

## Scripts disponibles

| Comando          | Qué hace                                                        |
| ---------------- | --------------------------------------------------------------- |
| `npm start`      | `ng serve`: servidor de desarrollo en `http://localhost:4200`.  |
| `npm run build`  | `ng build`: compila en `dist/loginApp` (desarrollo).            |
| `npm test`       | `ng test`: tests unitarios con Karma/Jasmine (requiere Chrome). |
| `npm run lint`   | `ng lint`: análisis con TSLint.                                 |
| `npm run e2e`    | `ng e2e`: tests end-to-end con Protractor.                      |

Para generar la versión de producción (AOT, minificada):

```bash
npx ng build --prod
```

El resultado queda en `dist/loginApp/`.

## Cómo funciona la autenticación

Toda la lógica está en `src/app/services/auth.service.ts`, que habla directamente con la API REST de Firebase Authentication (`https://identitytoolkit.googleapis.com/v1/accounts:`).

### Endpoints utilizados

| Método del servicio                 | Endpoint                         | Cuerpo de la petición                                  |
| ----------------------------------- | -------------------------------- | ------------------------------------------------------ |
| `nuevoUsuario(usuario)`             | `accounts:signUp`                | Datos del usuario + `returnSecureToken: true`          |
| `login(usuario)`                    | `accounts:signInWithPassword`    | Datos del usuario + `returnSecureToken: true`          |
| `recuperarPassword(email)`          | `accounts:sendOobCode`           | `{ requestType: 'PASSWORD_RESET', email }`             |

Todas las peticiones llevan la clave de la aplicación en la query string (`?key=...`).

### Datos guardados en el navegador (`localStorage`)

| Clave     | Contenido                                                  | Cuándo se escribe                                     |
| --------- | ---------------------------------------------------------- | ----------------------------------------------------- |
| `token`   | `idToken` devuelto por Firebase                            | Tras un registro o login correcto                     |
| `expira`  | Marca de tiempo (ms) de caducidad, aprox. 1 hora después   | Junto con `token`                                     |
| `email`   | Email del usuario                                          | Solo si «Recordar mi usuario» está marcado            |

### Sesión y guard

- `estaAutenticado()` devuelve `true` solo si hay un token guardado **y** la fecha de `expira` es posterior a la actual.
- `AuthGuard` (`canActivate`) usa ese método: si es `false`, redirige a `/login` y bloquea la ruta.
- `logout()` elimina el `token` de `localStorage`.
- Al arrancar, el servicio recupera el token con `leerToken()`, de modo que la sesión sobrevive a recargas de página mientras no caduque.

## Recuperación de contraseña

1. En `/login`, el usuario pulsa **«¿Olvidaste tu contraseña?»** y llega a `/recuperar`.
2. Introduce su email (campo obligatorio y con formato de correo válido).
3. La app llama a `sendOobCode` con `requestType: 'PASSWORD_RESET'` y Firebase envía el correo con el enlace de restablecimiento.
4. Se muestra siempre el mismo aviso: *«Si el email está registrado, recibirás un enlace para restablecer la contraseña.»*
5. El usuario sigue el enlace del correo, elige una contraseña nueva y vuelve a `/login`.

Detalles de implementación:

- **El mensaje de éxito es el mismo aunque la petición falle** (el error solo se registra en la consola). Así la pantalla no revela si un email está registrado o no.
- Mientras se envía, el botón se deshabilita y muestra **«ENVIANDO...»**, y se abre un diálogo de carga de SweetAlert2.
- El **remitente, el asunto y el texto del correo** se personalizan en la consola de Firebase, en la sección de plantillas de correo de **Authentication**.

## Validaciones y mensajes de error

### Formularios

| Pantalla    | Campo       | Reglas                                    |
| ----------- | ----------- | ----------------------------------------- |
| Registro    | Email       | `required`, `email`                       |
| Registro    | Nombre      | Sin validación                            |
| Registro    | Contraseña  | `minlength="6"`                           |
| Login       | Email       | `required`, `email`                       |
| Login       | Contraseña  | `required`, `minlength="6"`               |
| Recuperar   | Email       | `required`, `email`                       |

Los mensajes de validación aparecen al enviar el formulario (`f.submitted`).

### Errores devueltos por Firebase

- **Login:** se traducen dos códigos: `INVALID_PASSWORD` → «Combinación usuario/contraseña no válida» y `EMAIL_NOT_FOUND` → «Usuario no registrado». Cualquier otro código de error abre el cuadro «Error al autenticar» **sin texto descriptivo**.
- **Registro:** el cuadro de error muestra directamente el código de Firebase (por ejemplo `EMAIL_EXISTS`).
- **Recuperar contraseña:** no se muestran errores al usuario (ver sección anterior).

## Despliegue

1. Genera la versión de producción:

   ```bash
   npx ng build --prod
   ```

   Si la aplicación va a servirse desde una subcarpeta, indícalo con `--base-href`:

   ```bash
   npx ng build --prod --base-href /mi-carpeta/
   ```

2. Sube el contenido de `dist/loginApp/` a tu hosting.

3. **Reescritura de rutas.** El router usa URLs sin `#` (`/login`, `/recuperar`...). Si el servidor no redirige esas rutas a `index.html`, al recargar la página aparecerá un error 404. En Apache puedes añadir un `.htaccess` junto al `index.html`:

   ```apache
   RewriteEngine On
   RewriteCond %{REQUEST_FILENAME} -f [OR]
   RewriteCond %{REQUEST_FILENAME} -d
   RewriteRule ^ - [L]
   RewriteRule ^ index.html [L]
   ```

   Si la app está en una subcarpeta, usa `RewriteRule ^ /mi-carpeta/index.html [L]`.

4. Si el dominio de despliegue tiene restricciones configuradas para la clave de API en Google Cloud Console, añade ese dominio.

## Tests

El proyecto incluye los tests que genera Angular CLI:

- **Unitarios** (Karma + Jasmine): `app.component.spec.ts`, `auth.service.spec.ts` y `auth.guard.spec.ts`. Se ejecutan con `npm test` y abren Chrome.
- **End-to-end** (Protractor): `e2e/src/app.e2e-spec.ts`.

> Estos tests son los generados por defecto y **no están adaptados a la aplicación actual**: algunos esperan un `<h1>` con el texto «Welcome to loginApp!», que ya no existe (la plantilla de `AppComponent` solo contiene `<router-outlet>`), y los de `AuthService` y `AuthGuard` no importan `HttpClientTestingModule` (que `AuthService` necesita); el de `AuthGuard` tampoco importa `RouterTestingModule`, que necesita para inyectar `Router`. No los he ejecutado, pero por lo que se ve en el código es previsible que fallen hasta actualizarlos.

## Limitaciones conocidas y mejoras sugeridas

**Seguridad y sesión**

- El token se guarda en `localStorage`, accesible desde JavaScript (un fallo XSS lo expondría).
- La caducidad se calcula en el cliente (aprox. 1 hora). **No se usa el `refreshToken`**: cuando el token caduca, el guard redirige a `/login` y hay que volver a iniciar sesión.
- El guard solo protege rutas del front-end. `/home` es una página de ejemplo sin datos privados reales: si añades un backend, debe validar el token por su cuenta.
- `logout()` solo borra `token`; `expira` y `email` permanecen en `localStorage`.

**Funcionalidad**

- La pantalla de inicio (`/home`) muestra el email leyéndolo de `localStorage`, que solo se guarda si se marcó «Recordar mi usuario»; sin esa opción el saludo aparece vacío.
- El campo **Nombre** del registro se envía en la petición, pero la aplicación no lo usa después.
- En el login, los errores distintos de `INVALID_PASSWORD` y `EMAIL_NOT_FOUND` no tienen mensaje propio.
- El registro muestra códigos de Firebase en bruto (por ejemplo `EMAIL_EXISTS`) en lugar de mensajes en español.
- Los enlaces de la aplicación y los textos están en español, pero `index.html` declara `lang="en"`.
- No hay verificación de email ni cambio de contraseña desde dentro de la app.

**Mantenimiento**

- Angular 7 y sus dependencias (Protractor, webpack 4, etc.) están fuera de soporte; al instalar, npm muestra avisos de paquetes obsoletos. Para un proyecto de largo recorrido conviene migrar a una versión actual de Angular.
- Hay varios `console.log` de depuración en componentes, servicio y guard que conviene quitar en producción.
- Mover la clave de API a `environment.ts` (ver [Configuración de Firebase](#configuración-de-firebase)).
- Adaptar los tests por defecto a la aplicación real.

## Solución de problemas

| Síntoma | Causa probable | Qué hacer |
| ------- | -------------- | --------- |
| `ERR_OSSL_EVP_UNSUPPORTED` al compilar o arrancar | Webpack 4 con Node 17 o superior | Usar `NODE_OPTIONS=--openssl-legacy-provider` o una versión antigua de Node. |
| Error 400 al registrar/entrar indicando que la clave de API no es válida | Sigue el valor `APIKEY` de ejemplo o la clave es incorrecta | Poner la clave web de tu proyecto en `auth.service.ts`. |
| El registro falla con `OPERATION_NOT_ALLOWED` | El proveedor email/contraseña no está habilitado | Activarlo en **Authentication → Sign-in method**. |
| El registro falla con `EMAIL_EXISTS` | Ya existe una cuenta con ese email | Iniciar sesión o recuperar la contraseña. |
| El login abre un cuadro de error sin texto | Código de error de Firebase sin traducir | Mira la consola del navegador: se imprime el código recibido. |
| No llega el correo de recuperación | Carpeta de spam, email no registrado (la app no lo indica) o plantilla/remitente sin revisar | Revisar spam, comprobar que el usuario existe en Authentication y revisar las plantillas de correo en Firebase. |
| `/home` redirige siempre a `/login` | No hay sesión o el token ha caducado (≈ 1 hora) | Volver a iniciar sesión. |
| 404 al recargar `/login` o `/recuperar` en el hosting | El servidor no redirige a `index.html` | Añadir la reescritura de rutas (ver [Despliegue](#despliegue)). |

## Créditos y licencias de terceros

- [Angular](https://angular.io/) y [RxJS](https://rxjs.dev/).
- [SweetAlert2](https://sweetalert2.github.io/).
- [Bootstrap 4.3.1](https://getbootstrap.com/) (cargado desde CDN en `index.html`).
- [Firebase Authentication](https://firebase.google.com/docs/auth) (API REST).
- Tipografías e iconos incluidos en `src/assets/fonts`: Poppins, Montserrat (con su fichero de licencia `OFL.txt`), Ubuntu (con su fichero de licencia `UFL.txt`), [Font Awesome 4.7](https://fontawesome.com/v4/) y Linearicons-Free.
- [animate.css](https://animate.style/) en `src/assets/vendor/animate`.

Cada recurso conserva su propia licencia.

## Autor y licencia

Proyecto de [**jsersan**](https://github.com/jsersan).

Licencia: pendiente de definir. El repositorio no incluye un fichero `LICENSE`; si quieres que otras personas puedan reutilizar el código, añade uno (por ejemplo, MIT).
