#!/data/data/com.termux/files/usr/bin/bash
cd "$HOME/alfiliator" || exit 1
rm -rf docs; mkdir -p docs
python3 src/mkicon.py docs
touch docs/.nojekyll
for f in src/body/*.html; do
  n=$(basename "$f")
  {
    printf '<!doctype html>\n<html lang="id"><head><meta charset="utf-8">\n'
    printf '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
    printf '<title>ALFILIATOR — %s</title>\n' "${n%.html}"
    printf '<meta name="theme-color" content="#04070a">\n'
    printf '<meta name="description" content="Studio web, aplikasi, keamanan siber, dan otomasi.">\n'
    printf '<link rel="icon" href="data:image/svg+xml,%%3Csvg xmlns=%%27http://www.w3.org/2000/svg%%27 viewBox=%%270 0 24 24%%27 fill=%%27none%%27 stroke=%%27%%234ade80%%27 stroke-width=%%271.6%%27%%3E%%3Cpath d=%%27M12 2l8.5 5v10L12 22l-8.5-5V7z%%27/%%3E%%3Ccircle cx=%%2712%%27 cy=%%2712%%27 r=%%273%%27/%%3E%%3C/svg%%3E">\n'
    printf '<link rel="manifest" href="manifest.webmanifest">\n'
    printf '<link rel="apple-touch-icon" href="icon-192.png">\n'
    printf '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    printf '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
    printf '<meta property="og:type" content="website">\n'
    printf '<meta property="og:site_name" content="ALFILIATOR">\n'
    printf '<meta property="og:title" content="ALFILIATOR // WZ-GHOST — Studio Web, Aplikasi &amp; Keamanan">\n'
    printf '<meta property="og:description" content="Web, aplikasi, keamanan siber, dan otomasi. 50 produk siap dipesan.">\n'
    printf '<meta property="og:url" content="https://yuana448.github.io/-alfiliator-core-wz-ghost/">\n'
    printf '<meta property="og:image" content="https://yuana448.github.io/-alfiliator-core-wz-ghost/og.jpg">\n'
    printf '<meta name="twitter:card" content="summary_large_image">\n'
    printf '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    printf '<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">\n'
    printf '<style>\n'; cat src/style.css; printf '\n</style>\n</head><body>\n'
    cat "$f"
    printf '\n<script>\n'; cat src/app.js; printf '\n</script>\n'
    printf '<script>\n'; cat src/i18n.js; printf '\n</script>\n'
    printf '<script>\n'; cat src/bg.js; printf '\n</script>\n'
    case "$n" in
      index.html)
        printf '<script>\n'; cat src/data.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/hero.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/feat.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/car3d.js; printf '\n</script>\n' ;;
      apps.html)
        printf '<script>\n'; cat src/data.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/apps.js; printf '\n</script>\n' ;;
      komunitas.html)
        printf '<script>\n'; cat src/rooms.js; printf '\n</script>\n' ;;
      diskusi.html)
        printf '<script>\n'; cat src/discuss.js; printf '\n</script>\n' ;;
      radar.html)
        printf '<script>\n'; cat src/radar.js; printf '\n</script>\n' ;;
      pdp.html)
        printf '<script>\n'; cat src/pdp.js; printf '\n</script>\n' ;;
      akun.html)
        printf '<script>\n'; cat src/akun.js; printf '\n</script>\n' ;;
      status.html)
        printf '<script>\n'; cat src/status.js; printf '\n</script>\n' ;;
      laporan.html)
        printf '<script>\n'; cat src/report.js; printf '\n</script>\n' ;;
      marketplace.html)
        printf '<script>\n'; cat src/market.js; printf '\n</script>\n' ;;
      afiliasi.html)
        printf '<script>\n'; cat src/afiliasi.js; printf '\n</script>\n' ;;
      api.html)
        printf '<script>\n'; cat src/api.js; printf '\n</script>\n' ;;
      admin.html)
        printf '<script>\n'; cat src/admin.js; printf '\n</script>\n' ;;
      kunci.html)
      cat src/body/kunci.html ;;
      roadmap.html)
        printf '<script>\n'; cat src/roadmap.js; printf '\n</script>\n' ;;
      tools.html)
        printf '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n'
        printf '<script>\n'; cat src/tools.js; printf '\n</script>\n' ;;
      security.html)
        printf '<script>\n'; cat src/security.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/probe.js; printf '\n</script>\n' ;;
      device.html)
        printf '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n'
        printf '<script>\n'; cat src/device.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/pindai.js; printf '\n</script>\n' ;;
      ai.html)
        printf '<script>\n'; cat src/ai.js; printf '\n</script>\n' ;;
    esac
    printf '<script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfessionalService","name":"ALFILIATOR","alternateName":"WZ-GHOST","url":"https://yuana448.github.io/-alfiliator-core-wz-ghost/","email":"ptswincwt@gmail.com","telephone":"+6281292442362","areaServed":"ID","sameAs":["https://github.com/yuana448","https://x.com/Leon63921453481","https://www.instagram.com/javanova666/"]}</script>\n'
    printf '</body></html>\n'
  } > "docs/$n"
done
cat > docs/manifest.webmanifest <<'M_EOF'
{"name":"ALFILIATOR","short_name":"ALFILIATOR","start_url":"./","display":"standalone","background_color":"#04070a","theme_color":"#04070a","lang":"id","dir":"ltr","scope":"./","prefer_related_applications":false,"orientation":"any",
"icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"},{"src":"icon.svg","sizes":"any","type":"image/svg+xml","purpose":"any"}],
"shortcuts":[{"name":"Radar kebocoran","url":"radar.html"},{"name":"Pemindai perangkat","url":"device.html"},{"name":"Katalog aplikasi","url":"apps.html"}]}
M_EOF
cat > docs/robots.txt <<'X_EOF'
User-agent: *
Allow: /
Sitemap: https://yuana448.github.io/-alfiliator-core-wz-ghost/sitemap.xml
X_EOF
{
  printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  for f in docs/*.html; do
    b=$(basename "$f")
    [ "$b" = "404.html" ] && continue
    printf '  <url><loc>https://yuana448.github.io/-alfiliator-core-wz-ghost/%s</loc><priority>0.8</priority></url>\n' "$b"
  done
  printf '</urlset>\n'
} > docs/sitemap.xml
echo "build: $(ls docs/*.html | wc -l) halaman"
echo "inject: mesin global"
python3 src/inject.py
