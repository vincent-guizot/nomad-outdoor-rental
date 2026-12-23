const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { requireRoles } = require("../common/auth/guards");
const { AdminController } = require("../controllers/admin.controller");

module.exports = function adminRoutes(service) {
  const controller = new AdminController(service);
  const r = Router();
  r.use("/admin", requireRoles("ADMIN"));

  r.get("/admin/overview", handle(controller.overview.bind(controller)));

  r.post("/admin/products", handle(controller.createProduct.bind(controller), { status: 201, message: "Product created" }));
  r.patch("/admin/products/:id", handle(controller.updateProduct.bind(controller), { message: "Product updated" }));
  r.delete("/admin/products/:id", handle(controller.deleteProduct.bind(controller), { message: "Product deleted" }));

  r.post("/admin/categories", handle(controller.createCategory.bind(controller), { status: 201, message: "Category created" }));
  r.patch("/admin/categories/:slug", handle(controller.updateCategory.bind(controller), { message: "Category updated" }));
  r.delete("/admin/categories/:slug", handle(controller.deleteCategory.bind(controller), { message: "Category deleted" }));

  r.get("/admin/transactions", handle(controller.listTransactions.bind(controller)));
  r.get("/admin/transactions/:id", handle(controller.getTransaction.bind(controller)));
  r.patch("/admin/transactions/:id", handle(controller.updateTransaction.bind(controller), { message: "Transaction updated" }));

  r.get("/admin/users", handle(controller.listUsers.bind(controller)));

  r.get("/admin/coupons", handleCollection(controller.listCoupons.bind(controller)));
  r.post("/admin/coupons", handle(controller.createCoupon.bind(controller), { status: 201, message: "Coupon created" }));
  r.patch("/admin/coupons/:code", handle(controller.updateCoupon.bind(controller), { message: "Coupon updated" }));
  r.delete("/admin/coupons/:code", handle(controller.deleteCoupon.bind(controller), { message: "Coupon deleted" }));

  return r;
};
