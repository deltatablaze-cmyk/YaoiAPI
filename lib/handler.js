// Pembungkus REST untuk library YaoiAPI (angga7togk/YaoiAPI, MIT).
// Domain Animasu pindah dari v9.animasu.cc (default repo, Feb 2025)
// ke v21.animasu.dog; bisa dioverride lewat env ANIMASU_BASE_URL
// kalau domainnya pindah lagi, tanpa ubah kode.
process.env.ANIMASU_BASE_URL =
  process.env.ANIMASU_BASE_URL || "https://v21.animasu.dog";

const axios = require("axios");
const { animasu } = require("../dist/index.js");

// Library aslinya tidak memasang timeout; batasi supaya fungsi
// Vercel tidak menggantung sampai batas durasinya.
axios.defaults.timeout = 20000;

const BASE_URL = process.env.ANIMASU_BASE_URL;

function send(res, status, body, cacheSeconds) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (cacheSeconds) {
    res.setHeader(
      "Cache-Control",
      `public, s-maxage=${cacheSeconds}, stale-while-revalidate=600`
    );
  } else {
    res.setHeader("Cache-Control", "no-store");
  }
  res.status(status).json(body);
}

function ok(res, data, cacheSeconds = 300) {
  send(res, 200, { status: true, data }, cacheSeconds);
}

function fail(res, status, message) {
  send(res, status, { status: false, message }, 0);
}

// Hasil kosong dari scraper bisa berarti upstream berubah/memblokir,
// bukan "tidak ada data" — laporkan jujur sebagai 502, kecuali
// pencarian yang memang boleh kosong.
function emptyUpstream(res, what) {
  fail(
    res,
    502,
    `${what} kosong dari upstream ${BASE_URL}. Domain/struktur Animasu mungkin berubah atau request diblokir.`
  );
}

function wrap(fn) {
  return async (req, res) => {
    if (req.method === "OPTIONS") return send(res, 204, {});
    if (req.method !== "GET") return fail(res, 405, "Method tidak didukung, pakai GET.");
    try {
      await fn(req, res);
    } catch (err) {
      fail(res, 500, `Error: ${err && err.message ? err.message : err}`);
    }
  };
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/i;

// Upstream kadang membalas 403 sesaat dari datacenter. Hasil kosong
// tidak di-cache lagi di library, jadi coba sekali lagi sebelum
// menyerah — bukan mengembalikan kosong yang terlihat sukses.
async function retryEmpty(fn, isEmpty) {
  let result = await fn(false);
  if (isEmpty(result)) {
    await new Promise((r) => setTimeout(r, 800));
    result = await fn(true);
  }
  return result;
}

module.exports = { animasu, axios, BASE_URL, send, ok, fail, emptyUpstream, wrap, SLUG_RE, retryEmpty };
