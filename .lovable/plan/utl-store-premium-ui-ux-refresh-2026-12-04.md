# UTL Store Premium UI/UX Refresh

## Goal
Give the existing UTL storefront a polished, trustworthy retail look while preserving its emerald, gold, cream, and UTL branding.

## Work
- Refine the existing homepage hero, banner, category browsing, product cards, and newest-first product presentation.
- Add a compact search field that filters the already-loaded products; keep category filtering and crawlable product links working.
- Align the shared storefront header and footer, product detail page, cart drawer, and checkout form with one consistent visual style and accessible mobile sizing.
- Keep existing products, prices, logo, SEO, admin, portal, database rules, and payment/order behavior unchanged. Do not invent discounts or featured-product data that the current product records do not contain.
- Add a visible WhatsApp order link only after the store number is provided; until then, leave the contact action out rather than guessing.

## Technical approach
- Reuse existing storefront layout, Button, product/category data, media assets, and design tokens; avoid duplicate components and generated imagery.
- Limit edits to storefront presentation and local product search state in the homepage and shared storefront/product views.

## Verification
- Check phone and desktop layouts, horizontal overflow, product search and category filtering, product navigation, cart add/open, and the checkout form presentation.
- Confirm homepage and product SEO metadata remain present and that admin, portal, products, and stored data were not changed.
