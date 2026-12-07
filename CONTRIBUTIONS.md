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

M3.
Christopher Pacitti 
did main vid of explaning what is in are M2

M4.
Jhemuel Panit:
set up mongoDB and merged to main 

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

