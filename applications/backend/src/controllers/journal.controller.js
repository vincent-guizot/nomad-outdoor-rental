const { parse } = require("../common/validation/validate");
const { postsQuery, slugParams } = require("../validators/journal.schemas");

class JournalController {
  constructor(service) {
    this.service = service;
  }

  listPosts(req) {
    return this.service.listPosts(parse(postsQuery, req.query));
  }

  getPost(req) {
    return this.service.getPost(parse(slugParams, req.params).slug);
  }

  listCategories() {
    return this.service.listCategories();
  }

  listAuthors() {
    return this.service.listAuthors();
  }

  listTopics() {
    return this.service.listTopics();
  }

  listTrending() {
    return this.service.listTrending();
  }
}

module.exports = { JournalController };
