const { parse } = require("../common/validation/validate");
const { JournalService } = require("../services/journal.service");
const { postsQuery, slugParams } = require("../validators/journal.schemas");

class JournalController {
  static listPosts(req) {
    return JournalService.listPosts(
      req.app.locals.db,
      parse(postsQuery, req.query),
    );
  }

  static getPost(req) {
    return JournalService.getPost(
      req.app.locals.db,
      parse(slugParams, req.params).slug,
    );
  }

  static listCategories(req) {
    return JournalService.listCategories(req.app.locals.db);
  }

  static listAuthors(req) {
    return JournalService.listAuthors(req.app.locals.db);
  }

  static listTopics(req) {
    return JournalService.listTopics(req.app.locals.db);
  }

  static listTrending(req) {
    return JournalService.listTrending(req.app.locals.db);
  }
}

module.exports = { JournalController };
