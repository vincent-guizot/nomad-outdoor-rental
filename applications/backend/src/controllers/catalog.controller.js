const { parse } = require("../common/validation/validate");
const { CatalogService } = require("../services/catalog.service");
const s = require("../validators/catalog.schemas");

class CatalogController {
  static listCategories(req) {
    return CatalogService.listCategories(req.app.locals.db);
  }

  static getCategory(req) {
    return CatalogService.getCategory(
      req.app.locals.db,
      parse(s.slugParams, req.params).slug,
    );
  }

  static listBrands(req) {
    return CatalogService.listBrands(
      req.app.locals.db,
      parse(s.rentableQuery, req.query),
    );
  }

  static listOutdoorActivities(req) {
    return CatalogService.listOutdoorActivities(
      req.app.locals.db,
      parse(s.rentableQuery, req.query),
    );
  }

  static listOutdoorFeatures(req) {
    return CatalogService.listOutdoorFeatures(req.app.locals.db);
  }

  static listProducts(req) {
    return CatalogService.listProducts(
      req.app.locals.db,
      parse(s.productListQuery, req.query),
    );
  }

  static getProduct(req) {
    return CatalogService.getProduct(
      req.app.locals.db,
      parse(s.productParams, req.params).idOrSlug,
    );
  }

  static relatedProducts(req) {
    return CatalogService.relatedProducts(
      req.app.locals.db,
      parse(s.productParams, req.params).idOrSlug,
      parse(s.relatedQuery, req.query).limit,
    );
  }

  static listReviews(req) {
    return CatalogService.listReviews(
      req.app.locals.db,
      parse(s.productParams, req.params).idOrSlug,
      parse(s.reviewsQuery, req.query),
    );
  }

  static listQuestions(req) {
    return CatalogService.listQuestions(
      req.app.locals.db,
      parse(s.productParams, req.params).idOrSlug,
    );
  }

  static listCollections(req) {
    return CatalogService.listCollections(req.app.locals.db);
  }

  static getCollection(req) {
    return CatalogService.getCollection(
      req.app.locals.db,
      parse(s.slugParams, req.params).slug,
    );
  }

  static search(req) {
    return CatalogService.search(
      req.app.locals.db,
      parse(s.searchQuery, req.query).q,
    );
  }
}

module.exports = { CatalogController };
