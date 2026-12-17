/*
  CREATIVE VIBE — WEBSITE CONTENT
  Edit this file to add your sample videos and customer testimonials.
  Full steps are in HOW-TO-ADD-CONTENT.md.

  SAMPLE VIDEOS
  1. Put your video (MP4) in the "videos" folder.
  2. Optional: put a cover image (JPG/PNG) in the same folder.
  3. Copy one { ... } block below, fill it in, and keep the comma between blocks.

  PAYMENT QR CODE
  Save your QR Ph image (PNG or JPG) in the "videos" folder and put its name below.
  The "How to pay" section shows when qr or accountNumber is filled in.

  BOOKING CALENDAR
  Paste your scheduling link into booking.url below. The "Book a call" section
  and buttons stay hidden while it is empty. Steps are in HOW-TO-ADD-CONTENT.md.

  BEFORE / AFTER
  Put the phone photo and the finished MP4 in the "videos" folder and fill in
  beforeAfter.before and beforeAfter.after. The section stays hidden while either is empty.

  PILOT PRICE AND COUNTDOWN
  pilot.price shows everywhere until pilot.endsAt. After that the site shows
  pilot.nextPrice by itself and the countdown disappears. Only the founder changes these.

  TESTIMONIALS
  Only add reviews from real clients who said yes to being shown on the website.
  Set permission: true only after they agree. Reviews without it are hidden.
*/

window.VIBE_CONTENT = {

  pilot: {
    // FOUNDER DECISION ONLY. The countdown is the same for every visitor: it counts down to
    // endsAt and never restarts per visitor, per visit or per device. Never move endsAt to
    // "extend" the offer unless the price change itself has really been moved.
    // When endsAt passes, the site switches to nextPrice on its own and the countdown hides.
    price: 1799,                         // Pilot Ad price now (voice-over included)
    nextPrice: 2199,                     // Pilot Ad price from endsAt
    endsAt: "2027-02-01T00:00:00+08:00"  // when nextPrice starts, Philippine time (+08:00).
                                         // Use midnight at the START of the first new-price day:
                                         // this one means "1,799 until Jan 31, 2027, 11:59 PM".
  },

  payment: {
    qr: "videos/payment-qr.png",  // your QR Ph / InstaPay code
    accountName: "LECKY KARL ELLARINA", // name customers see when they scan
    via: "GoTyme Bank · InstaPay QR · scan with GCash, Maya or any bank app",
    bank: "GoTyme Bank",                  // bank for direct transfers
    accountNumber: "",            // type your account number between the quotes
    note: "",                     // optional extra line
    receiptForm: "1WKE41"         // Tally form ID for receipt uploads (tally.so/r/1WKE41)
  },

  analytics: { metaPixelId: "" }, // Add the verified Meta Pixel ID only after consent setup.

  messenger: {
    // Your Facebook Page Messenger link, e.g. "https://m.me/YourPageName". Leave "" until you have it.
    // While empty, the quote builder hides its "Send on Messenger" button ("Copy my brief" still works).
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
    url: "",
    title: "Book a free 15-minute call",
    note: "Free, no obligation. Pick a time that suits you and we'll call or video-chat with you then."
  },

  beforeAfter: {
    // "Before / With Creative Vibe" on the home page: a plain phone photo next to the finished ad.
    // The section stays hidden until BOTH before and after are filled in.
    // Use only real files: our own demo product, or a client who agreed to portfolio use.
    // Never use stock photos or placeholders. Video: MP4 (H.264), under 25 MB.
    before: "",      // the original phone photo, e.g. "videos/iced-coffee-before.jpg"
    beforeAlt: "",   // short description of the photo, e.g. "Phone photo of an iced coffee cup on a table"
    after: "",       // the finished ad, e.g. "videos/iced-coffee-demo-30s.mp4"
    poster: "",      // optional cover image for the video, e.g. "videos/iced-coffee-demo-cover.jpg"
    caption: "DEMO: our own product. AI-assisted video." // always shown under the pair
  },

  samples: [
    // {
    //   title: "Iced coffee launch ad",
    //   business: "Client or brand name",
    //   category: "Food",                 // Food, Fashion, Beauty, Retail, E-commerce...
    //   language: "Bisaya",               // Bisaya, Taglish or English
    //   length: "30s",
    //   video: "videos/iced-coffee-30s.mp4",
    //   cover: "videos/iced-coffee-cover.jpg", // optional, remove line if none
    //   vertical: true                    // true for 9:16, false for 1:1 or 16:9
    // },
  ],

  testimonials: [
    // {
    //   name: "Client's name",
    //   business: "Business name",
    //   location: "Cagayan de Oro",
    //   quote: "What they said, in their own words.",
    //   rating: 5,                        // 1 to 5, optional
    //   photo: "videos/client-photo.jpg", // optional
    //   video: "videos/client-review.mp4",// optional video testimonial
    //   service: "Pilot Ad",              // what they bought, optional
    //   date: "January 2027",
    //   permission: true                  // must be true to show on the site
    // },
  ]

};
