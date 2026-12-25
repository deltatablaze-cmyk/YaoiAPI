const { send, wrap, BASE_URL } = require("../lib/handler");
module.exports = wrap(async (req, res) => {
  send(res, 200, {
    status: true,
    name: "YaoiAPI",
    description: "REST API scraper Animasu dari library angga7togk/YaoiAPI (MIT), dibungkus untuk Vercel.",
    upstream: BASE_URL,
    endpoints: {
      health: "GET /api/health",
      animes: "GET /api/animes?search=naruto&page=1&sort=update&genre=action&status=&type=&season=&characterType=",
      anime: "GET /api/anime/:slug",
      streams: "GET /api/streams/:episodeSlug",
      genres: "GET /api/genres",
      characters: "GET /api/characters",
      schedule: "GET /api/schedule",
      day: "GET /api/day/:senin|selasa|rabu|kamis|jumat|sabtu|minggu|random",
      alphabet: "GET /api/alphabet/:a-z?page=1",
    },
  }, 60);
});
