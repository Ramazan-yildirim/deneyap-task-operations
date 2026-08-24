# Mimari Özeti

Bu doküman, [PRD.md](./PRD.md)'de tanımlanan MVP'nin nasıl karşılandığını özetler. Detaylı kod için ilgili klasörlere bakınız.

## Monorepo Yapısı

```
deneyap-task-operations/
├── frontend/              # Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
├── backend/               # NestJS + Prisma + PostgreSQL + BullMQ/Redis
├── packages/shared-types/ # Backend ve frontend arasında paylaşılan enum/tip tanımları
├── docker/                # Yardımcı altyapı config'leri
├── docker-compose.yml     # postgres, redis, backend, frontend
└── docs/                  # PRD.md, ARCHITECTURE.md
```

npm workspaces (`frontend`, `backend`, `packages/*`) kullanılır; `@deneyap/shared-types` build adımı gerektirmez, her iki taraf da kaynağı doğrudan derler (frontend `transpilePackages`, backend `ts-node`/`nest build`).

## Veri Modeli (Prisma)

`User`, `Province` (81 il), `Term` (dönem), `Task`, `TaskUpdate` (ilerleme notu + sistem durum geçişleri), `Notification`. Enum'lar: `Role`, `Priority`, `Status` (BEKLIYOR/DEVAM_EDIYOR/TAMAMLANDI/GECIKTI), `NotificationType`. Tam şema: [backend/prisma/schema.prisma](../backend/prisma/schema.prisma).

## Roller ve Yetkilendirme

- **Kimlik doğrulama:** JWT (8 saat ömürlü access token), httpOnly cookie. Self-signup yok — hesaplar Merkez Operasyon Ekibi tarafından oluşturulur.
- **Endpoint erişimi:** NestJS `@Roles()` decorator + `RolesGuard`.
- **Satır bazlı görünürlük** (İl Sorumlusu sadece kendi görevlerini görür): guard seviyesinde değil, `TasksService.buildScopeWhere` içinde service-layer filtreleme ile çözülür.

| Rol | Görebildiği görevler | Ana yetki |
|---|---|---|
| Merkez Operasyon Ekibi | Tümü | Görev oluştur/ata/düzenle |
| İl Sorumlusu | Sadece kendine atanan | Durum güncelle, not ekle |
| Koordinatör | Tümü (filtreli) | Rapor al, önceliklendir |
| Yetkili Yönetici | Tümü (salt okunur) | Rapor görüntüle |

## Görev Yaşam Döngüsü ve Bildirimler

Durum geçişleri kullanıcı tarafından `BEKLIYOR ⇄ DEVAM_EDIYOR ⇄ TAMAMLANDI` arasında yapılır; `GECIKTI` durumuna kullanıcı manuel geçemez, yalnızca `backend/src/jobs/overdue` altındaki BullMQ repeatable job (saatlik) tarafından otomatik atanır. Aynı job, termine 3 gün kala "yaklaşıyor" bildirimi üretir (`Task.dueSoonNotifiedAt` ile idempotent). Bildirimler MVP kapsamında yalnızca in-app'tir (e-posta/SMS yok).

## API

Tüm REST endpoint'leri ve rol bazlı erişim tablosu için `backend/src/*/**.controller.ts` dosyalarına bakınız; özet liste proje planında (`.claude/plans` geçmişinde) ve modül `README` yorumlarında mevcuttur. Ana kaynaklar: `/auth`, `/users`, `/provinces`, `/terms`, `/tasks`, `/tasks/:id/status`, `/tasks/:id/notes`, `/notifications`, `/reports/*`.

## Frontend Yönlendirme Mantığı

Giriş sonrası rol → sayfa eşlemesi (`frontend/src/lib/constants/roles.ts`):

| Rol | Varsayılan sayfa |
|---|---|
| Merkez Operasyon Ekibi | `/gorevler` |
| İl Sorumlusu | `/gorevlerim` |
| Koordinatör | `/gorevler?durum=GECIKTI` |
| Yetkili Yönetici | `/raporlar` |

JWT hiçbir zaman tarayıcı JS'ine sızmaz: `frontend/src/app/api/backend/[...path]/route.ts` bir BFF proxy olarak çalışır, httpOnly cookie'den token'ı okuyup gerçek backend'e `Authorization` header'ıyla forward eder.

## Yerel Geliştirme

```bash
cp .env.example .env
docker compose up -d --build
# backend konteynerinde otomatik: prisma migrate deploy + seed
```

Demo hesaplar için `backend/prisma/seed.ts` içindeki kullanıcı listesine bakınız (her rolden en az bir hesap, ortak demo şifresi ile).
