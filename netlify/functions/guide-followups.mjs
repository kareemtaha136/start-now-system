// Daily follow-up emails for free-guide signups who ticked the marketing box.
// Day two requests feedback. Days four and seven use the configured templates.
// Runs once daily at 15:00 UTC.
//
// Optional env: BREVO_FOLLOWUP_TEMPLATES="1,2,3"  BREVO_FOLLOWUP_DAYS="2,4,7"

import { brevo, brevoKey, ensureAttributes, listId } from "../lib/brevo.mjs";

export const config = { schedule: "0 15 * * *" };

const DAY = 24 * 60 * 60 * 1000;
const nums = (v, d) => (v || d).split(",").map((x) => parseInt(x.trim(), 10)).filter((n) => !isNaN(n));

// Midnight Eastern at the start of January 15. Never reuse promotional copy
// after the deadline, including on delayed runs for earlier signups.
const OFFER_END = Date.parse("2027-01-15T05:00:00Z");
function feedbackMessage(template, recipient) {
  if (!template?.sender?.email || !template.replyTo || template.isActive === false) {
    throw new Error("Check the day-two sender, reply address and activation");
  }
  const offer = Date.now() < OFFER_END
    ? "<p>As a thank-you for an honest review, I’ll send you a one-time code for 10% off ZeroHours. Praise and criticism both count. Please reply early enough to receive and use your code <strong>before midnight Eastern at the end of January 14, 2027</strong>.</p>"
    : "";
  return {
    sender: { name: template.sender.name || "ZeroHours", email: template.sender.email },
    replyTo: { email: template.replyTo },
    // Keep one private copy for matching reviews only while rewards are active.
    ...(offer && recipient.trim().toLowerCase() !== template.replyTo.trim().toLowerCase()
      ? { bcc: [{ email: template.replyTo }] } : {}),
    subject: "How did Just Start work for you?",
    htmlContent: `<div style="font:16px/1.6 Arial,sans-serif;max-width:560px;margin:auto">
      <p>Hey,</p>
      <p>It’s been a couple of days since you downloaded <a href="https://zerohours.store/assets/docs/zerohours-just-start-free-guide.pdf?v=3">Just Start</a>. Did you try anything from it?</p>
      <p>Hit reply with a short review. What helped you get started, or where did the guide lose you? One sentence is plenty.</p>
      ${offer}
      <p>Thanks for helping me improve it,<br>Kareem<br>ZeroHours</p>
      <p style="font-size:12px;color:#666">You opted into emails when you downloaded the free guide. <a href="{{ unsubscribe }}">Unsubscribe</a></p>
    </div>`
  };
}

export default async () => {
  let feedbackTemplate;
  if (!brevoKey()) { console.error("followups: BREVO_API_KEY not set"); return; }
  const templates = nums(process.env.BREVO_FOLLOWUP_TEMPLATES, "1,2,3");
  const days = nums(process.env.BREVO_FOLLOWUP_DAYS, "2,4,7");
  const steps = templates.map((t, i) => ({ template: t, days: days[i], attr: `FOLLOWUP${i + 1}_AT` })).filter((s) => s.days);
  await ensureAttributes();

  const now = Date.now();
  const sent = {};
  let offset = 0;
  for (;;) {
    const page = await brevo("GET", `/contacts/lists/${listId()}/contacts?limit=500&offset=${offset}`);
    const contacts = page?.contacts || [];
    for (const c of contacts) {
      if (c.emailBlacklisted) continue;
      const a = c.attributes || {};
      const start = Date.parse(a.GUIDE_SIGNUP_AT || c.createdAt || "");
      if (isNaN(start)) continue;
      // Send at most one step per run, the earliest one that's due and not sent yet.
      const step = steps.find((s) => !a[s.attr] && now - start >= s.days * DAY);
      if (!step) continue;
      try {
        let message = { templateId: step.template };
        if (step.attr === "FOLLOWUP1_AT") {
          // Keep the reply address in Brevo, outside this public repository.
          feedbackTemplate ??= await brevo("GET", `/smtp/templates/${step.template}`);
          message = feedbackMessage(feedbackTemplate, c.email);
        }
        await brevo("POST", "/smtp/email", { to: [{ email: c.email }], ...message, tags: ["guide-followup"] });
        await brevo("PUT", `/contacts/${encodeURIComponent(c.email)}`, { attributes: { [step.attr]: new Date().toISOString() } });
        sent[step.attr] = (sent[step.attr] || 0) + 1;
      } catch (err) {
        console.error("followup send failed", c.email, step.attr, err.message);
      }
    }
    if (contacts.length < 500) break;
    offset += 500;
  }
  console.log("followups sent", JSON.stringify(sent));
};
