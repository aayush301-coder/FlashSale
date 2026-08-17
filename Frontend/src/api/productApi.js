import api from "./client";

export const productApi = {
  list: (params) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/${id}`),
  categories: () => api.get("/products/meta/categories"),
};

export default productApi;
