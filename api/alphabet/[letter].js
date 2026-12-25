const { animasu, ok, fail, wrap, retryEmpty } = require("../../lib/handler");
module.exports = wrap(async (req, res) => {
  const letter = String(req.query.letter || "");
  if (!/^[a-z0-9]$/i.test(letter)) return fail(res, 400, "Huruf harus satu karakter a-z atau 0-9.");
  const page = Math.max(1, parseInt((req.query || {}).page, 10) || 1);
  const result = await retryEmpty((noCache) => animasu.getAnimesByAlphabet(letter, page, { noCache }), (r) => !r.data.length);
  ok(res, result, 1800);
});
