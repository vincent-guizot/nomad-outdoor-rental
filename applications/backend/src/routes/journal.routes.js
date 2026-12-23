const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { JournalController } = require("../controllers/journal.controller");

module.exports = function journalRoutes(service) {
  const controller = new JournalController(service);
  const r = Router();
  r.get("/journal/posts", handle(controller.listPosts.bind(controller)));
  r.get("/journal/posts/:slug", handle(controller.getPost.bind(controller)));
  r.get("/journal/categories", handleCollection(controller.listCategories.bind(controller)));
  r.get("/journal/authors", handleCollection(controller.listAuthors.bind(controller)));
  r.get("/journal/topics", handleCollection(controller.listTopics.bind(controller)));
  r.get("/journal/trending", handle(controller.listTrending.bind(controller)));
  return r;
};
