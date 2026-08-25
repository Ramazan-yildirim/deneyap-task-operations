# Rol Uyum ve Gap Analizi (2026-08-25)

## 1) Amaç
Bu rapor, iş akışında tanımlanan 4 rolün (Merkez Operasyon Ekibi, İl Sorumlusu, Koordinatör, Yetkili Yönetici) mevcut sistem davranışıyla ne kadar uyumlu olduğunu değerlendirir, sapmaları (gap) çıkarır ve uygulanacak aksiyon planını önceliklendirir.

## 2) İncelenen Kaynaklar
- Backend RBAC ve satır bazlı görünürlük: `backend/src/tasks/tasks.controller.ts`, `backend/src/tasks/tasks.service.ts`, `backend/src/common/guards/roles.guard.ts`
- Raporlama erişimleri: `backend/src/reports/reports.controller.ts`, `backend/src/reports/reports.service.ts`
- Kullanıcı/dönem yönetimi: `backend/src/users/users.controller.ts`, `backend/src/terms/terms.controller.ts`
- Frontend rol bazlı navigasyon ve başlangıç rotaları: `frontend/src/lib/constants/nav.ts`, `frontend/src/lib/constants/roles.ts`
- Rol enum/etiketleri: `packages/shared-types/src/index.ts`

## 3) Rol Bazlı Uyum Sonuçları

### 3.1 Merkez Operasyon Ekibi
Durum: **Yüksek Uyum**

Doğrulanan davranışlar:
- Görev oluşturma: var
- Görev güncelleme: var
- Görev yeniden atama: var
- Dönem oluşturma/güncelleme: var
- Kullanıcı oluşturma/güncelleme: var

Not:
- Operasyonun merkezi dağıtım ve takvim yönetimi sorumluluğu kod ile uyumlu.

### 3.2 İl Sorumlusu
Durum: **Yüksek Uyum**

Doğrulanan davranışlar:
- Sadece kendi atandığı görevleri görebilme: var (service katmanında satır bazlı kısıt)
- Durum güncelleme: var
- Not/ilerleme girişi: var

Not:
- Endpoint seviyesi + satır bazlı görünürlük birlikte uygulanmış.

### 3.3 Koordinatör
Durum: **Orta-Yüksek Uyum**

Doğrulanan davranışlar:
- Geciken/kritik işleri izleme: var
- İl/dönem bazlı raporlara erişim: var
- Göreve not ekleme: var

Kısıt/Gap:
- Görev durumunu güncelleme veya yeniden atama yetkisi yok.
- Ürün metnindeki “tıkanıklığa müdahale” beklentisi operasyonel olarak daha güçlü yorumlanıyorsa, mevcut yetki seti dar kalabilir.

### 3.4 Yetkili Yönetici
Durum: **Kısmi Uyum (Kritik Gap mevcut)**

Doğrulanan davranışlar:
- UI seviyesinde rapor odaklı akış: var
- Varsayılan başlangıç sayfası raporlar: var

Kritik Gap:
- Backend tarafında görev liste/detay/geçmiş endpointlerinde rol dekoratörü yoksa doğrulanmış kullanıcı erişebilir.
- Sonuç: Yetkili Yönetici API üzerinden görev detayına erişebilir; bu durum “detaya inmeden üst seviye rapor izleme” beklentisiyle tam uyumlu değildir.

## 4) Risk Önceliklendirme

### P1 (Kritik)
1. Task read endpoint'lerine açık rol kısıtı eklenmeli.
   - Hedef: `GET /tasks`, `GET /tasks/:id`, `GET /tasks/:id/updates`
   - İzinli roller: Merkez Operasyon, İl Sorumlusu, Koordinatör
   - Hariç: Yetkili Yönetici

### P2 (Karara Bağlıydı, Uygulandı)
2. Koordinatör müdahale kapsamı netleştirildi.
   - Uygulanan politika: Geciken veya kritik görevlerde sınırlı durum güncelleme
   - Uygulanmayan yetki: Serbest yeniden atama

### P3 (Yönetişim)
3. Rol matrisi dokümantasyonu tek bir kaynakta sabitlenmeli.
   - Her endpoint için: kim erişir, hangi veri satırlarını görür, hangi alanları mutasyona açar.

### P4 (Güvence)
4. RBAC regresyon testleri genişletilmeli.
   - Özellikle Yetkili Yönetici'nin task read erişimi olmayan senaryolar güvence altına alınmalı.

## 5) Uygulama Planı (Sıralı)
1. P1 fix: Task read endpoint rol kısıtlarının eklenmesi.
2. P1 doğrulama: backend test/build çalıştırılması.
3. P2 uygulama: Koordinatör için koşullu durum güncelleme kuralı.
4. P3 dokümantasyon: Rol matrisi tablosunun eklenmesi.
5. P4 test: RBAC kapsam testlerinin artırılması.

## 6) Başarı Kriterleri
- Yetkili Yönetici, görev detay API'lerine erişememeli.
- İl Sorumlusu sadece kendi görev satırlarını görmeye devam etmeli.
- Koordinatör raporları ve görev izleme akışı bozulmamalı.
- Mevcut test/builder pipeline yeşil kalmalı.

## 7) Güncel Durum (Devam Eden)
- P1 tamamlandı: Yetkili Yönetici task read API erişimi kapatıldı.
- P2 tamamlandı: Koordinatör için yalnızca geciken/kritik görevlerde durum güncelleme açıldı.
- P3 tamamlandı: Rol yetki matrisi dokümante edildi.
- P4 tamamlandı: API-seviyesi RBAC entegrasyon testleri eklendi ve CI'ye bağlandı.
