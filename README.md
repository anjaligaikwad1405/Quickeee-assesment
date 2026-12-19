# ☕ THE BREW ROOM
### Your day deserves a better brew.

THE BREW ROOM is a premium coffee and tea e-commerce experience designed around the little rituals that make everyday life better.

From discovering carefully curated coffee blends and teas to selecting product quantities, applying offers and completing checkout, the application delivers an end-to-end shopping experience through a warm, elegant and responsive interface.

The project focuses on combining thoughtful UI/UX design with practical frontend engineering concepts, including shared state management, product variants, dynamic pricing, coupon validation, persistent cart data and simulated payment processing.

---

## Live Demo

<p align="center">
  <a href="https://quickeee-assesment.vercel.app/">
    <strong>☕ Explore THE BREW ROOM</strong>
  </a>
</p>

| Resource | Link |
|---|---|
| Live Application | https://quickeee-assesment.vercel.app/ |
| GitHub Repository | Add repository URL |
| Demo Video | Add screen recording link |

---

## Table of Contents

- [Project Overview](#project-overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Application Flow](#application-flow)
- [Technology Stack](#technology-stack)
- [Design Philosophy](#design-philosophy)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
- [Key Engineering Decisions](#key-engineering-decisions)
- [Payment Disclaimer](#payment-disclaimer)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Project Overview

THE BREW ROOM brings together a curated collection of coffee and tea products in a boutique café-inspired shopping environment.

The application consists of six interconnected screens:

| Screen | Description |
|---|---|
| Homepage | Introduces the brand and shopping experience. |
| Product Listing | Displays coffee and tea products with filtering, sorting and product stories. |
| Shopping Bag | Manages selected products, quantities, variants and pricing. |
| Coupons & Offers | Provides discount offers with eligibility validation and savings calculations. |
| Checkout | Collects delivery information and offers simulated payment methods. |
| Order Success | Displays order confirmation and a summary of the completed purchase. |

The application uses mock product and transaction data and is designed as a frontend-focused shopping demonstration.

---

## Screenshots

Screenshots of the application will be added here.

| Screen | Screenshot |
|---|---|
| Homepage | `docs/screenshots/homepage.png` |
| Product Listing | `docs/screenshots/product-listing.png` |
| Shopping Bag | `docs/screenshots/shopping-bag.png` |
| Coupons & Offers | `docs/screenshots/coupons.png` |
| Checkout | `docs/screenshots/checkout.png` |
| Order Success | `docs/screenshots/order-success.png` |

To complete this section, add the corresponding screenshots to the `docs/screenshots/` directory.

---

## Features

### 1. Homepage

- Minimal, café-inspired landing page.
- Brand introduction and visual storytelling.
- Responsive navigation.
- Direct navigation into the shopping experience.

### 2. Product Listing

Explore a curated collection of coffee and tea products across three categories.

**Flavoured Coffee**
- French Vanilla Coffee
- Hazelnut Coffee
- Caramel Coffee
- Mocha Coffee

**Coffee Beans**
- Arabica Medium Roast
- Dark Roast Coffee Beans

**Tea Collection**
- Kashmiri Kahwa
- Classic Assam Tea
- Masala Chai
- Chamomile Tea
- Butterfly Pea Flower Tea
- Classic Green Tea

Shopping functionality:
- Category-based filtering.
- Sorting by price and discount.
- Product descriptions and origin stories.
- Interactive product-image storytelling.
- Multiple weight variants with individual prices.
- Expandable variant selection without navigating to another page.
- Dynamic product pricing and discount calculations.
- Add-to-bag functionality.

### 3. Shopping Bag

- View selected products and variants.
- Increase or decrease product quantities.
- Remove products from the bag.
- Change product weights directly in the bag.
- Automatically recalculate item totals.
- Display total MRP and product discounts.
- Apply coupon discounts.
- Calculate delivery charges.
- Free delivery on orders above ₹999.
- Dynamic free-delivery progress indicator.
- Persistent shopping cart using browser storage.

### 4. Coupons & Offers

- Coupon catalogue with flat and percentage-based offers.
- Minimum order value validation.
- Maximum discount caps.
- Expiry-date validation.
- Manual coupon code entry.
- Validation messages for unavailable and expired coupons.
- Live savings previews.
- Dynamic minimum-spend progress.
- Recommendation of the most beneficial eligible coupon.
- One active coupon at a time.

### 5. Checkout

- Saved delivery address selection.
- Add and edit delivery addresses.
- Address and PIN code validation.
- Multiple payment options:
  - UPI
  - Credit and debit cards
  - Net banking
  - Cash on Delivery
- Card network detection where supported.
- Payment form validation.
- COD eligibility based on order value.
- Live order summary.
- Simulated payment processing.
- Prevention of duplicate order submissions.

### 6. Order Success

- Unique order ID generation.
- Order confirmation.
- Order date and time.
- Payment method and status.
- Delivery address.
- Purchased product details.
- Complete order price breakdown.
- Estimated delivery window.
- Order ID copy functionality.
- Continue shopping option.

---

## Application Flow

The complete shopping journey follows this flow:

```mermaid
flowchart TD
    A["Homepage"] --> B["Product Listing"]
    B --> C["Shopping Bag"]
    C --> D["Coupons & Offers"]
    D --> C
    C --> E["Checkout"]
    E --> F{"Payment Details Valid?"}
    F -->|No| E
    F -->|Yes| G["Simulated Payment"]
    G --> H["Order Success"]
    H --> B
```

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Building reusable UI components and application screens. |
| TypeScript | Type safety and structured application development. |
| Vite | Development server and frontend build tooling. |
| Tailwind CSS | Responsive styling and design consistency. |
| React Router DOM | Navigation between application pages. |
| Lucide React | Consistent interface icons. |
| Context API | Sharing shopping and application state. |
| useReducer | Managing structured state updates. |
| localStorage | Persisting cart and relevant application data across refreshes. |

---

## Design Philosophy

THE BREW ROOM uses a warm, natural visual identity inspired by independent cafés and slow-living culture.

### Colour Palette

| Colour | Hex Code | Usage |
|---|---|---|
| Warm Beige | `#F4EFE3` | Primary background |
| Forest Green | `#294333` | Primary actions and accents |
| Sage | `#A4A77D` | Secondary accents |
| Coffee Brown | `#69452F` | Typography and details |
| Latte | `#E0C8A6` | Supporting elements |

The design prioritises:

- Visual consistency across all six screens.
- Clear information hierarchy.
- Minimal and intuitive interactions.
- Responsive layouts.
- Accessible interface elements.
- Product photography and editorial-style storytelling.

The goal is to make the shopping experience feel more like browsing a thoughtfully curated café collection than using a conventional shopping catalogue.

---

## Project Architecture

The application follows a modular, component-based React architecture.

A representative organisation of the codebase:

```text
the-brew-room/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   └── products/
│   │
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── ShopPage.tsx
│   │   ├── BagPage.tsx
│   │   ├── CouponsPage.tsx
│   │   ├── CheckoutPage.tsx
│   │   └── SuccessPage.tsx
│   │
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── docs/
│   └── screenshots/
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*The structure above is illustrative. Update it to match the final repository structure.*

### Architectural Responsibilities

- **Pages:** Individual screens in the shopping journey.
- **Components:** Reusable interface elements.
- **Context:** Shared cart, coupon and application state.
- **Data:** Mock product and coupon information.
- **Types:** TypeScript interfaces and type definitions.
- **Hooks:** Reusable React state and behaviour.
- **Utilities:** Shared pricing, discount and validation logic.
- **Assets:** Product images and visual resources.

---

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone <repository-url>
```

### 2. Navigate to the project directory

```bash
cd the-brew-room
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

### 5. Create a production build

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

*These commands assume the standard Vite scripts are present in `package.json`.*

---

## Key Engineering Decisions

### 1. Shared State Management

Shopping information needs to remain consistent across multiple screens.

A shared state architecture allows the product listing, shopping bag, coupons and checkout pages to work with the same cart information.

This avoids maintaining separate versions of the customer's shopping data.

### 2. Product Variant Management

Each product can have multiple available weights, each with its own selling price.

The selected variant is stored as part of the cart item so that different weights of the same product can be distinguished correctly.

### 3. Centralised Price Calculations

Pricing calculations follow a consistent sequence:

1. Calculate the original product value.
2. Apply product-level discounts.
3. Calculate coupon discounts.
4. Determine the applicable delivery charge.
5. Calculate the final payable amount.

Centralising these calculations helps maintain consistency between the shopping bag, coupons and checkout pages.

### 4. Coupon Validation

Coupons are validated using their configured discount type, minimum order value, expiry date and maximum discount cap.

The recommended offer is determined by comparing actual savings rather than simply comparing displayed discount percentages.

### 5. Persistent Shopping Experience

Browser localStorage allows relevant shopping state to survive page refreshes.

This helps maintain the cart and applied coupon during navigation.

### 6. Simulated Payment Processing

The assignment does not require a backend or actual payment gateway.

Payment interactions are therefore simulated on the frontend, with validation and order confirmation handled by the application.

### 7. Responsive Interface

The application is designed to provide a consistent experience across desktop, tablet and mobile screen sizes.

Interactions such as product variant selection and product storytelling are adapted to touch-based devices rather than relying exclusively on hover.

---

## Payment Disclaimer

THE BREW ROOM is a frontend demonstration application.

- No real payment gateway is integrated.
- No real financial transactions occur.
- UPI, card and net banking interactions are simulated.
- Cash on Delivery is represented as a mock order-confirmation option.
- Mock data may be used for products, coupons, addresses and orders.
- Do not enter real card numbers, CVV values, UPI IDs or other payment credentials.

The application is intended for educational and assignment demonstration purposes.

---

## Future Improvements

Potential improvements include:

- Backend and database integration.
- User authentication and account management.
- Real-time inventory management.
- Secure payment gateway integration.
- Order tracking and notifications.
- Administrative product and coupon management.
- Product reviews and ratings.
- Automated unit and integration testing.

---

## Author

**Anjali**

Computer Science Engineering

Made with ❤️ by Anjali

---

<p align="center">
  <strong>THE BREW ROOM</strong><br/>
  <em>Brew something beautiful today.</em>
</p>
