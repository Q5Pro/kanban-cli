# 📌 Kanban CLI

Terminalde çalışan, dosya tabanlı basit bir Kanban görev panosu. IDE'nizi
veya terminali açtığınız anda görevlerinizi görmek için — ayrı bir
tarayıcı sekmesi veya uygulama açmaya gerek kalmadan.

## Özellikler

- 📋 Üç kolonlu klasik Kanban akışı: TODO → DOING → DONE
- 💾 Her proje klasöründe kendi panosu (`.kanban.json` dosyası olarak saklanır)
- 🎨 Renkli, hizalı terminal çıktısı
- ⚡ Anlık ekleme, taşıma, silme komutları
- 🪶 Hafif bağımlılıklar (chalk, boxen) — kurulum saniyeler sürer

## Kurulum

```bash
npm install
npm link   # 'kanban' komutunu global olarak kullanılabilir yapar (opsiyonel)
```

`npm link` yapmazsanız `node index.js` ile de çalıştırabilirsiniz.

## Kullanım

```bash
# Yeni görev ekle (varsayılan: todo kolonu)
kanban add "Yeni özellik geliştir"

# Belirli bir kolona ekle
kanban add "Hata düzelt" --col doing

# Panoyu görüntüle
kanban list

# Görevi başka kolona taşı
kanban move 3 doing
kanban move 3 done

# Görevi sil
kanban remove 3

# Bir kolonu tamamen boşalt
kanban clear done
```

## Örnek çıktı

```
📌 Kanban Panosu

📋 TODO                     🔨 DOING                    ✅ DONE
--------------------------- --------------------------- ---------------------------
#3 Dokümantasyon yaz        #1 Yeni özellik geliştir    #2 Hata düzelt

📋 TODO: 1  |  🔨 DOING: 1  |  ✅ DONE: 1
```

## Neden proje bazlı pano?

Her klasörde ayrı bir `.kanban.json` dosyası tutulur — bu sayede her
proje kendi görev panosuna sahip olur, tıpkı `.git` klasörünün her
projede ayrı olması gibi. İsterseniz bu dosyayı `.gitignore`'a
ekleyerek kişisel görev takibinizi commit'lerin dışında tutabilirsiniz.

## Lisans

MIT


---

> Made in [discord.gg/codeshare](https://discord.gg/codeshare) · [astra-dev.com.tr](https://astra-dev.com.tr)
