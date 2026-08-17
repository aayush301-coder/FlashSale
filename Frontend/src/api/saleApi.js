import api from "./client";

export const saleApi = {
  getActive: () => api.get("/sales/active"),
  getUpcoming: () => api.get("/sales/upcoming"),
  getById: (id) => api.get(`/sales/${id}`),
  getStatus: (id) => api.get(`/sales/${id}/status`),
  getActivity: (id) => api.get(`/sales/${id}/activity`),
};

export default saleApi;
