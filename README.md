# LMLP Tourism

Cambodia tourism and pay-at-hotel reservations. The Next.js frontend loads content through Laravel with Sanctum cookie sessions. Khmer is the default language. Missing English values use Khmer.

## Local startup

Use PHP 8.3 or later with PDO MySQL and SQLite, Composer, MySQL, Node.js 22 or later and npm. Keep the legacy HTML and assets in `legacy/` for the initial import. See the [backend setup and price review](backend/README.md) for new installations.

For an existing installation keep `backend/.env` and its application key. Check the MySQL database name and credentials there. The example uses `lmlp`. Create that database only if setting up a new installation. The administrator seed needs `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Use the same hostname in both browser URLs.

Run from the project root in one terminal.

```bash
cd backend
composer install
php artisan config:clear
php artisan migrate --seed
php artisan migrate:status
test -L public/storage || php artisan storage:link
PHP_INI_SCAN_DIR=":$PWD/dev" php artisan serve
```

The last command includes the 4 MB upload limit on Linux. For other environments configure PHP with at least 4 MB per file and 8 MB per request. On a fresh checkout ensure `public/storage` points to this checkout's `storage/app/public`.

In a second terminal run the frontend. Next.js needs Google Fonts access to download Kantumruy Pro during compilation.

```bash
cd frontend
test -f .env.local || cp .env.example .env.local
npm ci
npm run build
npm run dev
```

Open [the site](http://localhost:3000) and [the API payload](http://localhost:8000/api/content). Use `NEXT_PUBLIC_API_URL=http://localhost:8000`, `SANCTUM_STATEFUL_DOMAINS=localhost:3000`, `SESSION_DRIVER=database` and `SESSION_DOMAIN=null`. The frontend sends credentials and retrieves a CSRF cookie before writes. Only `frontend/src/lib/api.js` sends API requests.

## Content management

Sign in with the seeded admin and open [the dashboard](http://localhost:3000/admin). Use lowercase Latin letters, digits and hyphens in slugs. Add a province before assigning a place or hotel. Add an active room to enable booking. The sample inventory and rates need review before accepting real reservations. Hotels and rooms with booking history deactivate on deletion. Contact form submissions appear in the private Messages inbox.

Site text uses editable keys. Search for `intro`, `footer`, `phone`, `email`, `address`, `logo` or `ornament`. To add a plan card create `plan.9.title`, `plan.9.text`, `plan.9.detail` and `plan.9.image` using an unused number. Image uploads set the Khmer value to the stored file path. The About page uses `about.*`, `team.*`, `skill.*` and `experience.*`. The `stats.*` entries are legacy display figures. The three `.order` entries accept space-separated slugs to prioritize eligible homepage cards. Recommendations sort by rating first.

## Verification

Run `cd backend && php artisan test` for isolated SQLite tests. Use a separate MySQL development database to check migrations, concurrency and the UI. Do not run destructive test migrations against production data.

1. Connect to the database configured in `backend/.env`. For example, use `mysql -u YOUR_USER -p tourist_db` if the configured database is `tourist_db`. Run the queries below after seeding and again after changing records in admin.
2. Open a private browser window. Check the homepage, menu, catalogs, details, plan, about, contact, registration, login and bookings at 375, 768, 1280 and 1920 pixels. Check DevTools for errors, horizontal overflow, failed images and invalid links. Change language and reload.
3. Register a customer, book a room and compare the code, dates, guests, total and unpaid status with the SQL results. Try overlapping dates in another session for the last available room. Check cancellation and guest isolation.
4. In the admin browser, filter bookings, check in, mark paid and complete. Try deleting the booked room and hotel and confirm they remain inactive. Create, edit and delete sample records in each editor, upload images, refresh the public pages and confirm regular users cannot access admin APIs.
5. Repeat `php artisan db:seed` and confirm edits and deletions remain intact.

```sql
SELECT DATABASE();
SELECT COUNT(*) FROM provinces;
SELECT COUNT(*) FROM places;
SELECT is_active, COUNT(*) FROM hotels GROUP BY is_active;
SELECT hotel_id, name_km, price_usd, quantity, is_active FROM rooms ORDER BY id DESC LIMIT 10;
SELECT code, room_id, check_in, check_out, guests, total_usd, status, payment_status
FROM bookings ORDER BY id DESC LIMIT 10;
SELECT * FROM seed_history;
```
