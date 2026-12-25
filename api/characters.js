const { animasu, ok, emptyUpstream, wrap, retryEmpty } = require("../lib/handler");
module.exports = wrap(async (req, res) => {
  const characters = await retryEmpty((noCache) => animasu.getCharacters({ noCache }), (r) => !r.length);
  if (!characters.length) return emptyUpstream(res, "Daftar tipe karakter");
  ok(res, characters, 3600);
});
