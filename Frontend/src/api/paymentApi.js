import api from "./client";

export const paymentApi = {
  createRazorpayOrder: (orderId) => api.post(`/payments/razorpay/order/${orderId}`),
  verifyRazorpayPayment: (payload) => api.post("/payments/razorpay/verify", payload),
  mockPay: (orderId) => api.post(`/payments/mock/${orderId}`),
};

export default paymentApi;
