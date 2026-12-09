# Vue frontend

this is the vue 2.7.8 front end for the after-school app.

## links

- github repository: https://github.com/DavidCosi/cst3144-after-school-vue
- live site: https://davidcosi.github.io/cst3144-after-school-vue/
- express repository: https://github.com/DavidCosi/cst3144-after-school-express
- api: https://m00979561-after-school.onrender.com

## run locally

1. start express on port 3000.
2. run `python3 -m http.server 8080` in this folder.
3. open `http://localhost:8080`.

## features

- displays ten lessons with `v-for`.
- searches lessons from the express api.
- filters by teacher.
- sorts by class, location, price or spaces.
- adds and removes cart items.
- checks name and phone values.
- submits orders with `fetch()`.
- saves cart items in the browser.

`API_BASE_URL` in `src/app.js` points to the live Render api.
