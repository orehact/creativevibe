/*
  CREATIVE VIBE — WEBSITE CONTENT
  Edit this file to change website prices, payment details, links and client reviews.
  Full steps are in HOW-TO-ADD-CONTENT.md.

  WEBSITE PRICES (₱ and US$)
  The pricing section shows ₱ to visitors in the Philippines and US$ to everyone else,
  with a switch to change it. Each price is a fixed number per currency, approved by
  the founder. No exchange-rate conversion. Only the founder changes these.

  FORMS (preview request and payment receipt)
  api.base is the address of our own forms service. While it is "", the forms ask visitors
  to email or message us instead, and nothing is sent anywhere.

  PAYMENT QR CODE
  Save your QR Ph image (PNG or JPG) in the "videos" folder and put its name below.
  The "How to pay" section shows when qr or accountNumber is filled in.

  BOOKING CALENDAR
  Paste your scheduling link into booking.url below. The "Book a call" section
  and buttons stay hidden while it is empty. Steps are in HOW-TO-ADD-CONTENT.md.

  PILOT AD PRICE (video add-on, ₱ only)
  pilot.price shows until pilot.endsAt. After that the site shows pilot.nextPrice
  by itself. Only the founder changes these.

  TESTIMONIALS
  Only add reviews from real clients who said yes to being shown on the website.
  Set permission: true only after they agree. Reviews without it are hidden.
*/

window.VIBE_CONTENT = {

  websitePrices: {
    // FOUNDER DECISION ONLY (2026-12-18). Whole numbers, no commas, no currency signs.
    // The site adds "₱" or "US$" and the commas by itself.
    PHP: {
      starter: 5999,    // Starter Page, one-time
      business: 9999,   // Business Site, one-time
      orders: 14999,    // Site + Orders/Bookings, one-time
      maps: 1499,       // Google Maps Setup on its own
      update: 399,      // one update after the 30 days of fixes
      care: 999,        // optional care plan, per month
      domain: 700       // ABOUT what a .com costs a year; the client pays the registrar directly
    },
    USD: {
      starter: 149,
      business: 249,
      orders: 399,
      maps: 49,
      update: 15,
      care: 25,
      domain: 12
    }
  },

  launch: {
    // LAUNCH PRICING (first clients). Shows the "Launch pricing" banner, the hero badge
    // and the spots count. Update spotsLeft BY HAND after each PAID client. Keep it true.
    // When spotsLeft reaches 0, the launch banner and badge hide by themselves.
    spotsTotal: 10,
    spotsLeft: 10,
    // Prices AFTER launch. FOUNDER DECISION ONLY. Leave null to show the short banner
    // ("Prices go up after that.") with no numbers. To show the numbers, fill both, e.g.
    //   nextPrices: { PHP: { starter: 7999, business: 12999, orders: 18999 },
    //                 USD: { starter: 199, business: 329, orders: 499 } },
    nextPrices: null
  },

  pilot: {
    // FOUNDER DECISION ONLY. Video add-on, ₱ only. Never move endsAt to "extend" the offer
    // unless the price change itself has really been moved.
    // When endsAt passes, the site switches to nextPrice on its own.
    price: 1799,                         // Pilot Ad price now (voice-over included)
    nextPrice: 2199,                     // Pilot Ad price from endsAt
    endsAt: "2027-02-01T00:00:00+08:00"  // when nextPrice starts, Philippine time (+08:00).
                                         // Use midnight at the START of the first new-price day:
                                         // this one means "1,799 until Jan 31, 2027, 11:59 PM".
  },

  payment: {
    qr: "videos/payment-qr.png",              // your QR Ph / InstaPay code (full image, kept as the original)
    qrWeb: "videos/payment-qr-web.png",       // the same QR cropped so no name or account digits show: this one is on the site
    accountName: "",              // NOT shown on the site (kept private; it goes on the invoice)
    via: "GoTyme Bank · InstaPay QR · scan with GCash, Maya or any bank app",
    bank: "BPI",                  // bank for direct transfers
    accountNumber: "8999092609",            // type your account number between the quotes
    paypal: "https://paypal.me/elkysite", // PayPal.Me link for clients outside the Philippines (US$); "" hides the PayPal button
    note: ""                      // optional extra line
  },

  api: {
    // Address of our own forms service (the "portal" on Cloudflare Workers) that receives
    // preview requests and payment receipts, e.g. "https://creativevibe-portal.<name>.workers.dev".
    // No slash at the end. Leave "" until it is set up: the forms then show our email and phone
    // and a "Copy my details" button instead of sending.
    base: "https://creativevibe-portal.leckykarl.workers.dev"
  },

  messenger: {
    // Your Facebook Page Messenger link, e.g. "https://m.me/YourPageName". Leave "" until you have it.
    // While empty, the preview form hides its "Send on Messenger" button ("Copy my details" still works).
    url: ""
  },

  booking: {
    // Your scheduling link. Leave "" until you have one. Accepted links:
    //   Calendly ........ https://calendly.com/your-name/15min
    //   Cal.com ......... https://cal.com/your-name/15min
    //   Google Calendar . https://calendar.google.com/calendar/appointments/schedules/...
    //                     (short https://calendar.app.google/... links also work,
    //                      but show as a button instead of a calendar on the page)
    //   TidyCal ......... https://tidycal.com/your-name/15-minute-call
    url: "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0qHc3q0_EGTW7NRhp5Agj7LWpi1P1d2Nr5Nbvp1wHarrBJjEh7QQA9Y28kpkl1IUc2nSeXutNi",
    title: "Book a free 15-minute call",
    note: "Free, no obligation. Pick a time that suits you and we'll call or video-chat with you then."
  },

  testimonials: [
    // {
    //   name: "Client's name",
    //   business: "Business name",
    //   location: "City, Country",
    //   quote: "What they said, in their own words.",
    //   rating: 5,                        // 1 to 5, optional
    //   photo: "videos/client-photo.jpg", // optional
    //   video: "videos/client-review.mp4",// optional video testimonial
    //   service: "Business Site",         // what they bought, optional
    //   date: "January 2027",
    //   permission: true                  // must be true to show on the site
    // },
  ]

};
