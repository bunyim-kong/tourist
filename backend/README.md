# LMLP Tourism API

Laravel 13 serves the public tourism catalog and handles cookie sessions, bookings, contact messages and administrator changes. Payment is collected at the hotel.

## Local setup

Use PHP 8.3 or later with PDO MySQL, Composer and MySQL. Run commands from `backend/`.

1. Run `composer install`.
2. For a new installation, copy `.env.example` to `.env` and run `php artisan key:generate`. Keep an existing `.env` and application key.
3. Create the MySQL database with `CREATE DATABASE IF NOT EXISTS lmlp CHARACTER SET utf8mb4;`. Set the database credentials in `.env`.
4. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. The first seed creates the administrator. Repeating the seed preserves the existing admin password and refuses to promote a customer.
5. Run `php artisan migrate --seed` and, once per installation, `php artisan storage:link`.
6. Run `PHP_INI_SCAN_DIR=":$PWD/dev" php artisan serve` on Linux to support 4 MB uploads. Use `http://localhost:8000` for the API and `http://localhost:3000` for the frontend. Send credentials with requests and obtain the CSRF cookie from `/sanctum/csrf-cookie` before login.

## Tests

Run `php artisan test` with PDO SQLite installed. Tests use an in-memory database. The MySQL migration and seeding check is a separate step.

## Importing tourism content

With the original site in `../legacy/`, `php artisan migrate --seed` imports the catalog, sample rooms, gallery photos, homepage sections, FAQs, partners and site text. If the database was already migrated, run `php artisan db:seed`. To import content without changing the admin account, run `php artisan db:seed --class=TourismSeeder`.

Seed snapshots live in `database/seeders/data/`. The importer copies images to `storage/app/public/legacy/` and records each successful import in `seed_history` to preserve later edits and deletions. Back up public storage alongside MySQL. The app reads current content through the API.

### Review before accepting bookings

[Review all sample prices](hotel-prices.csv). Rates come from province cards, plus the Phnom Penh homepage offers absent from those cards. Each listing has one sample Standard room for two guests with quantity one. Inventory, capacity, room type and availability are assumptions. Rates are unverified. Prices are treated as pre-discount, consistent with the homepage showing $150 reduced to $120. A missing discount means zero.

Of 117 listings, 23 start inactive for review.

- Angkor Leap and G Mekong show $150 on cards but $29 and $45 on their respective detail pages.
- Koh Kong and Preah Vihear share seven hotel cards each, including resorts also listed in Preah Sihanouk. One Beach appears twice on both pages at $50 and $65. The first price is retained. Tube Resort shows $40 there and $50 in Preah Sihanouk.
- Prey Veng repeats four Kratie hotels. Oddar Meanchey repeats Battambang's Sophea Guesthouse with another price.
- Kampong Speu's LBN Asean card uses a Vimeansok photo. Kampong Cham lists Terk Chha Temple as lodging.

### Content gaps and assumptions

- The homepage menu lists 24 destinations including Phnom Penh. Tboung Khmum has no page. English province names and URL slugs were supplied during import. Missing translations remain null. Hero links use /provinces/{slug}.
- Province pages supply the main descriptions and photos. The homepage, popular and entertainment lists supplement them. The 12 popular destinations include the three homepage cards. Seven recommendations have homepage ratings. Other ratings default to zero. Repeated names and obvious spelling variants were merged within each province, including the Templation and Templetion hotel spellings.
- Koh Kong repeats the Preah Sihanouk attraction list. Only the independently listed Koh Kong island was retained there. The nine entertainment cards with unrelated Angkor Wonder Garden copy (place numbers 136–144) have empty descriptions.
- Other repeated descriptions need editorial review, especially Kandal 8 and Battambang 38, Kampong Chhnang 19 and Takeo 106, Kampong Thom 32 and Oddar Meanchey 113, Kampot 48 and 49, and Vakara Hotel Kep and Sokha Beach Resort. Card photos and titles can disagree. The import uses one cover photo per record. Original image formats are preserved.
