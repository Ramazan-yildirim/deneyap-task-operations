/**
 * Seed script: 81 il, demo kullanıcılar (her rolden), iki dönem ve çeşitli durumlarda
 * demo görevler oluşturur. Amaç: uygulamayı ilk açılışta boş değil, canlı göstermek.
 *
 * Çalıştırma: npm run prisma:seed --workspace=backend  (veya `prisma migrate dev` sonrası otomatik)
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { NotificationType, PrismaClient, Priority, Role, Status } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { PROVINCES } from "./data/provinces.data";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "Deneyap2026!";

function daysFromNow(offset: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date;
}

async function upsertUser(
  email: string,
  fullName: string,
  role: Role,
  provinceName: string | null,
) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const province = provinceName
    ? await prisma.province.findUniqueOrThrow({ where: { name: provinceName } })
    : null;

  return prisma.user.upsert({
    where: { email },
    update: { fullName, role, provinceId: province?.id ?? null },
    create: {
      email,
      fullName,
      role,
      passwordHash,
      provinceId: province?.id ?? null,
    },
  });
}

async function main() {
  console.log("Seed başlıyor...");

  for (const p of PROVINCES) {
    await prisma.province.upsert({
      where: { code: p.code },
      update: { name: p.name },
      create: { code: p.code, name: p.name },
    });
  }
  console.log(`${PROVINCES.length} il yüklendi.`);

  const merkez1 = await upsertUser(
    "merkez1@deneyap.org",
    "Elif Yılmaz",
    Role.MERKEZ_OPERASYON,
    null,
  );
  const merkez2 = await upsertUser(
    "merkez2@deneyap.org",
    "Barış Kaya",
    Role.MERKEZ_OPERASYON,
    null,
  );
  const ilIstanbul = await upsertUser(
    "il.istanbul@deneyap.org",
    "Ayşe Demir",
    Role.IL_SORUMLUSU,
    "İstanbul",
  );
  const ilAnkara = await upsertUser(
    "il.ankara@deneyap.org",
    "Mehmet Şahin",
    Role.IL_SORUMLUSU,
    "Ankara",
  );
  const ilIzmir = await upsertUser(
    "il.izmir@deneyap.org",
    "Zeynep Arslan",
    Role.IL_SORUMLUSU,
    "İzmir",
  );
  const ilBursa = await upsertUser(
    "il.bursa@deneyap.org",
    "Can Öztürk",
    Role.IL_SORUMLUSU,
    "Bursa",
  );
  const ilAntalya = await upsertUser(
    "il.antalya@deneyap.org",
    "Deniz Aydın",
    Role.IL_SORUMLUSU,
    "Antalya",
  );
  const ilDiyarbakir = await upsertUser(
    "il.diyarbakir@deneyap.org",
    "Fatma Çelik",
    Role.IL_SORUMLUSU,
    "Diyarbakır",
  );
  await upsertUser("koordinator1@deneyap.org", "Hakan Koç", Role.KOORDINATOR, null);
  await upsertUser("koordinator2@deneyap.org", "Selin Aksoy", Role.KOORDINATOR, null);
  await upsertUser(
    "yonetici@deneyap.org",
    "Murat Yıldız",
    Role.YETKILI_YONETICI,
    null,
  );
  console.log("Demo kullanıcılar yüklendi (ortak şifre: " + DEMO_PASSWORD + ")");

  const activeTerm = await prisma.term.upsert({
    where: { name: "2025-2026 Dönemi" },
    update: { isActive: true },
    create: {
      name: "2025-2026 Dönemi",
      startDate: new Date("2025-09-01"),
      endDate: new Date("2026-06-30"),
      isActive: true,
    },
  });
  const pastTerm = await prisma.term.upsert({
    where: { name: "2024-2025 Dönemi" },
    update: { isActive: false },
    create: {
      name: "2024-2025 Dönemi",
      startDate: new Date("2024-09-01"),
      endDate: new Date("2025-06-30"),
      isActive: false,
    },
  });
  console.log("Dönemler yüklendi.");

  type TaskSeed = {
    title: string;
    description: string;
    assignee: typeof ilIstanbul;
    priority: Priority;
    dueOffsetDays: number;
    forcedStatus?: Status;
    completedOffsetDays?: number;
    term?: typeof activeTerm;
  };

  const taskSeeds: TaskSeed[] = [
    {
      title: "Bölge Tanıtım Etkinliği Planı",
      description: "İl genelinde yapılacak tanıtım etkinliğinin plan ve takviminin hazırlanması.",
      assignee: ilIstanbul,
      priority: Priority.YUKSEK,
      dueOffsetDays: 5,
      forcedStatus: Status.DEVAM_EDIYOR,
    },
    {
      title: "Öğretmen Eğitim Oturumu Raporu",
      description: "Tamamlanan eğitim oturumunun katılım ve değerlendirme raporu.",
      assignee: ilIstanbul,
      priority: Priority.NORMAL,
      dueOffsetDays: -3,
      forcedStatus: Status.TAMAMLANDI,
      completedOffsetDays: -2,
    },
    {
      title: "Atölye Malzeme Teslim Takibi",
      description: "Atölyeler için sipariş edilen malzemelerin teslim takibi.",
      assignee: ilAnkara,
      priority: Priority.NORMAL,
      dueOffsetDays: 10,
    },
    {
      title: "Yerel Basın Duyurusu",
      description: "Yerel basına gönderilecek duyuru metninin onaylanması ve iletilmesi.",
      assignee: ilAnkara,
      priority: Priority.YUKSEK,
      dueOffsetDays: -4,
      forcedStatus: Status.GECIKTI,
    },
    {
      title: "Veli Bilgilendirme Toplantısı",
      description: "Yaklaşan veli bilgilendirme toplantısının organizasyonu.",
      assignee: ilIzmir,
      priority: Priority.KRITIK,
      dueOffsetDays: 2,
      forcedStatus: Status.DEVAM_EDIYOR,
    },
    {
      title: "Envanter Sayımı",
      description: "İl envanterindeki ekipmanların yıllık sayımı.",
      assignee: ilIzmir,
      priority: Priority.DUSUK,
      dueOffsetDays: 20,
    },
    {
      title: "Mentor Eşleştirme Listesi",
      description: "Öğrenci-mentor eşleştirme listesinin tamamlanması.",
      assignee: ilBursa,
      priority: Priority.NORMAL,
      dueOffsetDays: -10,
      forcedStatus: Status.TAMAMLANDI,
      completedOffsetDays: -9,
    },
    {
      title: "Etkinlik Alanı Kirası Onayı",
      description: "Etkinlik alanı kira sözleşmesinin onaylanması.",
      assignee: ilBursa,
      priority: Priority.KRITIK,
      dueOffsetDays: -1,
      forcedStatus: Status.GECIKTI,
    },
    {
      title: "Bölgesel Yarışma Ön Kayıt",
      description: "Bölgesel yarışma için ön kayıtların tamamlanması.",
      assignee: ilAntalya,
      priority: Priority.YUKSEK,
      dueOffsetDays: 1,
      forcedStatus: Status.DEVAM_EDIYOR,
    },
    {
      title: "Katılımcı Sertifika Basımı",
      description: "Program katılımcıları için sertifikaların bastırılması.",
      assignee: ilAntalya,
      priority: Priority.NORMAL,
      dueOffsetDays: 15,
    },
    {
      title: "Ekipman Bakım Talebi",
      description: "Arızalı ekipmanlar için bakım talebinin açılması.",
      assignee: ilDiyarbakir,
      priority: Priority.NORMAL,
      dueOffsetDays: 7,
      forcedStatus: Status.DEVAM_EDIYOR,
    },
    {
      title: "Aylık Faaliyet Raporu",
      description: "Geçen aya ait faaliyet raporunun merkeze iletilmesi.",
      assignee: ilDiyarbakir,
      priority: Priority.YUKSEK,
      dueOffsetDays: -6,
      forcedStatus: Status.GECIKTI,
    },
    {
      title: "Sosyal Medya İçerik Takvimi",
      description: "Önümüzdeki ay için sosyal medya içerik takviminin hazırlanması.",
      assignee: ilIstanbul,
      priority: Priority.DUSUK,
      dueOffsetDays: 12,
    },
    {
      title: "Bütçe Kullanım Beyanı",
      description: "Geçen döneme ait bütçe kullanım beyanının hazırlanması.",
      assignee: ilAnkara,
      priority: Priority.KRITIK,
      dueOffsetDays: -15,
      forcedStatus: Status.TAMAMLANDI,
      completedOffsetDays: -14,
      term: pastTerm,
    },
    {
      title: "Gönüllü Eğitmen Başvuru Değerlendirmesi",
      description: "Gönüllü eğitmen başvurularının değerlendirilmesi.",
      assignee: ilIzmir,
      priority: Priority.NORMAL,
      dueOffsetDays: 4,
      forcedStatus: Status.DEVAM_EDIYOR,
    },
    {
      title: "Yıl Sonu Değerlendirme Sunumu",
      description: "Dönem sonu değerlendirme sunumunun hazırlanması.",
      assignee: ilBursa,
      priority: Priority.YUKSEK,
      dueOffsetDays: 25,
    },
    {
      title: "Geçmiş Dönem Kapanış Raporu",
      description: "Önceki döneme ait kapanış raporunun arşivlenmesi.",
      assignee: ilAntalya,
      priority: Priority.NORMAL,
      dueOffsetDays: -200,
      forcedStatus: Status.TAMAMLANDI,
      completedOffsetDays: -190,
      term: pastTerm,
    },
    {
      title: "Kurumsal İletişim Onayı",
      description: "Kurumsal iletişim materyallerinin onay sürecinin tamamlanması.",
      assignee: ilDiyarbakir,
      priority: Priority.DUSUK,
      dueOffsetDays: 3,
    },
  ];

  let index = 0;
  for (const seed of taskSeeds) {
    const creator = index % 2 === 0 ? merkez1 : merkez2;
    const term = seed.term ?? activeTerm;
    const status = seed.forcedStatus ?? Status.BEKLIYOR;

    const task = await prisma.task.create({
      data: {
        title: seed.title,
        description: seed.description,
        provinceId: seed.assignee.provinceId!,
        assigneeId: seed.assignee.id,
        creatorId: creator.id,
        termId: term.id,
        priority: seed.priority,
        status,
        dueDate: daysFromNow(seed.dueOffsetDays),
        completedAt:
          status === Status.TAMAMLANDI && seed.completedOffsetDays !== undefined
            ? daysFromNow(seed.completedOffsetDays)
            : null,
        updates: {
          create: [
            {
              authorId: creator.id,
              statusFrom: null,
              statusTo: Status.BEKLIYOR,
              note: "Görev oluşturuldu.",
            },
            ...(status !== Status.BEKLIYOR
              ? [
                  {
                    authorId: status === Status.GECIKTI ? null : seed.assignee.id,
                    statusFrom: Status.BEKLIYOR,
                    statusTo: status,
                    note:
                      status === Status.GECIKTI
                        ? "Termin geçti, görev otomatik olarak Gecikti olarak işaretlendi."
                        : "Durum güncellendi.",
                  },
                ]
              : []),
          ],
        },
      },
    });

    if (status !== Status.BEKLIYOR) {
      await prisma.notification.create({
        data: {
          userId: seed.assignee.id,
          taskId: task.id,
          type:
            status === Status.GECIKTI
              ? NotificationType.TERMIN_GECTI
              : NotificationType.DURUM_DEGISTI,
          message: `"${task.title}" görevinin durumu güncellendi.`,
        },
      });
    }

    index += 1;
  }

  console.log(`${taskSeeds.length} demo görev oluşturuldu.`);
  console.log("Seed tamamlandı.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
