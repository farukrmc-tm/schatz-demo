# Schatz

Türkçe arayüzlü Almanca kelime uygulaması. [A1 önizlemesi](https://farukrmc-tm.github.io/schatz-demo/onizleme/#study/a1) ve [artikel örnekleri](https://farukrmc-tm.github.io/schatz-demo/onizleme/#set/a1/u1/9) aynı kayıt alanını kullanır. İlk açılış TestDaF ile başlar. Sonraki ziyaretlerde son seçilen seviye açılır.

## Çalıştırma

Node.js 22 veya üzeri, npm ve yerelde sunmak için Python 3 yeterli. Çalışma zamanında npm paketi, hesap veya sunucu API’si gerekmez.

```sh
npm ci --ignore-scripts
npm run preview
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

[Yerel uygulama](http://127.0.0.1:8000/#study/a1) açılınca kelimeler yüklenir. Çevrimdışı kurulum için ilk ziyarette service worker ve önbellek kurulumu tamamlanmalıdır. Kurulum HTTPS veya localhost ister. Dağıtılacak klasör `dist/`. Sadece bu klasör için `npm run build` yeterli. Dosya listesi ve önbellek sürümü `sw.js` içinde.

Alternatif olarak `npm run preview` komutu `preview/Schatz.html` dosyasını üretir. Güncel masaüstü Chrome’da indirip doğrudan açılabilir. Bu dosya sunucusuz önizleme içindir. GitHub Pages, localhost ve tek dosyada yapılan çalışmalar birbirine aktarılmaz. Dosya konumu, tarayıcı profili veya site adresi değiştiğinde önceki kayıtlar görünmeyebilir.

## İçerik

| Seviye | Kayıt | Konu | Set | Özgün dosya |
| --- | ---: | ---: | ---: | --- |
| A1 | 1.241 | 12 | 120 | [a1.mjs](a1.mjs) |
| A2 | 1.160 | 12 | 109 | [a2.mjs](a2.mjs) |
| TestDaF | 1.696 | 26 | 159 | [data.json](data.json) |
| B1 ve B2 | 0 | 0 | 0 | Kişisel girişe açık |

4.097 kaydın sırası, kimlikleri ve metinleri aynıdır. A1 ve A2’de Netzwerk Neu sayfa bilgileri, TestDaF’ta örnekler ve eski set bağlantıları korunur. Yeni kullanıcı dosyaları depoya gönderilmez.

## Kelime ekleme ve güncelleme

1. Seviye seçip **Kelimeler** bölümünü açın. Boş seviyede **Kelimelerimi ekle** ile başlayın.
2. **Kelime ekle** ile tek kayıt girin veya **İçe aktar** ile UTF-8 CSV, TSV ya da metin seçin. Yapıştırma ve [boş CSV şablonu](kelimeler.csv) da desteklenir. Başlıksız metinde ilk iki sütun Almanca ve Türkçedir. Tek sütunlu ifadede ayırıcı varsa Dosya biçimi altında satır başına tek kelime seçin.
3. **Önizle** ile sütunları, sayıları ve satırları inceleyin. Algılama hatalıysa Sütunlar bölümünde eşleştirmeyi değiştirin. Ek sütunlar ayrıntıda korunur. Hataları satırdan düzelterek veya atlayarak çözün. Listeye aktar düğmesine kadar kayıt yazılmaz.
4. Aynı seviye içindeki `id` sabit olmalıdır. Farklı dosyalarda farklı kimlikler kullanın. Aynı kimlikte boş sütunlar eski bilgiyi silmez. Kimliksiz birebir tekrarlar atlanır. Aynı yazılışta farklı anlam için ayrı kayıt oluşturun veya ilgili kaydı seçin. Eski kaydı koruyup yeni puanlama başlatmak için düzenlemede yeni anlam seçeneğini işaretleyin.
5. **Filtreler** altında koleksiyon oluşturun, seçip adını değiştirin. Kelime satırını açıp **Düzenle** ile üyelikleri yönetin. Kaydet simgesi favorileri değiştirir. Arşivlenen kayıtlar **Filtreler → Arşiv** içinden geri yüklenir.
6. Tek zorunlu alan Almanca. Karşılığı eksik sözcükler aranabilir ve düzenlenebilir. Bunlar anlam sorularına girmez. Kategori ve seviye etiketleri verilen değerlerle sınırlıdır.

## Çalışma

Ana sayfadan bir üniteye, ardından istediğiniz sete girin. Set kartında öğrenilen ve toplam kelime sayısı görünür. Öğrenilen kelimeler mevcut akıllı tekrar kayıtlarından hesaplanır. Yeni bir günde başarılı bir tekrar yapınca sayaç ilerler.

Set içindeki dört çalışma düğmesi doğrudan o seti açar. Sağ üstteki ayar simgesinden her mod için yön, tür, sıra ve tur uzunluğu gibi ilgili tercihleri değiştirebilirsiniz. Değişiklikler cihazda saklanır. Genel tercihlere günlük hedefin yanındaki kalemden de ulaşabilirsiniz.

- Kayıtlı artikeller iki temada da tutarlı biçimde gösterilir. **der** mavi, **die** kırmızı, **das** yeşildir. Artikel sorusunda renk yalnız yanıt açıklandığında görünür. Örnek cümlelerde sözcük taraması yapılmaz.
- Kelime ayrıntısında ve Almanca yüzü açık kartta hoparlöre dokununca cihazdaki Almanca ses kullanılır. Ses kendiliğinden başlamaz. Yerel Almanca ses bulunamazsa uygulama bunu bildirir.
- Akıllı tekrar tek dokunuşla başlar. Cevabı gösterdikten sonra Tekrar, Zor, İyi veya Kolay seçin. Gösterilen süreler önizlemedir. Son puanı geri almak önceki kartı ve sayacı birlikte geri getirir.
- Ayarlar menüsünde seviye bazında hedef, yeni kelime sınırı, soru yönü ve destekleniyorsa titreşim bulunur. Tema tüm seviyelerde ortaktır.
- Planlı çalışma vadesi gelenleri öne alır. Aynı başsözcük hedefte günde bir kez sayılır. Anlam, ters yön, artikel ve çoğul ayrı izlenir. İlk deneme oranı sadece o gün ilk kez yanıtlanan, vadesi gelmiş tekrar aşamasındaki kartları sayar.
- Kartlar, test, ikili eşleştirme ve kelime yarışı serbest çalışmadır. Hatalar, Diğer alıştırmalar içinden tekrar çalışılabilir. Oyun puanları planlı vadeleri değiştirmez.
- Diğer alıştırmalarda yazma, boşluk doldurma, artikel ve çoğul vardır. Yalnızca verilen biçim sorulur. Kaynakta yalnız ek varsa çoğul sorusunda o ek beklenir. Cümledeki biçim farklıysa düzenleme ekranında hedefi açıkça girin. Tek ve tam eşleşmeyen hedefler atlanır. Yazımda NFC ve boşluk normalizasyonu yapılır, harf büyüklüğü korunur. Ek yazımlar `|` ile ayrılabilir. Arama için kullanılan klavye kolaylıkları otomatik doğru sayılmaz.

## Veri ve test

Kişisel içerik, puanlar ve olaylar tarayıcının IndexedDB alanında saklanır. Eski `schatz:v2:` kayıtları ilk açılışta taşınır, özgün kayıtlar silinmez. Önceki oyunlarla birleşik günlük toplamlar İlerleme’de ayrıca gösterilir. Tarayıcı verilerini temizlemek yerel geçmişi ve kişisel ekleri silebilir. Eşitleme ve otomatik yedekleme yoktur.

```sh
npm run check
npm test
npm run preview
npm install --no-save --no-package-lock playwright@1.56.1 typescript@5.9.3
npx playwright install chromium
npm run test:browser
npx tsc --allowJs --checkJs --noEmit --skipLibCheck --target es2022 --module nodenext store.mjs vocab.mjs
```

Test araçları ayrı kurulur. Kurulu Chrome’u kullanmak için `CHROME_CHANNEL=chrome npm run test:browser` çalıştırın. [GitHub Actions](.github/workflows/check.yml) geliştirme dalında doğrulama yapar. Canlı siteye dağıtım yapmaz.

[Doğrulama](QA.md) · [Tasarım](DESIGN.md) · [Teknik araştırma](RESEARCH.md) · [Lisanslar](THIRD_PARTY_NOTICES.md)
