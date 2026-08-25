# GÖREV BAĞLAMI VE TEKNİK STACK
Sen kıdemli bir Full-Stack Geliştiricisin. Aşağıdaki özellik setini mevcut projeme entegre etmeni istiyorum. 
Projenin teknoloji yığını: Next.js (App Router), React, Tailwind CSS, NestJS, Prisma ORM, PostgreSQL, BullMQ.

Lütfen aşağıdaki 5 ana modülü sırasıyla ve en iyi mimari pratiklere (Clean Code, SOLID) uygun olarak geliştir.

## 1. PRISMA SCHEMA GÜNCELLEMELERİ (Veri Bütünlüğü ve Denetim)
Mevcut şemaya şu özellikleri eklemeliyiz:
- **TaskHistory (Log Tablosu):** Görev statülerindeki her değişimi tutmalı.
  - Alanlar: `id`, `taskId`, `userId` (değişikliği yapan), `oldStatus`, `newStatus`, `note` (varsa açıklama), `createdAt`.
- **Görev Kanıtı (Evidence):** İl sorumlusu görevi "Tamamlandı" yaparken bir kanıt sunabilmeli.
  - `Task` modeline ekle: `evidenceUrl` (String, nullable).
- **İlişkiler:** Task modeli ile TaskHistory arasında One-to-Many ilişkisi kur.

## 2. BACKEND (NestJS) İŞ MANTIKLARI VE ZAMAN YÖNETİMİ
- **Timezone Düzeltmesi:** BullMQ ile çalışan saatlik "Gecikme Tespit" job'ında ve Prisma sorgularında tüm tarih/saat (Date) karşılaştırmalarını UTC yerine `Europe/Istanbul` (GMT+3) zaman dilimine göre yapacak şekilde `date-fns-tz` veya `moment-timezone` kütüphanesini entegre et.
- **Toplu Görev Atama (Bulk Create):** Merkez ekibin tek bir endpoint üzerinden aynı görevi birden fazla ile (array of provinceIds) atayabilmesi için `POST /tasks/bulk` endpoint'i oluştur. Veritabanına `Prisma.createMany` veya transaction ile kaydet.
- **E-posta Bildirimleri:** Sisteme `Nodemailer` entegre et. Görevin bitişine 3 gün kala çalışan uyarı job'ı, uygulama içi bildirime ek olarak ilgili il sorumlusunun e-posta adresine de "Termin Yaklaşıyor" şablonu ile mail atsın.

## 3. FRONTEND (Next.js) - OPERASYONEL UX İYİLEŞTİRMELERİ
- **Toplu Seçim (Multi-select):** Görev oluşturma formunda "Sorumlu İl" alanını Multi-Select (örneğin `react-select` veya Radix UI) yapısına çevir. Merkez ekip "Tüm İlleri Seç", "Marmara Bölgesini Seç" gibi hızlı seçimler yapabilsin.
- **Tamamlama Kanıtı Zorunluluğu:** İl sorumlusu durum dropdown'ında "Tamamlandı" seçeneğini seçtiğinde, ekranda zorunlu bir "Kanıt Linki (Drive/Docs URL)" veya "Dosya Yükleme" input'u belirmeli. Bu alan dolmadan form submit edilemesin.
- **Görev Tarihçesi Modal'ı:** Görev detay ekranında "Geçmişi Gör" butonuna tıklandığında `TaskHistory` verilerini bir Timeline (zaman çizelgesi) UI bileşeni ile göster.

## 4. FRONTEND - İNTERAKTİF TÜRKİYE HARİTASI (DASHBOARD - KRİTİK GÖREV)
Merkez Operasyon Ekibi ve Yöneticiler için ana sayfaya (Dashboard) dinamik ve interaktif bir Türkiye haritası ekle. 
- **Kütüphane:** `react-simple-maps` veya SVG tabanlı bir Türkiye GeoJSON'u kullan. 
- **Veri Mantığı:** API'den her il için şu verileri çeken bir hook (`useMapStats`) yaz: `{ provinceId, provinceName, totalTasks, completedTasks, delayedTasks }`.
- **Başarı Oranı Hesaplama:** `(completedTasks / totalTasks) * 100`. (Eğer totalTask 0 ise haritada nötr/gri renk olsun).
- **Renk Skalası (Choropleth Map):** İllerin dolgu (fill) renklerini başarı oranına göre dinamik olarak hesapla:
  - %0 - %30 Başarı: Kırmızı (Kritik)
  - %31 - %70 Başarı: Sarı/Turuncu (Gelişmeli)
  - %71 - %100 Başarı: Yeşil (Başarılı)
- **Etkileşim (Hover & Tooltip):** Haritada bir ilin üzerine gelindiğinde (onMouseEnter), o ile ait istatistikleri şık bir Tooltip içinde göster.
  - Örnek Tooltip Formatı: 
    **İstanbul**
    Atanan Görev: 45
    Tamamlanan: 38
    Geciken: 2
    Başarı Oranı: %84

Lütfen kodu yazarken dosyaları (Prisma schema, NestJS Controller/Service, Next.js Component) net bir şekilde ayır ve uygulanabilirlik açısından eksiksiz kod blokları ver. Özellikle Harita bileşeni için Next.js Client Component yapısını (`"use client"`) kullanmayı unutma.