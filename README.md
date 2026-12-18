# MELTDOWN

An interactive parlour landing page and five-screen mock shopping flow built for the Quickeee engineering assignment. All products, prices, offers and transactions are fictional. Use demo information only.

## Run and test

Use Node 22.12+ and npm. Tested on Node 25.2.1.

```sh
npm ci
npm run dev
```

For a production build and the browser checks, run these from the same directory.

```sh
npm test
npm run build
npx playwright install chromium --only-shell
node home-check.mjs
node header-check.mjs
node edge.mjs
node polish-check.mjs
node journey.mjs
node journey.mjs --video
```

The last two commands write screenshots and a WebM recording to test-results. Browser tests open the built dist/index.html directly. The build bundles fonts, scripts, styling and artwork into a single HTML file. Meltdown.html is a copy of that file. Serve dist on a static host for consistent storage and clipboard permissions across browsers. The hash routes require no server rewrites.

## Design and decisions

The root page opens on Mr. Melty’s illustrated counter. The striped awning, mascot entrance and machine gears use GSAP with ScrollTrigger. CSS animates the conveyor, flavour pipe and marquee. The bell chimes on interaction when motion is on. The pause control and reduced-motion setting disable ambient movement. The Flavours link and Get scooping open the catalogue. Selecting the logo returns to the parlour.

Visitors can cycle through all twelve flavours, order directly at the factory or use the two-question quiz. The quiz is a small lookup table. The scoop wall accepts real user input, stored in this browser under melty-notes-v2. No reviews are prewritten or shared across devices. The shop credit appears in a shared footer below every view.

I wanted shoppers to see a flavour change the order before they reached the bag. The opening cone is an optional trio. The bag is empty until the shopper adds the trio or picks a tub. A new scoop drops onto the cone when a flavour is added. The cone visualises up to three tubs. Line items and totals always include the full order. The receipt rebuilds the cone from the order snapshot.

A cherry-red wordmark, cream paper, pink arch and individual tub illustrations give the shop its parlour identity. The catalogue uses a menu layout and keeps size, price and quantity together. Wide layouts keep the cone visible. On phones the list gets the full width below the cone, and the final payment action stays within reach. During review I corrected a header that covered offer navigation and a bag control that stretched across the row. Reduced motion removes entrance, tear and scoop animations.

## Details to try

- Click a tub or its name to preview the taste, sample ingredients and size-specific markdown. Escape closes the native dialog. The plus button still adds a tub directly.
- The insulated box shows up to four tubs, counting repeated quantities. The progress bar tracks the pre-coupon subtotal. The complete item list and receipt always include the whole order.
- Drag, tap or press Enter on a savings strip. A canvas erases the coating as the pointer moves. Applying the best eligible deal triggers sprinkles. The coupon rules work without revealing the strip.
- Pick a demo card and focus the CVV field to turn the card over. Payment app marks are stylised text cues. No real credentials or authentication are needed.
- On small screens five shortcuts float above the bottom edge. During checkout the exact payable amount and payment action take their place. Motion effects respect the device reduced-motion preference.
- src/Effects.tsx contains shared motion, navigation, order milestones and the delivery illustration. Animated amounts are display-only. They never feed the pricing calculation.

## Architecture

- React and TypeScript with Vite. Native controls and CSS keyframes keep the flow lightweight. No payment SDK, backend or external image requests.
- src/shop.ts contains 12 products, variant pricing, six offers and calculations. Product ID plus tub size identifies a line. Adding the same size merges it. Selecting another size in the catalogue leaves the previous one in the bag.
- src/main.tsx coordinates the hash route and a single local storage snapshot for bag, coupon, favourites and latest receipt. Payment and address fields are transient. On confirmation the app clears the bag and stores the purchased lines independently so going back cannot resubmit the same bag.
- src/Counter.tsx renders the live cone, search, sorting, filters and saved flavours. src/Bag.tsx handles the bag, price breakdown and offer tickets. src/Checkout.tsx validates the address and selected mock payment. Only supplied demonstration card values are accepted.
- Merchandise prices are whole rupees. Multiplying the discounted subtotal in rupees by an integer percentage gives savings in paise. Cap that amount, apply one offer and convert the final paise total back to rupees. Free delivery applies above ₹999 on merchandise before coupons. COD is available for final amounts under ₹5,000. Coupon expiry uses India time.

## Review demo

1. Add the featured trio for ₹927. Reload to see the saved bag. Change Pistachio Panic to 250 ml. The subtotal becomes ₹1,087 and delivery is free.
2. Try SUMMER to see an expired offer, then CHILL20. Savings are ₹217.40 and the final amount is ₹869.60.
3. Try the Visa test card, bank picker or cash. For a payment failure enter fail@upi. Retry with demo@upi. Print the receipt or save to PDF.
4. Test the COD limit by raising a large tub quantity until the final payable reaches ₹5,000.

## Trade-offs and credits

The compact offline build downloads all assets together. A hosted catalogue could lazy-load larger images. The saved address and banks are examples. A real checkout needs server-side stock checks, authoritative prices, idempotent orders and a secure payment provider. I would add hardware Safari and screen reader checks and test whether shoppers want an expanded cone preview for larger orders.

AI assisted the implementation and generated the original mascot, packaging, scoop and cone artwork. These are illustrative assets. The brief mentions free stock or mock API images, so confirm generated artwork is acceptable before submission. Fonts are Caprasimo, Bagel Fat One, Caveat and DM Sans from Fontsource. Interface icons are Lucide.
