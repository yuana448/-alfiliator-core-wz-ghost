# ALFILIATOR // WZ-GHOST

Studio web, aplikasi, keamanan siber, dan otomasi.

## Struktur
- `src/` — sumber: CSS, JS, potongan halaman
- `docs/` — hasil build, dipakai GitHub Pages
- `build.sh` — gabungkan jadi halaman mandiri

## Build dan jalankan
    bash build.sh
    python3 -m http.server 9277 --directory docs

## Rilis
Settings → Pages → Branch `main`, folder `/docs`.
