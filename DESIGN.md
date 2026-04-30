```markdown
# Tasarım Sistemi: The Analytical Luminary

## 1. Genel Bakış ve Kreatif Kuzey Yıldızı
Bu tasarım sistemi, akademik ciddiyet ile yapay zekanın dinamizmini birleştiren "The Analytical Luminary" (Analitik Aydınlatıcı) felsefesi üzerine inşa edilmiştir. Standart eğitim platformlarının aksine, bu sistem bilgiyi sadece sunmaz; onu editorial bir şıklıkla kürate eder. 

**Kreatif Kuzey Yıldızı:** Geleneksel "grid" yapılarını kıran, asimetrik boşluklar ve katmanlı yüzeyler kullanarak veriyi bir sanat formuna dönüştüren "Dijital Küratör" yaklaşımı. 

Sistem, sert çizgiler yerine ton sür ton geçişleri ve derinlik algısını kullanarak kullanıcıyı karmaşık analizler arasında yormadan yönlendirir. Modern bir teknoloji hissi için tipografik ölçeklerde yüksek kontrast ve geniş beyaz alan kullanımı esastır.

---

## 2. Renk Paleti ve Uygulama Kuralları
Renkler, akademik güveni temsil eden derin lacivertler (`primary`) ile yapay zeka ve inovasyonu simgeleyen canlı turkuazların (`secondary`) sofistike bir birleşimidir.

### Renk Rolleri
- **Primary (#001c4a):** Otorite ve derinlik. Başlıklar ve ana aksiyonlar.
- **Secondary (#00696e):** Teknoloji ve Analiz. AI içgörüleri, grafik vurguları ve teknolojik katmanlar.
- **Surface & Background (#f7f9fb):** Okunabilirlik için temiz, ferah bir zemin.

### Kurallar
- **"No-Line" Kuralı:** Bölümleri ayırmak için asla 1px düz border kullanmayın. Sınırlar sadece arka plan rengi değişimleriyle (`surface` üzerine `surface_container_low` gibi) veya yumuşak ton geçişleriyle belirlenmelidir.
- **Yüzey Hiyerarşisi ve İç İçe Geçme:** Arayüzü düz bir zemin yerine, üst üste binmiş buzlu camlar veya ince kağıt katmanları gibi düşünün. `surface-container-lowest` (#ffffff) en üstteki kartları, `surface-container-high` ise derinlikteki panelleri temsil eder.
- **"Glass & Gradient" Kuralı:** Yüzer panellerde `backdrop-blur` (12px-20px) ve yarı saydam `surface` renkleri kullanarak Glassmorphism etkisini uygulayın. Ana CTA’lerde `primary`’den `primary_container`’a akan süper-yumuşak gradyanlar kullanarak derinlik ve "premium" bir his yaratın.

---

## 3. Tipografi: Teknik Editoryal
Inter yazı tipi ailesi, bir geliştirici hassasiyetiyle seçilmiştir. Tipografi burada sadece metin değil, bir navigasyon öğesidir.

- **Display & Headline:** Büyük ölçekli kullanımlarda (örneğin performans skorları), `display-lg` (3.5rem) kullanarak veriye bir "statü" kazandırın.
- **Body & Label:** Teknik detaylar için `body-md` (0.875rem) kullanın. Metin yoğunluğunu azaltmak için satır arası boşluğunu (line-height) %160 seviyesinde tutun.
- **Karakter:** Tüm başlıklar profesyonel bir duruş için `tracking-tight` (-0.02em) ile sıkılaştırılmalı, etiketler ise teknik bir dokunuş için `tracking-wider` (+0.05em) ile açılmalıdır.

---

## 4. Elevasyon ve Derinlik
Geleneksel gölgeler yerine "Tonal Layering" (Tonal Katmanlama) ile hiyerarşi sağlıyoruz.

- **Katmanlama Prensibi:** `surface-container-low` bir bölüm üzerine yerleştirilen `surface-container-lowest` bir kart, gölgeye ihtiyaç duymadan doğal bir yükselti hissi yaratır.
- **Ambient Shadows (Ortam Gölgeleri):** Eğer bir elemanın "yüzmesi" gerekiyorsa, gölge rengi `on_surface` renginin çok düşük opaklıktaki bir tonu olmalı, yayılımı (blur) geniş (32px-64px) ve opaklığı %4-%8 arasında tutulmalıdır.
- **Ghost Border (Hayalet Kenarlık):** Erişilebilirlik için sınır gerekliyse, `outline_variant` token'ını %15 opaklıkta kullanın. Asla tam opak kenarlık kullanmayın.

---

## 5. Bileşen Stratejisi

### AI Chat Arayüzü
Chat balonları yerine geniş, açık zeminli alanlar kullanın. Kullanıcı mesajları `surface_container_high` üzerinde, AI yanıtları ise çok hafif bir `secondary_container` parıltısı ile ayrışmalıdır. "Yazıyor..." göstergesi için küçük animasyonlu teal noktalar kullanın.

### Veri Görselleştirme Kartları
- **Cards:** Kenarlıksız, `surface_container_lowest` renginde ve `xl` (0.75rem) yuvarlatılmış köşelerle tasarlanmalıdır. 
- **Charts:** Grafiklerde `secondary` (teal) ana veri yolu, `tertiary` ise karşılaştırma verisi olmalıdır. Grid çizgilerini kaldırın, sadece eksenlerde "Ghost Border" kullanın.

### Butonlar ve Kontroller
- **Primary Button:** `primary` dolgu, `on_primary` metin. Köşeler `md` (0.375rem).
- **Secondary Button:** Dolgu rengi yok, sadece `surface_container_high` arka planı üzerinde `on_surface` metin.
- **Inputs:** `surface_container_low` dolgulu, alt çizgisi olmayan, sadece focus durumunda `secondary` ile parlayan alanlar.

### Navigasyon Sidebar
Sidebar, ana içerikten `surface_dim` rengiyle ayrılmalı ve tam boy dikey bir blok yerine, ekranın solunda yüzen, kenarları `xl` yuvarlatılmış bir modül gibi hissettirmelidir.

---

## 6. Yapılması Gerekenler ve Yapılmaması Gerekenler

| Yapın | Yapmayın |
| :--- | :--- |
| Bölümleri ayırmak için boşluk (whitespace) ve renk farkı kullanın. | Elemanları birbirinden ayırmak için 1px siyah/gri çizgiler kullanın. |
| AI içgörülerini canlı `secondary` (teal) vurgularla belirginleştirin. | Karmaşık, çok renkli ve gürültülü ikon setleri kullanın. |
| Önemli metriklerde `display-md` ile tipografik hiyerarşi yaratın. | Tüm metinleri aynı ağırlık ve boyutta tutun. |
| Türkçe dil yapısına uygun, "Sistem Analizi", "Performans Raporu" gibi net ve akademik terimler seçin. | Çok samimi veya aşırı teknik, anlaşılmayan jargonlar kullanın. |
| Hareketli elemanlarda (hover vb.) yavaş ve doğal geçişler (300ms ease-out) kullanın. | Sert ve aniden değişen etkileşimler yaratın. |

Bu sistem, Edubot-RAG'in bir otomasyon aracından ziyade, kullanıcının akademik yolculuğuna rehberlik eden yüksek teknolojili bir danışman gibi hissetmesini sağlayacaktır.```