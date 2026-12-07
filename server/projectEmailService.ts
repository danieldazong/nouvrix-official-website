import nodemailer from 'nodemailer';
import {
  NOUVRIX_PRICING_CONFIG,
  type BudgetPreferenceId,
  type CapabilityId,
  type ProjectTypeId,
  type ScopeLevelId,
  type SupportId,
  type TimelineId,
} from '../src/pricing/pricingConfig.ts';
import { calculateProjectEstimate } from '../src/pricing/pricingEngine.ts';
import { ACCEPTED_START_PROJECT_BUDGETS } from '../src/pricing/startProjectOptions.ts';

export interface StartProjectPayload {
  submissionType?: unknown;
  // Standard Start-a-Project form fields
  selectedService?: unknown;
  budget?: unknown;
  timeline?: unknown;
  // Calculator Request-a-Project-Review fields
  projectTypeIds?: unknown;
  scopeLevelId?: unknown;
  capabilityIds?: unknown;
  integrationCount?: unknown;
  timelineId?: unknown;
  supportId?: unknown;
  budgetPreferenceId?: unknown;
  // Shared contact & project details
  name?: unknown;
  email?: unknown;
  company?: unknown;
  summary?: unknown;
  // General inquiry (Contact page) message body
  message?: unknown;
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

const ALLOWED_BUDGETS = ACCEPTED_START_PROJECT_BUDGETS;

const ALLOWED_TIMELINES = new Set([
  'Immediate (within 2 weeks)',
  '1–2 months',
  '3+ months / Flexible',
]);

const VALID_PROJECT_IDS = new Set<string>(
  NOUVRIX_PRICING_CONFIG.projectTypes.map((p) => p.id)
);
const VALID_SCOPE_IDS = new Set<string>(
  NOUVRIX_PRICING_CONFIG.scopeLevels.map((s) => s.id)
);
const VALID_CAPABILITY_IDS = new Set<string>(
  NOUVRIX_PRICING_CONFIG.capabilities.map((c) => c.id)
);
const VALID_TIMELINE_IDS = new Set<string>(
  NOUVRIX_PRICING_CONFIG.timelines.map((t) => t.id)
);
const VALID_SUPPORT_IDS = new Set<string>(
  NOUVRIX_PRICING_CONFIG.supportPackages.map((s) => s.id)
);
const VALID_BUDGET_PREF_IDS = new Set<string>(
  NOUVRIX_PRICING_CONFIG.budgetPreferences.map((b) => b.id)
);

const GENERAL_INQUIRY_TYPE = 'general_inquiry';

// Rejects characters that could alter an address header (angle brackets, quotes, commas, etc.).
const EMAIL_REGEX = /^[^\s@<>",;()[\]\\]+@[^\s@<>",;()[\]\\]+\.[^\s@<>",;()[\]\\]+$/;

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

export interface NormalizedEmailBrief {
  headingLabel: string;
  subjectLabel: string;
  referenceId: string;
  name: string;
  email: string;
  company: string;
  rows: Array<{ label: string; value: string; accent?: boolean }>;
  summary: string;
  submittedAt: string;
  /** 'general_inquiry' is notification-only: nothing is emailed to the submitter. */
  kind?: 'project' | 'general_inquiry';
  messageLabel?: string;
}

function buildConfirmationEmailHtml(brief: NormalizedEmailBrief): string {
  const safeName = escapeHtml(brief.name);
  const safeRef = escapeHtml(brief.referenceId);
  const safeHeading = escapeHtml(brief.headingLabel);
  const safeSummary = escapeHtml(brief.summary).replace(/\n/g, '<br />');

  const rowsHtml = brief.rows
    .map(
      (row) => `
        <tr>
          <td style="padding:6px 0;color:#666666;width:42%;vertical-align:top;">${escapeHtml(row.label)}</td>
          <td style="padding:6px 0;color:${row.accent ? '#1F8669' : '#101010'};font-weight:${row.accent ? '700' : '600'};">${escapeHtml(row.value)}</td>
        </tr>`
    )
    .join('');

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
                  ${safeHeading} · ${safeRef}
                </div>
                <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:700;color:#FFFFFF;">
                  Thanks, ${safeName}. We received your project details.
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 20px 0;font-size:16px;line-height:1.6;color:#444444;">
                  A senior partner at <strong>Nouvrix</strong> will review your requirements and reply within <strong>1–2 business days</strong> with confirmed scope notes, pricing, and delivery options.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5F5F4;border:1px solid #E6E6E4;border-radius:14px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:20px;">
                      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#666666;margin-bottom:14px;">
                        Submitted Summary
                      </div>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;line-height:1.5;">
                        ${rowsHtml}
                      </table>
                      <div style="margin-top:16px;padding-top:14px;border-top:1px solid #E6E6E4;">
                        <div style="font-size:12px;color:#666666;margin-bottom:6px;">Project Description</div>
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

function buildStudioCopyEmailHtml(brief: NormalizedEmailBrief): string {
  const safeName = escapeHtml(brief.name);
  const safeEmail = escapeHtml(brief.email);
  const safeRef = escapeHtml(brief.referenceId);
  const safeCompany = escapeHtml(brief.company || (brief.kind === 'general_inquiry' ? 'Contact form' : 'Independent / Founder'));
  const safeSummary = escapeHtml(brief.summary).replace(/\n/g, '<br />');
  const safeDate = escapeHtml(brief.submittedAt);
  const safeHeading = escapeHtml(brief.headingLabel);

  const rowsHtml = brief.rows
    .map(
      (row) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;width:38%;vertical-align:top;">${escapeHtml(row.label)}</td>
          <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:${row.accent ? '#1F8669' : '#101010'};font-weight:${row.accent ? '700' : '600'};">${escapeHtml(row.value)}</td>
        </tr>`
    )
    .join('');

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
                  ${safeHeading} · ${safeRef}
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
                  ${rowsHtml}
                  <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">Submitted At</td>
                    <td style="padding:8px 0;border-bottom:1px solid #E6E6E4;color:#666666;">${safeDate}</td>
                  </tr>
                </table>

                <div style="padding:20px;background-color:#F5F5F4;border:1px solid #E6E6E4;border-radius:14px;">
                  <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#666666;margin-bottom:8px;">
                    ${escapeHtml(brief.messageLabel || 'Project Description')}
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
    signal: AbortSignal.timeout(10_000),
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

export function validateAndBuildBrief(
  payload: StartProjectPayload
): { ok: true; brief: NormalizedEmailBrief } | { ok: false; status: number; code?: string; error: string } {
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_SUBMISSION',
      error: 'Unable to process submission.',
    };
  }

  const rawName = typeof payload.name === 'string' ? stripHeaderControlChars(payload.name) : '';
  const rawEmail = typeof payload.email === 'string' ? stripHeaderControlChars(payload.email).toLowerCase() : '';
  const rawCompany = typeof payload.company === 'string' ? stripHeaderControlChars(payload.company) : '';
  const isGeneralInquiry = payload.submissionType === GENERAL_INQUIRY_TYPE;
  const rawBody = isGeneralInquiry ? payload.message : payload.summary;
  const rawSummary = typeof rawBody === 'string' ? rawBody.trim() : '';

  if (!rawName || rawName.length > 120) {
    return { ok: false, status: 400, error: 'Please enter your name (up to 120 characters).' };
  }

  if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return { ok: false, status: 400, error: 'Please enter a valid email address.' };
  }

  if (rawCompany.length > 140) {
    return { ok: false, status: 400, error: 'Company name must be 140 characters or fewer.' };
  }

  if (isGeneralInquiry) {
    if (rawSummary.length < 10 || rawSummary.length > 5000) {
      return {
        ok: false,
        status: 400,
        error: 'Please include a brief message (10 to 5,000 characters).',
      };
    }
    return {
      ok: true,
      brief: {
        kind: 'general_inquiry',
        headingLabel: 'GENERAL INQUIRY',
        messageLabel: 'Message',
        subjectLabel: 'Contact form',
        referenceId: `NVX-${Math.floor(100000 + Math.random() * 900000)}`,
        name: rawName,
        email: rawEmail,
        company: rawCompany,
        submittedAt: new Date().toISOString(),
        summary: rawSummary,
        rows: [{ label: 'Inquiry Type', value: 'General inquiry (Contact page)' }],
      },
    };
  }

  if (rawSummary.length < 15 || rawSummary.length > 5000) {
    return {
      ok: false,
      status: 400,
      error: 'Please share a brief project description (15 to 5,000 characters).',
    };
  }

  const referenceId = `NVX-${Math.floor(100000 + Math.random() * 900000)}`;
  const submittedAt = new Date().toISOString();

  if (payload.submissionType === 'calculator-review') {
    const rawProjectIds = Array.isArray(payload.projectTypeIds)
      ? payload.projectTypeIds.filter((id): id is string => typeof id === 'string' && VALID_PROJECT_IDS.has(id))
      : [];
    if (rawProjectIds.length === 0) {
      return {
        ok: false,
        status: 400,
        error: 'Please select at least one project type before requesting a review.',
      };
    }

    const rawScopeId = typeof payload.scopeLevelId === 'string' ? payload.scopeLevelId.trim() : '';
    if (!VALID_SCOPE_IDS.has(rawScopeId)) {
      return { ok: false, status: 400, error: 'Please select a valid scope level.' };
    }

    const rawCapIds = Array.isArray(payload.capabilityIds)
      ? payload.capabilityIds.filter((id): id is string => typeof id === 'string' && VALID_CAPABILITY_IDS.has(id))
      : [];

    const rawTimelineId = typeof payload.timelineId === 'string' ? payload.timelineId.trim() : '';
    if (!VALID_TIMELINE_IDS.has(rawTimelineId)) {
      return { ok: false, status: 400, error: 'Please select a valid preferred timeline.' };
    }

    const rawSupportId = typeof payload.supportId === 'string' ? payload.supportId.trim() : '';
    if (!VALID_SUPPORT_IDS.has(rawSupportId)) {
      return { ok: false, status: 400, error: 'Please select a valid support preference.' };
    }

    const rawBudgetPrefId =
      typeof payload.budgetPreferenceId === 'string' && VALID_BUDGET_PREF_IDS.has(payload.budgetPreferenceId.trim())
        ? payload.budgetPreferenceId.trim()
        : 'not-sure';

    const rawIntegrationCount =
      typeof payload.integrationCount === 'number' && Number.isFinite(payload.integrationCount)
        ? Math.max(1, Math.min(5, Math.floor(payload.integrationCount)))
        : 1;

    const estimate = calculateProjectEstimate({
      projectTypeIds: rawProjectIds as ProjectTypeId[],
      scopeLevelId: rawScopeId as ScopeLevelId,
      capabilityIds: rawCapIds as CapabilityId[],
      integrationCount: rawIntegrationCount,
      timelineId: rawTimelineId as TimelineId,
      supportId: rawSupportId as SupportId,
      budgetPreferenceId: rawBudgetPrefId as BudgetPreferenceId,
    });

    const selectedProjectNames = estimate.selectedProjects.map((p) => p.title).join(' + ');
    const selectedFeatureNames =
      estimate.capabilityBreakdown.length > 0
        ? estimate.capabilityBreakdown
            .map((item) => {
              if (item.isIncluded) return `${item.capability.title} (Included)`;
              if (item.capability.perUnitLabel && item.units > 1) {
                return `${item.capability.title} (${item.units})`;
              }
              return item.capability.title;
            })
            .join(', ')
        : 'Core scope only';

    return {
      ok: true,
      brief: {
        headingLabel: 'PROJECT ESTIMATE REVIEW',
        subjectLabel: selectedProjectNames,
        referenceId,
        name: rawName,
        email: rawEmail,
        company: rawCompany,
        submittedAt,
        summary: rawSummary,
        rows: [
          { label: 'Organization', value: rawCompany || 'Independent / Founder' },
          { label: 'Selected Project Types', value: selectedProjectNames },
          { label: 'Scope Level', value: estimate.scopeLevel.title },
          { label: 'Selected Features', value: selectedFeatureNames },
          { label: 'Calculated Estimate', value: estimate.displayEstimate, accent: true },
          { label: 'Preferred Timeline', value: `${estimate.timeline.label} — ${estimate.timelineDisplay}` },
          { label: 'Support Preference', value: `${estimate.support.shortLabel} (${estimate.recurringSupportDisplay})` },
          { label: 'Estimated Budget', value: estimate.budgetPreference.label },
        ],
      },
    };
  }

  // Standard Start-a-Project form validation
  const rawService = typeof payload.selectedService === 'string' ? payload.selectedService.trim() : '';
  const rawBudget = typeof payload.budget === 'string' ? payload.budget.trim() : '';
  const rawTimeline = typeof payload.timeline === 'string' ? payload.timeline.trim() : '';

  const serviceTitle = SERVICE_TITLES[rawService];
  if (!serviceTitle) {
    return { ok: false, status: 400, error: 'Please select a valid service capability.' };
  }

  if (!ALLOWED_BUDGETS.has(rawBudget)) {
    return { ok: false, status: 400, error: 'Please select a valid budget range.' };
  }

  if (!ALLOWED_TIMELINES.has(rawTimeline)) {
    return { ok: false, status: 400, error: 'Please select a valid target kickoff option.' };
  }

  return {
    ok: true,
    brief: {
      headingLabel: 'BLUEPRINT RECEIVED',
      subjectLabel: serviceTitle,
      referenceId,
      name: rawName,
      email: rawEmail,
      company: rawCompany,
      submittedAt,
      summary: rawSummary,
      rows: [
        { label: 'Organization', value: rawCompany || 'Independent / Founder' },
        { label: 'Selected Capability', value: serviceTitle },
        { label: 'Anticipated Investment', value: rawBudget, accent: true },
        { label: 'Target Kickoff', value: rawTimeline },
      ],
    },
  };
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

  const validated = validateAndBuildBrief(payload);
  if (!validated.ok) {
    return {
      status: validated.status,
      body: {
        ok: false,
        ...(validated.code ? { code: validated.code } : {}),
        error: validated.error,
      },
    };
  }

  const { brief } = validated;
  const studioRecipient = stripHeaderControlChars(
    process.env.NOTIFICATION_EMAIL?.trim() || 'daniel@nouvrix.com'
  );

  const formattedRowsText = brief.rows.map((r) => `${r.label}: ${r.value}`).join('\n');

  const confirmationText = [
    `Hi ${brief.name},`,
    '',
    `Thanks for submitting your project review request (${brief.referenceId}) to Nouvrix.`,
    'A senior partner will review your requirements and reply within 1-2 business days.',
    '',
    formattedRowsText,
    '',
    'Project Description:',
    brief.summary,
    '',
    'Nouvrix — Software Product Studio',
  ].join('\n');

  const studioCopyText = [
    `${brief.headingLabel} (${brief.referenceId})`,
    `Submitted At: ${brief.submittedAt}`,
    '',
    `Name: ${brief.name}`,
    `Email: ${brief.email}`,
    formattedRowsText,
    '',
    `${brief.messageLabel || 'Project Description'}:`,
    brief.summary,
  ].join('\n');

  const studioMessage: EmailMessage = {
    to: studioRecipient,
    // Bare validated address only: the submitted name never enters a header.
    replyTo: brief.email,
    subject: `${brief.headingLabel} (${brief.referenceId}): ${brief.name} — ${brief.subjectLabel}`,
    html: buildStudioCopyEmailHtml(brief),
    text: studioCopyText,
  };

  // General inquiries only notify the studio. We never send mail to an
  // arbitrary, user-supplied address for this submission type.
  const messages: EmailMessage[] = brief.kind === 'general_inquiry' ? [studioMessage] : [
    {
      to: brief.email,
      replyTo: studioRecipient,
      subject: `Nouvrix — Request Received (${brief.referenceId})`,
      html: buildConfirmationEmailHtml(brief),
      text: confirmationText,
    },
    studioMessage,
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
            'Email delivery is not configured yet. Please email your project summary directly to daniel@nouvrix.com or hello@nouvrix.com.',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        referenceId: brief.referenceId,
        message:
          brief.kind === 'general_inquiry'
            ? 'Your message was delivered to the Nouvrix team.'
            : 'Confirmation email sent to submitter and copy delivered to daniel@nouvrix.com.',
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
          'We could not deliver the confirmation email right now. Please verify your email address or reach us directly at daniel@nouvrix.com.',
      },
    };
  }
}
