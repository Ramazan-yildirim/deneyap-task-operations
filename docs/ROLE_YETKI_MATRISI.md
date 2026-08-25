# Rol Yetki Matrisi

Bu doküman, endpoint erişimi (RBAC) ve veri görünürlüğü (row-level scope) sınırlarını tek yerde toplar.

## Roller
- MERKEZ_OPERASYON
- IL_SORUMLUSU
- KOORDINATOR
- YETKILI_YONETICI

## Tasks

| Endpoint | MERKEZ_OPERASYON | IL_SORUMLUSU | KOORDINATOR | YETKILI_YONETICI | Not |
|---|---|---|---|---|---|
| POST /tasks | Evet | Hayır | Hayır | Hayır | Görev oluşturma |
| GET /tasks | Evet | Evet | Evet | Hayır | İl sorumlusu sadece kendi ataması |
| GET /tasks/:id | Evet | Evet | Evet | Hayır | İl sorumlusu sadece kendi ataması |
| GET /tasks/:id/updates | Evet | Evet | Evet | Hayır | İl sorumlusu sadece kendi ataması |
| PATCH /tasks/:id | Evet | Hayır | Hayır | Hayır | Görev meta güncelleme |
| PATCH /tasks/:id/reassign | Evet | Hayır | Hayır | Hayır | Yeniden atama |
| PATCH /tasks/:id/status | Evet | Evet | Evet (koşullu) | Hayır | Koordinatör sadece geciken veya kritik görevlerde |
| POST /tasks/:id/notes | Evet | Evet | Evet | Hayır | Operasyon notu |

### Row-Level Scope (TasksService)
- IL_SORUMLUSU: Sadece `assigneeId === user.id` satırlarını görür.
- MERKEZ_OPERASYON / KOORDINATOR: Scope filtreleri içinde tüm görevleri görebilir.

## Reports

| Endpoint | MERKEZ_OPERASYON | IL_SORUMLUSU | KOORDINATOR | YETKILI_YONETICI | Not |
|---|---|---|---|---|---|
| GET /reports/dashboard-summary | Evet | Hayır | Evet | Evet | Üst seviye görünüm |
| GET /reports/overdue | Evet | Hayır | Evet | Evet | Geciken görev listesi |
| GET /reports/by-province | Evet | Hayır | Evet | Evet | İl bazlı dağılım |
| GET /reports/by-term | Evet | Hayır | Evet | Evet | Dönem bazlı dağılım |

## Terms

| Endpoint | MERKEZ_OPERASYON | IL_SORUMLUSU | KOORDINATOR | YETKILI_YONETICI | Not |
|---|---|---|---|---|---|
| GET /terms | Evet | Evet | Evet | Evet | Kimliği doğrulanmış kullanıcılar |
| POST /terms | Evet | Hayır | Hayır | Hayır | Dönem oluşturma |
| PATCH /terms/:id | Evet | Hayır | Hayır | Hayır | Dönem güncelleme |

## Users

| Endpoint | MERKEZ_OPERASYON | IL_SORUMLUSU | KOORDINATOR | YETKILI_YONETICI | Not |
|---|---|---|---|---|---|
| POST /users | Evet | Hayır | Hayır | Hayır | Kullanıcı oluşturma |
| GET /users | Evet | Hayır | Hayır | Evet | Listeleme/filtreleme |
| PATCH /users/:id | Evet | Hayır | Hayır | Hayır | Kullanıcı güncelleme |

## Operasyonel Not
- Frontend navigasyonu rol bazlı menü sağlar, ancak asıl güvenlik sınırı backend RBAC ve service scope katmanıdır.
