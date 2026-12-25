// Fallback detail/streams lewat API Nexadev (api.nexadev.my.id/animasu/),
// jalur yang sama yang sudah terbukti dipakai Nimehub/AniNexa.
//
// Kenapa perlu: halaman detail (/anime/:slug/) dan episode Animasu
// membalas 403 Cloudflare ("Attention Required!") untuk request dari
// IP datacenter Vercel (diuji region iad1 & sin1, UA lama & baru),
// sedangkan list/search/genre/jadwal lolos 200. Parser YaoiAPI tetap
// dicoba duluan; fallback ini hanya dipakai kalau hasilnya kosong,
// dan responsnya diberi label source supaya jujur asal datanya.
const axios = require("axios");
const { BASE_URL } = require("./handler");

const NEXADEV = "https://api.nexadev.my.id/animasu/?";
const SOURCE_LABEL =
  "nexadev-fallback (halaman detail/episode Animasu diblokir Cloudflare dari Vercel)";

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function lastSegment(url) {
  return String(url || "").replace(/\/+$/, "").split("/").pop() || "";
}

async function nexadev(query) {
  const res = await axios.get(NEXADEV + query, {
    timeout: 20000,
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  if (!res.data || res.data.success !== true) return null;
  return res.data.data || null;
}

// Bentuknya disamakan dengan AnimeDetail YaoiAPI.
async function detailFallback(slug) {
  const link = `${BASE_URL}/anime/${slug}/`;
  const data = await nexadev(`details=${encodeURIComponent(link)}`);
  if (!data || !data.title) return null;
  const info = data.info || {};
  const statusRaw = String(info["Status"] || "");
  return {
    slug,
    title: data.title,
    synonym: "",
    synopsis: data.sinopsis || "",
    image: data.image || "",
    rating: Number(data.rating) || 0,
    author: "",
    genres: (data.genres || []).map((name) => ({
      name,
      slug: slugify(name),
    })),
    characterTypes: [],
    status: /selesai|tamat|complete/i.test(statusRaw)
      ? "COMPLETE"
      : statusRaw
        ? "ONGOING"
        : "UPCOMING",
    aired: info["Dirilis"] || "Unknown",
    type: info["Tipe"] || "Unknown",
    episode: info["Episode"] || "Unknown",
    duration: info["Durasi"] || "Unknown",
    studio: info["Studio"] || "Unknown",
    season: info["Season"] || "Unknown",
    trailer: "",
    updateAt: info["Diperbarui pada"] || "",
    episodes: (data.episodes || []).map((ep) => ({
      episode: ep.title || `Episode ${ep.episode || ""}`.trim(),
      slug: lastSegment(ep.episodeUrl),
    })),
    batches: [],
    source: SOURCE_LABEL,
  };
}

// Bentuknya disamakan dengan Stream[] YaoiAPI: [{ name, url }].
async function streamsFallback(episodeSlug) {
  const link = `${BASE_URL}/${episodeSlug}/`;
  const data = await nexadev(`stream=${encodeURIComponent(link)}`);
  if (!data) return null;
  const streams = [];
  const seen = new Set();
  const add = (name, url) => {
    const clean = String(url || "").trim();
    if (!/^https?:\/\//i.test(clean) || seen.has(clean)) return;
    seen.add(clean);
    streams.push({ name: name || "Server", url: clean });
  };
  for (const alt of data.alternativeLinks || []) add(alt.server, alt.url);
  add("Default", data.streamUrl);
  return streams.length ? streams : null;
}

module.exports = { detailFallback, streamsFallback, SOURCE_LABEL };
