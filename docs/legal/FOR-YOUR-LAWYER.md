# Legal drafts: what to confirm before publishing

Files in this folder are **drafts** and are **not shown on the website**. The live pages say "This document hasn't been published yet" until you paste final text into Admin → Site content → Terms and Conditions / Privacy Policy.

- `terms-draft.txt`
- `privacy-draft.txt`

Every `[BRACKET]` must be replaced or removed. Search for `[` before publishing.

## Facts the drafts are based on (what the code does today)

| Topic | What the website code does |
|---|---|
| Sign-up data | Full name, work email, password (hashed by Supabase Auth), company name, optional phone, consent tick-box. |
| Sign-in | Email + password; Google and Microsoft are built and switch on when configured. |
| Trial | 7 days, no card. Starts on email verification, or at first Google/Microsoft sign-in. One per normalised email and per company domain (`trial_claims`). Free-email domains (gmail etc.) only get the per-email limit. |
| After the trial | Account page shows "expired"; paid features are meant to be restricted; **no data is deleted by the website**. |
| IP addresses | Sign-up attempts store a SHA-256 hash of the IP (salted with `SIGNUP_HASH_SECRET`), deleted after 1 day. Raw IPs are not stored by our code (hosting and database providers keep their own logs). |
| Enquiries | Each website sign-up creates a row (name, email, company, phone) that admins can see. |
| Cookies | Only Supabase sign-in session cookies. No analytics or advertising scripts in the code. |
| Storage | Supabase project "Papr", region **ap-southeast-1 (Singapore)**. Blog images in a public `media` bucket. Website hosted on Vercel. |
| Emails | Verification and password reset are sent by Supabase's built-in email sender (no custom SMTP is configured today). |
| Deletion | There is **no self-service account deletion** in the website. Requests would be handled by hand. |

## Things the website does NOT do (so the drafts mark them "CONFIRM IN THE APP")

These belong to the invoicing app, which is a separate project, so the drafts cannot describe them as fact:

1. Payments and subscriptions (Razorpay): nothing is built on the website; no subscription checkout exists yet.
2. Razorpay payment links on invoices, and what data the provider receives.
3. Digital signature capture. You asked for signer name, email, time and IP address to be recorded; the website has no such code. The app must implement and store it; the Terms and Privacy drafts describe it as intended behaviour and flag it.
4. The Claude connection (`/api/mcp`, access tokens): what it can read and create.
5. Overdue reminders, recurring invoices, roles (owner/admin/employee/accountant) and the audit trail.
6. Data retention after account closure and tax-record retention periods.

## Questions for your lawyer

- DPDP Act 2023 and the Rules: notice and consent wording, cross-border transfer (database in Singapore), data-principal rights timelines, grievance officer details, breach notification, and any registration or consent-manager requirements that now apply.
- Whether "digital signature" or "electronic signature" is the right term and what you may claim about enforceability under the Information Technology Act, 2000 (the website now says "digital signature" and no longer says "legally binding").
- Governing law and courts, arbitration, limitation of liability, refund policy wording, GST on subscriptions, and the consumer-law position for small businesses.
- Whether the Claude connection needs a separate consent step or clause.
