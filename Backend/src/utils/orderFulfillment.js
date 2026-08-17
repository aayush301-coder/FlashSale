import FlashSale from "../models/FlashSale.js";
import Product from "../models/Product.js";
import UserPurchase from "../models/UserPurchase.js";
import Cart from "../models/Cart.js";
import { emitStockUpdate } from "../sockets/index.js";

async function broadcastFlashSaleStock(reserved) {
  if (!reserved) return;
  const stockLeft = Math.max(reserved.totalStock - reserved.soldCount, 0);
  const percentage = Math.min((reserved.soldCount / reserved.totalStock) * 100, 100);
  emitStockUpdate(String(reserved._id), {
    soldCount: reserved.soldCount,
    stockLeft,
    percentage,
    totalStock: reserved.totalStock,
  });
}

export async function releaseOrderReservation(order) {
  if (order.orderType === "cart") {
    await Promise.all(order.items.map((item) => Product.releaseStock(item.product, item.quantity)));
    return;
  }
  if (order.orderType === "direct") {
    await Product.releaseStock(order.product, order.quantity);
    return;
  }
  const reserved = await FlashSale.releaseStock(order.flashSale, order.quantity);
  await UserPurchase.releaseQuota(order.user, order.flashSale, order.quantity);
  await broadcastFlashSaleStock(reserved);
}

export async function clearCartIfNeeded(order) {
  if (order.orderType !== "cart") return;
  await Cart.findOneAndUpdate({ user: order.user }, { items: [] });
}

export default { releaseOrderReservation, clearCartIfNeeded };
