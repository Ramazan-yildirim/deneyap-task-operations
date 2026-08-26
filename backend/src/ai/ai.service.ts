import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

@Injectable()
export class AiService {
  private readonly apiKey: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>("GEMINI_API_KEY") ?? "";
  }

  private async callGemini(prompt: string): Promise<string> {
    const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": this.apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini API Error:", response.status, errText);
      throw new Error(`Gemini API hatası: ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates: { content: { parts: { text: string }[] } }[];
    };

    return data.candidates[0]?.content?.parts[0]?.text ?? "";
  }

  /**
   * Görev başlığına göre açıklama önerisi üretir.
   */
  async generateTaskDescription(title: string): Promise<string> {
    const prompt = `
Sen Deneyap Türkiye Operasyon Sistemi için görev yöneticisisin.
Aşağıdaki görev başlığı için kısa, net ve profesyonel bir görev açıklaması yaz.
Açıklama Türkçe olmalı, 2-3 cümle, madde içermemeli, doğrudan göreve dair bilgi vermeli.

Görev başlığı: "${title}"

Sadece açıklama metnini yaz, başlık veya ek açıklama ekleme.
    `.trim();

    return this.callGemini(prompt);
  }

  /**
   * Rapor verilerini analiz edip Türkçe operasyonel özet üretir.
   */
  async analyzeReportData(data: {
    totalTasks: number;
    completionRate: number;
    overdueCount: number;
    dueSoonCount: number;
    byStatus: Record<string, number>;
    topOverdueProvinces: { name: string; overdueCount: number }[];
  }): Promise<string> {
    const completionPercent = Math.round(data.completionRate * 100);
    const overdueProvinceText = data.topOverdueProvinces
      .slice(0, 3)
      .map((p) => `${p.name} (${p.overdueCount} geciken)`)
      .join(", ");

    const prompt = `
Sen Deneyap Türkiye operasyon analiz asistanısın.
Aşağıdaki görev yönetim verilerini analiz et ve kısa, eyleme dönüştürülebilir Türkçe bir operasyonel özet yaz.

Veriler:
- Toplam görev: ${data.totalTasks}
- Tamamlanma oranı: %${completionPercent}
- Geciken görev: ${data.overdueCount}
- Termini yaklaşan: ${data.dueSoonCount}
- En çok gecikme olan iller: ${overdueProvinceText || "Yok"}

Yanıt formatı:
1. Genel durumun 1 cümlelik değerlendirmesi
2. En kritik risk veya fırsat (1 cümle)
3. Önerilen 1 aksiyon

Sadece bu 3 maddeyi yaz, başlık veya ek metin ekleme. Her madde yeni satırda olsun.
    `.trim();

    return this.callGemini(prompt);
  }
}
