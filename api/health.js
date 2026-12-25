const { axios, BASE_URL, send, wrap } = require("../lib/handler");

// Probe beberapa path upstream sekaligus: Cloudflare Animasu terbukti
// memblokir path tertentu (detail/episode) dari datacenter sementara
// path lain lolos, jadi satu angka "sehat" saja menyesatkan.
const PROBES = [
  ["home", "/"],
  ["pencarian", "/pencarian/"],
  ["jadwal", "/jadwal/"],
  ["genre", "/kumpulan-genre-anime-lengkap/"],
];

module.exports = wrap(async (req, res) => {
  const started = Date.now();
  const probes = {};
  await Promise.all(
    PROBES.map(async ([name, path]) => {
      const t = Date.now();
      try {
        const r = await axios.get(BASE_URL + path, { timeout: 15000 });
        probes[name] = { status: r.status, ms: Date.now() - t };
      } catch (err) {
        probes[name] = {
          status: (err.response && err.response.status) || 0,
          ms: Date.now() - t,
          message: err.message,
        };
      }
    })
  );
  const homeOk = probes.home && probes.home.status === 200;
  send(
    res,
    homeOk ? 200 : 502,
    {
      status: homeOk,
      upstream: BASE_URL,
      upstreamMs: Date.now() - started,
      probes,
      note: "Halaman detail/episode Animasu membalas 403 Cloudflare dari datacenter; endpoint detail/streams memakai fallback Nexadev berlabel.",
    },
    0
  );
});
