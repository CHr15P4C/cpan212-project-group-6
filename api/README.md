# Group 6 API (Express 5 + MongoDB)

REST API for the recipes and meal planner app. Data is stored in MongoDB through Mongoose 9, so it survives a restart.

## Requirements

- Node 24 or newer (`nvm use` reads the version from `.nvmrc`)
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB running on your own computer

## How to run

```bash
cd api
npm install
cp .env.example .env     # then set MONGODB_URI and SESSION_SECRET (see below)
npm run seed             # fills the database with sample data (see "Seed script")
npm run dev              # restarts when files change
# or: npm start
```

The server listens on `http://localhost:4000` (or the `PORT` you set). It connects to MongoDB first and only then starts listening. If `MONGODB_URI` or `SESSION_SECRET` is missing it stops right away with a message that says so, and if the database cannot be reached it stops with a message that says that.

### Setting MONGODB_URI

Put the connection string in `api/.env`. The `.env` file is never committed, so your password stays on your computer. `.env.example` only holds a fake value.

- **Atlas:** create a free cluster, add a database user (Database Access), allow your IP address (Network Access), then choose Connect > Drivers and copy the string. Replace `<password>` and add the database name before the `?`:
  `MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/mealplanner?retryWrites=true&w=majority`
- **Local MongoDB:** `MONGODB_URI=mongodb://127.0.0.1:27017/mealplanner`

If your password has special characters (`@`, `:`, `/`, `#`), URL-encode them.

## Seed script

```bash
npm run seed
```

Run it in `api/`. It **deletes every recipe, meal plan and user in the database from `MONGODB_URI`**, then creates 3 demo users, 30 recipes and 3 meal plans (the plans use some of those recipes). Every other recipe and meal plan belongs to Ava, the rest to Sam. A few recipes are also saved as extra copies by other users (8 copies in all, so 38 recipes), so the popular recipes list has something to rank: Butter Chicken, Pancakes and Spaghetti Bolognese are saved by 3 users, Beef Tacos and Greek Salad by 2.

| Name | Email | Password |
|---|---|---|
| Ava Martin | `ava@example.com` | `mealplan-demo-ava` |
| Sam Lee | `sam@example.com` | `mealplan-demo-sam` |
| Mia Chen | `mia@example.com` | `mealplan-demo-mia` |

These are demo accounts for local testing only. Run it again any time to get back to a clean starting point. It prints the database name before it deletes, and it refuses to run when `NODE_ENV=production`. No API route creates or deletes seed data.

## Environment variables

Copy `.env.example` to `.env`.

| Variable | Required | Default | What it does |
|---|---|---|---|
| `MONGODB_URI` | **yes** | none | MongoDB connection string. The server will not start without it |
| `SESSION_SECRET` | **yes** | none | Signs the session cookie. The server will not start without it. Make one with `node -e "console.log(crypto.randomBytes(32).toString('base64'))"` |
| `NODE_ENV` | no | `development` | Set to `production` when deployed: the session cookie is then only sent over HTTPS (`secure`) |
| `PORT` | no | `4000` | Port the server listens on |
| `THEMEALDB_API_KEY` | yes | none | TheMealDB key. The free public test key is `1` |
| `THEMEALDB_BASE_URL` | no | `https://www.themealdb.com/api/json/v1` | Base URL of TheMealDB (change only for testing) |
| `EXTERNAL_TIMEOUT_MS` | no | `5000` | How long to wait for TheMealDB before returning 504 |
| `CACHE_TTL_MS` | no | `300000` (5 minutes) | How long a TheMealDB search stays in the cache |

## Project structure

```
src/
  server.js          checks MONGODB_URI, connects to MongoDB, then starts the server
  session.js         express-session + connect-mongo; stops the API if SESSION_SECRET is missing
  seed.js            npm run seed: deletes and re-creates sample data
  app.js             middleware, routers, 404 handler, error handler
  constants.js       limits and enums shared by zod and Mongoose
  models/            Mongoose models: User, Recipe, MealPlan
  routes/            one express.Router() per resource
  controllers/       handler functions for each router
  validation/        zod schemas (request bodies and the list query string)
  middleware/        validateBody, notFound, errorHandler, requireAuth + checkOwner, loginLimiter
  services/mealdb.js TheMealDB call with timeout and cache (the cache stays in memory)
  utils/             HttpError, id check, regex escape, date check, start/end a user session
```

## Data model

- **Recipe**: `title`, `ingredients` (list of `{ name, measure }`), `instructions`, `category`, `area`, `imageUrl`, `sourceMealId`
- **MealPlan**: `name`, `weekStart`, `entries` (list of `{ day, mealType, recipeId, notes }`)
- **Relation:** each meal plan entry has a `recipeId` that is a Mongoose `ref` to a Recipe. `GET /api/mealplans` and `GET /api/mealplans/:id` use `populate`, so every entry comes back with its recipe filled in:

```json
{ "day": "Mon", "mealType": "dinner",
  "recipeId": { "id": "6b03...", "title": "Butter Chicken", "category": "Chicken", "area": "Indian" } }
```

  (`imageUrl` is included too when the recipe has one.) If a recipe is deleted, its entries are removed from every meal plan.

Documents are returned with a string `id`. Every document also has `createdAt` and `updatedAt`.

## Endpoints

| Method | Path | What it does | Success | Errors |
|---|---|---|---|---|
| GET | /api/recipes | List **your** recipes, with filter, sort and paging (see below) | 200 | 400, 401 |
| GET | /api/recipes/popular?limit=10\|20\|100 | **Public.** The recipes saved by the most users, with `savedBy` (how many users). Copies count as the same recipe when they share a TheMealDB id, or else the same title. `savedByMe` is true when you are logged in and have a copy | 200 | 400 |
| GET | /api/recipes/categories | The categories your recipes use (for a filter dropdown) | 200 | 401 |
| GET | /api/recipes/:id | Get one of your recipes | 200 | 401, 403, 404 |
| POST | /api/recipes | Create a recipe (you become its owner) | 201 | 400, 401 |
| PUT | /api/recipes/:id | Replace a recipe (owner only) | 200 | 400, 401, 403, 404 |
| DELETE | /api/recipes/:id | Delete a recipe (owner only) | 204 | 401, 403, 404 |
| GET | /api/mealplans | List **your** meal plans (newest week first), recipes populated | 200 | 401 |
| GET | /api/mealplans/:id | Get one of your meal plans, recipes populated | 200 | 401, 403, 404 |
| POST | /api/mealplans | Create a meal plan (you become its owner) | 201 | 400, 401 |
| PUT | /api/mealplans/:id | Replace a meal plan (owner only) | 200 | 400, 401, 403, 404 |
| DELETE | /api/mealplans/:id | Delete a meal plan (owner only) | 204 | 401, 403, 404 |
| GET | /api/mealplans/:id/groceries | The grocery list of one of your plans | 200 | 401, 403, 404 |
| PUT | /api/mealplans/:id/groceries | Tick or untick a grocery item (owner only) | 200 | 400, 401, 403, 404 |
| POST | /api/auth/register | Create an account and log in | 201 | 400, 409, 429 |
| POST | /api/auth/login | Log in | 200 | 401, 429 |
| POST | /api/auth/logout | Log out (deletes the session) | 204 | none |
| GET | /api/auth/me | The logged-in user | 200 | 401 |
| GET | /api/external/meals?q=... | Search TheMealDB by name | 200 | 400, 502, 504 |
| GET | /api/external/categories | TheMealDB categories | 200 | 502, 504 |
| GET | /api/external/categories/:categoryname | TheMealDB meals in a category | 200 | 400, 502, 504 |

Unknown routes return 404. An id that is not a valid MongoDB id (for example `/api/recipes/abc`) returns 404, the same as an id that is valid but not in the database.

### Query parameters for GET /api/recipes

All are optional. Blank values (`?category=`) are ignored.

| Parameter | Default | Rules |
|---|---|---|
| `category` | none | Filter: only recipes in this category. Exact match, not case sensitive |
| `search` | none | Filter: text that appears in the title or in an ingredient name. Not case sensitive, 60 characters at most. Special characters such as `.` or `(` are matched as plain text |
| `sort` | `createdAt` | One of `title`, `category`, `createdAt`, `updatedAt`. Any other field returns 400 |
| `order` | `desc` | `asc` or `desc`. Anything else returns 400 |
| `page` | `1` | Whole number, 1 or more |
| `limit` | `10` | Whole number, 1 or more. **The maximum is 50**: a bigger number is lowered to 50 (the response shows the limit that was used) |

The response is the page of items together with the totals:

```json
{ "items": [ ... ], "total": 30, "page": 1, "limit": 10, "totalPages": 3 }
```

`totalPages` is at least 1, even when nothing matches. A `page` past the end returns an empty `items` list with the real `total`. Title and category sorting ignores upper and lower case. Example: `/api/recipes?category=chicken&search=rice&sort=title&order=asc&page=1&limit=5`

### Error shape

Every error response looks like this, and never includes a stack trace:

```json
{ "error": { "message": "Validation failed", "details": [{ "field": "title", "message": "title is required" }] } }
```

`details` is `null` when there is nothing more to say.

- **400**: the request body or query string is not valid. `details` lists each field that failed. Requests are checked twice: first with zod, then by the Mongoose schema when the data is saved. A Mongoose validation error is also a 400 with field details (for example `ingredients.0.name`), never a 500.
- **401**: you are not logged in (`Log in to do this`), or the email or password is wrong (`Email or password is incorrect`, the same message for both).
- **403**: you are logged in, but the recipe or meal plan belongs to someone else.
- **404**: the route, the id, or the document does not exist.
- **409**: an account with this email already exists.
- **413**: the request body is over 100kb.
- **429**: too many failed register or login tries (5 per 15 minutes).
- **503**: the database cannot be reached.

### Request bodies

Recipe (`POST` and `PUT`): `title` (required, up to 120 characters), `ingredients` (required, 1 to 50 of `{ name, measure }`), `instructions` (required), `category`, `area`, `imageUrl` (a URL), `sourceMealId` (all optional). Unknown fields are rejected. `PUT` replaces the whole recipe, so optional fields left out are removed.

Meal plan (`POST` and `PUT`): `name` (required, up to 100 characters), `weekStart` (required, `YYYY-MM-DD`), `entries` (optional list of `{ day, mealType, recipeId, notes }`). `day` is Mon to Sun, `mealType` is breakfast, lunch, dinner or snack, `notes` is up to 200 characters, and every `recipeId` must be an existing recipe.

Updates use `{ returnDocument: 'after', runValidators: true }`, so the response is the updated document and the schema rules apply to updates too.

### External API

`GET /api/external/meals?q=pasta` calls TheMealDB from the server and returns our own shape: `{ query, count, results: [{ sourceMealId, title, category, area, instructions, imageUrl, ingredients: [{ name, measure }] }] }`.

- Waits at most `EXTERNAL_TIMEOUT_MS`, then returns 504.
- Returns 502 if TheMealDB is unreachable, answers with an error status, or sends a reply that is not JSON.
- Caches each search (the search text is not case sensitive) for `CACHE_TTL_MS`. A repeat request inside that time does not call TheMealDB, and the terminal prints `[cache] HIT ...`. A real call prints `[cache] MISS ...`. The cache is in memory and is the only data not kept in MongoDB.
- The key comes from `THEMEALDB_API_KEY` in `.env`.

### Changes from the M1 proposal

- No register or login endpoints yet, and recipes and meal plans have no `owner`. Users and sign-in come later.
- Meal plan entries use `recipeId` (the id of a recipe) instead of `recipe`.
- Deleting a recipe also removes it from any meal plan entries that used it.
- The paths for recipes, meal plans and the external search are the same as in M1.

### Changes in M4

- Recipes and meal plans are stored in MongoDB (Mongoose models) instead of in-memory arrays. Ids are now MongoDB ids and stay the same after a restart.
- `GET /api/recipes` returns `{ items, total, page, limit, totalPages }` instead of a plain array, and accepts the query parameters above.
- Meal plans return their recipes populated (`entries[].recipeId` is an object).

### Changes in M5

- Accounts: a `User` model (unique email, bcryptjs hash, the hash is never sent in a response) and `/api/auth` register, login, logout and me.
- Sessions with express-session, stored in MongoDB by connect-mongo. The cookie `mealplanner.sid` is httpOnly, sameSite lax, and secure in production. The session id is regenerated on register and login. The API won't start without `SESSION_SECRET`.
- Recipes and meal plans are **private**. Every `/api/recipes` and `/api/mealplans` route needs a logged-in user (401). Each recipe and meal plan records its `owner`: lists only return your own, and someone else's recipe or plan gets a 403 when you try to view, change or delete it. A meal plan can only use your own recipes. The TheMealDB routes (`/api/external`) and `GET /api/recipes/popular` (counts only, never who saved a recipe) stay public.
- `helmet()` on every response. Register and login allow 5 failed tries per 15 minutes per IP (429). Request bodies are limited to 100kb (413).
- No real secret has ever been committed (checked with `git log --all -p -S "mongodb+srv"` and `git log --all --oneline -- '*.env'`).

### Changes in M6

-package.json node upper bound set to 24.x so future versions don't break the app
-atlas db configured with ip access 0.0.0.0/0 (no restrictions). This is required because free render has no fixed outbound IP so it could be anything. 
The db still has some security in place: the db user has a long password, and has specific readwrite permissions to the db only. The connection string in only in my .env and is not public on the repo.
-render.yaml: for creating render deployment through blueprint rather than clicking on the form.

## Testing

Run the server first (`npm run dev`) and seed the database (`npm run seed`). On Windows, run these in Git Bash. Each command prints the response body, then the status code on its own line.

```bash
BASE=http://localhost:4000
```

Recipes and meal plans are private, so almost every request below sends the cookie jar: `-c jar.txt` saves the session cookie the API sends, and `-b jar.txt` sends it back, the way a browser does. Run everything below top to bottom after `npm run seed`.

```bash
rm -f jar.txt   # start logged out
```

### Auth

```bash
# A1. Who am I, not logged in -> 401 "Log in to do this"
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt $BASE/api/auth/me

# A2. Register -> 201 (the reply has id, name, email and NO passwordHash; you are now logged in)
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test-pass-123"}'

# A3. Who am I -> 200 (Test User)
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt $BASE/api/auth/me

# A4. Register the same email again -> 409
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test-pass-123"}'

# A5. Bad email and a short password -> 400 (details list email and password)
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Shorty","email":"not-an-email","password":"short"}'

# A6. Log out -> 204
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/logout

# A7. Who am I after logging out -> 401
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt $BASE/api/auth/me

# A8. Create a recipe while logged out -> 401 "Log in to do this"
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":"Sneaky","ingredients":[{"name":"x"}],"instructions":"y"}'

# A9. Wrong password -> 401 "Email or password is incorrect"
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ava@example.com","password":"wrong-password"}'

# A10. Unknown email -> 401, exactly the same message as A9
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nobody@example.com","password":"wrong-password"}'

# A11. Log in as Ava -> 200. The Recipes and Meal plans tests below run as Ava.
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ava@example.com","password":"mealplan-demo-ava"}'

# A12. Security headers from helmet (Content-Security-Policy, X-Content-Type-Options, ..., and no X-Powered-By)
curl -s -I $BASE/api/recipes
```

### Recipes

```bash
# 1. List Ava's recipes (only hers; Sam's and Mia's never appear) -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/recipes

# 2. Page 2, 5 per page -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" "$BASE/api/recipes?page=2&limit=5"

# 3. Filter by category, sort by title A-Z -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" "$BASE/api/recipes?category=Chicken&sort=title&order=asc"

# 4. Search the title or ingredients -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" "$BASE/api/recipes?search=garlic"

# 5. A sort field that is not allowed -> 400
curl -s -b jar.txt -w "\n%{http_code}\n" "$BASE/api/recipes?sort=password"

# 6. A limit above the maximum is lowered to 50 (see "limit" in the body) -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" "$BASE/api/recipes?limit=9999"

# Save the id of one recipe for the next commands
RECIPE_ID=$(curl -s -b jar.txt "$BASE/api/recipes?limit=1" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# 7. Get one recipe -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/recipes/$RECIPE_ID

# 8. Create a recipe -> 201 (and save its id from the reply)
curl -s -b jar.txt -w "\n%{http_code}\n" -X POST $BASE/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":"Tomato Soup","ingredients":[{"name":"tomatoes","measure":"6"}],"instructions":"Simmer and blend.","category":"Soup"}'
NEW_RECIPE_ID=$(curl -s -b jar.txt -X POST $BASE/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Soup","ingredients":[{"name":"water","measure":"1 cup"}],"instructions":"Heat."}' \
  | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# 9. Update it -> 200 (the reply is the updated recipe)
curl -s -b jar.txt -w "\n%{http_code}\n" -X PUT $BASE/api/recipes/$NEW_RECIPE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Creamy Tomato Soup","ingredients":[{"name":"tomatoes","measure":"6"},{"name":"cream","measure":"1/2 cup"}],"instructions":"Simmer, blend, stir in cream."}'

# 10. Validation failure -> 400 (details list title, ingredients and instructions)
curl -s -b jar.txt -w "\n%{http_code}\n" -X POST $BASE/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"title":""}'

# 11. A valid id that does not exist -> 404
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/recipes/000000000000000000000000

# 12. A badly formed id -> 404
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/recipes/does-not-exist

# 13. Delete it -> 204 (no body)
curl -s -b jar.txt -w "\n%{http_code}\n" -X DELETE $BASE/api/recipes/$NEW_RECIPE_ID

# 14. Delete it again -> 404
curl -s -b jar.txt -w "\n%{http_code}\n" -X DELETE $BASE/api/recipes/$NEW_RECIPE_ID
```

### Meal plans

```bash
# 1. List Ava's meal plans (each entry has its recipe filled in) -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/mealplans

# Save the id of the first meal plan
PLAN_ID=$(curl -s -b jar.txt $BASE/api/mealplans | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# 2. Get one meal plan -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/mealplans/$PLAN_ID

# 3. Create a meal plan (uses RECIPE_ID from above) -> 201 (and save its id from the reply)
curl -s -b jar.txt -w "\n%{http_code}\n" -X POST $BASE/api/mealplans \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Next week\",\"weekStart\":\"2026-11-30\",\"entries\":[{\"day\":\"Wed\",\"mealType\":\"lunch\",\"recipeId\":\"$RECIPE_ID\"}]}"
NEW_PLAN_ID=$(curl -s -b jar.txt -X POST $BASE/api/mealplans \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Temp plan\",\"weekStart\":\"2026-12-07\",\"entries\":[{\"day\":\"Thu\",\"mealType\":\"dinner\",\"recipeId\":\"$RECIPE_ID\"}]}" \
  | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# 4. Update it -> 200
curl -s -b jar.txt -w "\n%{http_code}\n" -X PUT $BASE/api/mealplans/$NEW_PLAN_ID \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Temp plan (updated)\",\"weekStart\":\"2026-12-07\",\"entries\":[{\"day\":\"Fri\",\"mealType\":\"dinner\",\"recipeId\":\"$RECIPE_ID\",\"notes\":\"Add salad\"}]}"

# 5. Validation failure -> 400 (bad date, bad day, bad meal type)
curl -s -b jar.txt -w "\n%{http_code}\n" -X POST $BASE/api/mealplans \
  -H "Content-Type: application/json" \
  -d '{"name":"","weekStart":"2026-02-31","entries":[{"day":"Funday","mealType":"brunch","recipeId":"nope"}]}'

# 6. A recipe that does not exist -> 400
curl -s -b jar.txt -w "\n%{http_code}\n" -X POST $BASE/api/mealplans \
  -H "Content-Type: application/json" \
  -d '{"name":"x","weekStart":"2026-11-30","entries":[{"day":"Mon","mealType":"lunch","recipeId":"000000000000000000000000"}]}'

# 7. Id that does not exist, and a badly formed id -> 404, 404
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/mealplans/000000000000000000000000
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/mealplans/does-not-exist

# 8. Deleting a recipe removes it from meal plans: make a recipe, use it in a plan, delete the recipe
TMP_RECIPE=$(curl -s -b jar.txt -X POST $BASE/api/recipes -H "Content-Type: application/json" \
  -d '{"title":"Temp","ingredients":[{"name":"x"}],"instructions":"x"}' | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
curl -s -b jar.txt -X PUT $BASE/api/mealplans/$NEW_PLAN_ID -H "Content-Type: application/json" \
  -d "{\"name\":\"Temp plan\",\"weekStart\":\"2026-12-07\",\"entries\":[{\"day\":\"Mon\",\"mealType\":\"snack\",\"recipeId\":\"$TMP_RECIPE\"}]}" > /dev/null
curl -s -b jar.txt -o /dev/null -w "%{http_code}\n" -X DELETE $BASE/api/recipes/$TMP_RECIPE     # -> 204
curl -s -b jar.txt -w "\n%{http_code}\n" $BASE/api/mealplans/$NEW_PLAN_ID                        # -> 200, "entries":[]

# 9. Delete the plan -> 204 (no body)
curl -s -b jar.txt -w "\n%{http_code}\n" -X DELETE $BASE/api/mealplans/$NEW_PLAN_ID

# 10. Delete it again -> 404
curl -s -b jar.txt -w "\n%{http_code}\n" -X DELETE $BASE/api/mealplans/$NEW_PLAN_ID
```

### External API (TheMealDB)

```bash
# 1. Search -> 200 (terminal shows: [cache] MISS ...)
curl -s -w "\n%{http_code}\n" "$BASE/api/external/meals?q=Arrabiata"

# 2. Same search again -> 200 (terminal shows: [cache] HIT ..., no new call to TheMealDB)
curl -s -w "\n%{http_code}\n" "$BASE/api/external/meals?q=Arrabiata"

# 3. Missing search text -> 400
curl -s -w "\n%{http_code}\n" "$BASE/api/external/meals"
```

To see the 504 and 502 errors, stop the server and start it with different settings, then run the search from step 1 again:

```bash
# 504 (timeout): wait only 1 ms for TheMealDB
EXTERNAL_TIMEOUT_MS=1 npm run dev

# 502 (external API error): point at an address nothing is listening on
THEMEALDB_BASE_URL=http://localhost:9 npm run dev
```

### Ownership (403)

```bash
# O1. Still logged in as Ava: save one of her recipes and one of her meal plans
AVA_RECIPE_ID=$(curl -s -b jar.txt "$BASE/api/recipes?search=Arrabiata" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
AVA_PLAN_ID=$(curl -s -b jar.txt $BASE/api/mealplans | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# O2. Log in as Sam (this replaces Ava's cookie in the jar) -> 200
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sam@example.com","password":"mealplan-demo-sam"}'

# O2b. Sam's lists only have Sam's things: searching for Ava's recipe finds nothing -> 200, "total":0
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt "$BASE/api/recipes?search=Arrabiata"

# O2c. Sam opens Ava's recipe and Ava's meal plan directly -> 403, 403
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt $BASE/api/recipes/$AVA_RECIPE_ID
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt $BASE/api/mealplans/$AVA_PLAN_ID

# O3. Sam edits Ava's recipe -> 403 "Only the owner of this recipe can do this"
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X PUT $BASE/api/recipes/$AVA_RECIPE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Hijacked","ingredients":[{"name":"x"}],"instructions":"y"}'

# O4. Sam deletes Ava's recipe -> 403 (it is still there: O7 edits it as Ava)
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X DELETE $BASE/api/recipes/$AVA_RECIPE_ID

# O5. Sam deletes Ava's meal plan -> 403
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X DELETE $BASE/api/mealplans/$AVA_PLAN_ID

# O6. Sam ticks an item on Ava's grocery list -> 403
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X PUT $BASE/api/mealplans/$AVA_PLAN_ID/groceries \
  -H "Content-Type: application/json" -d '{"key":"x","checked":true}'

# O7. Ava logs back in and edits her own recipe -> 200, 200
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ava@example.com","password":"mealplan-demo-ava"}'
curl -s -w "\n%{http_code}\n" -c jar.txt -b jar.txt -X PUT $BASE/api/recipes/$AVA_RECIPE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Spicy Arrabiata Penne","ingredients":[{"name":"penne rigate","measure":"1 pound"}],"instructions":"Boil, sauce, toss."}'
```

### Rate limit (429)

Register and login allow 5 **failed** tries per 15 minutes per IP. A4, A5, A9 and A10 above already used 4, so here the first try is a 401 and the rest are 429.

```bash
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST $BASE/api/auth/login \
    -H "Content-Type: application/json" -d '{"email":"ava@example.com","password":"wrong"}'
done
# -> 401, 429, 429, 429, 429, 429
```

The count is kept in the API's memory. Restart the API (or save any file in `src/` while `npm run dev` is running) to reset it before you run the tests again.

```bash
rm -f jar.txt   # it holds a working login
```

### Popular recipes (public)

```bash
# P1. Top 10, no login needed -> 200 (Butter Chicken, Pancakes and Spaghetti Bolognese first, each "savedBy":3)
curl -s -w "\n%{http_code}\n" "$BASE/api/recipes/popular?limit=10"

# P2. A page size that is not offered (only 10, 20 or 100) -> 400
curl -s -w "\n%{http_code}\n" "$BASE/api/recipes/popular?limit=7"
```

### Unknown route

```bash
# -> 404 in the error shape
curl -s -w "\n%{http_code}\n" $BASE/api/nothing-here
```
