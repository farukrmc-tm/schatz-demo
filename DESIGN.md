# Schatz tasarım sistemi

## Çalışma akışı

Ana sayfada seviye, günlük sıra, hedef ve üniteler yer alır. Ünitede kelime listesine ve setlere erişilir. Dört çalışma seçeneği ile isteğe bağlı ayarlar set ekranına aittir. Bir turdan çıkıldığında önceki görünümün kaydırma konumu korunur.

## Görsel dil

- Yerel DM Sans ve aynı çizgi kalınlığındaki SVG simgeler kullanılır. Açık ve koyu tema değişkenleri `schatz.css` dosyasının başında tanımlıdır. Mor, ana eylemleri ve etkin durumları belirtir.
- Setler telefonda iki, tablette üç, geniş ekranda en fazla dört sütun kullanır. Dar alanda tek sütuna geçer. Çubuk ve sayı, akıllı tekrar kayıtlarından aynı anda hesaplanır.
- Çalışma sırasında genel gezinme gizlenir. Azaltılmış hareket tercihinde geçişler kapanır ve yarıştaki kelime sabit kalır. Doğruluk simge, kenarlık ve kısa metinle gösterilir.
- `german.mjs` sözcüğün kayıtlı artikelini veya sözlük biçimindeki açık ön ekini sunar. Çoğul eki ikincil renktedir. Artikel soruları nötr başlar. Örnekler ve serbest metin olduğu gibi gösterilir.
- Kartlar Grandstander yazı tipi ve sarı çizgiyle gösterilir. Hareket azaltma tercihinde kart dönüşü kapatılır. Uygulama ses çalmaz.

## Önceki incelemeler

14 Aralık 2026 tarihli inceleme, belgelenen davranışlar ve erişilebilen görsel açıklamalarıyla sınırlı. Renk ve yerleşim kopyalanmadı.

| Gözlem | Schatz kararı |
| --- | --- |
| [Duolingo](https://blog.duolingo.com/guide-to-duolingo-practice-hub/) serbest seçim ve önceki hatalara dönüş sunuyor. Eşleştirme animasyonunun ayrıntısı doğrulanmadı. | Günlük çalışma ayrı. İkili eşleştirme seçili öğeyi çerçeve ve basılı durumla gösterir. |
| [Busuu](https://help.busuu.com/hc/en-us/articles/16941990776593-How-can-I-review-my-vocabulary) iOS kartında çeviriyi saklıyor. [AnkiDroid](https://docs.ankidroid.org/manual.html) cevap gösterimini ve puanlamayı ayırıyor. | Önce hatırlama, sonra yanıt ve dört süre. Favori düğmesi ayrı çalışır. Ses yok. |
| [Babbel](https://support.babbel.com/hc/en-gb/articles/205600228-Vocab-workout-Review) tekrarları zamana yayıyor. [Lingvist](https://lingvist.com/blog/learn-with-lingvist-in-three-easy-steps/) cümledeki boşluğa odaklanıyor. | Kişinin sağladığı tekil hedef, kendi cümlesinde gizlenir. Uygun cümle yoksa bu çalışma pasif kalır. |
| [Drops](https://support.languagedrops.com/hc/en-us/articles/19334419328275-Dojo-Feature-What-is-it-and-How-to-Review-Words) bekleyen kelime olmadığını bildiriyor. | Gerçek sonraki vade gösterilir. Serbest çalışmaya erişim sürer. |

Üç turdaki ekranlar ve sınırlamalar [QA kaydında](QA.md).
