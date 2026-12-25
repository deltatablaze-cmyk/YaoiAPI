const { animasu, ok, fail, emptyUpstream, send, wrap, SLUG_RE } = require("../../lib/handler");
const { streamsFallback, SOURCE_LABEL } = require("../../lib/fallback");
module.exports = wrap(async (req, res) => {
  const slug = String(req.query.slug || "");
  if (!SLUG_RE.test(slug)) return fail(res, 400, "Slug episode tidak valid.");
  const streams = await animasu.getStreams(slug);
  const usable = (streams || []).filter((s) => s.url);
  if (usable.length) return ok(res, usable, 120);
  // Halaman episode diblokir Cloudflare dari Vercel; coba fallback.
  const fallback = await streamsFallback(slug).catch(() => null);
  if (fallback && fallback.length) {
    return send(res, 200, { status: true, source: SOURCE_LABEL, data: fallback }, 120);
  }
  return emptyUpstream(res, `Stream episode "${slug}"`);
});
