const { Router } = require("express");
const { handle, handleCollection } = require("../../common/contract/handler");
const { parse } = require("../../common/validation/validate");

const { postsQuery, slugParams } = require("./journal.schemas");

module.exports = function journalController(service) {
  const r = Router();
  r.get("/journal/posts", handle((req) => service.listPosts(parse(postsQuery, req.query))));
  r.get("/journal/posts/:slug", handle((req) => service.getPost(parse(slugParams, req.params).slug)));
  r.get("/journal/categories", handleCollection(() => service.listCategories()));
  r.get("/journal/authors", handleCollection(() => service.listAuthors()));
  r.get("/journal/topics", handleCollection(() => service.listTopics()));
  r.get("/journal/trending", handle(() => service.listTrending()));
  return r;
};
