# How to add your videos and testimonials

Everything you change lives in two places inside the `website` folder:

- `videos/`: put your video files (MP4) and cover images (JPG/PNG) here.
- `content.js`: list your sample videos and client reviews here.

The easiest way: send Claude your videos and reviews and ask it to add them. To do it yourself, follow the steps below.

## Add a sample video

1. Export your ad as **MP4 (H.264)**. Keep each file under about 20 MB so the page loads fast on mobile data. 1080×1920 for vertical ads is ideal.
2. Give the file a simple name with no spaces, for example `iced-coffee-30s.mp4`, and put it in `videos/`.
3. Optional: save a cover image (a nice frame from the video) as `iced-coffee-cover.jpg` in `videos/`.
4. Open `content.js`. Inside `samples: [ ... ]`, add a block like this:

```js
{
  title: "Iced coffee launch ad",
  business: "Kape sa Divisoria",
  category: "Food",
  language: "Bisaya",
  length: "30s",
  video: "videos/iced-coffee-30s.mp4",
  cover: "videos/iced-coffee-cover.jpg",
  vertical: true
},
```

5. Save. Refresh the website. The **Our work** section appears on the home page as soon as there is at least one video. If you use two or more categories, filter buttons (All, Food, Fashion...) appear automatically.

Only show client work after the client says you may use it in your portfolio.

## Add a testimonial

1. Ask the client for a review. The **Share your experience** form on the Reviews page sends it to your email, with their permission already written in.
2. Open `content.js`. Inside `testimonials: [ ... ]`, add:

```js
{
  name: "Maria Santos",
  business: "Maria's Bakeshop",
  location: "Cagayan de Oro",
  quote: "Their exact words here.",
  rating: 5,
  service: "Pilot Ad",
  date: "January 2027",
  permission: true
},
```

3. Optional extras: `photo: "videos/maria.jpg"` for a face photo, or `video: "videos/maria-review.mp4"` for a video testimonial.
4. `permission: true` is required. Reviews without it stay hidden. Never write or edit reviews yourself; use the client's own words.

The home page shows the first 3 reviews in your list, so put your best ones first; the **Reviews** page (`testimonials.html`) shows all of them.

## Booking calendar

The home page has a **Book a free 15-minute call** section, with "Book a call" buttons in the quote card, the final call-to-action and the footer. Everything stays hidden until you paste a booking link.

1. Get a free scheduling link from one of these:
   - **Calendly** (calendly.com): sign up, create a 15-minute event, click **Copy link**. Looks like `https://calendly.com/your-name/15min`.
   - **Cal.com** (cal.com): sign up, create an event type, copy its link. Looks like `https://cal.com/your-name/15min`.
   - **Google Calendar** (needs a Google account): in Google Calendar on a computer, click **Create > Appointment schedule**, set your hours, save, then **Share > Website embed** and copy the `https://calendar.google.com/calendar/appointments/schedules/...` address from inside the code. That long address shows the calendar on the page. The short `https://calendar.app.google/...` link also works, but shows a button instead of the calendar, because Google blocks it inside other websites.
   - **TidyCal** (tidycal.com): copy your booking page link, for example `https://tidycal.com/your-name/15-minute-call`.
2. Open `content.js`. In the `booking` block, paste the link between the quotes:

```js
booking: {
  url: "https://calendly.com/your-name/15min",
  title: "Book a free 15-minute call",
  note: "Free, no obligation. ..."
},
```

3. Save and refresh. The section and buttons appear. If they don't, the link must start with `https://` and be from one of the four services above.

Set your booking hours and time zone (Asia/Manila) in the booking service, and turn on email reminders there. To hide the section again, set `url: ""`.

## Before / after demo

The home page has a **"From a phone photo to a finished ad"** section that shows a plain phone photo next to the finished video. It stays hidden until both files are added.

1. Put the original phone photo (JPG or PNG, ideally under 500 KB) and the finished ad (MP4, H.264, under 25 MB) in the `videos` folder. Optional: a cover image for the video.
2. Open `content.js` and fill in the `beforeAfter` block:

```js
beforeAfter: {
  before: "videos/iced-coffee-before.jpg",
  beforeAlt: "Phone photo of an iced coffee cup on a table",
  after: "videos/iced-coffee-demo-30s.mp4",
  poster: "videos/iced-coffee-demo-cover.jpg",
  caption: "DEMO: our own product. AI-assisted video."
},
```

3. Save and refresh. The photo and video show side by side on computers and stacked on phones. The caption and an "AI-assisted" label always show.

Use only real files: our own demo product, or a client who agreed to portfolio use. Never use stock photos or placeholders. If it shows a client's product, change the caption (for example "Made for [business name], with their permission. AI-assisted video.") only after they say yes. To hide the section again, set `before: ""`.

## Pilot price and countdown

The Pilot Ad price, the "price goes to ₱2,199 after January 31" lines, the countdown in the bottom price bar and on the Pilot pricing card, and the FAQ "Is the ₱1,799 price going to change?" all come from the `pilot` block at the top of `content.js`:

```js
pilot: {
  price: 1799,                         // price now
  nextPrice: 2199,                     // price from endsAt
  endsAt: "2027-02-01T00:00:00+08:00"  // when nextPrice starts, Philippine time
},
```

- `endsAt` is midnight at the **start** of the first day of the new price, with `+08:00` (Philippine time). `2027-02-01T00:00:00+08:00` means "₱1,799 until January 31, 2027, 11:59 PM". The dates shown on the site ("January 31, 2027", "February 1") are worked out from it.
- When `endsAt` passes, the site switches to `nextPrice` on its own: on every button, the pricing card, "What you get", the final call-to-action and the reviews page. The countdown and the FAQ entry disappear. No upload is needed on the day.
- Every visitor sees the same countdown. It never restarts per visitor or per visit.
- After the switch, set `price` to the new price (for example `2199`) at your next upload, so the no-JavaScript fallback and the code agree. Also update the `₱1,799` text in `index.html` and `testimonials.html` (the spots marked `data-pilot-price`), or ask Claude to do it.
- For a new deadline later: set `price`, `nextPrice` and `endsAt` again. To turn the countdown off, set `endsAt: ""`; the site then shows `price` with no deadline.

**Warning:** change `endsAt` only when the price change really moves. A deadline that keeps getting pushed back is fake urgency, which misleads buyers and can break the Consumer Act. Never show a countdown without a real price change behind it.

## Rules for the file

- Each `{ ... }` block is separated by a comma.
- Text goes inside double quotes. If your text contains a double quote, use single quotes inside it instead.
- Lines starting with `//` are notes and are ignored.
- If the page stops showing videos after an edit, a comma or quote is probably missing. Ask Claude to check `content.js`.

## Putting the site online

Upload the whole `website` folder (all files, including `videos/`) to any static host, such as Netlify, Vercel, GitHub Pages or Hostinger. `index.html` is the home page.
