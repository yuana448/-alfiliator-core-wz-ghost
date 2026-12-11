#!/data/data/com.termux/files/usr/bin/bash
cd "$HOME/alfiliator" || exit 1
rm -rf docs; mkdir -p docs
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
    printf '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    printf '<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">\n'
    printf '<style>\n'; cat src/style.css; printf '\n</style>\n</head><body>\n'
    cat "$f"
    printf '\n<script>\n'; cat src/app.js; printf '\n</script>\n'
    case "$n" in
      index.html)
        printf '<script>\n'; cat src/data.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/hero.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/feat.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/car3d.js; printf '\n</script>\n' ;;
      apps.html)
        printf '<script>\n'; cat src/data.js; printf '\n</script>\n'
        printf '<script>\n'; cat src/apps.js; printf '\n</script>\n' ;;
      roadmap.html)
        printf '<script>\n'; cat src/roadmap.js; printf '\n</script>\n' ;;
      tools.html)
        printf '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n'
        printf '<script>\n'; cat src/tools.js; printf '\n</script>\n' ;;
      security.html)
        printf '<script>\n'; cat src/security.js; printf '\n</script>\n' ;;
      device.html)
        printf '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n'
        printf '<script>\n'; cat src/device.js; printf '\n</script>\n' ;;
      ai.html)
        printf '<script>\n'; cat src/ai.js; printf '\n</script>\n' ;;
    esac
    printf '</body></html>\n'
  } > "docs/$n"
done
cat > docs/manifest.webmanifest <<'M_EOF'
{"name":"ALFILIATOR","short_name":"ALFILIATOR","start_url":"./","display":"standalone","background_color":"#04070a","theme_color":"#04070a"}
M_EOF
echo "build: $(ls docs/*.html | wc -l) halaman"
