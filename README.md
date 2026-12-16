# AtelieR | Y2K Fashion Store

A multi-page, fully responsive **Y2K-inspired fashion e-commerce front end** built with semantic HTML5, CSS3 and vanilla JavaScript. There are no frameworks and no build step.

> This is a portfolio project. Checkout, the contact form and the newsletter are front-end demos: no orders are placed and no emails are sent.

Link: https://rochb005.github.io/AtelieR/

## Pages
| Page | What's on it |
|---|---|
| **Home** (`index.html`) | Video hero, scrolling marquee, new releases carousel, shop-by-category tiles, lookbook gallery, brand teaser and newsletter sign-up |
| **Shop** (`shop.html`) | Filterable and sortable product grid, cart drawer and checkout |
| **Concept** (`concept.html`) | Video header, plus five Y2K aesthetics (Cyber Chrome, Bubblegum Pop, Street Skater, Boho Sunset, Alt & Emo), each with its own photo carousel |
| **About** (`about.html`) | Brand story, values and a call to action |
| **Contact** (`contact.html`) | Validated contact form and a quick-answers FAQ |

## Features

### Shopping
- **Multi-attribute filtering** by category, size, colour and maximum price, with live search and sorting
- **Shopping cart** saved in `localStorage`, so it survives reloads and works across every page
- **Real-time totals:** subtotal, shipping (free over AED 300, otherwise AED 25), 5% VAT and grand total
- **Per-item options:** choose a size and colour on each card
- **Y2K-style order confirmation:** a retro system-window popup, built on the native `<dialog>` element, appears after checkout
- **Deep links:** `shop.html?category=Tops` opens a pre-filtered shop, and `shop.html#cart` opens the cart drawer

### Design and interaction
- Custom Y2K theme in purple, black and white, with glossy buttons, chrome-gradient text and floating stickers
- Custom logo font (ChromeKid) with a two-colour wordmark
- Video hero backgrounds with a play/pause control, paused automatically for visitors who prefer reduced motion
- Auto-scrolling marquee, scroll-reveal animations, hover effects and a sticky header that gains a shadow on scroll
- Swipeable, scroll-snap photo carousels with previous/next buttons and a position counter
- Tabbed content with a different accent colour for each aesthetic

### Quality
- **Responsive** layouts for desktop, tablet and phone, with a mobile hamburger menu
- **Accessible:** skip links, semantic landmarks, ARIA tabs/carousel/dialog patterns, keyboard support (arrow keys on tabs, Esc to close popups), visible focus styles, and `prefers-reduced-motion` support
- **Form validation:** inline accessible error messages, a character counter and a honeypot spam trap
- Lazy-loaded images with set dimensions to avoid layout shift

## Tech stack
- HTML5, CSS3 (custom properties, Grid, Flexbox, scroll-snap, `backdrop-filter`)
- Vanilla JavaScript (ES6+), with no libraries
- Google Fonts: Unbounded and DM Sans

## Project structure
```
atelieR/
├── index.html
├── shop.html
├── concept.html
├── about.html
├── contact.html
├── css/
│   ├── style.css
│   └── fonts/            # logo font
├── js/
│   ├── main.js           # shared: mobile menu, scroll reveal, cart badge, newsletter
│   ├── app.js            # shop: products, filters, cart, checkout popup
│   ├── concept.js        # tabs, carousels, video control
│   └── contact.js        # form validation
├── images                # photoshoot images for the five aesthetics
├── videos/
```

All links use relative paths, so the site works under a repository subpath.

## How it works
- **Products** are defined in the `PRODUCTS` array in `js/app.js`. To add one, add an object with `name`, `category`, `price`, `sizes`, `colors` and `image`.
- **Cart state** is stored in `localStorage`, and the cart badge on other pages reads the same data.
- **Totals** are calculated in `calcTotals()` using the constants at the top of `js/app.js` (free-shipping threshold, shipping fee and VAT rate).
- **Theme colours** are CSS variables in the `:root` block of `css/style.css`, so changing a colour there updates the whole site.

## Known limitations
- No backend: checkout, the contact form and the newsletter are demos and store nothing.
- Each product has one photo, so the cart shows the same image whatever colour is selected.
- Product data is hard-coded rather than loaded from an API.

## Ideas for next steps
- Load products from a JSON file or API
- Product detail pages
- A real checkout and form backend
- One photo per colour variant
- Wishlist and a "recently viewed" strip

## Credits and licences
- Fonts: [Unbounded](https://fonts.google.com/specimen/Unbounded) and [DM Sans](https://fonts.google.com/specimen/DM+Sans) (SIL Open Font License). ChromeKid:(https://www.1001fonts.com/chrome-kid-font.html)
- Photos and videos: All pictures have been taken from pinterest which are available for public use. 
video 1: (https://youtu.be/aQWZiRHaD9E?si=RQXDPIAKT3SJoTnx) - This is a reupload by a third party.
video 2: (https://youtu.be/aQWZiRHaD9E?si=RQXDPIAKT3SJoTnx)
**AtelieR is a fictional brand created for this portfolio project.**

## Author
**Rochelle Bruno** | IT graduate focused on web development and cybersecurity
[GitHub](https://github.com/rochb005)
[Portfolio](https://portfolio-rochelle.vercel.app/index.html)
