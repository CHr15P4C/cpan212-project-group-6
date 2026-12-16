M1.
Jhemuel Panit:
added file structure

Vivian Onyejiaka:


Christopher Pacitti:
Initial commits for parts 1-4

M2.
Jhemuel Panit:
Set up full app and merged into main.

Christopher Pacitti
Set up local storage object favourites with methods, routing, validation, error handling
set up external api with methods, routing
Set up cache

Vivian Onyejiaka: 
Items 2 and 3: Integrated the favourites and cache statistics routers into the Express application.
Enhanced the listRecipes controller by implementing search functionality for filtering recipes by name or ingredient.

M3.
Christopher Pacitti 
did main vid of explaning what is in M2, did initial web app.

M4.
Jhemuel Panit:
set up mongoDB and merged to main 

Vivivan Onyejiaka: 
Item 2: Enhanced the MealPlan Mongoose schema with additional fields and functionality.
Items 2 and 4: Implemented schema validation for meal plan batches and added request body validation middleware.
Item 4: Implemented the HttpError class to support consistent HTTP error handling.
Developed and integrated meal plan API routes and functionality.
Implemented grocery list aggregation to combine ingredients from planned meals.
Configured Express application routes and middleware to support backend functionality.
Developed the PlanTools component for meal plan management.
Integrated the PlanTools component into the meal plans page and resolved component import issues.
Improved recipe display logic on the meal plans page.

M5.
Christopher Pacitti:
1. Package and env examples updated with placeholders. we are all doing our own dbs sepperately.
2. users added to db (models/User.js)
3. Sessions added in api: src and utils - sessions stored in mongo, httpOnly, secure in prod, tied create/destroy sessions to login logout
4. auth middleware/endpoints: 401 for no login, 403 for wrong owner, login rate limit (5 tries, 15 mins), password hash, emale taken gives 409, new routes with rate limit before reg or login
5. fixing old external api, i dont know why it was deleted.
6. update api app.
7. ownership: adding required owner field to model and controller for recipe and mealplans. updating recipe and mealplan routes to require auth for every route since they are user facing. keeping external api and popular dishes public.
8. popular dishes - another endpoint, public, queries mongo user data, keeps it anon. Not required for this checkpoint but I thought it would be cool.
9. updated seed with some hard coded demo users, hashed pw, onwer added to recipe and plan, extra entries for popular to have some rankings.
10. frontend auth: auth context, usermenu, nextpath, login and register forms and pages, updating app so its wrapped in authprovider, usermenu and popular recipes added to nav, proxy sending logged out visitors to login page when trying to access user only endpoints
11. Private pages: updated recipes and meals so that users only see their own data, and can edit and delete them. fixed some of the frontend from previous commits, and added in edit to mealplans, since when I created it it was not on par with recipes.

Vivian Onyejiaka: 
Item 1: Enhanced authentication validation by enforcing minimum password length and bcrypt's 72-byte password limit during login.
Item 1: Improved password security by adding select: false to the passwordHash field in the User model.
Items 1 and 2: Updated the authentication controller to explicitly retrieve password hashes only when required for login verification.
Items 3 and 6: Enhanced session validation in the Next.js proxy function to verify active authentication sessions before granting access to protected pages.

M6.

Christopher Pacitti:
API on Render:
-api/health checks database, server shuts down cleanly when render sends sigterm.
-api package.json keeps node to version 24.x
-render.yaml for render blueprint created

Database on Atlas:
sample data is loaded with three test accounts through seed:
ava@example.com / mealplan-demo-ava, sam@example.com / mealplan-demo-sam or mia@example.com / mealplan-demo-mia
My db is live at:
https://group6-mealplanner-api.onrender.com

Web on Vercel:
next.config.mjs rewritten to account for api_url variable missing, updated external categories pages to use this env variable instead of localhost.
modified proxy.js to allow pages to load when api is unreachable.
Site is live at:
https://group6-mealplanner.vercel.app/mealplans

Combined groups videos and posted to yt:
https://youtu.be/Om7DYS8QxSI

Vivian Onyejiaka 

Implemented the frontend recipe search and filtering interface, integrating the existing backend API.
Enabled recipe searches by title and ingredient, as well as filtering by category.
Implemented sorting by recipe name, category, creation date and last updated date, with ascending and descending options.
Implemented pagination with configurable page sizes, previous and next navigation, and recipe result counts.
Added URL-based query parameters to preserve filtering and sorting selections during navigation.
Added input validation, default parameter handling, empty-result messages and filter reset functionality.
Redesigned the MealPlanner interface using a 1960s-inspired kitchen theme, including pink gingham backgrounds, vintage typography, pastel colours and cookbook-inspired styling.
Developed reusable SVG kitchen illustrations and decorative layout components.
Improved mobile responsiveness through CSS media queries, flexible layouts, responsive navigation and accessible form controls.
Committed frontend improvements to GitHub and participated in testing the deployed Vercel application.