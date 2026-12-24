const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { CatalogController } = require("../controllers/catalog.controller");

const r = Router();
r.get("/categories", handleCollection(CatalogController.listCategories));
r.get("/categories/:slug", handle(CatalogController.getCategory));
r.get("/brands", handleCollection(CatalogController.listBrands));
r.get("/outdoor-activities", handleCollection(CatalogController.listOutdoorActivities));
r.get("/outdoor-features", handleCollection(CatalogController.listOutdoorFeatures));

r.get("/products", handle(CatalogController.listProducts));
r.get("/products/:idOrSlug", handle(CatalogController.getProduct));
r.get("/products/:idOrSlug/related", handle(CatalogController.relatedProducts));
r.get("/products/:idOrSlug/reviews", handle(CatalogController.listReviews));
r.get("/products/:idOrSlug/questions", handleCollection(CatalogController.listQuestions));

r.get("/collections", handleCollection(CatalogController.listCollections));
r.get("/collections/:slug", handle(CatalogController.getCollection));
r.get("/search", handle(CatalogController.search));

module.exports = r;
