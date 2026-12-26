# Shree Khodiyar Kathiyawadi Dhaba — Digital QR Menu Website

A fast, mobile-first, static digital QR menu website built with **HTML5, CSS3, Vanilla JavaScript (ES6+), JSON, and LocalStorage** — zero frameworks, zero backend, and ready to host on **GitHub Pages, Netlify, or Vercel**.

Pre-configured with verified Google Maps data for **Shree Khodiyar Kathiyawadi Dhaba Modasa** (`શ્રી ખોડિયાર કાઠિયાવાડી ઢાબા મોડાસા`):
- **Address**: GF - 1 to 20, Vande Matram Complex, Near Devraj Temple, Bajkot, Shamlaji Bypass Road, Modasa, Gujarat 383315
- **Hours**: Mon – Sun, 11:00 AM – 11:00 PM
- **Phone**: +91 63589 89090
- **Rating**: 4.2 / 5 (742 Google reviews)
- **Google Maps / Reviews Link**: https://maps.app.goo.gl/xqRJkVhDgFZ98up79

> **Note**: Menu prices and dish photographs are curated starter items for the Modasa branch. You can edit any price, photo, Instagram handle, or review at any time via `admin.html` or directly inside `data/restaurant.json`.

---

## Project Structure

```text
restaurant-qr-menu/
├── index.html          # Public single-page mobile-first QR menu
├── admin.html          # Owner management dashboard
├── css/
│   ├── style.css       # Public theme, hero, menu & modal styles
│   └── admin.css       # Owner dashboard styles
├── js/
│   ├── app.js          # App bootstrap, theme tokens & SPA view switcher
│   ├── menu.js         # Menu filters, search, offers & swipeable detail modal
│   ├── reviews.js      # Accessible infinite review carousel
│   └── admin.js        # LocalStorage editor, JSON import/export & live preview
├── data/
│   └── restaurant.json # Single source of truth for restaurant & menu data
├── assets/
│   ├── images/         # Optimized WebP food & hero photography
│   ├── logo/           # Custom SVG brand logo
│   └── icons/          # Optional custom icon folder
└── README.md
```

---

## How to Customize

### 1. Edit via Owner Dashboard (`admin.html`)
Open `admin.html` in your browser (via a local server such as VS Code Live Server or `python3 -m http.server`). You can update:
- **Branding**: Name, Gujarati subtitle, tagline, hero image, logo, address, phone, opening hours, colour palette, button labels, Instagram / Google Reviews / Google Maps URLs.
- **Categories**: Add, rename, delete, reorder, or highlight categories (e.g. `Offers`).
- **Menu Items**: Add, edit, delete, reorder dishes, toggle veg/non-veg & sold-out status, manage multiple image paths, portion size, ingredients, allergens, accompaniments, and special offers (with optional start/end dates).
- **Reviews**: Add genuine customer reviews, mark featured cards, reorder, delete, and adjust carousel scroll speed.

### 2. Publishing Updates to All Customer Devices (Important!)
Because this website is 100% static (no backend database), changes made in `admin.html` are saved in your browser's **LocalStorage** on your device only for instant preview.

To publish changes to **every customer scanning the QR code**:
1. Click **Export restaurant.json** in `admin.html`.
2. Replace `data/restaurant.json` in your project folder with the downloaded file.
3. Commit/push to GitHub Pages, or re-upload to Netlify / Vercel.

### 3. Replacing Photos
Drop optimized `.webp` (recommended, ~60–180 KB) or `.jpg` images into `assets/images/` and reference them in `admin.html` or `data/restaurant.json` (for example: `assets/images/my-dish.webp`).

### 4. Configuring Links
Update these in **Branding** inside `admin.html` (or in `data/restaurant.json` under `restaurant.links`):
- `instagram`: Replace the default placeholder URL with your official Instagram profile URL.
- `googleReviews`: Your official Google review link.
- `googleMaps`: Your exact Google Maps share/directions link (`https://maps.app.goo.gl/xqRJkVhDgFZ98up79`).

---

## How to Deploy (Free Static Hosting)

### Option A: Netlify Drop (Fastest)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `restaurant-qr-menu` folder.
3. Copy your live HTTPS URL.

### Option B: GitHub Pages
1. Create a new GitHub repository and upload all files inside `restaurant-qr-menu/`.
2. Go to **Settings → Pages → Source: Deploy from branch (`main` / root)**.
3. Your menu will be live at `https://<username>.github.io/<repo-name>/`.

### Option C: Vercel
1. Import your GitHub repository in Vercel and deploy as a static site (no build command needed).

---

## Generating Your Table QR Code
1. Copy your live deployed URL (e.g., `https://khodiyardhabamodasa.netlify.app/`).
2. Use any free static QR generator (such as `qr-code-generator.com`, Canva, or Python `qrcode`) to generate a **high-resolution SVG or PNG QR code**.
3. Print at least **4 cm × 4 cm** with strong dark-on-light contrast and test scanning on both Android and iPhone cameras before placing on tables.

---

## Reusing for Another Restaurant
You never need to touch `index.html`, `css/style.css`, or `js/*.js` to reuse this site for another restaurant. Simply edit `data/restaurant.json` (or use `admin.html` → Export JSON) and swap the images in `assets/images/` and `assets/logo/`.
