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

  TESTIMONIALS
  Only add reviews from real clients who said yes to being shown on the website.
  Set permission: true only after they agree. Reviews without it are hidden.
*/

window.VIBE_CONTENT = {

  payment: {
    qr: "videos/payment-qr.png",  // your QR Ph / InstaPay code
    accountName: "LECKY KARL ELLARINA", // name customers see when they scan
    via: "GoTyme Bank · InstaPay QR · scan with GCash, Maya or any bank app",
    bank: "BPI",                  // bank for direct transfers
    accountNumber: "",            // type your account number between the quotes
    note: "",                     // optional extra line
    receiptForm: "1WKE41"         // Tally form ID for receipt uploads (tally.so/r/1WKE41)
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
