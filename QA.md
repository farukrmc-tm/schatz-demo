# Schatz görsel kontrolleri · 16 Aralık 2026

[Canlı önizleme](https://farukrmc-tm.github.io/schatz-demo/onizleme/#study/a1) · [Sessiz kartlar](https://farukrmc-tm.github.io/schatz-demo/onizleme/#set/a1/u1/9)

Her turda ayrı bir Chrome profiliyle 375, 390, 430, 768, 820 ve 1024 px genişlikte 24 görünüm kaydedildi. Ekran görüntüleri ve dokunma kaydı ilgili koşunun `schatz-mobile` arşivinde yer alır. Fiziksel telefon veya tablet kullanılmadı.

| Koşu | Görsel kontrol |
| --- | --- |
| [Kartlar](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49509362569) | Grandstander, sarı vurgu ve kartın iki yüzü kontrol edildi. Ses düğmeleri ve telaffuz kodu kaldırıldı. |
| [Günlük çalışma](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49877269476) | Berlin çizimi, ünite simgeleri ve modlar karşılaştırıldı. 375 px ekranda eşleştirme etiketi ikinci satıra taşıyordu. |
| [Telefon](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49877985734) | Dört modun adı 375 px genişlikte tek satıra sığdı. Başlanmamış konularda yinelenen sıfır oranları kaldırıldı. |
| [Tablet](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49878582456) | A1 Ünite 1 üçer setlik üç sıra halinde görüntülendi. Modlar sette tek sıraya alındı. %150 yazı boyutu ve 320 px ana sayfa incelendi. |
| [Kısa ekran](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49879194236) | 320 × 568 ekranda hafta tek satırda. İlk ünitenin başlığı alt menünün üstünde görünür durumda. Çevrimdışı açılış, geri dönüş, çift dokunma ve 33 birim testi geçti. |

## 15 Aralık 2026

[Önceki görünüm](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49506433411) · [Canlı önizleme](https://farukrmc-tm.github.io/schatz-demo/onizleme/#study/a1)

## İnceleme turları

Görüntüler Playwright ile ayrı test profillerinde kaydedilir. Her koşunun `schatz-mobile` arşivinde ilgili ekranlar vardır. Ara sürümlerde karşılaşılan kontrol hataları son koşuda yeniden sınanır.

| Ekran | İnceleme ve düzeltme |
| --- | --- |
| [Başlangıç](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49502308807) | Set 9’da başlıklar, mod açıklamaları ve çizimler ilk iki satır dışındaki kelimeleri aşağı itiyordu. |
| [Birinci tur](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49503837236) | Sadeleşen ana ekran ve set listesi incelendi. Boş kart notu ayırıcısı kaldırıldı. Test seçicileri iç içe artikel metnini ayrı bir yanıt olarak saymayacak şekilde düzeltildi. |
| [İkinci tur](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49504769703) | Çoğul bilgisi yanıt yüzüne geçti. Yatay tablet ekranında TestDaF etiketi ve 320 px ekranda geri dönüş konumu için düzeltme yapıldı. |
| [Üçüncü tur](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49505315252) | Etiket tek satırda kaldı. Dokunma ve kaydırma testleri geçti. Artikel sorusunda Bilmiyorum eyleminden sonra doğru cevabın yanında çarpı görülüyordu. |
| [Dördüncü tur](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49506045852) | Artikel, yanıt verilince doğrudan ismin yanında gösterildi. Uzun TestDaF seçeneklerinde eğik çizgiden sonra sözcük bölünmeden satır atlanabilmesi için kırılma noktası eklendi. |

## Kapsam

- 375, 390 ve 430 px genişlikte iki sütun ve 80 px set yüksekliği. 768, 820 ve 1024 px genişlikte üç sütun ve 84 px set yüksekliği. A1 Ünite 1 dokuz set içerir. Ayrıca 320 ve 1280 px, %150 yazı ve azaltılmış hareket ayarı kontrol edilir.
- `qa/articles.mjs` iki temanın renklerini, cevap gizliliğini, kartın iki yüzünü ve ses kontrollerinin bulunmadığını doğrular.
- `qa/one-tap.mjs` dört modun kapsamını, hızlı çift dokunmayı, sorudan çıkmayı, konumu, yenileme sonrası yön tercihini ve çalışma başlamadan önceki kayıtları karşılaştırır.
- Birim testleri kaynak dosyaları Git nesne kimliğiyle karşılaştırır. Tarayıcı testleri eski kayıtların taşınmasını, eşzamanlı güncellemeyi, çevrimdışı yeniden açmayı ve kişisel verileri ayrı profillerde sınar.
- Gerçek telefon veya tablette fiziksel ses, ekran okuyucu, klavye, dokunma hissi ve titreşim doğrulanmadı.

## Önceki sürüm · 14 Aralık 2026

[Doğrulanan sürüm c742140](https://github.com/farukrmc-tm/schatz-demo/commit/c742140dbc7f2daddb8d051e983510198b97d73d) · [GitHub Actions çıktısı](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49260720006)

## İçerik

Üç özgün dosyanın Git nesne kimliği ilk sürümle birebir karşılaştırıldı. 4.097 kayıt, 50 konu ve 388 set korundu. Yeni bir hazır kelime listesi eklenmedi. Test girdileri dağıtımın dışında kalır.

| Kaynak | Korunan | Aynı seviye içinde tekrarlanan Almanca ve Türkçe çifti | Almanca veya Türkçe eksik |
| --- | ---: | ---: | ---: |
| A1 | 1.241 | 13 | 0 |
| A2 | 1.160 | 9 | 0 |
| TestDaF | 1.696 | 19 | 0 |

Tekrar sayısı aynı yazımla gelen ilk çiftten sonraki satırlardır. Konu ve kaynak bağlamları farklı olabildiği için 41 satır da korundu. Kelime kimlikleri düzey içinde benzersizdir. B1 ve B2 hazır veri içermez. Her kullanıcının kişisel girişleri yalnız kendi tarayıcısındadır.

## Testler

- Node.js 24.24 yerel çalışma alanı ve CI Node 22. `npm test` ile 26 test geçti, başarısız ve atlanan yok. `npm run check`, `git diff --check`, PWA derlemesi ve tek HTML üretimi geçti. TypeScript 5.9.3 ile `checkJs` denetimi `store.mjs` ve `vocab.mjs` için geçti. Tüm uygulama strict TypeScript ile denetlenmedi.
- Sabit saatte dört puan ve gecikmiş tekrar motorun kendi çıktısıyla karşılaştırıldı. Erken not, kayıt hatası ve yeniden deneme, geri alma, günlük sayaç, iki saat dilimi, yaz saati geçiş tarihlerinde yerel gün ve UTC vadesi denetlendi. Kaynak koruması, küçük liste, tek sütun, BOM, satır sonu, Unicode, tırnaklar, yeniden yükleme ve çeldirici testleri geçti.
- Playwright 1.56.1 ve Linux Chrome 158.0.8127.88 ile dokunmatik mobil web emülasyonu kullanıldı. Gerçek IndexedDB’de v2 favori aktarımı, iki bağlantıdan eşzamanlı yazma, olay çakışmasında işlemin tamamen geri alınması, çift dokunma, cevabı açıp puanlamadan sekmeyi kapatma, puan sonrası geri alma ve kalıcı profille tarayıcı sürecini yeniden başlatma geçti.
- Çevrimdışı yeniden açılışta 2. kart, arama, kişisel kayıt, not, koleksiyonlar ve dört eski mod sınandı. Ek olarak tek dosyalık HTML çevrimdışı açıldı, puan verildi, yeniden yüklendi ve kaldığı yerden devam etti. Tarayıcı senaryosunda istenmeyen bir ağ isteği gözlenmedi. Medya yasağı ve ses API taraması geçti.
- İlk genişletilmiş testte gizli koleksiyon düğmesi seçildiği için zaman aşımı oluştu. Seçici görünür düğmeye daraltıldı. Son çalıştırmada tarayıcı senaryosu geçti. Test işinin yükleme adımlarında Node araçlarından url.parse kullanım dışı bırakma uyarısı geldi.

## Gerçek ekran karşılaştırmaları

Her bağlantıdaki **schatz-mobile** arşivi, `qa-results/` içeriğini taşır. Ekranlar CI saklama süresiyle sınırlıdır. İlk arşiv 7 gün, sonraki arşivler 30 gün tutulur. Aynı dosya adları farklı çalıştırmalardan alınmıştır. `npm run test:browser` ile tekrar üretilebilir. Ekran görüntülerinde B1 ve B2 için yalnızca test kayıtları kullanıldı.

| Tur | Önce ve sonra | İnceleme ve düzeltme |
| --- | --- | --- |
| 1 | [Önce](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49258771071) → [Sonra](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49259162904) | `01-home.png` 820 × 1.048 referansıyla ve `02-mobile.png` telefonla karşılaştırıldı. Kartın iki yüzü, liste, detay, ilerleme, boş ekran ve aktarım incelendi. `05-library.png` içinde filtreler ilk satırı aşağı itiyordu. Filtreler katlandı. `04-back.png` içinde yanıttan önceki fazladan satırlar temizlendi. |
| 2 | [Önce](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49259162904) → [Sonra](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49259906839) | `12-small.png`, `13-long.png`, `14-error.png`, `15-input.png` ve `16-settings.png` ile koyu tema, büyük yazı, 320/390/430 px ve uzun karşılıklar incelendi. 320 × 410 alanda önceki bildirim girdiyi kapatıyordu. Bildirim geçişte kaldırıldı ve tuşlar tek sıraya alındı. |
| 3 | [Önce](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49259906839) → [Sonra](https://github.com/farukrmc-tm/schatz-demo/actions/runs/49260449160) | `17-match.png` seçimine alt çizgi ve yön yönergesi eklendi. `11-correction.png` içinde yanlış ve doğru cevap ayrı satırlara alındı. `19-undo.png` ve `20-offline.png` içinde ana düğme aşağı taşındı. Soru konumunun açılışta değişmediği otomatik olarak sınandı. |

## Ölçümler ve sınırlar

Son CI çalışmasında yerel HTTP sunucusunda üç yeni tarayıcı bağlamında A1 ana kartı 929,7 / 310,2 / 304,5 ms içinde görünür oldu. Ölçüm, sayfa başlangıcından otomasyonun görünürlük denetimine kadar geçen süredir. 10 arama ve yerleşim güncellemesinde ortalama 3,59 ms, en yüksek 4,30 ms. 30 programlı kaydırma karesinde ortalama 16,11 ms, en yüksek 16,80 ms. CI makinesindeki bu örnekler fiziksel telefon performansını temsil etmez.

- Klavye için daraltılmış ekran kullanıldı. Fiziksel iPhone ve Android, Safari, ekran okuyucu, gerçek yazılım klavyesi, titreşim, elle tek el erişimi, hareketlerin gerçek cihazdaki akıcılığı, işletim sisteminin zorla sonlandırması ve donanım uçak modu doğrulanmadı. Çevrimdışı kontrol Chrome ağ emülasyonudur.
- Tarayıcı deposu silinirse kişisel kayıtlar kaybolabilir. Eski ve yeni sürümler arasında sürekli eşitleme yoktur. Aynı seviyede başka sekmeden değişiklik olursa eski sekme yenilenmelidir.
- Native paket, imzalama, içerik dağıtım izinleri, gizlilik beyanı ve güncel mağaza koşulları ayrıca ele alınmalıdır. Mağazaya gönderim yapılmadı. Bu dal GitHub Pages ana sürümünü değiştirmez.
