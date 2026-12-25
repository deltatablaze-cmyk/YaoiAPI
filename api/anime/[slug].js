const { animasu, ok, fail, emptyUpstream, wrap, SLUG_RE } = require("../../lib/handler");
const { detailFallback } = require("../../lib/fallback");
module.exports = wrap(async (req, res) => {
  const slug = String(req.query.slug || "");
  if (!SLUG_RE.test(slug)) return fail(res, 400, "Slug tidak valid.");
  let detail = await animasu.getAnime(slug);
  if (!detail || !detail.title) {
    // Halaman detail diblokir Cloudflare dari Vercel; coba fallback.
    detail = await detailFallback(slug).catch(() => null);
  }
  if (!detail || !detail.title) return emptyUpstream(res, `Detail anime "${slug}"`);
  ok(res, detail);
});
