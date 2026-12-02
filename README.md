# Vue app

This is the Vue 3 front end for the CST3144 after-school booking coursework. It follows the class examples for Vue `data`, `methods`, `computed`, `v-for`, `v-on:click`, `v-bind:disabled`, `v-model`, and browser `fetch()`. The entire front end is in one `index.html` page; the cart and checkout view toggles in place when the cart button is clicked. A small `localStorage` helper keeps cart items when switching views.

## Run locally

Start the Express API in one terminal. In a second terminal, from this folder, run `python3 -m http.server 8080`, then visit `http://localhost:8080`. Before publishing, update `API_BASE_URL` near the top of `src/app.js` to the Render API address.

## GitHub Pages

The page is a static site, so publish the contents of this folder from the repository's `main` branch and root folder in the repository's Pages settings. The included `.nojekyll` file prevents Jekyll processing.

The lesson view searches courses through `GET /search`, filters by teacher, and sorts class name, location, price, places, or start date in either direction. Course cards show the schedule and add places directly to the cart. The header links navigate to the classes and the About Us section. The ten sample courses start in January or February 2027, each with a non-overlapping weekly slot after 2 p.m. for eight weeks. The About Us learner figure is an example; tutor credentials are not verified.

Add a course directly to the cart; repeated clicks add places. The displayed availability subtracts the current browser cart immediately and restores it when an item is removed. Places are reserved globally only on checkout. `POST /orders` updates course stock atomically; after success, `PUT /lessons/:id` syncs the current stock into the lesson record. The confirmation shows the course, start date, time, booking reference, and total. Old date-based carts remain stored separately and are not converted automatically.

Courses cost between £300 and £500. Apple Pay and Visa buttons are visual demo controls only; they do not process payments or collect card numbers. Do not enter real payment details.
