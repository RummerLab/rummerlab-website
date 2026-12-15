import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import {
  createRateLimiter,
  escapeHtml,
  stripHeaderBreaks,
  validateContactSubmission,
} from '@/lib/contact-api';

const contactRateLimiter = createRateLimiter(5, 15 * 60 * 1000);

function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export async function POST(req: Request) {
  const clientIp = getClientIp(req);
  if (!contactRateLimiter.check(clientIp)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const validation = validateContactSubmission(payload);
  if (!validation.ok) {
    if (validation.isHoneypot) {
      return NextResponse.json({ message: 'Email sent successfully' }, { status: 200 });
    }
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  if (!emailUser || !emailPass) {
    console.error('Contact form email credentials are not configured');
    return NextResponse.json({ error: 'Contact service is temporarily unavailable' }, { status: 503 });
  }

  try {
    const { name, email, subject, message } = validation.data;
    const sanitizedName = escapeHtml(name);
    const sanitizedEmail = escapeHtml(email);
    const sanitizedSubject = escapeHtml(subject);
    const sanitizedMessage = escapeHtml(message).replace(/\r?\n/g, '<br />');

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });

    const mailOptions = {
      from: emailUser,
      replyTo: stripHeaderBreaks(email),
      to: 'jodie.rummer@rummerlab.com',
      subject: `Contact Form: ${stripHeaderBreaks(subject)}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${sanitizedName}</p>
        <p><strong>Email:</strong> ${sanitizedEmail}</p>
        <p><strong>Subject:</strong> ${sanitizedSubject}</p>
        <p><strong>Message:</strong></p>
        <p>${sanitizedMessage}</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { message: 'Email sent successfully' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 },
    );
  }
}
