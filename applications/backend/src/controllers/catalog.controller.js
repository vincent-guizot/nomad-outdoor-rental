const { parse } = require("../common/validation/validate");
const s = require("../validators/catalog.schemas");

class CatalogController {
  constructor(service) {
    this.service = service;
  }

  listCategories() {
    return this.service.listCategories();
  }

  getCategory(req) {
    return this.service.getCategory(parse(s.slugParams, req.params).slug);
  }

  listBrands(req) {
    return this.service.listBrands(parse(s.rentableQuery, req.query));
  }

  listOutdoorActivities(req) {
    return this.service.listOutdoorActivities(parse(s.rentableQuery, req.query));
  }

  listOutdoorFeatures() {
    return this.service.listOutdoorFeatures();
  }

  listProducts(req) {
    return this.service.listProducts(parse(s.productListQuery, req.query));
  }

  getProduct(req) {
    return this.service.getProduct(parse(s.productParams, req.params).idOrSlug);
  }

  relatedProducts(req) {
    return this.service.relatedProducts(parse(s.productParams, req.params).idOrSlug, parse(s.relatedQuery, req.query).limit);
  }

  listReviews(req) {
    return this.service.listReviews(parse(s.productParams, req.params).idOrSlug, parse(s.reviewsQuery, req.query));
  }

  listQuestions(req) {
    return this.service.listQuestions(parse(s.productParams, req.params).idOrSlug);
  }

  listCollections() {
    return this.service.listCollections();
  }

  getCollection(req) {
    return this.service.getCollection(parse(s.slugParams, req.params).slug);
  }

  search(req) {
    return this.service.search(parse(s.searchQuery, req.query).q);
  }
}

module.exports = { CatalogController };
