import rateLimit from "express-rate-limit";

// General API traffic
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please slow down." },
});

// Stricter limiter on auth endpoints to blunt brute-force/credential-stuffing
export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many auth attempts, try again later." },
});

// Purchases are the hottest, most abuse-prone path (bots hammering BUY NOW). This does
// NOT replace the atomic stock check - it just protects the server from being flooded.
export const purchaseLimiter = rateLimit({
  windowMs: 10 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? `user:${req.user._id}` : req.ip),
  message: { success: false, message: "Too many purchase attempts, please wait a moment." },
});

export default apiLimiter;
