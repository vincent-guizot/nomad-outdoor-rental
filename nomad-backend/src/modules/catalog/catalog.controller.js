const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { parse } = require("../../common/validation/validate");
const s = require("./catalog.schemas");

/** Endpoint katalog publik (tanpa login). Controller hanya membaca input & memanggil service. */
module.exports = function catalogController(service) {
  const r = Router();
  r.get("/categories", handle(() => service.listCategories()));
  r.get("/categories/:slug", handle((req) => service.getCategory(parse(s.slugParams, req.params).slug)));
  r.get("/brands", handle((req) => service.listBrands(parse(s.rentableQuery, req.query))));
  r.get("/outdoor-activities", handle((req) => service.listOutdoorActivities(parse(s.rentableQuery, req.query))));
  r.get("/outdoor-features", handle(() => service.listOutdoorFeatures()));

  r.get("/products", handle((req) => service.listProducts(parse(s.productListQuery, req.query))));
  r.get("/products/:idOrSlug", handle((req) => service.getProduct(parse(s.productParams, req.params).idOrSlug)));
  r.get(
    "/products/:idOrSlug/related",
    handle((req) => service.relatedProducts(parse(s.productParams, req.params).idOrSlug, parse(s.relatedQuery, req.query).limit)),
  );
  r.get(
    "/products/:idOrSlug/reviews",
    handle((req) => service.listReviews(parse(s.productParams, req.params).idOrSlug, parse(s.reviewsQuery, req.query))),
  );
  r.get("/products/:idOrSlug/questions", handle((req) => service.listQuestions(parse(s.productParams, req.params).idOrSlug)));

  r.get("/collections", handle(() => service.listCollections()));
  r.get("/collections/:slug", handle((req) => service.getCollection(parse(s.slugParams, req.params).slug)));
  r.get("/search", handle((req) => service.search(parse(s.searchQuery, req.query).q)));
  return r;
};
