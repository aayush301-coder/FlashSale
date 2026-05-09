export const CURRENT_SALE = {
  id: 1,
  title: "BoAt Airdopes 141",
  subtitle: "True Wireless Earbuds",
  rating: 4.5,
  reviews: 256,
  price: 999,
  originalPrice: 2999,
  discount: 67,
  description: "Premium sound quality with powerful bass and ultra-low latency.",
  image: "/src/assets/images/buds.webp",
  specs: [
    { icon: "audio", label: "13mm Drivers" },
    { icon: "bluetooth", label: "Bluetooth 5.3" },
    { icon: "battery", label: "Upto 42H Playtime" },
    { icon: "water", label: "IPX4 Water Resistant" },
  ],
  totalStock: 1000,
  initialSold: 977,
  initialBuyers: 342,
  maxPerUser: 1,
  endsAt: Date.now() + 8 * 60 * 60 * 1000 + 15 * 60 * 1000 + 30 * 1000,
};

export const UPCOMING_SALES = [
  {
    id: 2,
    title: "Noise ColorFit Pro 4 Smartwatch",
    price: 1499,
    image: "/src/assets/images/watch.png",
    startsAt: Date.now() + 2 * 60 * 60 * 1000 + 15 * 60 * 1000 + 30 * 1000,
  },
  {
    id: 3,
    title: "Zebronics Speaker ZEB-Sound Feast",
    price: 799,
    image: "/src/assets/images/speaker.png",
    startsAt: Date.now() + 5 * 60 * 60 * 1000 + 15 * 60 * 1000 + 30 * 1000,
  },
  {
    id: 4,
    title: "Realme Buds T300 True Wireless",
    price: 1299,
    image: "/src/assets/images/buds.webp",
    startsAt: Date.now() + 8 * 60 * 60 * 1000 + 15 * 60 * 1000 + 30 * 1000,
  },
  {
    id: 5,
    title: "Ambrane Power Bank 20000mAh",
    price: 849,
    image: "/src/assets/images/powerbank.png",
    startsAt: Date.now() + 12 * 60 * 60 * 1000 + 15 * 60 * 1000 + 30 * 1000,
  },
];

export const ACTIVITY_USERS = [
  "User_2378", "TechLover92", "Shopaholic_18", "User_8721",
  "DealHunter", "Ankit_45", "Sneha_24", "User_8732",
  "BudgetBuyer", "Rohan_11",
];

export const FEATURES = [
  { icon: "/src/assets/icons/shield.png", title: "100% Authentic", subtitle: "Genuine products only" },
  { icon: "/src/assets/icons/payment.png", title: "Secure Payments", subtitle: "100% secure checkout" },
  { icon: "/src/assets/icons/return.png", title: "Easy Returns", subtitle: "Hassle-free returns" },
  { icon: "/src/assets/icons/lightning.png", title: "Lightning Fast", subtitle: "Quick delivery" },
];

export const NAV_TABS = [
  { id: "all", label: "All Sales" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past Sales" },
  { id: "how", label: "How it works" },
];

export const USER = {
  name: "Rahul Verma",
  notifications: 3,
};