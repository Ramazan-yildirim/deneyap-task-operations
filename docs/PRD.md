# DENEYAP Görev Takip ve Operasyon Sistemi — Ürün Brifi

> Kaynak: T3 Vakfı · Yapay Zekâ Creathonu, DENEYAP Koordinatörlüğü Creathon Ürün Brifi (PRD). Bu doküman, Creathon'da paylaşılan brif içeriğinin repository içinde referans olarak saklanmış hâlidir.

İl sorumlularına verilen görevleri tek merkezden izleyen, termin risklerini görünür kılan operasyon deneyimi.

## Problem

Dağınık görev takibi, terminlerin kaçmasına ve manuel kontrole neden oluyor.

**Sebep:** Görevler İzlence üzerinden iletilse de gerçekleşme durumu tek tek kontrol ediliyor; Excel, e-posta ve mesajlaşma kanalları paralel kullanılıyor.

- Termin gecikmeleri geç fark ediliyor
- Merkez ekip manuel kontrol yapıyor
- Sorumluluk ve durum görünürlüğü azalıyor

**Amaç:** Görev atama, ilerleme, termin ve gecikme takibini tüm il sorumluları için tek ve standart bir akışta yönetmek.

**Sonuç:** Merkez ekip hangi görevin kimde, hangi durumda ve ne kadar geciktiğini anlık görür; sorumlular yaklaşan terminleri kaçırmaz.

## Kullanıcı Rolleri

Kullanıcı rolleri, görev akışını farklı sorumluluklarla yönetmeli. Merkez ekip, il sorumluları ve yöneticiler aynı görev verisinin güncel hali üzerinden çalışmalıdır.

1. **Merkez Operasyon Ekibi** — Görevleri oluşturur, ilgili il sorumlularına atar ve terminleri merkezi olarak takip eder.
2. **İl Sorumlusu** — Kendisine atanan görevleri görür, ilerleme durumunu günceller ve tamamlanma bilgisini iletir.
3. **Koordinatör** — Geciken ve kritik görevleri izler; sorumlu, il ve dönem bazında operasyonu yönetir.
4. **Yetkili Yönetici** — Tamamlanma oranlarını ve gecikmeleri raporlar üzerinden izleyerek aksiyon alınmasını sağlar.

## MVP — Yapılması Gerekenler

Altı gereksinimin tamamı zorunludur. Bir madde eksikse ekip sonraki değerlendirme aşamasına geçemez.

1. Rol bazlı giriş ve sorumluluk alanı
2. Kullanıcı rolü ve sorumlu olduğu il/birim tanımlanır; yalnızca ilgili görevleri görür.
3. Merkezi görev oluşturma ve atama: Görev, açıklama, sorumlu, il, öncelik ve termin tarihiyle tek noktadan oluşturulur.
4. Durum ve ilerleme takibi
5. Görev Bekliyor / Devam Ediyor / Tamamlandı / Gecikti durumlarıyla güncellenir; açıklama eklenir.
6. Termin uyarıları ve bildirimler: Yaklaşan ve geçen terminler otomatik işaretlenir; ilgili kullanıcıya aksiyon bildirimi gösterilir.

## Temel Akışlar

Üç temel akış, görev atamadan gecikme raporuna kadar MVP bütünlüğünü test eder.

**Akış 1 — Merkez Yönetici:** Yeni görev oluşturur → il sorumlusuna atar → termin belirler → dashboard'dan ilerlemeyi izler.

**Akış 2 — İl Sorumlusu:** Kendi görevlerini görür → ilerleme durumunu günceller → açıklama ekler → görevi tamamlar.

**Akış 3 — Koordinatör:** Geciken görevleri filtreler → sorumluları görür → kritik işleri önceliklendirir → rapor alır.

---

Uygulamanın teknik mimarisi ve bu brifin nasıl karşılandığına dair detaylar için [ARCHITECTURE.md](./ARCHITECTURE.md) dosyasına bakınız.
