# DENEYAP Görev Takip ve Operasyon Sistemi

İl sorumlularına verilen görevleri tek merkezden izleyen, termin risklerini görünür kılan operasyon sistemi. T3 Vakfı · DENEYAP Koordinatörlüğü için Yapay Zekâ Creathonu kapsamında geliştirilmiştir.

Görevler bugüne kadar İzlence, Excel, e-posta ve mesajlaşma kanalları arasında dağınık şekilde takip ediliyor; termin gecikmeleri geç fark ediliyor, merkez ekip manuel kontrole bağımlı kalıyordu. Bu sistem, görev atama/ilerleme/termin/gecikme takibini dört rol için tek ve standart bir akışta birleştirir. Tam ürün briefi için [docs/PRD.md](docs/PRD.md), mimari kararlar için [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Roller

| Rol | Yetkisi |
|---|---|
| **Merkez Operasyon Ekibi** | Görev oluşturur, İl Sorumlusu'na atar, tüm görevleri merkezi olarak izler. |
| **İl Sorumlusu** | Yalnızca kendisine atanan görevleri görür, durumunu günceller, ilerleme notu ekler. |
| **Koordinatör** | Tüm görevleri (özellikle geciken/kritik olanları) il/dönem/sorumlu bazında filtreler, rapor alır ve geciken/kritik görevlerde durum müdahalesi yapar. |
| **Yetkili Yönetici** | Tamamlanma oranı ve gecikme raporlarını salt okunur izler. |

## Özellikler

- ✅ Rol bazlı giriş — her kullanıcı yalnızca kendi sorumluluk alanındaki görevleri görür (satır bazlı yetkilendirme, sadece endpoint erişimi değil).
- ✅ Merkezi görev oluşturma/atama — başlık, açıklama, sorumlu, il, dönem, öncelik, termin tarihi.
- ✅ Durum ve ilerleme takibi — Bekliyor / Devam Ediyor / Tamamlandı / Gecikti + zaman damgalı not/geçmiş (timeline).
- ✅ Otomatik termin uyarıları — saatlik arka plan job'ı termini geçen görevleri otomatik `Gecikti` yapar (kullanıcı bu durumu manuel seçemez), termine 3 gün kala "yaklaşıyor" bildirimi üretir.
- ✅ İl/dönem/sorumlu bazlı raporlar — tamamlanma oranı, gecikme sayısı, durum dağılım grafiği.
- ✅ In-app bildirim merkezi.

## Teknoloji Stack'i

**Frontend** — Next.js (App Router) · React · TypeScript · Tailwind CSS · shadcn/ui tarzı bileşenler · TanStack Query · react-hook-form + zod · Recharts

**Backend** — NestJS · TypeScript · Prisma · PostgreSQL · Redis + BullMQ (otomatik gecikme tespiti job'ı) · JWT (httpOnly cookie, BFF proxy deseni — token tarayıcıya hiç çıkmaz)

**Diğer** — npm workspaces monorepo (`packages/shared-types` ile paylaşılan enum/tipler) · Docker · Docker Compose · GitHub Actions (CI)

## Repository Yapısı

```text
deneyap-task-operations/
├── frontend/               # Next.js uygulaması (App Router, BFF proxy, UI)
├── backend/                # NestJS API (auth, tasks, notifications, reports, overdue job)
├── packages/shared-types/  # Backend ve frontend arasında paylaşılan enum/tip tanımları
├── docker/                 # Yardımcı altyapı config'leri (şu an boş, ileride kullanım için)
├── docs/                   # PRD.md (ürün brifi), ARCHITECTURE.md (mimari özet)
├── .github/workflows/      # CI (ci.yml)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Kurulum ve Çalıştırma

### Docker Compose ile (önerilen — tek komutla tüm sistem)

Gereksinim: Docker ve Docker Compose.

```bash
cp .env.example .env
docker compose up -d --build
```

Bu komut 4 servisi ayağa kaldırır: `postgres`, `redis`, `backend` (`http://localhost:3001`), `frontend` (`http://localhost:3000`). Backend konteyneri her başlatıldığında bekleyen migration'ları otomatik uygular (`prisma migrate deploy`).

İlk kurulumda demo veriyi (81 il, her rolden demo kullanıcı, çeşitli durumlarda örnek görevler) yüklemek için:

```bash
docker compose exec backend npm run prisma:seed
```

Tarayıcıda `http://localhost:3000/login` adresine gidip [Demo Hesaplar](#demo-hesaplar) bölümündeki bilgilerle giriş yapabilirsiniz.

### Node ile (Docker olmadan)

Postgres ve Redis'in ayrıca çalışıyor olması gerekir (en kolayı: `docker compose up -d postgres redis`).

```bash
npm install                                    # kök dizinde — workspaces + shared-types build
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
npm run prisma:migrate --workspace=backend     # migration uygula
npm run prisma:seed --workspace=backend        # demo veri yükle
npm run dev:backend                            # http://localhost:3001
npm run dev:frontend                           # http://localhost:3000 (ayrı terminalde)
```

## Demo Hesaplar

Seed script'i tarafından oluşturulur ([backend/prisma/seed.ts](backend/prisma/seed.ts)), ortak şifre `Deneyap2026!`:

| Rol | E-posta |
|---|---|
| Merkez Operasyon Ekibi | `merkez1@deneyap.org` |
| İl Sorumlusu (İstanbul) | `il.istanbul@deneyap.org` |
| Koordinatör | `koordinator1@deneyap.org` |
| Yetkili Yönetici | `yonetici@deneyap.org` |

## Geliştirme Komutları

Kök dizinden çalıştırılır (npm workspaces):

| Komut | Açıklama |
|---|---|
| `npm run dev:backend` / `npm run dev:frontend` | Geliştirme sunucularını ayrı ayrı başlatır |
| `npm run build` | shared-types → backend → frontend sırasıyla build eder |
| `npm run lint` | Backend ve frontend'i lint eder |
| `npm run test` | Backend birim testlerini çalıştırır |
| `npm run typecheck:frontend` | Frontend tip kontrolü |
| `npm run prisma:migrate` / `npm run prisma:seed` | Backend Prisma migration/seed |

## Test ve Doğrulama

```bash
npm run test --workspace=backend       # 22 birim test — RBAC scoping, overdue job idempotency, durum geçiş kuralları
npm run lint --workspace=backend
npm run build --workspace=backend

npm run typecheck --workspace=frontend
npm run lint --workspace=frontend
npm run build --workspace=frontend
```

## Ortam Değişkenleri

Her workspace'in kendi `.env.example` dosyası referans niteliğindedir: kök [.env.example](.env.example) (Docker Compose), [backend/.env.example](backend/.env.example), [frontend/.env.example](frontend/.env.example). Üretim ortamında `JWT_SECRET` değerini mutlaka değiştirin.

## Tasarım

Arayüzün renk paleti (lacivert · turuncu · altın), T3 Vakfı ve DENEYAP'ın kendi web sitelerinde kullanılan kurumsal renklere dayanır. Marka simgesi, resmi DENEYAP logosunun bir kopyası değildir — bu paletle tasarlanmış özgün bir görev takibi simgesidir.
