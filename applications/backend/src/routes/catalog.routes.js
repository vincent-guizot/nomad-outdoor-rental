const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { CatalogController } = require("../controllers/catalog.controller");

module.exports = function catalogRoutes(service) {
  const controller = new CatalogController(service);
  const r = Router();
  r.get("/categories", handleCollection(controller.listCategories.bind(controller)));
  r.get("/categories/:slug", handle(controller.getCategory.bind(controller)));
  r.get("/brands", handleCollection(controller.listBrands.bind(controller)));
  r.get("/outdoor-activities", handleCollection(controller.listOutdoorActivities.bind(controller)));
  r.get("/outdoor-features", handleCollection(controller.listOutdoorFeatures.bind(controller)));

  r.get("/products", handle(controller.listProducts.bind(controller)));
  r.get("/products/:idOrSlug", handle(controller.getProduct.bind(controller)));
  r.get(
    "/products/:idOrSlug/related",
    handle(controller.relatedProducts.bind(controller)),
  );
  r.get(
    "/products/:idOrSlug/reviews",
    handle(controller.listReviews.bind(controller)),
  );
  r.get("/products/:idOrSlug/questions", handleCollection(controller.listQuestions.bind(controller)));

  r.get("/collections", handleCollection(controller.listCollections.bind(controller)));
  r.get("/collections/:slug", handle(controller.getCollection.bind(controller)));
  r.get("/search", handle(controller.search.bind(controller)));
  return r;
};
