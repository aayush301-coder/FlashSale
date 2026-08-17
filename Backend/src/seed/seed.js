import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import FlashSale from "../models/FlashSale.js";
import Order from "../models/Order.js";
import Activity from "../models/Activity.js";
import UserPurchase from "../models/UserPurchase.js";

const HOUR = 60 * 60 * 1000;

function img(seed) {
  return `https://picsum.photos/seed/${seed}/600/600`;
}

async function destroy() {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    FlashSale.deleteMany({}),
    Order.deleteMany({}),
    Activity.deleteMany({}),
    UserPurchase.deleteMany({}),
  ]);
  console.log("All collections cleared.");
  await mongoose.disconnect();
  process.exit(0);
}

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    FlashSale.deleteMany({}),
    Order.deleteMany({}),
    Activity.deleteMany({}),
    UserPurchase.deleteMany({}),
  ]);

  const admin = await User.create({
    name: "Admin",
    email: process.env.ADMIN_EMAIL || "admin@flashmart.com",
    password: process.env.ADMIN_PASSWORD || "Admin@12345",
    role: "admin",
  });

  const demoUser = await User.create({
    name: "Rahul Verma",
    email: "rahul@example.com",
    password: "Password@123",
    role: "user",
  });

  const catalog = [
    {
      title: "BoAt Airdopes 141",
      subtitle: "True Wireless Earbuds",
      description:
        "Premium sound quality with powerful bass and ultra-low latency. Built for all-day comfort with a lightweight, ergonomic design.",
      category: "audio",
      brand: "BoAt",
      image: "/images/buds.webp",
      rating: 4.5,
      reviews: 256,
      price: 1499,
      originalPrice: 2999,
      stock: 200,
      specs: [
        { icon: "audio", label: "13mm Drivers" },
        { icon: "bluetooth", label: "Bluetooth 5.3" },
        { icon: "battery", label: "Upto 42H Playtime" },
        { icon: "water", label: "IPX4 Water Resistant" },
      ],
    },
    {
      title: "Noise ColorFit Pro 4 Smartwatch",
      subtitle: "AMOLED Display, Bluetooth Calling",
      description: "A premium smartwatch with a vivid AMOLED display, built-in GPS and calling support.",
      category: "wearables",
      brand: "Noise",
      image: "/images/smartwatch.jpeg",
      rating: 4.3,
      reviews: 189,
      price: 2999,
      originalPrice: 3499,
      stock: 150,
      specs: [
        { icon: "battery", label: "Upto 7 Days Battery" },
        { icon: "bluetooth", label: "Bluetooth Calling" },
      ],
    },
    {
      title: "Zebronics Speaker ZEB-Sound Feast",
      subtitle: "Portable Bluetooth Speaker",
      description: "Rich, room-filling sound in a compact and portable design, perfect for on the go.",
      category: "audio",
      brand: "Zebronics",
      image: "/images/speaker.jpeg",
      rating: 4.1,
      reviews: 97,
      price: 1499,
      originalPrice: 1999,
      stock: 180,
      specs: [
        { icon: "bluetooth", label: "Bluetooth 5.0" },
        { icon: "battery", label: "Upto 10H Playtime" },
      ],
    },
    {
      title: "Realme Buds T300 True Wireless",
      subtitle: "ANC Wireless Earbuds",
      description: "Active noise cancellation with crystal-clear calls and deep bass audio.",
      category: "audio",
      brand: "Realme",
      image: "/images/buds.webp",
      rating: 4.4,
      reviews: 143,
      price: 2299,
      originalPrice: 2799,
      stock: 220,
      specs: [
        { icon: "audio", label: "ANC Enabled" },
        { icon: "bluetooth", label: "Bluetooth 5.3" },
      ],
    },
    {
      title: "Ambrane Power Bank 20000mAh",
      subtitle: "Fast Charging Power Bank",
      description: "High-capacity power bank with fast charging support for all your devices.",
      category: "accessories",
      brand: "Ambrane",
      image: "/images/powerbank.jpeg",
      rating: 4.2,
      reviews: 210,
      price: 1599,
      originalPrice: 1999,
      stock: 300,
      specs: [{ icon: "battery", label: "20000mAh Capacity" }],
    },
    {
      title: "Dell Inspiron 15 Laptop",
      subtitle: "Intel i5, 16GB RAM, 512GB SSD",
      description:
        "A reliable everyday laptop with a 15.6-inch Full HD display, fast SSD storage and all-day battery life for work and study.",
      category: "laptops",
      brand: "Dell",
      image: img("dell-inspiron-15"),
      rating: 4.4,
      reviews: 412,
      price: 54990,
      originalPrice: 64990,
      stock: 40,
      specs: [
        { icon: "battery", label: "Upto 8H Battery" },
        { icon: "bluetooth", label: "Wi-Fi 6" },
      ],
    },
    {
      title: "ASUS TUF Gaming Laptop",
      subtitle: "Ryzen 7, RTX Graphics, 16GB RAM",
      description:
        "Built for gaming and heavy multitasking with a high refresh-rate display and dedicated graphics for smooth performance.",
      category: "laptops",
      brand: "ASUS",
      image: img("asus-tuf-gaming"),
      rating: 4.6,
      reviews: 328,
      price: 78990,
      originalPrice: 92990,
      stock: 25,
      specs: [
        { icon: "battery", label: "144Hz Display" },
        { icon: "bluetooth", label: "Wi-Fi 6E" },
      ],
    },
    {
      title: "Apple MacBook Air M2",
      subtitle: "13-inch, 8GB RAM, 256GB SSD",
      description:
        "Thin, light and powerful with the Apple M2 chip, a stunning Liquid Retina display and all-day battery life.",
      category: "laptops",
      brand: "Apple",
      image: img("macbook-air-m2"),
      rating: 4.8,
      reviews: 601,
      price: 99900,
      originalPrice: 114900,
      stock: 30,
      specs: [
        { icon: "battery", label: "Upto 18H Battery" },
        { icon: "bluetooth", label: "Bluetooth 5.3" },
      ],
    },
    {
      title: "Samsung Galaxy S23",
      subtitle: "8GB RAM, 128GB Storage",
      description: "A flagship smartphone with a stunning Dynamic AMOLED display, pro-grade cameras and all-day battery life.",
      category: "mobiles",
      brand: "Samsung",
      image: img("galaxy-s23"),
      rating: 4.6,
      reviews: 892,
      price: 64999,
      originalPrice: 74999,
      stock: 60,
      specs: [
        { icon: "battery", label: "3900mAh Battery" },
        { icon: "bluetooth", label: "5G Enabled" },
      ],
    },
    {
      title: "OnePlus Nord CE 3 Lite",
      subtitle: "8GB RAM, 128GB Storage",
      description: "A value-packed 5G smartphone with a large battery, fast charging and a smooth 120Hz display.",
      category: "mobiles",
      brand: "OnePlus",
      image: img("oneplus-nord-ce3"),
      rating: 4.3,
      reviews: 534,
      price: 19999,
      originalPrice: 23999,
      stock: 120,
      specs: [
        { icon: "battery", label: "5000mAh Battery" },
        { icon: "bluetooth", label: "5G Enabled" },
      ],
    },
    {
      title: "Apple iPhone 15",
      subtitle: "128GB, Dynamic Island",
      description: "The latest iPhone with a powerful A16 Bionic chip, an advanced camera system and Dynamic Island.",
      category: "mobiles",
      brand: "Apple",
      image: img("iphone-15"),
      rating: 4.7,
      reviews: 1023,
      price: 74900,
      originalPrice: 79900,
      stock: 45,
      specs: [
        { icon: "battery", label: "Upto 20H Video" },
        { icon: "bluetooth", label: "5G Enabled" },
      ],
    },
    {
      title: "Redmi Note 13 Pro",
      subtitle: "8GB RAM, 256GB Storage",
      description: "A stylish mid-range phone with a 200MP camera, curved AMOLED display and fast charging.",
      category: "mobiles",
      brand: "Redmi",
      image: img("redmi-note-13-pro"),
      rating: 4.4,
      reviews: 678,
      price: 25999,
      originalPrice: 29999,
      stock: 150,
      specs: [
        { icon: "battery", label: "5100mAh Battery" },
        { icon: "bluetooth", label: "67W Fast Charging" },
      ],
    },
    {
      title: "Men's Classic Denim Jacket",
      subtitle: "Regular Fit, 100% Cotton",
      description: "A timeless denim jacket with a comfortable regular fit, perfect for layering in any season.",
      category: "clothing",
      brand: "Urban Threads",
      image: img("mens-denim-jacket"),
      rating: 4.2,
      reviews: 231,
      price: 1799,
      originalPrice: 2499,
      stock: 250,
      specs: [{ icon: "water", label: "Machine Washable" }],
    },
    {
      title: "Women's Floral Summer Dress",
      subtitle: "Lightweight, Breathable Fabric",
      description: "A breezy floral dress designed for warm days, with a flattering fit and soft, breathable fabric.",
      category: "clothing",
      brand: "Bloom & Co",
      image: img("floral-summer-dress"),
      rating: 4.5,
      reviews: 312,
      price: 1299,
      originalPrice: 1999,
      stock: 280,
      specs: [{ icon: "water", label: "Machine Washable" }],
    },
    {
      title: "Men's Slim Fit Cotton T-Shirt (Pack of 3)",
      subtitle: "Breathable Everyday Wear",
      description: "Soft, breathable cotton t-shirts in a slim fit, perfect for everyday wear in any season.",
      category: "clothing",
      brand: "Urban Threads",
      image: img("mens-tshirt-pack"),
      rating: 4.3,
      reviews: 498,
      price: 899,
      originalPrice: 1299,
      stock: 400,
      specs: [{ icon: "water", label: "Machine Washable" }],
    },
    {
      title: "Women's High-Waist Joggers",
      subtitle: "Stretch Fit, All-Day Comfort",
      description: "Comfortable high-waist joggers with a soft stretch fabric, ideal for workouts or lounging.",
      category: "clothing",
      brand: "ActiveFit",
      image: img("womens-joggers"),
      rating: 4.4,
      reviews: 267,
      price: 1099,
      originalPrice: 1599,
      stock: 300,
      specs: [{ icon: "water", label: "Machine Washable" }],
    },
    {
      title: "Nike Revolution Running Shoes",
      subtitle: "Men's Lightweight Trainers",
      description: "Lightweight running shoes with cushioned soles for a smooth, comfortable ride on every run.",
      category: "shoes",
      brand: "Nike",
      image: img("nike-revolution"),
      rating: 4.6,
      reviews: 745,
      price: 3499,
      originalPrice: 4499,
      stock: 180,
      specs: [{ icon: "water", label: "Breathable Mesh" }],
    },
    {
      title: "Adidas Ultraboost Sneakers",
      subtitle: "Responsive Cushioning",
      description: "Premium sneakers with responsive Boost cushioning for all-day comfort and energy return.",
      category: "shoes",
      brand: "Adidas",
      image: img("adidas-ultraboost"),
      rating: 4.7,
      reviews: 612,
      price: 8999,
      originalPrice: 10999,
      stock: 90,
      specs: [{ icon: "water", label: "Breathable Knit" }],
    },
    {
      title: "Women's Casual Canvas Sneakers",
      subtitle: "Everyday Comfort Fit",
      description: "Classic canvas sneakers with a cushioned footbed, great for everyday casual wear.",
      category: "shoes",
      brand: "StreetStep",
      image: img("womens-canvas-sneakers"),
      rating: 4.2,
      reviews: 289,
      price: 1499,
      originalPrice: 1999,
      stock: 220,
      specs: [{ icon: "water", label: "Durable Canvas" }],
    },
    {
      title: "Formal Leather Oxford Shoes",
      subtitle: "Men's Genuine Leather",
      description: "Classic Oxford shoes crafted from genuine leather, perfect for formal occasions and office wear.",
      category: "shoes",
      brand: "Hush Puppies",
      image: img("leather-oxford-shoes"),
      rating: 4.5,
      reviews: 176,
      price: 3999,
      originalPrice: 5499,
      stock: 110,
      specs: [{ icon: "water", label: "Genuine Leather" }],
    },
    {
      title: "Atomic Habits by James Clear",
      subtitle: "Paperback, Self-Help",
      description: "A practical guide to building good habits and breaking bad ones, one small change at a time.",
      category: "books",
      brand: "Penguin",
      image: img("atomic-habits-book"),
      rating: 4.8,
      reviews: 2140,
      price: 399,
      originalPrice: 599,
      stock: 500,
      specs: [],
    },
    {
      title: "The Silent Patient by Alex Michaelides",
      subtitle: "Paperback, Psychological Thriller",
      description:
        "A shocking psychological thriller about a woman's act of violence against her husband and the therapist obsessed with uncovering her motive.",
      category: "books",
      brand: "Orion",
      image: img("silent-patient-book"),
      rating: 4.6,
      reviews: 1420,
      price: 349,
      originalPrice: 499,
      stock: 400,
      specs: [],
    },
    {
      title: "Rich Dad Poor Dad by Robert Kiyosaki",
      subtitle: "Paperback, Personal Finance",
      description: "A personal finance classic that challenges conventional thinking about money, work and building wealth.",
      category: "books",
      brand: "Plata",
      image: img("rich-dad-poor-dad-book"),
      rating: 4.5,
      reviews: 1876,
      price: 299,
      originalPrice: 450,
      stock: 450,
      specs: [],
    },
    {
      title: "Sapiens by Yuval Noah Harari",
      subtitle: "Paperback, History",
      description: "A sweeping narrative of humankind's history, exploring how biology and history have defined us.",
      category: "books",
      brand: "Vintage",
      image: img("sapiens-book"),
      rating: 4.7,
      reviews: 1980,
      price: 449,
      originalPrice: 699,
      stock: 350,
      specs: [],
    },
    {
      title: "boAt Rockerz 450 Headphones",
      subtitle: "On-Ear Wireless Headphones",
      description: "Comfortable on-ear wireless headphones with deep bass and a long-lasting battery for all-day listening.",
      category: "headphones",
      brand: "BoAt",
      image: img("boat-rockerz-450"),
      rating: 4.4,
      reviews: 890,
      price: 1299,
      originalPrice: 1999,
      stock: 260,
      specs: [
        { icon: "battery", label: "Upto 15H Playback" },
        { icon: "bluetooth", label: "Bluetooth 5.0" },
      ],
    },
    {
      title: "Sony WH-CH520 Wireless Headphones",
      subtitle: "Over-Ear, Long Battery Life",
      description: "Lightweight over-ear headphones from Sony with clear sound and up to 50 hours of battery life.",
      category: "headphones",
      brand: "Sony",
      image: img("sony-wh-ch520"),
      rating: 4.5,
      reviews: 512,
      price: 2999,
      originalPrice: 3990,
      stock: 150,
      specs: [
        { icon: "battery", label: "Upto 50H Battery" },
        { icon: "bluetooth", label: "Bluetooth 5.2" },
      ],
    },
  ];

  const products = await Product.insertMany(catalog.map((p) => ({ ...p, createdBy: admin._id })));
  const byTitle = Object.fromEntries(products.map((p) => [p.title, p]));

  const now = Date.now();

  const liveSale = await FlashSale.create({
    product: byTitle["BoAt Airdopes 141"]._id,
    price: 999,
    originalPrice: 2999,
    totalStock: 1000,
    soldCount: 977,
    maxPerUser: 3,
    baseBuyers: 342,
    startsAt: new Date(now - HOUR),
    endsAt: new Date(now + 8 * HOUR + 15 * 60 * 1000),
    status: "active",
    createdBy: admin._id,
  });

  await Activity.create([
    { flashSale: liveSale._id, type: "sale_start", message: "Flash sale is now LIVE!" },
    { flashSale: liveSale._id, type: "purchase", message: "TechLover92 just bought this", quantity: 1 },
    { flashSale: liveSale._id, type: "purchase", message: "Shopaholic_18 just bought this", quantity: 1 },
    { flashSale: liveSale._id, type: "low_stock", message: "Only 23 items remaining!" },
  ]);

  await FlashSale.create([
    {
      product: byTitle["Noise ColorFit Pro 4 Smartwatch"]._id,
      price: 1499,
      originalPrice: 3499,
      totalStock: 500,
      maxPerUser: 2,
      baseBuyers: 80,
      startsAt: new Date(now + 2 * HOUR + 15 * 60 * 1000),
      endsAt: new Date(now + 10 * HOUR),
      status: "scheduled",
      createdBy: admin._id,
    },
    {
      product: byTitle["Zebronics Speaker ZEB-Sound Feast"]._id,
      price: 799,
      originalPrice: 1999,
      totalStock: 400,
      maxPerUser: 2,
      baseBuyers: 60,
      startsAt: new Date(now + 5 * HOUR + 15 * 60 * 1000),
      endsAt: new Date(now + 13 * HOUR),
      status: "scheduled",
      createdBy: admin._id,
    },
    {
      product: byTitle["Realme Buds T300 True Wireless"]._id,
      price: 1299,
      originalPrice: 2799,
      totalStock: 600,
      maxPerUser: 1,
      baseBuyers: 110,
      startsAt: new Date(now + 8 * HOUR + 15 * 60 * 1000),
      endsAt: new Date(now + 16 * HOUR),
      status: "scheduled",
      createdBy: admin._id,
    },
    {
      product: byTitle["Ambrane Power Bank 20000mAh"]._id,
      price: 849,
      originalPrice: 1999,
      totalStock: 700,
      maxPerUser: 2,
      baseBuyers: 45,
      startsAt: new Date(now + 12 * HOUR + 15 * 60 * 1000),
      endsAt: new Date(now + 20 * HOUR),
      status: "scheduled",
      createdBy: admin._id,
    },
  ]);

  console.log("Seed complete!");
  console.log(`  Products seeded: ${products.length}`);
  console.log(`  Admin login:  ${admin.email} / ${process.env.ADMIN_PASSWORD || "Admin@12345"}`);
  console.log(`  Demo login:   ${demoUser.email} / Password@123`);
  console.log(`  Live sale id: ${liveSale._id}`);

  await mongoose.disconnect();
  process.exit(0);
}

if (process.argv.includes("--destroy")) {
  destroy();
} else {
  seed();
}
