# Vue After-School Frontend

Vue 2.7.8 frontend for the CST3144 after-school coursework.

## Live links

- Vue GitHub repository: https://github.com/DavidCosi/cst3144-after-school-vue
- GitHub Pages app: https://davidcosi.github.io/cst3144-after-school-vue/
- Express GitHub repository: https://github.com/DavidCosi/cst3144-after-school-express
- Render API: https://m00979561-after-school.onrender.com
- Render lessons route: https://m00979561-after-school.onrender.com/lessons

## Run locally

1. Start the Express API on port 3000.
2. In this folder, run `python3 -m http.server 8080`.
3. Open `http://localhost:8080`.

The Vue app uses `API_BASE_URL = 'http://localhost:3000'` locally. It is changed to the Render HTTPS URL for GitHub Pages.

## Features

- Vue instance using `new Vue({ el: '#app', data, computed, mounted, methods })`.
- Ten lessons displayed with `v-for`.
- Search through `GET /search`.
- Filter by teacher.
- Sort class name, location, price, spaces or start date in ascending or descending order.
- Add lessons to the cart and remove them again.
- Cart count and total calculate in Vue computed properties.
- Checkout validates letters-only name and digits-only phone fields.
- `POST /orders` saves the booking.
- `PUT /lessons/:id` updates the lesson's remaining places after checkout.
- Browser `fetch()` is used for API requests.
- `localStorage` preserves cart items in the browser.

## Deployment

GitHub Pages deploys this repository from the `main` branch and repository root. The public frontend calls the Render API through HTTPS.
