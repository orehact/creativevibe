# How to update the website

Everything you change lives in the `website` folder:

- `content.js`: website prices (₱ and US$), the forms address, payment details, links and client reviews.
- `videos/`: images and videos (for example the payment QR and review photos).

The easiest way: tell Claude what to change. To do it yourself, follow the steps below. After any change to `content.js`, `render.js`, `forms.js` or `styles.css`, raise the `?v=` tag on their links in `index.html` and `testimonials.html` (for example `?v=20261218a` → `?v=20261218b`) and upload the pages together with the changed file.

## Website prices (₱ and US$)

The pricing section shows ₱ to visitors whose phone or computer is set to Philippine time (time zone Asia/Manila) and US$ to everyone else. A **Prices in: ₱ PHP | US$ USD** switch lets visitors change it. Nothing is stored: no cookies, no tracking, no location prompt. Each price is a fixed number you approve; there is no exchange-rate conversion.

All website prices are in the `websitePrices` block at the top of `content.js`:

```js
websitePrices: {
  PHP: { starter: 5999, business: 9999, orders: 14999, maps: 1499, update: 399, care: 999, domain: 700 },
  USD: { starter: 149,  business: 249,  orders: 399,   maps: 49,   update: 15,  care: 25,  domain: 12 }
},
```

- `starter` Starter Page, `business` Business Site, `orders` Site + Orders/Bookings, `maps` Google Maps Setup, `update` one update after the 30 days of fixes, `care` care plan per month, `domain` the approximate yearly cost of a .com (the client pays the registrar directly; it is not our price).
- Write whole numbers only: no commas, no ₱ or US$. The site adds those.
- Change a price in **both** currencies at the same time. Only the founder changes prices; update `CLAUDE.md` and the Business Blueprint too.
- The page also has each price written as `₱5,999 / US$149` inside the HTML (the spots marked `data-wp="..."`). That text only shows if JavaScript is off. When a price changes, ask Claude to update those too.
- Video ad prices are not part of the switch; they stay in ₱ (see "Pilot Ad price" below).

## Forms: free preview request and payment receipt

The home page has two forms of our own (no Tally):

- **Get your free website preview** (`#preview`): business name, what they sell, where they are, a link, how to reach them, site language, an optional name and notes, and a consent box.
- **Send your receipt** (in **How to pay**): name, contact, what they paid for, amount and currency, payment method, reference, a receipt screenshot or PDF, notes and a consent box. Photos are shrunk in the visitor's browser before sending (longest side 1600 px); files must be under 2 MB.

They send to our forms service (the "portal" on Cloudflare), whose address goes in `content.js`:

```js
api: {
  base: "https://creativevibe-portal.your-name.workers.dev"
},
```

- No slash at the end. It must start with `https://`.
- While `base` is `""` (empty), **nothing is sent anywhere**. Both forms show "Our form is being set up. Please email royal1litre@gmail.com or message 0936 840 4498." and a **Copy my details** button, so visitors can paste their answers into an email or message.
- After a successful send, the visitor sees "We got it. Reference: CV-…". If sending fails, they see what went wrong, a **Try again** button, and the Copy button; their answers stay in the form.
- Each form has a hidden "company" field that people never see. Bots fill it in; the portal should ignore anything where it is not empty.

## Messenger button

Next to **Copy my details** on the preview form, a **Send on Messenger** button can open your Facebook Page's chat. It stays hidden until you add your link:

```js
messenger: {
  url: "https://m.me/YourPageName"
},
```

The link must start with `https://` and be an `m.me`, `messenger.com` or `facebook.com` link. Find it in Facebook: your Page > **Settings** > **Messaging** (or use `https://m.me/` followed by your Page's username). To hide the button again, set `url: ""`.

## Payment QR and bank details

The `payment` block in `content.js` holds the QR image (`videos/payment-qr.png`), the account name, the "via" line, the bank, an optional account number and an optional note. The **How to pay** section shows when `qr` or `accountNumber` is filled in. Clients abroad are told "We'll send you a Wise or PayPal payment request"; no foreign account details are on the site.

## Booking calendar

The home page has a hidden **Book a free 15-minute call** section, with "Book a call" links next to the preview form, in the final call-to-action and in the footer. Everything stays hidden until you paste a booking link.

1. Get a free scheduling link from one of these:
   - **Calendly** (calendly.com): create a 15-minute event, click **Copy link**. Looks like `https://calendly.com/your-name/15min`.
   - **Cal.com** (cal.com): create an event type, copy its link. Looks like `https://cal.com/your-name/15min`.
   - **Google Calendar**: **Create > Appointment schedule**, save, then **Share > Website embed** and copy the `https://calendar.google.com/calendar/appointments/schedules/...` address from inside the code. The short `https://calendar.app.google/...` link also works, but shows a button instead of the calendar.
   - **TidyCal** (tidycal.com): copy your booking page link.
2. Paste it in the `booking` block of `content.js`:

```js
booking: {
  url: "https://calendly.com/your-name/15min",
  title: "Book a free 15-minute call",
  note: "Free, no obligation. ..."
},
```

3. Save and refresh. If nothing appears, the link must start with `https://` and be from one of the services above. Set your hours and time zone in the booking service. To hide the section again, set `url: ""`.

## Pilot Ad price (video add-on, ₱ only)

The **Add a 30-second video ad** section shows the Pilot Ad price from the `pilot` block in `content.js`:

```js
pilot: {
  price: 1799,                         // price now
  nextPrice: 2199,                     // price from endsAt
  endsAt: "2027-02-01T00:00:00+08:00"  // when nextPrice starts, Philippine time
},
```

- `endsAt` is midnight at the **start** of the first day of the new price, with `+08:00` (Philippine time). The dates shown ("January 31, 2027", "February 1") are worked out from it.
- When `endsAt` passes, the site shows `nextPrice` on its own and hides the "if paid by January 31" wording. No upload is needed on the day. No countdown is shown on the site.
- After the switch, set `price` to the new price at your next upload, so the no-JavaScript text and the code agree.
- Change `endsAt` only when the price change really moves. A deadline that keeps getting pushed back misleads buyers.

## Add a testimonial

1. Ask the client for a review. The **Share your experience** form on the Reviews page sends it to your email, with their permission written in.
2. In `content.js`, inside `testimonials: [ ... ]`, add:

```js
{
  name: "Client's name",
  business: "Business name",
  location: "City, Country",
  quote: "Their exact words here.",
  rating: 5,
  service: "Business Site",
  date: "January 2027",
  permission: true
},
```

3. Optional: `photo: "videos/client.jpg"` or `video: "videos/client-review.mp4"` (MP4, H.264, under 25 MB).
4. `permission: true` is required. Reviews without it stay hidden. Never write or edit reviews yourself; use the client's own words.

The home page shows the first 3 reviews; the Reviews page shows all of them. While there are none, the Reviews page shows an honest "We're just getting started" message.

## Removed with the website-service rebuild (2026-12-18)

The video samples ("Our work"), before/after demo, video quote builder, rate card, packs, Club, campaigns, price bar and Pilot countdowns were removed from the home page. The old page is kept as `index-v2-video.html` (do not upload it). The `samples` and `beforeAfter` blocks were removed from `content.js`.

## Rules for content.js

- Each `{ ... }` block is separated by a comma.
- Text goes inside double quotes.
- Lines starting with `//` are notes and are ignored.
- If the page stops working after an edit, a comma or quote is probably missing. Ask Claude to check `content.js`.

## Putting the site online

The site is on GitHub Pages (repo `orehact/creativevibe`). Uploads happen only after the founder says yes. Never upload `index-v1-red.html` or `index-v2-video.html`.

## Launch pricing (first 10 clients)

Open `content.js` and find `launch:`.

- After each **paid** client, lower `spotsLeft` by 1 (for example `10` → `9`). The hero badge, the Pricing banner and the FAQ update by themselves.
- When `spotsLeft` is `0`, the launch banner, badge and launch FAQ items hide by themselves. Then update `websitePrices` to your standard prices.
- To show your after-launch prices in the banner, fill in `nextPrices` (an example is in the comment above it). Leave it `null` to show "Prices go up after that." with no numbers.
