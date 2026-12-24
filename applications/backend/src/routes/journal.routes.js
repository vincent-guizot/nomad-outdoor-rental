const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { JournalController } = require("../controllers/journal.controller");

const r = Router();
r.get("/journal/posts", handle(JournalController.listPosts));
r.get("/journal/posts/:slug", handle(JournalController.getPost));
r.get("/journal/categories", handleCollection(JournalController.listCategories));
r.get("/journal/authors", handleCollection(JournalController.listAuthors));
r.get("/journal/topics", handleCollection(JournalController.listTopics));
r.get("/journal/trending", handle(JournalController.listTrending));

module.exports = r;
