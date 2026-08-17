import api from "./client";

export const orderApi = {
  create: (payload) => api.post("/orders", payload),
  createDirect: (payload) => api.post("/orders/product", payload),
  myOrders: () => api.get("/orders/me"),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.post(`/orders/${id}/cancel`),
  mockPay: (orderId) => api.post(`/payments/mock/${orderId}`),
};

export default orderApi;
