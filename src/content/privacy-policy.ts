/** Privacy Policy text shown at /privacy until it is edited in the CMS (Legal → Privacy Policy). */
export const PRIVACY_POLICY_BODY = `Effective date: 31/12/2026

## Who we are

Papr is an invoicing and proposal service run by Sarvopaya Private Limited, PNTC, C-1102, Times Of India Press Rd, Vejalpur, Ahmedabad, Gujarat 380015 (“we”, “us”). This policy covers paprnow.in and app.paprnow.in.

Our role depends on whose data it is:

• Your account data: we decide how and why it is used.
• Data you add about your clients: you decide why it is used, and we process it on your behalf to run Papr. You are responsible for having the right to share it with us.

By creating an account, you confirm that you are at least 18 years old.

## What we collect and why

| Data | Examples | Why we use it |
| Account | Name, work email, password, company name, phone (optional) | Create your account, sign you in, support you |
| Business profile | Company address, GSTIN, PAN, document settings | Put correct details on your invoices and proposals |
| Client records | Client name, company, email, phone, address, GSTIN, notes | Manage clients and prepare documents |
| Documents and money records | Proposals, invoices, payments, expenses | Billing, payment tracking, reports |
| Connection settings | Your email server (SMTP) details, WhatsApp Business number, Claude access token | Send documents and connect services you choose |
| Activity and technical data | Actions in your account, IP address, device and browser details | Security, fixing errors, preventing misuse |

We use this data with your consent or as the law otherwise permits. You can withdraw consent at any time, but parts of Papr may then stop working.

We do not sell personal data. On our marketing website only, and only if you allow it in the cookie banner, we use Google Analytics to measure visits and the Meta Pixel to measure and improve our ads (see “Cookies and browser storage” below).

## Who we share data with

We share only what each service needs to do its job:

• Hosting, database and email providers: Vercel (application hosting), Supabase (database, file storage and sign-in; data stored in Singapore) and Hostinger.
• Google (Analytics) and Meta (Pixel): only if you allow Analytics or Advertising cookies on our marketing website. They receive page views and technical data such as your IP address and browser, never your name, email, GSTIN or invoice data.
• Razorpay: payment links and payment status. Card and bank details are entered with Razorpay, not Papr.
• Google or Microsoft: basic profile details if you use them to sign in.
• Email and WhatsApp: documents you choose to send, and their recipients’ contact details.
• Professional advisers and authorities: where required by law or to protect legal rights.

Some providers may process data outside India, as permitted by Indian law.

## Claude AI connection

The Claude connection is optional. If you connect it, Claude can access data in your Papr account to answer requests and prepare documents. That data is then also handled under Anthropic’s terms and privacy policy. You can stop access by revoking your token or removing the connector. Papr is not affiliated with or endorsed by Anthropic.

## Cookies and browser storage

On our marketing website (www.paprnow.in) we ask before using any optional cookie. When you first visit you can choose “Accept all”, “Reject” or “Manage choices”. Until you choose, and if you choose “Reject”, no analytics or advertising cookies are set and no data is sent to Google or Meta. Your choice is remembered for 6 months. You can change it at any time with “Cookie settings” in the footer. Switching a category off deletes its cookies.

| Cookie | Category | What it does | Set by | How long |
| papr_consent | Necessary | Remembers your cookie choice | Papr | 6 months |
| Sign-in session (sb-…-auth-token) | Necessary | Keeps you signed in after you log in to Papr | Papr (Supabase) | Until you sign out or your session ends |
| _ga and _ga_ followed by our measurement ID | Analytics | Google Analytics: counts visits and the pages used | Google | Up to 2 years |
| _fbp | Advertising | Meta Pixel: measures how our ads perform | Meta | Up to 3 months |

Analytics and Advertising are off by default. We do not send your name, email address, GSTIN or invoice data to Google or Meta. Only page views and standard technical data are sent. Google and Meta handle that data under their own privacy policies, and may process it outside India.

## Security

Connections between your browser and Papr are encrypted using TLS (HTTPS). Data in our database and file storage, including company logos and signatures, is encrypted at rest with AES-256 by our infrastructure provider. We do not store your password itself: Supabase Auth handles sign-in and keeps only a bcrypt hash.

Role-based permissions are checked on the server and enforced in the database, so users can see only their own company’s records. Changes to invoices, payments and proposals are recorded in an audit log. Your email server (SMTP) credentials are stored encrypted and accessible only to owner and admin roles.

No system is completely secure. If a personal data breach occurs, we will inform affected people and authorities as the law requires.

## How long we keep data

• Account and business data: while your account is active.
• After you close your account: deleted within [number] days, and from backups within [number] days.
• Trial ended without a paid plan: kept for [period], after notice to you before deletion.
• Records the law requires us to keep: for the legally required period.

## Your rights

You can ask us to:

• show what personal data we hold and how we use it
• correct, complete or update it
• erase it, unless the law requires us to keep it
• withdraw your consent
• record a nominee to act for you in case of death or incapacity

If you are a client of a business that uses Papr, contact that business first. We will help it respond.

## Contact and complaints

Grievance contact: Jay, support@paprnow.in, PNTC, C-1102, Times Of India Press Rd, Vejalpur, Ahmedabad, Gujarat 380015, +91 92655 03415. We will respond within 30 days. If we do not resolve your complaint, you may approach the Data Protection Board of India as the law provides.

## Changes to this policy

We will post updates on this page with a new effective date, and tell you about important changes by email or in the app.`;
