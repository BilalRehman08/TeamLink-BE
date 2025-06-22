import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
   private resend: Resend;
   private readonly baseUrl: string;

   constructor(
      private configService: ConfigService
   ) {
      this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
      this.baseUrl = this.configService.get<string>('FRONTEND_URL');
   }

   private getEmailTemplate(content: string): string {
      return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your App</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #374151;
            margin: 0;
            padding: 0;
            background-color: #f9fafb;
          }
          .container {
            max-width: 580px;
            margin: 0 auto;
            padding: 24px;
            background-color: #ffffff;
          }
          .header {
            text-align: center;
            margin-bottom: 32px;
            padding: 16px 0;
            border-bottom: 1px solid #e5e7eb;
          }
          .logo {
            font-size: 24px;
            font-weight: 600;
            color: #111827;
            text-decoration: none;
          }
          .content {
            padding: 24px 0;
            color: #4b5563;
          }
          h1 {
            color: #111827;
            font-size: 20px;
            font-weight: 600;
            margin-top: 0;
            margin-bottom: 16px;
          }
          p {
            margin: 0 0 16px;
          }
          .button {
            display: inline-block;
            padding: 10px 20px;
            background-color: #2563eb;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin: 16px 0;
          }
          .footer {
            margin-top: 32px;
            padding-top: 16px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
          }
          .footer a {
            color: #6b7280 !important;
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <a href="${this.baseUrl}" class="logo">Your App</a>
          </div>
          ${content}
          <div class="footer">
            <p>© ${new Date().getFullYear()} Your App. All rights reserved.</p>
            <p>
              <a href="${this.baseUrl}/privacy">Privacy Policy</a> •
              <a href="${this.baseUrl}/terms">Terms of Service</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
   }

   async sendMagicLink(email: string, link: string): Promise<void> {
      const content = `
      <div class="content">
        <h1>Sign In to Your Account</h1>
        <p>Click the button below to securely sign in to your account:</p>
        <p style="text-align: center;">
          <a href="${link}" class="button">Sign In</a>
        </p>
        <p style="font-size: 12px; color: #6b7280;">This login link will expire in 1 hour for security reasons. If you didn't request this link, please ignore this email.</p>
      </div>
    `;

      try {
         await this.resend.emails.send({
            from: 'Your App <no-reply@yourapp.com>',
            to: email,
            subject: 'Sign in to Your Account',
            html: this.getEmailTemplate(content),
         });
      } catch (error) {
         console.error('Failed to send magic link email:', error);
         throw new Error('Failed to send magic link email');
      }
   }

   async sendWelcomeEmail(to: string, userName: string): Promise<void> {
      const content = `
      <div class="content">
        <h1>Welcome to Your App</h1>
        <p>Hi${userName ? ` ${userName}` : ''},</p>
        <p>Thank you for joining us! We're excited to have you on board and look forward to helping you get the most out of our platform.</p>
        <h2 style="font-size: 16px; margin-top: 24px;">Getting Started</h2>
        <ul style="padding-left: 20px; margin-bottom: 24px;">
          <li>Complete your profile setup</li>
          <li>Explore the dashboard features</li>
          <li>Check out our documentation</li>
        </ul>
        <p style="text-align: center;">
          <a href="${this.baseUrl}/dashboard" class="button">Go to Dashboard</a>
        </p>
        <p style="margin-top: 24px;">Need help? Check out our <a href="${this.baseUrl}/help" style="color: #2563eb;">help center</a> or contact our support team.</p>
      </div>
    `;

      await this.resend.emails.send({
         from: 'Your App <no-reply@yourapp.com>',
         to: [to],
         subject: 'Welcome to Your App',
         html: this.getEmailTemplate(content),
      });
   }
} 