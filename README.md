# Schatz

Schatz, Almanca kelimeleri Türkçe karşılıklarıyla çalışmak için mobil uyumlu bir web uygulamasıdır. İlk açılışta TestDaF seçilir. Uygulama son seçilen seviyeyi bu tarayıcıda hatırlar.

## Kelime listeleri

- TestDaF'ın 1.696 kelimesi ve örnek cümleleri özgün `data.json` dosyasındadır. 26 konudaki 159 set aynı sırayı izler. Örneğin `#set/egitim/1.1/1` bağlantısı ilk seti açar.
- A1 için `a1.mjs` dosyasında Netzwerk Neu A1 listesindeki 1.241 kelime ve ifade, 12 ünite halinde PDF sırasıyla yer alır. Alt konu ve PDF sayfası kelime ayrıntılarında görünür.
- A2 için `a2.mjs` dosyasındaki 1.160 kelime ve ifade, Netzwerk Neu A2 listesindeki sırayla 12 üniteye ve 109 sete ayrılmıştır. Kelime ayrıntılarında kaynak PDF sayfası görünür.
- A1, A2, B1 ve B2 listeleri `levels.mjs` dosyasında ayrı tutulur. Listesi henüz eklenmeyen seviyede boş durum ekranı görünür.
- Her seviyenin listesi `{ id, title, words }` biçimindeki konulardan oluşur. Konu kimliklerini bağlantılarda kullanılabilecek kısa ve benzersiz metinler olarak seçin. Her kelimede `id`, `de` ve `tr` zorunludur. `exampleDe`, `exampleTr`, `grammar`, `register`, `topic` ve `hint` alanları isteğe bağlıdır. İlerlemeyi korumak için kelime kimliğini o seviyede benzersiz ve kalıcı tutun.

## Çalışma

Çalış ekranı doğrudan kelimelerle açılır. Uygulama en son baktığınız konu ve seti her seviye için ayrı hatırlar. Konu veya ünite adına dokunarak listede arama yapabilirsiniz. Setlerin yanındaki Tümü seçeneği konunun bütün kelimelerini gösterir.

Almanca veya Türkçe başlığına dokunarak bir sütunu gizleyin. Göster düğmesi tek bir cevabı açar. Kelimeye dokunarak ayrıntıları inceleyebilir, yer imiyle kaydedebilirsiniz.

Çalışma düğmeleri seçtiğiniz seti veya arama sonuçlarını hemen açar. Yön, kelime sayısı, karıştırma ve mod seçenekleri için Kelime listesi başlığının yanındaki Ayarlar düğmesini kullanın. Günlük tekrarı üst çubuktan başlatabilir, hedefi İlerleme ekranında değiştirebilirsiniz.

- **Kartlar** modunda Tekrar et, Kararsızım veya Biliyorum seçenekleriyle ilerleyin. Önceki karta dönebilir, tur sonunda kalanları çalışabilirsiniz. Akıllı tekrar seçeneğinde dört puan ve sonraki tekrar aralıkları görünür.
- **Test** siz bitirene kadar dört seçenekli sorularla devam eder. Yönü test sırasında değiştirebilirsiniz. Doğru yanıtta sonraki soru otomatik gelir. Yanlış yanıtta doğru karşılığı inceleyip Sonraki soru düğmesine dokunun. Karma test seçeneği doğru–yanlış sorularını da içerir.
- **Eşleştirme** modunda solda Almanca, sağda Türkçe kelimeler yer alır. İki taraftan da başlayabilirsiniz. Her doğru eşleşmeden sonra yeni bir çift gelir ve iki sütun karışır. Ara ver ve çık düğmesiyle aynı seviyede son oyuna dönebilir, Bitir düğmesiyle sonucu görebilirsiniz. Süreli eşleştirme seçeneğinde altı çifti zamana karşı eşleştirin.
- **Zamana karşı** modunda her kelime için üç seçenek ve bir geri sayım bulunur. Doğru yanıttan sonra yeni soru otomatik açılır. Yanlış yanıtta veya süre dolduğunda bir can gider. Üç canınız var.
- Günlük çalışmada önce süresi gelen tekrarlar, ardından yeni kelimeler sunulur. Varsayılan hedef günde 10 farklı kelimedir. Aynı gün bir kelimeyi tekrar çalışmak hedef sayacını yeniden artırmaz.
- ts-fsrs her kartın bir sonraki tekrar tarihini hesaplar. Test ve oyunlarda yanlış cevaplar erken tekrara alınır. Henüz süresi gelmeyen bir kelimeyi doğru yanıtlamak mevcut tekrar tarihini korur.

İlerleme, kaydedilen kelimeler, günlük hedef ve oyun rekorları her seviye için ayrı bir `schatz:v2:` anahtarıyla tarayıcıda saklanır. Yeni uygulama önceki sürümün kayıtlarını değiştirmez. Eski puanlar bu takvime aktarılmaz.

## Görsel geri bildirim

Uygulama tamamen sessizdir. Kart çevirme, eşleştirme çizgisi, yanıt simgeleri ve son üç saniyede renk değiştiren sayaç görsel geri bildirim sağlar. İşletim sisteminin hareketi azaltma tercihi desteklenir. İlk açılışta koyu tema kullanılır. Kayıtlı açık tema tercihi korunur.

## Yerel kullanım

Derleme veya paket kurulumu gerekmez. Proje dizininde aşağıdaki komutu çalıştırın ve [yerel sayfayı](http://localhost:8000/) açın.

```sh
python3 -m http.server 8000
```

İlk başarılı çevrimiçi kurulumdan sonra uygulama, kelimeler ve yazı tipleri çevrimdışı kullanılabilir. Service worker için HTTPS veya localhost gerekir. Yayına çıkarken `sw.js` içindeki önbellek sürümünü artırın ve yeni çalışma dosyalarını varlık listesine ekleyin.

Otomatik testleri Node.js 22 veya üzeriyle çalıştırabilirsiniz.

```sh
node --test
```

## Kaynaklar

- [StudyDeck](https://github.com/bendawg2010/StudyDeck/tree/f0f02f82ed47264ca8e028fd9a66519b92683bae) kart, test, eşleştirme ve Blocks mantığı Türkçe dokunmatik arayüz için `vendor/studydeck.mjs` içinde uyarlandı. [MIT lisansı](vendor/studydeck.LICENSE.txt)
- [ts-fsrs 5.4.2](https://github.com/open-spaced-repetition/ts-fsrs/tree/bb71e35a2f5af5a5ac6cce9ef7c41ad24855721d) zamanlayıcısı `vendor/ts-fsrs.mjs` içinde yerel ES modülü olarak sunulur. Kullanımdan kaldırılmış Date uzantıları dahil edilmedi. [MIT lisansı](vendor/ts-fsrs.LICENSE.txt)
- [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) yazı tipinin Latin ve genişletilmiş Latin dosyaları [Fontsource](https://github.com/fontsource/font-files/tree/fa8c73271b90ac671cdbeb4524a934487d6a3efa) üzerinden alınmıştır. [SIL Open Font License](assets/OFL.txt)
