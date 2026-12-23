# Building LMLP Tourism with Codex

## Setup
1. Install Node.js, PHP, Composer, MySQL and Git.
2. Make a folder `lmlp-booking` and run `git init` in it.
3. Unzip `lmlp-next.zip` and rename it to `frontend`.
4. Run `git clone https://github.com/bunyim-kong/LMLP-Tourism.git legacy`, then add `legacy/` to `.gitignore`.
5. Put `AGENTS.md` in the root folder.
6. Create an empty MySQL database called `lmlp`.

Run the prompts in order. After each one, test it yourself, then commit.

## 1. Backend setup
> Read AGENTS.md. Create a Laravel project in backend/ using MySQL database `lmlp`. Run `php artisan install:api`, set up Sanctum SPA login and CORS for http://localhost:3000. Create all migrations, models and relationships. Add a seeder for one admin (email and password from .env).

**Check:** `php artisan migrate --seed` works.

## 2. Real content
> Read the HTML files in legacy/. Write seeders for provinces, places, hotels and hero slides using their text and images. Copy images into storage. Add one sample room per hotel and list everything that was guessed or missing.

**Check:** review the data in MySQL, especially prices.

## 3. Public API and login
> Build register, login, logout and me. Build read endpoints for provinces, places, hotels (filter by province and price) and hero slides, using Resources.

## 4. Booking API
> Build BookingService and the user BookingController: create, list mine, cancel. Follow the booking rules. Test overlapping dates, the last available room, past dates and access to another user's booking.

**Check:** `php artisan test` passes.

## 5. Admin API
> Build the admin middleware and the controllers in Controllers/Admin: CRUD for provinces, places, hotels, rooms and hero slides with image upload; list and update bookings; dashboard counts. Test that a normal user gets 403.

## 6. User pages
> Connect the home page to the API through src/lib/api.js. Add dynamic pages for provinces, places and hotels, plus contact and about. Match legacy/.

Then run:

> Go through every component in src/components and src/data. Replace all hardcoded content with API data as listed under "Dynamic content" in AGENTS.md, including migrations, seeders and admin endpoints for faqs, partners and site_contents. Keep the markup, class names and animations unchanged.

**Check:** compare side by side with the old site. Change something in the database and refresh to see it update.

## 7. Login and booking pages
> Add register, login, booking form on the hotel page, and My Bookings. Show the booking code and "Pay at the hotel". Handle loading, errors and sold-out rooms.

## 8. Admin pages
> Build the admin area: dashboard, bookings (newest first, filter by status, check in, mark paid, cancel) and forms for hero slides, provinces, places, hotels, rooms, FAQs, partners and site text. Redirect non-admins.

## 9. Khmer/English
> Add the language switch from AGENTS.md and move all UI text into src/i18n. Keep Khmer as default.

**Check:** you will need to review or write the English content.

## 10. Finish
> Add mobile styles, compress images, review permissions and write a README with setup steps.

## Running it
- Backend: `php artisan storage:link` once, then `php artisan serve`
- Frontend: `npm run dev`
- Use `localhost` for both, not `127.0.0.1`, or the login cookie may fail.
- When deploying, put both on the same main domain (example.com and api.example.com).

## When something breaks
> Here is what I did, what I expected and the full error: ... Find the cause first, explain it, then fix only that.
