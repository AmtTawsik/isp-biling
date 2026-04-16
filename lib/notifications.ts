import nodemailer from "nodemailer";

/**
 * Service to handle Email and SMS notifications for customers.
 * Connects to SMTP for emails and any HTTP-based SMS gateway.
 */
class NotificationService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "localhost",
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(to: string, subject: string, text: string) {
    try {
      if (!process.env.SMTP_USER) {
        console.log(`[Email Stub] To: ${to} | Sub: ${subject} | Msg: ${text}`);
        return;
      }
      await this.transporter.sendMail({
        from: `"U-CONNECT Support" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
        html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 12px; max-width: 600px; margin: auto;">
          <h2 style="color: #4f46e5;">U-CONNECT ISP</h2>
          <p style="color: #444; line-height: 1.6;">${text}</p>
        </div>`,
      });
    } catch (error) {
      console.error("[Email Error]", error);
    }
  }

  async sendSMS(phone: string, message: string) {
    try {
      const apiUrl = process.env.SMS_API_URL;
      const apiKey = process.env.SMS_API_KEY;

      if (!apiKey || !phone) {
        console.log(`[SMS Stub] To: ${phone} | Msg: ${message}`);
        return;
      }

      await fetch(`${apiUrl}?api_key=${apiKey}&to=${phone}&msg=${encodeURIComponent(message)}`);
      console.log(`[SMS Sent] To: ${phone}`);
    } catch (error) {
      console.error("[SMS Error]", error);
    }
  }

  async notifyPaymentSuccess(customerName: string, phone: string, email: string, amount: number, txId: string) {
    const message = `Dear ${customerName}, your ISP bill payment of Tk.${amount} was successful. TX ID: ${txId}. Thank you!`;
    await Promise.allSettled([
      this.sendEmail(email, "Payment Confirmation", message),
      this.sendSMS(phone, message)
    ]);
  }

  async notifySuspension(customerName: string, phone: string, email: string) {
    const message = `Dear ${customerName}, your internet service has been suspended due to an unpaid bill. Please pay immediately to restore access.`;
    await Promise.allSettled([
      this.sendEmail(email, "Service Suspended", message),
      this.sendSMS(phone, message)
    ]);
  }
}

export const notifications = new NotificationService();
