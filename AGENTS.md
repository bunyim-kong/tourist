# LMLP Tourism

Hotel booking and tourism website for Cambodia. Users browse provinces, places and hotels, and book a room.
Payment happens at the hotel. There is no online payment.

## Layout
- `frontend/`: Next.js (App Router, JavaScript), React, plain CSS
- `backend/`: Laravel REST API, MySQL, Sanctum (cookie-based SPA login)
- `legacy/`: the old HTML/CSS site. Read-only reference for design and content.

## Frontend structure
```
src/app/(user)/     user pages
src/app/admin/      admin pages
src/components/     layout/, home/, hotel/, booking/, admin/, ui/
src/lib/api.js      the only place that calls the API
src/i18n/           km.js, en.js, LanguageProvider.jsx
src/styles/         main.css, root.css, base.css, components/, pages/
```

## Backend structure
```
app/Http/Controllers/          public and logged-in user controllers
app/Http/Controllers/Admin/    admin-only controllers
app/Http/Requests/             validation (Admin/ subfolder for admin)
app/Http/Resources/            JSON responses
app/Http/Middleware/EnsureAdmin.php
app/Models/
app/Services/BookingService.php
routes/api.php
```
User controllers: Auth, Province, Place, Hotel, HeroSlide, Booking.
Admin controllers: Dashboard, Province, Place, Hotel, Room, HeroSlide, Booking.
Never put admin actions in a user controller.

## Database
- users: name, email, phone, password, role (user|admin)
- provinces: slug, name_km, name_en, description_km, description_en, image
- places: province_id, slug, name_km, name_en, description_km, description_en, image, is_popular, rating
- hotels: province_id, slug, name_km, name_en, description_km, description_en, image, discount_percent, is_active
- hotel_images: hotel_id, path, sort_order
- rooms: hotel_id, name_km, name_en, price_usd, quantity, max_guests
- hero_slides: image, province_id, title_km, title_en, text_km, text_en, link, sort_order, is_active
- bookings: code, user_id, room_id, check_in, check_out, guests, total_usd, status, payment_status, note

- faqs: question_km, question_en, answer_km, answer_en, sort_order
- partners: name, image, sort_order
- site_contents: key, value_km, value_en (intro, plan cards, footer text and contacts)

## Dynamic content
- Every text, image, card and list on the user pages comes from the API and is editable in admin. No hardcoded content in components.
- Home page sources: hero = hero_slides; popular = places with is_popular; recommended = places by rating;
  discounts = hotels with discount_percent > 0; FAQ = faqs; partners = partners; intro, plan, footer = site_contents;
  stats = counts from the database, or site_contents where nothing can be counted.
- The province menu comes from the provinces table.
- Admin also has Faq, Partner and SiteContent controllers in Controllers/Admin, and public read controllers for them.
- Layouts must work with any number of items, including none.

## Booking rules
- Login is required to book.
- A new booking has status `booked` and payment_status `unpaid`, and appears in the admin list.
- status: booked -> checked_in -> completed, or booked -> cancelled.
- Admin marks it `paid` when the guest pays at the hotel.
- check_in is today or later (Asia/Phnom_Penh); check_out is after check_in.
- A room is available if active bookings overlapping the dates are fewer than rooms.quantity.
  Overlap: existing.check_in < new.check_out AND existing.check_out > new.check_in.
- Check availability and insert inside one DB transaction with lockForUpdate on the room row.
- The server calculates total_usd (nights x price, minus discount). Never trust a price from the client.

## Design
- Match `legacy/` exactly: same photos, colors, fonts, layout and animations.
- Reuse the existing class names and CSS files. Do not add Tailwind or a UI library.
- Add responsive rules without changing the desktop look.

## Language
- Khmer is the default, with an English switch in the navbar. Save the choice in a cookie.
- UI text comes from src/i18n. Database content uses the _km and _en columns, falling back to Khmer.

## Rules
- Admin routes use `auth:sanctum` plus the admin middleware. Users only see and cancel their own bookings.
- Registration never accepts a role field.
- Image uploads: jpg, png or webp, max 4 MB, saved on the public disk.
- Secrets stay in .env files, which are never committed.
- Do one step at a time. Write tests for booking and permissions, run them, then report what changed.
