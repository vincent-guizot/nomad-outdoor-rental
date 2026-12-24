const { bool, listQuery, z } = require("../common/validation/validate");

const postsQuery = listQuery([
  "createdAt",
  "-createdAt",
  "latest",
  "oldest",
  "popular",
]).extend({
  category: z.string().max(40).optional(),
  topic: z.string().max(40).optional(),
  author: z.string().max(80).optional(),
  featured: bool,
  editorsPick: bool,
});
const slugParams = z.object({ slug: z.string().min(1).max(160) });

module.exports = { postsQuery, slugParams };
