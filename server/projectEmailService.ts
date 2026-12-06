import nodemailer from 'nodemailer';

export interface StartProjectPayload {
  selectedService?: unknown;
  budget?: unknown;
  timeline?: unknown;
  name?: unknown;
  email?: unknown;
  company?: unknown;
  summary?: unknown;
  website?: unknown; // honeypot field
}

export interface SubmissionResult {
  status: number;
  body: {
    ok: boolean;
    referenceId?: string;
    code?: string;
    error?: string;
    message?: string;
  };
}

const SERVICE_TITLES: Record<string, string> = {
  websites: 'Website Design & Development',
  'web-applications': 'Custom Web Applications',
  'mobile-apps': 'Mobile App Development',
  'saas-mvp': 'SaaS & MVP Development',
  'ai-applications': 'AI-Powered Applications',
  'automation-integrations': 'Automation & Integrations',
};

const ALLOWED_BUDGETS = new Set([
  'Under $10,000',
  '$10,000 – $20,000',
  '$20,000 – $40,000',
  '$40,000+',
  'Ongoing Retainer',
]);

const ALLOWED_TIMELINES = new Set([
  'Immediate (within 2 weeks)',
  '1–2 months',
  '3+ months / Flexible',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  if (ipBuckets.size > 500) {
    for (const [key, bucket] of ipBuckets.entries()) {
      if (bucket.resetAt <= now) {
        ipBuckets.delete(key);
      }
    }
  }

  const existing = ipBuckets.get(clientIp);
  if (!existing || existing.resetAt <= now) {
    ipBuckets.set(clientIp, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (existing.count >= RATE_MAX_REQUESTS) {
    return false;
  }

  existing.count += 1;
  return true;
}

function stripHeaderControlChars(value: string): string {
  return value.replace(/[\r\n\0]/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildConfirmationEmailHtml(params: {
  referenceId: string;
  name: string;
  email: string;
  company: string;
  serviceTitle: string;
  budget: string;
  timeline: string;
  summary: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeRef = escapeHtml(params.referenceId);
  const safeService = escapeHtml(params.serviceTitle);
  const safeBudget = escapeHtml(params.budget);
  const safeTimeline = escapeHtml(params.timeline);
  const safeCompany = escapeHtml(params.company || 'Independent / Founder');
  const safeSummary = escapeHtml(params.summary).replace(/\n/g, '<br />');

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F5F5F4;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#101010;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F4;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E6E6E4;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background-color:#171717;padding:32px;color:#FFFFFF;">
                <div style="font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#79D7B5;margin-bottom:10px;">
                  BLUEPRINT RECEIVED · ${safeRef}
                </div>
                <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:700;color:#FFFFFF;">
                  Thanks, ${safeName}. We received your project brief.
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 20px 0;font-size:16px;line-height:1.6;color:#444444;">
                  A senior partner at <strong>Nouvrix</strong> will review your goals and reply within <strong>1–2 business days</strong> with recommended architecture notes and scheduling options.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F4;border:1px solid #E6E6E4;border-radius:14px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:20px;">
                      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#666666;margin-bottom:14px;">
                        Your Submitted Blueprint
                      </div>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;line-height:1.5;">
                        <tr>
                          <td style="padding:6px 0;color:#666666;width:42%;">Selected Capability</td>
                          <td style="padding:6px 0;color:#101010;font-weight:600;">${safeService}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#666666;">Anticipated Investment</td>
                          <td style="padding:6px 0;color:#1F8669;font-weight:700;">${safeBudget}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#666666;">Target Kickoff</td>
                          <td style="padding:6px 0;color:#101010;font-weight:600;">${safeTimeline}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#666666;">Organization</td>
                          <td style="padding:6px 0;color:#101010;font-weight:600;">${safeCompany}</td>
                        </tr>
                      </table>
                      <div style="margin-top:16px;padding-top:14px;border-top:1px solid #E6E6E4;">
                        <div style="font-size:12px;color:#666666;margin-bottom:6px;">Project Overview</div>
                        <div style="font-size:14px;line-height:1.6;color:#101010;">${safeSummary}</div>
                      </div>
                    </td>
                  </tr>
                </table>

                <p style="margin:0;font-size:14px;line-height:1.6;color:#666666;">
                  Need to add context before we reply? Simply reply directly to this email.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#F5F5F4;border-top:1px solid #E6E6E4;font-size:12px;color:#666666;">
                Nouvrix — Software Product Studio · hello@nouvrix.com
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildStudioCopyEmailHtml(params: {
  referenceId: string;
  name: string;
  email: string;
  company: string;
  serviceTitle: string;
  budget: string;
  timeline: string;
  summary: string;
  submittedAt: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeRef = escapeHtml(params.referenceId);
  const safeService = escapeHtml(params.serviceTitle);
  const safeBudget = escapeHtml(params.budget);
  const safeTimeline = escapeHtml(params.timeline);
  const safeCompany = escapeHtml(params.company || 'Independent / Founder');
  const safeSummary = escapeHtml(params.summary).replace(/\n/g, '<br />');
  const safeDate = escapeHtml(params.submittedAt);

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F5F5F4;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#101010;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F4;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#FFFFFF;border:1px solid #E6E6E4;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background-color:#101010;padding:28px 32px;color:#FFFFFF;">
                <div style="font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#79D7B5;margin-bottom:8px;">
                  NEW PROJECT BLUEPRINT · ${safeRef}
                </div>
                <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:700;color:#FFFFFF;">
                  ${safeName} (${safeCompany})
                </h1>
                <div style="margin-top:6px;font-size:14px;color:#A8ACA8;">
                  Reply directly to this email to respond to ${safeEmail}
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;line-height:1.6;margin-bottom:24px;">
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;width:38%;">Client Name</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#101010;font-weight:600;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Work Email</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#1F8669;font-weight:600;">${safeEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Company / Product</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#101010;font-weight:600;">${safeCompany}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Selected Service</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#101010;font-weight:600;">${safeService}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Anticipated Budget</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#1F8669;font-weight:700;">${safeBudget}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Target Kickoff</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#101010;font-weight:600;">${safeTimeline}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Submitted At</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">${safeDate}</td>
                  </tr>
                </table>

                <div style="padding:20px;background-color:#F5F5F4;border:1px solid #E6E6E4;border-radius:14px;">
                  <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#666666;margin-bottom:8px;">
                    Project Brief / Summary
                  </div>
                  <div style="font-size:15px;line-height:1.6;color:#101010;">
                    ${safeSummary}
                  </div>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

interface EmailMessage {
  to: string;
  subject: string;
  replyTo: string;
  html: string;
  text: string;
}

async function sendViaResend(apiKey: string, from: string, message: EmailMessage): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [message.to],
      reply_to: message.replyTo,
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Resend API error (${response.status}): ${errText.slice(0, 200)}`);
  }
}

async function sendEmails(messages: EmailMessage[]): Promise<'sent' | 'not_configured'> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || (process.env.GMAIL_USER ? 'smtp.gmail.com' : '');
  const smtpUser = process.env.SMTP_USER?.trim() || process.env.GMAIL_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || process.env.GMAIL_APP_PASSWORD?.trim() || '';

  const defaultFrom = smtpUser
    ? `Nouvrix Team <${smtpUser}>`
    : 'Nouvrix Team <notifications@nouvrix.com>';
  const mailFrom = stripHeaderControlChars(process.env.MAIL_FROM?.trim() || defaultFrom);

  if (resendKey) {
    await Promise.all(messages.map((msg) => sendViaResend(resendKey, mailFrom, msg)));
    return 'sent';
  }

  if (smtpHost && smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || (smtpHost === 'smtp.gmail.com' ? 465 : 587));
    const secure = process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await Promise.all(
      messages.map((msg) =>
        transporter.sendMail({
          from: mailFrom,
          to: msg.to,
          replyTo: msg.replyTo,
          subject: msg.subject,
          html: msg.html,
          text: msg.text,
        })
      )
    );
    return 'sent';
  }

  return 'not_configured';
}

export async function processStartProjectSubmission(
  payload: StartProjectPayload,
  clientIp: string
): Promise<SubmissionResult> {
  if (!checkRateLimit(clientIp)) {
    return {
      status: 429,
      body: {
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many submissions from this connection. Please wait a few minutes and try again.',
      },
    };
  }

  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'INVALID_SUBMISSION',
        error: 'Unable to process submission.',
      },
    };
  }

  const rawName = typeof payload.name === 'string' ? stripHeaderControlChars(payload.name) : '';
  const rawEmail = typeof payload.email === 'string' ? stripHeaderControlChars(payload.email).toLowerCase() : '';
  const rawCompany = typeof payload.company === 'string' ? stripHeaderControlChars(payload.company) : '';
  const rawSummary = typeof payload.summary === 'string' ? payload.summary.trim() : '';
  const rawService = typeof payload.selectedService === 'string' ? payload.selectedService.trim() : '';
  const rawBudget = typeof payload.budget === 'string' ? payload.budget.trim() : '';
  const rawTimeline = typeof payload.timeline === 'string' ? payload.timeline.trim() : '';

  if (!rawName || rawName.length > 120) {
    return {
      status: 400,
      body: { ok: false, error: 'Please enter your name (up to 120 characters).' },
    };
  }

  if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return {
      status: 400,
      body: { ok: false, error: 'Please enter a valid work email address.' },
    };
  }

  if (rawCompany.length > 140) {
    return {
      status: 400,
      body: { ok: false, error: 'Company name must be 140 characters or fewer.' },
    };
  }

  if (rawSummary.length < 15 || rawSummary.length > 5000) {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Please share a brief overview of what you want to build (15 to 5,000 characters).',
      },
    };
  }

  const serviceTitle = SERVICE_TITLES[rawService];
  if (!serviceTitle) {
    return {
      status: 400,
      body: { ok: false, error: 'Please select a valid service capability.' },
    };
  }

  if (!ALLOWED_BUDGETS.has(rawBudget)) {
    return {
      status: 400,
      body: { ok: false, error: 'Please select a valid budget range.' },
    };
  }

  if (!ALLOWED_TIMELINES.has(rawTimeline)) {
    return {
      status: 400,
      body: { ok: false, error: 'Please select a valid target kickoff option.' },
    };
  }

  const referenceId = `NVX-${Math.floor(100000 + Math.random() * 900000)}`;
  const submittedAt = new Date().toISOString();
  const studioRecipient = stripHeaderControlChars(
    process.env.NOTIFICATION_EMAIL?.trim() || 'daniel@nouvrix.com'
  );

  const confirmationText = [
    `Hi ${rawName},`,
    '',
    `Thanks for submitting your Project Scoping Blueprint (${referenceId}) to Nouvrix.`,
    'A senior partner will review your goals and reply within 1-2 business days.',
    '',
    `Selected Service: ${serviceTitle}`,
    `Anticipated Budget: ${rawBudget}`,
    `Target Kickoff: ${rawTimeline}`,
    `Organization: ${rawCompany || 'Independent / Founder'}`,
    '',
    'Project Overview:',
    rawSummary,
    '',
    'Nouvrix — Software Product Studio',
  ].join('\n');

  const studioCopyText = [
    `New Project Blueprint Submission (${referenceId})`,
    `Submitted At: ${submittedAt}`,
    '',
    `Name: ${rawName}`,
    `Work Email: ${rawEmail}`,
    `Organization: ${rawCompany || 'Independent / Founder'}`,
    `Selected Service: ${serviceTitle}`,
    `Anticipated Budget: ${rawBudget}`,
    `Target Kickoff: ${rawTimeline}`,
    '',
    'Project Overview:',
    rawSummary,
  ].join('\n');

  const messages: EmailMessage[] = [
    {
      to: rawEmail,
      replyTo: studioRecipient,
      subject: `Nouvrix — Project Blueprint Received (${referenceId})`,
      html: buildConfirmationEmailHtml({
        referenceId,
        name: rawName,
        email: rawEmail,
        company: rawCompany,
        serviceTitle,
        budget: rawBudget,
        timeline: rawTimeline,
        summary: rawSummary,
      }),
      text: confirmationText,
    },
    {
      to: studioRecipient,
      replyTo: `${rawName} <${rawEmail}>`,
      subject: `New Project Blueprint (${referenceId}): ${rawName} — ${serviceTitle}`,
      html: buildStudioCopyEmailHtml({
        referenceId,
        name: rawName,
        email: rawEmail,
        company: rawCompany,
        serviceTitle,
        budget: rawBudget,
        timeline: rawTimeline,
        summary: rawSummary,
        submittedAt,
      }),
      text: studioCopyText,
    },
  ];

  try {
    const deliveryState = await sendEmails(messages);
    if (deliveryState === 'not_configured') {
      return {
        status: 503,
        body: {
          ok: false,
          code: 'EMAIL_NOT_CONFIGURED',
          error:
            'Email delivery is not configured yet. Set RESEND_API_KEY (or SMTP_HOST, SMTP_USER, and SMTP_PASS) in your server environment variables to send confirmation emails.',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        referenceId,
        message: 'Confirmation email sent to submitter and copy delivered to daniel@nouvrix.com.',
      },
    };
  } catch (err) {
    console.error('Failed to send start-project emails:', err instanceof Error ? err.message : err);
    return {
      status: 502,
      body: {
        ok: false,
        code: 'EMAIL_DELIVERY_FAILED',
        error:
          'We could not deliver the confirmation email right now. Please verify your email address or reach us directly at hello@nouvrix.com.',
      },
    };
  }
}
