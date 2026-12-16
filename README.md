# MealPlanner

A recipe and weekly meal planner. Save your own recipes (or import them from TheMealDB), plan your meals for the week, and get a grocery checklist built from the plan. Every account's recipes and meal plans are private, and a public **Popular Recipes** page shows which recipes the most users have saved.

![Home page, signed in](docs/screenshots/home.png)

<p>
  <img src="docs/screenshots/external-category.png" alt="TheMealDB recipes in the Beef category" width="49%">
  <img src="docs/screenshots/meal-plan.png" alt="A meal plan with its grocery checklist" width="40%">
</p>

## Live app

| | URL |
|---|---|
| Web app (Vercel) | https://group6-mealplanner.vercel.app |
| API (Render) | https://group6-mealplanner-api.onrender.com |
| API health check | https://group6-mealplanner-api.onrender.com/api/health |

The API runs on Render's free plan, which sleeps after 15 minutes without visits. The first request after that can take up to a minute. Open the health check link first to wake it.

## Test accounts

These accounts already own recipes and meal plans (`npm run seed` creates them). The passwords are only used for this app.

| Email | Password |
|---|---|
| ava@example.com | mealplan-demo-ava |
| sam@example.com | mealplan-demo-sam |
| mia@example.com | mealplan-demo-mia |

## Members

- Jhemuel Panit
- Christopher Pacitti
- Vivian Onyejiaka

## Features

- **Accounts:** register, log in and log out. Passwords are hashed with bcrypt, and sessions are kept in MongoDB.
- **Recipes:** create, view, edit and delete your own recipes (title, category, area, ingredients with measures, instructions).
- **Meal plans:** plan a week by day and meal type, with batches and notes. Edit or delete a plan.
- **Grocery list:** each meal plan builds a combined shopping checklist from its recipes. Ticked items are saved.
- **External recipes (TheMealDB):** browse categories and meals, and save any meal to your own recipes.
- **Private data:** you only see and change your own recipes and meal plans. The API answers 401 when you're not logged in and 403 for someone else's item.
- **Popular Recipes (public):** see below.

## Beyond the checklist

**Popular Recipes** (`/popular`, API `GET /api/recipes/popular`): a public ranking of the recipes saved by the most users, most saved first.

- Each recipe shows a counter of how many different users have saved it.
- A dropdown shows the top 10, 20 or 100.
- Signed-in users can add a popular recipe to their own recipes with one click. The counter goes up and the button changes to "In your recipes".
- Copies count as the same recipe when they share a TheMealDB id, or else the same title (ignoring upper and lower case). The page never shows who saved a recipe.

## Tech stack

| Part | Technology |
|---|---|
| Web app | Next.js 16 (App Router), React 19 |
| API | Node.js 24, Express 5 |
| Database | MongoDB Atlas, Mongoose 9 |
| Validation | zod (requests), Mongoose schemas (database) |
| Auth and security | express-session + connect-mongo, bcryptjs, helmet, express-rate-limit |
| External API | [TheMealDB](https://www.themealdb.com/api.php) |
| Hosting | Vercel (web), Render (API), MongoDB Atlas (database) |

## Run it locally

You need Node.js 24 and a MongoDB database (a free Atlas cluster, or MongoDB on your own computer).

### 1. The API (terminal 1)

```bash
cd api
npm install
cp .env.example .env
# Edit .env: set MONGODB_URI, and put a long random value after SESSION_SECRET= (this command makes one):
node -e "console.log(crypto.randomBytes(32).toString('base64'))"
npm run seed     # deletes all recipes, meal plans and users, then creates the sample data and test accounts
npm run dev      # http://localhost:4000
```

`api/.env`:

| Variable | Required | Example | What it does |
|---|---|---|---|
| `MONGODB_URI` | yes | `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/mealplanner?retryWrites=true&w=majority` | Connection string. The name before `?` is the database |
| `SESSION_SECRET` | yes | a long random value | Signs the session cookie. The API won't start without it |
| `NODE_ENV` | no | `development` | `production` makes the session cookie HTTPS-only |
| `PORT` | no | `4000` | Port the API listens on |
| `THEMEALDB_API_KEY` | yes | `1` | TheMealDB key (`1` is the free public test key) |
| `THEMEALDB_BASE_URL` | no | `https://www.themealdb.com/api/json/v1` | TheMealDB address |
| `EXTERNAL_TIMEOUT_MS` | no | `5000` | How long to wait for TheMealDB |
| `CACHE_TTL_MS` | no | `300000` | How long a TheMealDB search stays cached |

### 2. The web app (terminal 2)

```bash
cd web
npm install
cp .env.example .env
npm run dev      # http://localhost:3000
```

`web/.env`:

| Variable | Required | Example | What it does |
|---|---|---|---|
| `API_URL` | yes | `http://localhost:4000` | Where the API runs. The web app forwards every `/api/...` request there |

Open http://localhost:3000 and log in with one of the test accounts above.

The full API documentation (endpoints, error format and curl tests) is in [`api/README.md`](api/README.md).

## Deployment

| Part | Host | Settings |
|---|---|---|
| API | Render (free web service) | From [`render.yaml`](render.yaml): root directory `api`, `npm ci`, `npm start`, health check `/api/health`. Environment variables set in Render: `NODE_ENV=production`, `MONGODB_URI`, `SESSION_SECRET`, `THEMEALDB_API_KEY` |
| Web | Vercel (Hobby) | Root directory `web`, Next.js preset. Environment variable `API_URL=https://group6-mealplanner-api.onrender.com` |
| Database | MongoDB Atlas (free cluster) | A database user used only by this app, with `readWrite` on the `mealplanner` database |

Both hosts redeploy automatically when a commit lands on `main`. No secrets are in the repo: each host keeps its own environment variables, and `.env` files are git-ignored.

**Atlas network access:** the IP access list allows `0.0.0.0/0`, because Render's free plan has no fixed outbound IP address, so anyone can reach the cluster's login step. What still protects the data: the app connects with its own database user that has a long generated password and access to the `mealplanner` database only, and the connection string is stored only in Render's environment settings, never in the repo.

## Presentation video

https://youtu.be/Om7DYS8QxSI

You may need to watch this at 1.5x speed. some portions have already been sped up.

## Known problems

- **Slow first request:** the free Render service sleeps after 15 minutes without visits, so the first request after that can take up to a minute. Open `/api/health` first.
- **Shared login limit:** register and login allow 5 failed tries per 15 minutes per IP address. On the live site every request reaches the API through Vercel's servers, so failed tries from different people can count together and briefly block logins for everyone.
- **Memory resets on restart:** the TheMealDB search cache and the rate-limit counts are kept in the API's memory, so they reset whenever Render restarts or redeploys the service.

## AI use

**M2:**  Claude. I used it to debug, to help me fix mistakes, and to check that the code works reliably, not just once.

**M3:**  Gemini for assistance, setup, styling and debugging.

**M5:** Claude was used for testing, error checking, and modifying existing files after the new auth files were created.

M6 - Claude used for file formatting and summarizing changes made.

## Earlier milestones

M3 videos:

- General overview: https://youtu.be/zEv3Olia1zw
- Chris Pacitti: https://youtu.be/jKs6IrQqBpY
- Jhemuel Panit: https://youtu.be/Fs4nvwmHa2I
