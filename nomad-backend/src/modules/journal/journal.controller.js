const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { bool, listQuery, parse, z } = require("../../common/validation/validate");

const postsQuery = listQuery(["latest", "oldest", "popular"]).extend({
  category: z.string().max(40).optional(),
  topic: z.string().max(40).optional(),
  author: z.string().max(80).optional(),
  featured: bool,
  editorsPick: bool,
});
const slugParams = z.object({ slug: z.string().min(1).max(160) });

module.exports = function journalController(service) {
  const r = Router();
  r.get("/journal/posts", handle((req) => service.listPosts(parse(postsQuery, req.query))));
  r.get("/journal/posts/:slug", handle((req) => service.getPost(parse(slugParams, req.params).slug)));
  r.get("/journal/categories", handle(() => service.listCategories()));
  r.get("/journal/authors", handle(() => service.listAuthors()));
  r.get("/journal/topics", handle(() => service.listTopics()));
  r.get("/journal/trending", handle(() => service.listTrending()));
  return r;
};
