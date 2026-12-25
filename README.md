# YaoiAPI — Vercel

REST API scraper Animasu yang dibungkus dari library
[angga7togk/YaoiAPI](https://github.com/angga7togk/YaoiAPI) (MIT, v1.0.7,
terakhir diperbarui 13 Feb 2025) supaya bisa di-deploy sebagai serverless
functions di Vercel. Repo aslinya adalah library npm (`npm i yaoi`), bukan
server, jadi folder `api/` + `lib/handler.js` di sini adalah pembungkusnya;
`src/` adalah source asli library-nya.

## Perubahan dari repo asli

- Default `ANIMASU_BASE_URL` diganti dari `https://v9.animasu.cc`
  (sudah tidak terjangkau) ke `https://v21.animasu.dog`, domain Animasu
  saat ini. Kalau domainnya pindah lagi, cukup set env
  `ANIMASU_BASE_URL` di Vercel, tanpa ubah kode.
- Timeout axios 20 detik (aslinya tanpa timeout).
- Hasil kosong dari upstream dilaporkan jujur sebagai `502`
  `{ status: false, message }`, bukan array kosong yang terlihat sukses.
  Pencarian tanpa hasil tetap `200` dengan data kosong.
- Source lain di README asli (Otakudesu, Zoronime, Kuramanime) memang
  belum diimplementasikan di library-nya — hanya Animasu yang ada.
- **Detail & streams**: halaman `/anime/:slug/` dan episode Animasu
  membalas 403 Cloudflare untuk IP datacenter Vercel (diuji region
  iad1 & sin1, UA lama & baru), sedangkan list/search/genre/jadwal
  lolos. Parser YaoiAPI tetap dicoba duluan; kalau kosong, dipakai
  fallback API Nexadev (`api.nexadev.my.id/animasu/`, jalur yang sama
  dengan Nimehub/AniNexa) dan respons diberi label `source:
  "nexadev-fallback ..."`. Bentuk datanya disamakan dengan tipe
  YaoiAPI. Hapus `lib/fallback.js` + pemanggilnya kalau tidak mau.
- Parser jadwal tidak lagi membuat kunci hari kosong; alphabet
  mengambil gambar dari `src` bila `data-src` kosong dan membuang
  awalan `Jenis:` dari tipe.
- Fungsi Vercel di region bawaan `iad1`: di `sin1` path
  `/pencarian/` ikut kena 403 Cloudflare (25 Des 2026), di `iad1`
  list/search lolos pada pengujian yang sama.
- Hasil kosong tidak di-cache (aslinya di-cache 10 menit, jadi satu
  403 sesaat membekukan endpoint) dan handler mencoba sekali lagi
  sebelum membalas kosong/502.

## Endpoint

Semua `GET`, CORS `*`, respons `{ status, data }`:

| Endpoint | Keterangan |
| --- | --- |
| `/api/health` | Cek upstream Animasu (status, latensi) |
| `/api/animes?search=&page=&sort=&genre=&status=&type=&season=&characterType=` | Daftar/pencarian anime |
| `/api/anime/:slug` | Detail anime + episode + batch |
| `/api/streams/:episodeSlug` | Server stream episode |
| `/api/genres` | Daftar genre |
| `/api/characters` | Daftar tipe karakter (MC) |
| `/api/schedule` | Jadwal Senin–Minggu + random |
| `/api/day/:hari` | Jadwal satu hari (`senin`…`minggu`, `random`) |
| `/api/alphabet/:huruf?page=` | Daftar anime per huruf awal |

Dokumentasi method library aslinya ada di `docs-animasu-original.md`.

## Deploy

```bash
npm install
npm run build   # tsc -> dist/
```

Di Vercel build command-nya sudah diatur di `vercel.json`
(`npm run build`). Env opsional: `ANIMASU_BASE_URL`, `CACHE_TTL`
(lihat `.env.example`).

## Kredit

Library asli © Angga7Togk, lisensi MIT. Pembungkus Vercel oleh DeltaBlaze.
