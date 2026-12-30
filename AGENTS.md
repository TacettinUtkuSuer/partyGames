# Ajan Çalışma Kuralları

## Temel kural
- Kullanıcı açıkça **`CODE`** yazmadıkça GitHub dosyalarında **hiçbir değişiklik yapılmaz**; yalnızca soru-cevap ve planlama yapılır.
- **`CODE`** komutuyla yapılan tüm değişiklikler her zaman otomatik olarak **`main`** dalına merge edilir.

## Teknik kurallar
- Derleme adımı yok: saf HTML/CSS/JS (ES modülleri). Çalışma anında harici istek (CDN, API) yasak.
- Tüm yollar göreli olmalı; uygulama GitHub Pages alt dizininde çalışır.
- Kart verisi yalnızca `data/` altında durur, oyun koduna gömülmez.
- Bomba kuralları tek kaynaktan gelir: `js/bomb/rules.js`. Hem oyun hem `kilavuz.html` bunu okur.
- Kullanıcı metni (isim, özel kart, içe aktarılan veri) DOM'a yalnızca `h()` ile metin olarak yazılır; `innerHTML` kullanılmaz.
- `localStorage` ve önbellek adları `pg` önekiyle başlar (aynı alan adında başka projeler olabilir).

## Her değişiklikten sonra
```bash
node tools/check-data.mjs   # kart sayıları, tekrarlar, bomba kuralları
node tools/build-sw.mjs     # sw.js dosya listesini ve sürümünü yeniler (ZORUNLU, yoksa cihazlar eski sürümde kalır)
node tools/smoke.mjs        # Playwright ile tüm oyunları dolaşır
```

## Klasörler
- `js/core/` ortak motor (girdi, ses, efekt, oyuncular, deste, kayıt)
- `js/games/` oyun başına bir dosya; `js/registry.js` oyun bilgisi ve kural kartları
- `data/` kart ve görev verileri
