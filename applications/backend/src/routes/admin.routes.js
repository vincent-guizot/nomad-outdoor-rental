const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { requireRoles } = require("../common/auth/guards");
const { AdminController } = require("../controllers/admin.controller");

const r = Router();
r.use("/admin", requireRoles("ADMIN"));

r.get("/admin/overview", handle(AdminController.overview));

r.post("/admin/products", handle(AdminController.createProduct, { status: 201, message: "Product created" }));
r.patch("/admin/products/:id", handle(AdminController.updateProduct, { message: "Product updated" }));
r.delete("/admin/products/:id", handle(AdminController.deleteProduct, { message: "Product deleted" }));

r.post("/admin/categories", handle(AdminController.createCategory, { status: 201, message: "Category created" }));
r.patch("/admin/categories/:slug", handle(AdminController.updateCategory, { message: "Category updated" }));
r.delete("/admin/categories/:slug", handle(AdminController.deleteCategory, { message: "Category deleted" }));

r.get("/admin/transactions", handle(AdminController.listTransactions));
r.get("/admin/transactions/:id", handle(AdminController.getTransaction));
r.patch("/admin/transactions/:id", handle(AdminController.updateTransaction, { message: "Transaction updated" }));

r.get("/admin/users", handle(AdminController.listUsers));
r.get("/admin/users/:id", handle(AdminController.getUser));
r.post("/admin/users", handle(AdminController.createUser, { status: 201, message: "Account created" }));
r.patch("/admin/users/:id", handle(AdminController.updateUser, { message: "Account updated" }));
r.delete("/admin/users/:id", handle(AdminController.deleteUser, { message: "Account deleted" }));

r.get("/admin/coupons", handleCollection(AdminController.listCoupons));
r.post("/admin/coupons", handle(AdminController.createCoupon, { status: 201, message: "Coupon created" }));
r.patch("/admin/coupons/:code", handle(AdminController.updateCoupon, { message: "Coupon updated" }));
r.delete("/admin/coupons/:code", handle(AdminController.deleteCoupon, { message: "Coupon deleted" }));

r.get("/admin/reviews", handle(AdminController.listReviews));
r.post("/admin/reviews", handle(AdminController.createReview, { status: 201, message: "Review created" }));
r.patch("/admin/reviews/:id", handle(AdminController.updateReview, { message: "Review updated" }));
r.delete("/admin/reviews/:id", handle(AdminController.deleteReview, { message: "Review deleted" }));

module.exports = r;
