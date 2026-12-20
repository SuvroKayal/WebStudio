<div align="center">

# WebStudio

**A modern frontend website design showcase platform for exploring unique, complete business website concepts.**

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Framer Motion](https://img.shields.io/badge/Framer%20Motion-11.11.17-0055FF?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Lucide Icons](https://img.shields.io/badge/Lucide%20React-0.468.0-F56565?style=flat-square)](https://lucide.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[Explore Repository](https://github.com/suryakunti-project/Frontend) · [Report an Issue](https://github.com/suryakunti-project/Frontend/issues) · [Developer](#-developer)

</div>

---

## 📖 About WebStudio

**WebStudio** is a frontend portfolio and website design agency showcase built with **React 18** and **Vite 6**. Rather than displaying static image galleries, WebStudio lets visitors browse realistic desktop browser mockups of complete business websites and open each concept inside an interactive, multi-page presentation viewer.

The homepage introduces **20 business website categories**, with **5 flagship categories** fully implemented as dedicated interactive showcases — totaling **50 unique website concepts**, **496 designed pages**, and **270 photo-led catalog items** (menus, bakery products, rooms, and dishes) priced in Indian Rupees (`₹` INR).

| Metric | Count |
| :--- | ---: |
| Homepage Category Cards | 20 |
| Fully Implemented Showcase Categories | 5 |
| Complete Business Website Concepts | 50 (10 per category) |
| Designed Pages Across Live Categories | 496 |
| Menu Items, Products & Room Entries | 270 |

> **Note:** All interactive workflows (shopping carts, coupons, checkout, order tracking, room bookings, table reservations, cake enquiries, and contact forms) are **frontend-only demonstrations** powered by React state. No backend server or real payment processing is included.

---

## 🗂️ Website Categories

The 5 implemented showcase routes are accessible directly from the homepage category grid:

| Category | Route | Websites | Pages | Highlights |
| :--- | :--- | :---: | :---: | :--- |
| ☕ **Cafe** | `/cafe` | 10 | 85 | 10 distinct cafe identities (`NOIR & GOLD`, `BLOCK / 09`, `THE COPPER KETTLE`, `FORM / COFFEE`, `FERN & FIG`, `MIMI’S OVEN`, `VELOUR & CRÈME`, `DAYBREAK ROASTERS`, `GOOD MEASURE`, `NORTHLINE`), 80 unique gallery photos, 60 menu items, coffee/beverage customization, and fullscreen photo lightbox. |
| 🍽️ **Restaurant** | `/restaurant` | 10 | 100 | 10 culinary website designs (`AURELLE`, `BHORER BHOJ`, `TERRA INDIAN KITCHEN`, `OLIVE & HEARTH`, `ALTURA ROOFTOP`, `CASA VERDE`, `NAMI HOUSE`, `TIDE & SALT`, `THE JUNIPER BISTRO`, `MERIDIAN KITCHEN`), 60 gallery photos, 60 photo-led dishes, live search, spice levels, custom thali & pizza builders, sushi customization, and reservations/event enquiries. |
| 🥐 **Bakery** | `/bakery` | 10 | 91 | 10 bakery concepts (`HEARTH & CRUMB`, `MAISON ÉCLAIR`, `DOUGH / STUDIO`, `OLD MILL BAKERY`, `ATELIER TIER`, `LE FOURNIL`, `CACAO NOIR`, `WHOLE GRAIN CO.`, `SHOKUPAN LAB`, `OVEN & POUR`), 60 gallery photos, 60 products with photography, cart & pickup ordering demos, and custom cake enquiry flows. |
| 🏨 **Hotel & Resort** | `/hotel` | 10 | 120 | 10 destination-focused hospitality websites (`THE GRAND VERE`, `CORAL COVE`, `PINECREST LODGE`, `HOUSE OF KALA`, `ARANYA ECO`, `PRANA SANCTUARY`, `SURYA MAHAL`, `APEX EXECUTIVE`, `SUNSHINE BAY`, `ESTATE SOLIS`), 60 gallery photos, 30 room types with INR nightly pricing, **10 destinations**, **30 scenic viewpoints**, **40 nearby tourist attractions**, and an interactive schematic destination map. |
| 🛵 **Food Delivery** | `/food-delivery` | 10 | 100 | 10 commercial delivery businesses (`NOURISH TABLE`, `TABLEHOP`, `NIGHTOWL KITCHENS`, `ROOT & RISE`, `FORNO CLUB`, `STACKD`, `DAWAT EXPRESS`, `SUGARLINE`, `MISO & MORE`, `GOODDAY MARKET`), 6 distinct hero compositions, 60 unique dish photos, restaurant directory, nutrition macros, pizza/burger customizers, Thali builder, cake enquiry, cart, demo coupons, checkout confirmation, and 5-step order tracking. |

> **Roadmap categories on homepage:** The homepage displays 15 additional category cards (Food Shop, Fashion Store, Jewellery Store, Electronics Store, Furniture Store, Real Estate, Interior Design, Digital Agency, Automobile, Construction, Service Company, School & College, Coaching Institute, Photography, and Personal Portfolio) that currently link to the Featured Designs section (`#work`).

---

## ✨ Key Features

- **Desktop Browser Mockup Galleries** — Every showcase card renders a realistic miniature website homepage inside a browser frame (window dots, URL bar, navigation, hero layout, menu/product previews, and page count pill) rather than a standalone photo.
- **Full-Width Multi-Page Website Viewer** — Clicking any concept opens an interactive presentation modal with:
  - Previous / Next page navigation and thumbnail strip
  - Page counter (e.g., `1 / 10`)
  - Zoom in / Zoom out / Reset zoom controls
  - Fullscreen toggle and keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`)
  - Collapsible mobile navigation preview inside simulated websites
  - Scroll position preservation when returning to the category gallery
- **Reusable Fullscreen Photo Lightbox** — `CafeLightbox.jsx` provides zoomed image viewing, previous/next navigation, keyboard shortcuts, touch swipe support, thumbnail strip, and fullscreen mode strictly scoped to each concept's gallery.
- **Interactive Frontend Flows (React State)** — Depending on the business concept, websites include:
  - Category filtering, live menu/restaurant search, and spice-level selection
  - Item detail & customization modals (size, crust/patty/toppings/add-ons, quantity)
  - Custom Thali Builder, Custom Pizza options, and Custom Cake Enquiry forms
  - Shopping carts with quantity controls, item removal, subtotal, delivery fee calculation (`₹39` or free over `₹499`), and demo coupon codes
  - Checkout confirmation with demo order IDs and interactive 5-step order tracking
  - Table reservations, room booking enquiries, and contact forms with demo confirmations
- **Interactive Destination Map (Hotel & Resort)** — `DestinationMap.jsx` plots each property alongside nearby viewpoints and attractions with category filters, selectable map markers, detail panels, and lightbox image preview (clearly labeled as illustrative schematic maps).
- **Consistent Indian Currency (`₹` INR)** — Shared `formatINR` utility in `src/utils/currency.js` powered by `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` with numeric prices stored in data and state.
- **Resilient Image Handling** — High-resolution Unsplash photography with `handleCafeImageError` SVG fallback handling so broken or slow images degrade gracefully.
- **Smooth Motion & Typography** — Scroll reveals and UI transitions powered by Framer Motion, paired with Google Fonts loaded in `index.html` (`Cormorant Garamond`, `DM Sans`, `Fraunces`, `IBM Plex Mono`, `Lora`, `Outfit`, `Playfair Display`, `Plus Jakarta Sans`, `Space Grotesk`).
- **Responsive Design** — Adaptive CSS grids and breakpoints tailored for desktop, tablet, and mobile viewports.

---

## 🛠️ Technologies Used

Identified directly from `package.json` and project source files:

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| [React](https://react.dev/) | `^18.3.1` | Component architecture and interactive state management |
| [React DOM](https://react.dev/) | `^18.3.1` | DOM rendering |
| [Vite](https://vitejs.dev/) | `^6.0.5` | Development server and production bundler |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | `^4.3.4` | React Fast Refresh and JSX transformation |
| [Framer Motion](https://www.framer.com/motion/) | `^11.11.17` | Scroll-triggered reveals, hover interactions, and animations |
| [Lucide React](https://lucide.dev/) | `^0.468.0` | Crisp, consistent UI iconography |
| CSS3 (Custom Properties) | — | Theme palettes, responsive grids, browser mockup frames, and modal styling |
| Google Fonts | — | Distinct editorial, serif, grotesk, and monospace typography per concept |
| `Intl.NumberFormat` | Built-in Web API | Consistent `en-IN` INR (`₹`) currency formatting |

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended for Vite 6)
- `npm` (included with Node.js)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/suryakunti-project/Frontend.git
   ```

2. **Enter the project directory**
   ```bash
   cd Frontend
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open the local URL printed by Vite in your terminal (typically `http://localhost:5173`).

5. **Build for production**
   ```bash
   npm run build
   ```

6. **Preview the production build locally** *(optional)*
   ```bash
   npm run preview
   ```

> **Note:** Routing uses `window.location.pathname` directly in `src/App.jsx` (`/cafe`, `/restaurant`, `/bakery`, `/hotel`, `/food-delivery`). If deploying to a static host, configure a fallback rewrite to `index.html` so direct visits and refreshes on category URLs resolve properly.

---

## 📸 Screenshots & Preview

Actual repository screenshots have not been added yet. Capture and place screenshots in a local folder (for example, `docs/screenshots/`) and link them below:

| View | Preview Placeholder |
| :--- | :--- |
| **WebStudio Homepage** | `_Add screenshot: homepage-desktop.png_` |
| **Cafe Website Showcase** | `_Add screenshot: cafe-showcase.png_` |
| **Restaurant Website Showcase** | `_Add screenshot: restaurant-showcase.png_` |
| **Bakery Website Showcase** | `_Add screenshot: bakery-showcase.png_` |
| **Hotel & Resort + Destination Map** | `_Add screenshot: hotel-destination-map.png_` |
| **Food Delivery Showcase & Checkout** | `_Add screenshot: food-delivery-showcase.png_` |

---

## 📁 Project Structure

```text
Frontend/
├── index.html                          # Entry HTML and Google Fonts imports
├── package.json                        # Scripts and dependencies
├── package-lock.json                   # Locked dependency tree
├── vite.config.js                      # Vite configuration with React plugin
├── .gitignore
└── src/
    ├── main.jsx                        # React root mount
    ├── App.jsx                         # Homepage & pathname routing (/cafe, /restaurant, /bakery, /hotel, /food-delivery)
    ├── App.css                         # Homepage layout and visual styles
    ├── utils/
    │   └── currency.js                 # formatINR() helper for Indian Rupee formatting
    ├── data/
    │   ├── cafeDesigns.js              # 10 cafe concepts, 85 pages, 80 gallery photos, 60 menu items
    │   ├── cafeMedia.js                # Unsplash URL helper & SVG error fallback handler
    │   ├── restaurantPortfolio.js      # 10 restaurant concepts, 100 pages, 60 gallery photos, 60 menu items
    │   ├── restaurantDesigns.js        # Additional restaurant concept data
    │   ├── restaurantMedia.js          # Restaurant media helpers
    │   ├── restaurantPages.js          # Restaurant page metadata
    │   ├── bakeryPortfolio.js          # 10 bakery concepts, 91 pages, 60 gallery photos, 60 products
    │   ├── hotelPortfolio.js           # 10 hotel/resort concepts, 120 pages, 60 gallery photos, 30 rooms
    │   ├── hotelDestinations.js        # 10 destinations, 30 viewpoints, 40 nearby attractions
    │   └── foodDeliveryPortfolio.js    # 10 food delivery concepts, 100 pages, 60 unique dishes
    ├── components/
    │   ├── CafeCategory.jsx            # /cafe showcase page
    │   ├── CafeCategory.css            # /cafe page styles
    │   ├── CafePreview.css             # Additional cafe preview styles
    │   ├── CafeMockupCard.jsx          # Cafe browser mockup card
    │   ├── CafeWebsiteViewer.jsx       # Cafe multi-page presentation viewer
    │   ├── CafeWebsiteModal.jsx        # Additional cafe modal component
    │   ├── CafeLightbox.jsx            # Reusable fullscreen photo lightbox
    │   ├── RestaurantGallery.jsx       # /restaurant showcase page
    │   ├── RestaurantDesignCard.jsx    # Restaurant browser mockup card
    │   ├── RestaurantWebsiteViewer.jsx # Restaurant multi-page presentation viewer
    │   ├── RestaurantConceptLayouts.jsx
    │   ├── RestaurantPagePreview.jsx
    │   ├── RestaurantPreview.jsx
    │   ├── RestaurantWebsite.jsx
    │   ├── BakeryShowcase.jsx          # /bakery showcase page
    │   ├── BakeryDesignCard.jsx        # Bakery browser mockup card
    │   ├── BakeryWebsiteViewer.jsx     # Bakery multi-page presentation viewer
    │   ├── HotelShowcase.jsx           # /hotel showcase page
    │   ├── HotelDesignCard.jsx         # Hotel & Resort browser mockup card
    │   ├── HotelWebsiteViewer.jsx      # Hotel & Resort multi-page presentation viewer
    │   ├── DestinationMap.jsx          # Interactive schematic destination map
    │   ├── FoodDeliveryShowcase.jsx    # /food-delivery showcase page
    │   ├── FoodDeliveryCard.jsx        # Food delivery browser mockup card
    │   └── FoodDeliveryViewer.jsx      # Food delivery multi-page viewer & ordering demo
    └── styles/
        ├── CafeLightbox.css
        ├── CafeMockupCard.css
        ├── CafeThemes.css
        ├── CafeWebsiteViewer.css
        ├── RestaurantGallery.css
        ├── RestaurantMockupCard.css
        ├── RestaurantThemes.css
        ├── RestaurantConceptLayouts.css
        ├── RestaurantPagePreview.css
        ├── RestaurantWebsite.css
        ├── BakeryMockupCard.css
        ├── BakeryShowcase.css
        ├── BakeryThemes.css
        ├── HotelMockupCard.css
        ├── HotelShowcase.css
        ├── HotelThemes.css
        ├── DestinationMap.css
        ├── FoodDeliveryCard.css
        ├── FoodDeliveryShowcase.css
        └── FoodDeliveryThemes.css
```

---

## 🎨 Design Philosophy

WebStudio is designed to feel like a real commercial web design studio portfolio:

- **Unique Brand Identities** — Each of the 50 websites carries its own color palette, typography pairing, navigation structure, hero composition, and content tone instead of recoloring a single template.
- **Realistic Website Structure** — Every concept showcases complete multi-page customer journeys (story, menu/catalog, offers, gallery, reviews, ordering/booking, and contact).
- **Photography Inside Context** — High-resolution, concept-relevant photography is embedded inside authentic UI layouts, cards, and hero sections rather than displayed as isolated galleries.
- **Clear Visual Hierarchy & Restraint** — Focused spacing, readable type scales, balanced image-to-text ratios, and crisp interactive controls keep every layout polished and approachable.
- **Responsive Across Devices** — Desktop browser mockups, multi-page viewer controls, product grids, carts, and navigation menus adapt cleanly to tablet and mobile screens.

---

## 👨‍💻 Developer

**Surya Kunti**  
Project: **WebStudio**  
GitHub Repository: [github.com/suryakunti-project/Frontend](https://github.com/suryakunti-project/Frontend)

---

<div align="center">

Built with **React**, **Vite**, and **Framer Motion** · © 2025 WebStudio

</div>
