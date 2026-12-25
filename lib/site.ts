// Store details shown across the site. Change them here.
export const site = {
  name: "Misahna",
  legalName: "Misahna Multinational",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  tagline: "Made to be worn, styled and owned.",
  description:
    "Minimal streetwear from two sisters in Pune. Tshirts, sweatshirts and hoodies in white, beige and black, made to be worn, styled and owned.",

  phoneDisplay: "96375 00515",
  phone: "+919637500515",
  whatsapp: "https://wa.me/919637500515",
  email: "misahnamultinational@gmail.com",
  instagram: "https://www.instagram.com/theonlymisahna",
  addressLines: ["Sanu Mansion, Sun Empire Society, Phase 1,", "Sinhagad Road, Pune"],

  // Required by the Consumer Protection (E-Commerce) Rules, 2020. Set in .env.local.
  grievanceOfficer: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || "",
  gstin: process.env.NEXT_PUBLIC_GSTIN || "",

  freeDeliveryOver: 999,
  delivery: "3 to 6 days, all of India",
  courier: "Delhivery",
  payments: "UPI, credit and debit cards",

  // Photos for the story sections. Put files in /public/images and set the paths,
  // e.g. "/images/founders.jpg". Empty shows a bone placeholder.
  photos: {
    founders: "",
    misaha: "",
    sana: "",
  },

  // Product type shown in the home page hero, and its colour dots.
  heroProductType: "Hoodies",
  // Shopify collection handle for "Everyday pieces" on the home page.
  // If it doesn't exist, the newest pieces are shown.
  featuredCollection: "everyday-pieces",
} as const;
