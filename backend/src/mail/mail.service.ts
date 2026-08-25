import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('MAIL_HOST', 'smtp.gmail.com'),
      port: this.config.get<number>('MAIL_PORT', 587),
      secure: this.config.get<number>('MAIL_PORT', 587) === 465,
      auth: {
        user: this.config.get<string>('MAIL_USER', ''),
        pass: this.config.get<string>('MAIL_PASS', ''),
      },
    });
  }

  /**
   * "Termin Yaklaşıyor" şablonu ile il sorumlusuna bildirim maili gönderir.
   */
  async sendDueSoonAlert(
    toEmail: string,
    taskTitle: string,
    dueDate: Date,
    assigneeName: string,
  ): Promise<void> {
    const from = this.config.get<string>('MAIL_FROM', 'noreply@deneyap.org');
    const formattedDate = dueDate.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Istanbul',
    });

    try {
      await this.transporter.sendMail({
        from: `"Deneyap Görev Sistemi" <${from}>`,
        to: toEmail,
        subject: `⚠️ Termin Yaklaşıyor: ${taskTitle}`,
        html: `
          <!DOCTYPE html>
          <html lang="tr">
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; background: #f5f5f5; margin: 0; padding: 20px; }
              .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #1e3a5f, #2563eb); padding: 30px; text-align: center; }
              .header h1 { color: white; margin: 0; font-size: 22px; }
              .body { padding: 30px; }
              .alert-box { background: #fff7ed; border-left: 4px solid #f59e0b; border-radius: 4px; padding: 16px; margin: 20px 0; }
              .alert-box p { margin: 0; color: #92400e; font-weight: 600; }
              .task-info { background: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0; }
              .task-info h3 { margin: 0 0 8px 0; color: #1e293b; font-size: 18px; }
              .task-info .due { color: #ef4444; font-weight: 700; font-size: 16px; }
              .footer { background: #f8fafc; padding: 20px; text-align: center; color: #94a3b8; font-size: 12px; }
              .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 16px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🎯 Deneyap Görev Yönetim Sistemi</h1>
              </div>
              <div class="body">
                <p>Sayın <strong>${assigneeName}</strong>,</p>
                <div class="alert-box">
                  <p>⚠️ Sorumlu olduğunuz görevin termini yaklaşıyor!</p>
                </div>
                <div class="task-info">
                  <h3>${taskTitle}</h3>
                  <p>Son Tarih: <span class="due">${formattedDate}</span></p>
                </div>
                <p>Görevinizi tamamlamak için lütfen sisteme giriş yaparak durumu güncelleyiniz.</p>
                <p>Tamamlama sırasında ilgili kanıt belgesini (Drive/Docs linki) eklemeyi unutmayınız.</p>
              </div>
              <div class="footer">
                <p>Bu e-posta Deneyap Görev Takip Sistemi tarafından otomatik olarak gönderilmiştir.</p>
                <p>© 2024 Deneyap Technology Workshops</p>
              </div>
            </div>
          </body>
          </html>
        `,
      });
      this.logger.log(`Mail gönderildi: ${toEmail} — "${taskTitle}"`);
    } catch (err) {
      this.logger.error(`Mail gönderilemedi: ${toEmail} — ${err.message}`);
      // Mail hatasını fırlatmıyoruz; ana işi engellemez.
    }
  }
}
