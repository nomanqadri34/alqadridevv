import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { site } from '@/lib/site';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().max(150).optional().default('Portfolio Inquiry'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  // Honeypot anti-spam field
  website: z.string().optional(),
});

// Simple in-memory rate limit per IP (5 requests / 10 minutes)
const hits = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const now = Date.now();
    const record = hits.get(ip);
    if (record && record.resetAt > now) {
      if (record.count >= 5) {
        return NextResponse.json(
          { ok: false, error: 'Too many messages sent recently. Please try again in a few minutes.' },
          { status: 429 },
        );
      }
      record.count += 1;
    } else {
      hits.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid form input';
      return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
    }

    const { name, email, subject, message, website } = parsed.data;
    if (website) {
      // Bot honeypot triggered — pretend success without sending
      return NextResponse.json({ ok: true });
    }

    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASSWORD;

    if (!emailUser || !emailPass) {
      // Never report success when nothing was sent.
      console.error('Contact API: EMAIL_USER / EMAIL_PASSWORD are not configured');
      return NextResponse.json(
        { ok: false, error: `The contact service is temporarily unavailable. Please email ${site.email} directly.` },
        { status: 503 },
      );
    }

    {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: emailUser, pass: emailPass },
      });

      await transporter.sendMail({
        from: `"${site.brand} Portfolio" <${emailUser}>`,
        to: process.env.SENDER_EMAIL || emailUser || site.email,
        replyTo: email,
        subject: `[Portfolio] ${subject || 'New Inquiry'} — from ${name}`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background:#0b0b10; color:#f8fafc; border-radius:16px; border:1px solid #27272a;">
            <h2 style="margin:0 0 16px; color:#ffffff;">New Portfolio Message</h2>
            <p style="margin:6px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin:6px 0;"><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}" style="color:#ffffff;">${escapeHtml(email)}</a></p>
            <p style="margin:6px 0;"><strong>Subject:</strong> ${escapeHtml(subject || 'Portfolio Inquiry')}</p>
            <hr style="border:none; border-top:1px solid #27272a; margin:16px 0;" />
            <p style="white-space:pre-wrap; line-height:1.6; color:#e2e8f0;">${escapeHtml(message)}</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ ok: true, message: 'Message sent successfully!' });
  } catch (err) {
    console.error('Contact API error:', err);
    return NextResponse.json(
      { ok: false, error: 'Failed to send message right now. Please try again or reach out via WhatsApp.' },
      { status: 500 },
    );
  }
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

