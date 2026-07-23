import { internalAction } from "./_generated/server";
import { v } from "convex/values";

async function sendViaResend(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "LearnHub <onboarding@resend.dev>";
  if (!apiKey) {
    // Don't hard-fail the whole flow (enrollment/completion already
    // succeeded) if email isn't configured yet — just skip sending.
    console.warn("RESEND_API_KEY not set; skipping email send.");
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, html }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend API error: ${res.status} ${body}`);
  }
}

export const sendEnrollmentEmail = internalAction({
  args: { toEmail: v.string(), toName: v.string(), courseTitle: v.string() },
  handler: async (_ctx, { toEmail, toName, courseTitle }) => {
    await sendViaResend(
      toEmail,
      `You're enrolled in ${courseTitle}`,
      `<p>Hi ${toName},</p><p>You're now enrolled in <strong>${courseTitle}</strong> on LearnHub. Jump back in any time to pick up where you left off.</p>`
    );
  },
});

export const sendCompletionEmail = internalAction({
  args: { toEmail: v.string(), toName: v.string(), courseTitle: v.string() },
  handler: async (_ctx, { toEmail, toName, courseTitle }) => {
    await sendViaResend(
      toEmail,
      `You completed ${courseTitle} 🎉`,
      `<p>Hi ${toName},</p><p>Nice work — you've completed every module in <strong>${courseTitle}</strong>. Keep the momentum going!</p>`
    );
  },
});
