# Digital Clock & Timer (PHP + MySQL)

## Setup (XAMPP)
1. Start Apache and MySQL in XAMPP.
2. Import database schema:
   - Open phpMyAdmin: http://localhost/phpmyadmin/
   - Create/Select database `timekeeper` or simply use Import with `schema.sql` in this folder.
3. Configure DB credentials if needed:
   - Edit `api/config.php` (defaults: host 127.0.0.1, db timekeeper, user root, pass empty).
4. Open the app:
   - http://localhost/Madhu%20ooad/

## Endpoints
- GET `api/timers.php` -> list sessions
- POST `api/timers.php` JSON `{ label?: string, durationSeconds: number }`
- DELETE `api/timers.php?id=123`

## Notes
- Frontend in `index.php` with JS at `assets/js/app.js`.
- Styling in `assets/css/style.css`.
