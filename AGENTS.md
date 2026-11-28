# AGENTS.md — Guía de estilo y buenas prácticas (SanviPop)

Este documento define el estilo de código, la arquitectura y las buenas prácticas obligatorias para cualquier cambio futuro en este proyecto.

---

## 1. Stack y arquitectura general

- **Tipo de aplicación**: Multi-Page Application (MPA) con **Vite** (`vite.config.js`), **TypeScript** vanilla (sin framework), **Bootstrap 5** (`5.3.8`), **Bootstrap Icons** (`1.13.2`) y **OpenLayers** (`ol` `10.11.0`).
- **Dependencias**: **No instalar dependencias nuevas** (`npm install` ni cambios en `package.json` / `package-lock.json`) sin permiso explícito. Trabajar únicamente con las librerías ya incluidas en el proyecto.
- **Puntos de entrada HTML** (en la raíz, registrados en `build.rollupOptions.input` de `vite.config.js`):
  - `index.html` → `src/index.ts`
  - `login.html` → `src/login.ts`
  - `register.html` → `src/register.ts`
  - `add-product.html` → `src/add-product.ts`
  - `product-detail.html` → `src/product-detail.ts`
  - `profile.html` → `src/profile.ts`
- **Páginas nuevas**: Toda página HTML nueva debe crearse en la raíz junto con su script `src/<pagina>.ts` y **registrarse en `build.rollupOptions.input` de `vite.config.js`** mediante `resolve(__dirname, "<pagina>.html")`.
- **Estilos**: `style.css` en la raíz, importado por cada HTML.

### Estructura de `src/`

- `src/*.ts`: Scripts de entrada por página. Gestionan referencias del DOM, listeners de eventos, estado local de la vista y coordinación con los servicios.
- `src/classes/`:
  - `http.ts`: Cliente HTTP centralizado sobre `fetch`.
  - `*-service.ts`: Servicios de dominio (`AuthService`, `CategoriesService`, `ProductsService`, `RatingsService`, `UserService`) y de infraestructura (`MapService`, `MyGeolocation`).
  - `*-utils.ts` y `formatters.ts`: Clases de utilidades estáticas sin estado (`ErrorUtils`, `ImageUtils`, `Formatters`).
- `src/interfaces/`: Contratos de datos de dominio y respuestas del backend (`responses.ts`).
- `src/constants.ts`: Constantes globales de configuración (`SERVER`, `API_KEY`).

---

## 2. Comandos y flujo de verificación

Definidos en `package.json`:

- `npm run format`: Ejecuta `prettier --write --cache --parser typescript "src/**/*.ts"`.
- `npm run test`: Ejecuta `eslint src`.
- `npm run build`: Ejecuta `tsc && vite build`.
- `npm start`: Ejecuta `prestart` (`npm run format && npm run test`) y levanta `vite`.
- `npm run preview`: Ejecuta `vite preview`.

**Regla obligatoria**: Tras realizar cambios en `src/`, ejecuta siempre la validación completa y asegúrate de que termina con **0 errores y 0 warnings**:

```bash
npm run format && npm run test && npm run build
```

---

## 3. Estilo de código (Prettier, TypeScript y ESLint)

### Formateo (`.prettierrc` y `.prettierignore`)

Valores exactos de `.prettierrc`:

- `"tabWidth": 2` — Indentación de 2 espacios.
- `"singleQuote": false` — Comillas dobles (`"`).
- `"semi": true` — Punto y coma siempre (`;`).
- `"trailingComma": "es5"` — Comas finales en objetos/arrays multilínea (nunca en parámetros de función).
- `"bracketSpacing": true` — Espacios en llaves (`{ foo: bar }`).
- `"arrowParens": "avoid"` — Sin paréntesis en arrow functions de un único parámetro sin anotación de tipo (`card => card.remove()`). Con tipo explícito, usar paréntesis (`(event: Event): void =>`).

En `.prettierignore`: `*.html` (los archivos HTML están excluidos del formateo con Prettier).

### Reglas de TypeScript (`tsconfig.json`)

Opciones exactas configuradas en `tsconfig.json` (`"include": ["src"]`):

- **Compilación y entorno**: `"target": "es2023"`, `"module": "esnext"`, `"lib": ["ES2023", "DOM"]`, `"types": ["vite/client"]`, `"allowArbitraryExtensions": true`, `"skipLibCheck": true`.
- **Modo bundler**: `"moduleResolution": "bundler"`, `"allowImportingTsExtensions": true`, `"moduleDetection": "force"`, `"noEmit": true`.
  - Por convención del proyecto, los imports internos en `src/` se escriben sin extensión `.ts` (ej.: `import { Http } from "./http";`).
- **`"verbatimModuleSyntax": true`** y **`"erasableSyntaxOnly": true`**:
  - No utilizar características de TypeScript con emisión en runtime (`enum`, `namespace` con valores o *parameter properties* como `constructor(private http: Http)`).
  - Usar uniones de tipos literales (`type Status = 1 | 2 | 3;`) o mapas constantes con `Record<...>`.
  - Importar siempre tipos e interfaces con `import type { ... }` (o modificador `type` inline).
- **Comprobaciones adicionales**: `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"noFallthroughCasesInSwitch": true`.

### Reglas de ESLint (`eslint.config.ts`)

Configurado sobre `js.configs.recommended` y `tseslint.configs.recommended` para `src/**/*.{ts,mts,cts}` con `globals.browser` y `projectService: true` (ignorando `eslint.config.ts`, `vite.config.js`, `dist/**`, `node_modules/**`).

Aunque varias reglas figuren como `"warn"`, el proyecto debe mantenerse en **0 errores y 0 warnings**:

- `@typescript-eslint/no-explicit-any`: `"error"` — Prohibido `any`; usar tipos concretos, genéricos o `unknown` con *type narrowing*.
- `@typescript-eslint/no-unsafe-assignment`, `no-unsafe-member-access`, `no-unsafe-call`, `no-unsafe-return`, `no-unsafe-argument`: `"warn"` — Cero operaciones `unsafe-*`.
- `@typescript-eslint/consistent-type-imports`: `"warn"` (`prefer: "type-imports"`, `fixStyle: "inline-type-imports"`).
- `@typescript-eslint/explicit-function-return-type`: `"warn"` — Declarar el tipo de retorno explícito en toda función nombrada, método de clase y callback de evento (`: void`, `: Promise<void>`, `: DocumentFragment`, etc.).
- `@typescript-eslint/prefer-nullish-coalescing`: `"warn"` — Usar `??` en lugar de `||` para valores por defecto ante `null`/`undefined`.
- `@typescript-eslint/prefer-optional-chain`: `"warn"` — Usar encadenamiento opcional `?.`.
- `@typescript-eslint/prefer-as-const`: `"warn"` — Usar `as const` cuando aplique.
- `@typescript-eslint/require-await`: `"warn"` — No declarar `async` si la función no contiene `await`.
- `@typescript-eslint/no-empty-function`: `"warn"` — No dejar funciones o métodos vacíos (salvo callbacks de `.catch()` intencionalmente documentados con un comentario).
- `@typescript-eslint/no-misused-promises`: `"error"` (`checksVoidReturn: false`) — Permite listeners `async` en `addEventListener`, pero evita promesas sin gestionar en condiciones o retornos esperados síncronos.
- **Promesas en el nivel superior**: gestionar siempre el rechazo, por ejemplo `init().catch(console.error);`.

---

## 4. Convenciones de nomenclatura e idioma

- **Archivos**: `kebab-case` en minúsculas (`product-detail.ts`, `auth-service.ts`, `error-utils.ts`).
- **Clases, Interfaces y Type Aliases**: `PascalCase` (`ProductsService`, `ProductInsert`, `SingleProductResponse`).
- **Variables, propiedades, funciones y métodos**: `camelCase`.
- **Constantes de módulo o diccionarios de configuración**: `UPPER_SNAKE_CASE` (`SERVER`, `API_KEY`, `STATUSES`).
- **Campos privados de clase**: usar campos privados nativos ECMAScript `#campo` (`#http: Http;`, `#map`, `#view`, `#vectorLayer`) en todas las clases con estado.
- **Idioma**:
  - **Código (identificadores, rutas, mensajes de UI y textos de error)**: en **inglés**.
  - **Comentarios y JSDoc**: en **español**.

### Documentación (JSDoc y comentarios)

- Documentar funciones de página, métodos públicos de servicios y utilidades estáticas con **JSDoc** (`/** ... */`), incluyendo `@param` y `@returns` cuando aporte información no trivial.
- Escribir comentarios inline solo para explicar **el porqué** de una decisión no obvia (por ejemplo, limpiar `photoInput.value = ""`, mantener `defaultValue` para `reset()`, o recargar un recurso tras un `PUT` sin cuerpo). Evitar comentarios redundantes que repitan lo que hace el código.

---

## 5. Buenas prácticas por capa

### Capa HTTP y Servicios (`src/classes/`)

- **Único punto de acceso a `fetch`**: ninguna página ni servicio fuera de `Http` (`src/classes/http.ts`) debe llamar directamente a `fetch` ni leer `localStorage.getItem("token")`.
- **Encapsulación de endpoints**: cada recurso del backend tiene su clase en `src/classes/*-service.ts` usando `SERVER` de `src/constants.ts`.
- **Desenvolver respuestas**: los métodos de servicio reciben el wrapper tipado de `src/interfaces/responses.ts` (ej. `SingleProductResponse`, `UserResponse`) y devuelven directamente la entidad (`Promise<Product>`, `Promise<User>`, `Promise<Category[]>`) salvo cuando se necesite paginación (`Promise<ProductsResponse>`).
- **Gestión del token**: solo `AuthService` escribe o elimina `"token"` en `localStorage`.

### Interfaces (`src/interfaces/`)

- Reutilizar campos entre modelos de inserción/edición y modelos de lectura con utility types (`Omit`, `Pick`) o herencia (`extends`), como `Product extends Omit<ProductInsert, "category">`.
- Centralizar todos los tipos de respuesta JSON del servidor y de error (`ErrorResponse`) en `src/interfaces/responses.ts`.

### Controladores de página y DOM (`src/*.ts`)

- **Sin `DOMContentLoaded`**: los scripts se cargan desde `<head>` con `<script type="module" src="src/<pagina>.ts"></script>`, por lo que se ejecutan en modo diferido con el DOM ya parseado. **No usar `DOMContentLoaded`**; consultar el DOM directamente en el módulo e iniciar la carga asíncrona con `init().catch(console.error)`.
- **Construcción segura del DOM (prohibido HTML crudo)**:
  - **Prohibido usar `innerHTML`, `outerHTML` o `insertAdjacentHTML` siempre** (en cualquier circunstancia, no solo con datos de usuario o del servidor).
  - **Preferir siempre `<template>` + `template.content.cloneNode(true) as DocumentFragment`** para generar elementos dinámicos a partir del HTML.
  - Usar `document.createElement(...)` **solo si no existe plantilla** en el HTML (como `<option>` dinámicas en `add-product.ts` o envoltorios puntuales en `product-detail.ts`), asignando los datos con `.textContent`, `.src`, `.alt`, `.href` o `.value`.
- **Selección tipada del DOM**:
  - Cachear los elementos al inicio del módulo con aserciones específicas (`as HTMLFormElement`, `as HTMLInputElement`, `as HTMLButtonElement`, `as HTMLTemplateElement`).
  - Para controles de un formulario, preferir `form.elements.namedItem("nombre")` con su cast correspondiente.
- **Manipulación limpia**:
  - Usar `classList.toggle("d-none", condicion)` en lugar de manipular `style.display`.
  - Usar `replaceChildren()`, `append()`, `prepend()` y `remove()`.
- **Autenticación en el arranque (`init()`)**:
  - **Páginas privadas** (`index`, `add-product`, `product-detail`, `profile`): definir `async function init(): Promise<void>` que valide primero `await authService.checkToken()`, redirija a `login.html` con `return` si falla, y solo entonces cargue los datos de la página. Invocar con `init().catch(console.error)`.
  - **Páginas públicas** (`login`, `register`): comprobar `authService.checkToken()` y redirigir a `index.html` si ya existe sesión activa.
  - **Cierre de sesión**: el listener de `#logout` debe ejecutar `event.preventDefault()`, `authService.logout()` y `location.assign("login.html")`.

### Formularios, validación y utilidades

- Validar entradas con HTML5 constraint validation (`required`, `minlength`, `min`, `step`), `setCustomValidity(...)` para validaciones cruzadas (como coincidencia de emails o contraseñas) y `form.reportValidity()` cuando el formulario use `novalidate`.
- Aplicar `.trim()` a campos de texto libres antes de enviarlos al servidor.
- Al editar formularios precargados (como el perfil), actualizar `input.defaultValue` además de `input.value` para que `form.reset()` al cancelar restaure el estado guardado.
- **Formateo centralizado**: usar `Formatters` (`Intl.DateTimeFormat` / `Intl.NumberFormat` con locale `"es-ES"`) para fechas, horas, precios en EUR y distancias; no formatear manualmente en las vistas.
- **Imágenes**: usar `ImageUtils.toBase64(file)` y comprobar que `input.files?.[0]` existe antes de leerlo.
- **Geolocalización**: usar `MyGeolocation.getLocation()` y tratar la ubicación como opcional cuando el flujo pueda continuar sin ella (`login.ts`, `register.ts`).

### Manejo de errores

- Envolver las llamadas asíncronas a servicios en `try / catch`.
- Mostrar mensajes legibles extraídos con `ErrorUtils.getMessage(error, "Fallback message en inglés")`, evitando `[object Object]` o mensajes vacíos.
- No silenciar errores con bloques `catch` vacíos salvo cuando el fallo sea intencionadamente opcional (como geolocalización no concedida o token ausente en `login`/`register`), documentándolo con un breve comentario.

---

## 6. Convenciones para HTML y CSS

### Archivos HTML existentes y páginas nuevas

- **No modificar los archivos HTML ni `style.css` proporcionados en el enunciado** (`index.html`, `login.html`, `register.html`, `add-product.html`, `product-detail.html`, `profile.html` y `style.css`).
- **Páginas nuevas**: si se requiere una vista adicional, crear un archivo `.html` nuevo en la raíz siguiendo el estilo y estructura de las plantillas existentes (Bootstrap 5, barra de navegación, `<link rel="stylesheet" href="style.css" />`, `<script type="module" src="src/<pagina>.ts"></script>` sin `DOMContentLoaded` y `<template id="...">` para bloques repetibles) y **registrarlo en `build.rollupOptions.input` de `vite.config.js`**.
- **Estructura mínima en páginas nuevas**: incluir `<!DOCTYPE html>`, `lang="en"`, `<meta charset="UTF-8" />`, `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`, `<link rel="stylesheet" href="style.css" />` y `<script type="module" src="src/<pagina>.ts"></script>`.
- **IDs estrictamente únicos** por documento: evitar repetir atributos `id` en diferentes secciones de la misma página.
- **Accesibilidad**: todo `<label for="...">` debe coincidir exactamente con el `id` de su control; incluir `alt` en todas las `<img>` (vacío `alt=""` en `<template>` hasta rellenarlo por JS) y `aria-label` en botones de solo icono.
- **Contratos de navegación**: mantener los parámetros de URL sincronizados con `ProductsService` (por ejemplo, `status=selling | sold | bought | bookmarks`).

### Estilos (`style.css`)

- `style.css` importa `'bootstrap'`, `'bootstrap-icons'` y `"node_modules/ol/ol.css"`, y define estilos de tarjetas, mapa (`#map`), valoración por estrellas (`.star-rating`) y validación interactiva (`:user-invalid`, `.user-invalid-feedback`).
- En páginas nuevas, reutilizar las clases y utilidades existentes de Bootstrap 5 y `style.css` sin alterar los estilos proporcionados.

---

## 7. Checklist rápido antes de dar una tarea por terminada

1. ¿El código cumple con el tipado estricto (sin `any`, sin `unsafe-*`, retornos explícitos, `import type`, sin enums/parameter properties)?
2. ¿Se reutilizan `Http`, los servicios en `src/classes/`, `Formatters` y `ErrorUtils` en lugar de duplicar lógica?
3. ¿Se evita `DOMContentLoaded` y se construye el DOM con `<template>` + `cloneNode` (o `createElement` solo si no hay plantilla), sin usar nunca `innerHTML`, `outerHTML` ni `insertAdjacentHTML`?
4. ¿Se han respetado sin cambios los HTML y `style.css` del enunciado, y las páginas nuevas están registradas en `vite.config.js` sin haber instalado dependencias nuevas sin permiso?
5. ¿Están los comentarios/JSDoc en español y el código/UI en inglés?
6. ¿Pasa `npm run format && npm run test && npm run build` sin errores ni warnings?
