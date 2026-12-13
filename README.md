# NutriCoach · API

API REST para una plataforma de nutrición y entrenamiento con tres roles: **clientes**, **entrenadores** y **administradores**. Los clientes arman recetas (a mano, buscando alimentos en la base del USDA, o generándolas con IA), contratan un entrenador y siguen las rutinas que este les asigna.

Proyecto del **Obligatorio de Desarrollo Full Stack** (Universidad ORT Uruguay). El front que la consume está en el repo `nutricoach-web`.

## Stack

- **Node.js + Express 5** (ES Modules)
- **MongoDB + Mongoose**
- **JWT** para autenticación y **bcryptjs** para hashear contraseñas
- **Joi** para validar los bodies
- **Multer + Cloudinary** para subir imágenes
- **Google Gemini** (`@google/generative-ai`) para generar recetas
- **USDA FoodData Central** para buscar alimentos y sus macros
- **express-rate-limit** para limitar las requests
- Deploy en **Vercel** (serverless, entrada en `api/index.js`)

## Funcionalidades

- Registro y login con JWT (el token dura 1 h) y `GET /users/me` para recuperar la sesión.
- Login con Google: el front manda el ID token y la API lo verifica con `google-auth-library`; si es la primera vez se crea un cliente y después se le pide la edad (`PATCH /users/completeProfile`).
- Autorización por rol en cada ruta (`client`, `trainer`, `admin`).
- **Recetas** (clientes): CRUD, alta y baja de alimentos, cálculo automático de macros totales, filtros y paginación.
  - Búsqueda de alimentos en USDA con macros cada 100 g.
  - Generación de recetas con IA a partir de un objetivo en texto.
  - Plan **plus**: hasta 4 recetas manuales. Plan **premium**: sin límite.
- **Entrenadores**: listado público con precio, contratación por parte del cliente, cambio de precio y foto de perfil.
- **Rutinas** (entrenadores): crear rutinas para sus clientes, agregar ejercicios con series y repeticiones.
- **Ejercicios y categorías** (admin): CRUD, con imagen en Cloudinary para los ejercicios.
- **Admin**: alta de usuarios con cualquier rol.
- Rate limiting general y específico para auth, IA, búsqueda en USDA y subida de imágenes.

## Estructura

```
.
├── api/index.js          # entrada para Vercel
├── app.js                # configuración de Express
├── server.js             # entrada para correr en local
└── v1/
    ├── config/           # conexión a Mongo y Cloudinary
    ├── controllers/
    ├── middlewares/      # auth, roles, validación, multer, rate limit, errores
    ├── models/
    ├── routes/
    ├── services/         # lógica de negocio + Gemini + USDA
    ├── utils/
    └── validators/       # esquemas Joi
```

## Correrlo en local

Requisitos: Node 20+ y una base MongoDB (por ejemplo, un cluster gratis de MongoDB Atlas).

```bash
npm install
cp .env.example .env     # y completar los valores
npm run dev              # con nodemon
# o
npm start
```

Queda escuchando en `http://localhost:3000`. Todas las rutas van bajo `/v1`.

### Variables de entorno

| Variable | Para qué |
|---|---|
| `PORT` | Puerto local (por defecto 3000) |
| `GOOGLE_CLIENT_ID` | Client ID de OAuth (tipo Web) de Google Cloud, el mismo que usa el front |
| `JWT_SECRET` | Secreto para firmar los tokens |
| `SALTING_ROUNDS` | Rondas de bcrypt (por ejemplo 10) |
| `MONGO_URI` | Cadena de conexión a MongoDB |
| `GEMINI_API_KEY` | API key de Google AI Studio |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Credenciales de Cloudinary |
| `USDA_API_KEY` | API key de [FoodData Central](https://fdc.nal.usda.gov/api-key-signup) |
| `DISABLE_RATE_LIMIT` | `true` para desactivar el rate limiting en desarrollo |

## Endpoints

Todo salvo `/v1/auth/*` requiere el header `Authorization: Bearer <token>`.

| Recurso | Rutas principales |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/google` |
| Users | `GET /users/me` · `GET /users/trainers` · `GET /users/myClients` · `PATCH /users/completeProfile` · `PATCH /users/plan` · `PATCH /users/hireTrainer` · `PATCH /users/profilePicture` · `PATCH /users/changePricing` · `POST /users/createUser` |
| Categories | `GET /categories` · `POST /categories` · `PATCH /categories/:id` · `DELETE /categories/:id` |
| Recipes | `GET /recipes` · `GET /recipes/:id` · `POST /recipes` · `POST /recipes/createWithAi` · `PATCH /recipes/:id` · `DELETE /recipes/:id` · `POST /recipes/:id/foods` · `DELETE /recipes/:recipeId/foods/:foodItemId` · `GET /recipes/searchFood?query=` |
| Exercises | `GET /exercises` · `GET /exercises/:id` · `POST /exercises` · `PATCH /exercises/:id` · `DELETE /exercises/:id` |
| Routines | `GET /routines` · `GET /routines/:id` · `POST /routines` · `POST /routines/:id/exercise` · `POST /routines/:id/addSet` · `DELETE /routines/:id` |

Los listados aceptan `page` y `limit` (máximo 50) y devuelven `totalPages` y `currentPage`.

### Colección de Postman

En [`docs/NutriCoach.postman_collection.json`](docs/NutriCoach.postman_collection.json) está la colección con todas las requests. Antes de usarla, completá las variables `prod_base_url` (o usá `http://localhost:3000`) y `testPassword`.

## Deploy

El proyecto ya está configurado para Vercel (`vercel.json` manda todo a `api/index.js`). Al importarlo, cargá las mismas variables de entorno del `.env` en el panel de Vercel.
