-- Three DRAFT blog posts for review. Safe to run more than once. They stay private (status = 'draft') until you publish them in Admin → Blog.

insert into public.posts (slug, title, excerpt, content_html, status, reading_time_minutes, meta_title, meta_description)
values ('gst-invoicing-for-freelancers', 'GST invoicing for freelancers: what to put on the invoice', 'What a GST invoice needs, when to charge CGST and SGST or IGST, why not every service is 18%, and how place of supply works.', $post$<p><em>Draft for review. General information, not tax advice. Please have your CA check anything that applies to your own situation.</em></p>
<p>If you are a freelancer or run a small service business in India, a GST invoice is more than a bill. It is the document your client uses to claim input tax credit, and the one the tax department looks at if there is ever a question. This guide covers what has to be on it and the choices that trip people up.</p>

<h2>Do you need to charge GST at all?</h2>
<p>That depends on your registration. Service providers generally have to register once their yearly turnover crosses a threshold (₹20 lakh in most states, lower in some special category states). There are exceptions and special cases, including for supplies made to other states and for online services, so confirm your position with a CA before you decide not to register. If you are not registered, you issue a plain invoice or bill of supply and do not charge GST.</p>

<h2>What a GST invoice should show</h2>
<ul>
<li>Your legal or trade name, address and GSTIN.</li>
<li>A unique invoice number in a consecutive series, and the date.</li>
<li>Your client's name and address, and their GSTIN if they are registered.</li>
<li>A description of the service and its SAC (service accounting) code.</li>
<li>The taxable value, the GST rate and the tax amount, split into CGST and SGST or UTGST, or shown as IGST.</li>
<li>The place of supply (with the state name when it is a different state from yours).</li>
<li>The total payable.</li>
</ul>
<p>The law also sets a time limit for issuing the invoice after you provide the service. For most suppliers it is 30 days. Do not leave invoicing to the end of the month.</p>

<h2>CGST + SGST, or IGST?</h2>
<p>This is where most mistakes happen. The tax you charge depends on where you are and where the <strong>place of supply</strong> is.</p>
<ul>
<li><strong>Same state:</strong> you charge CGST and SGST. At an 18% rate that is 9% CGST and 9% SGST.</li>
<li><strong>Union territory without a legislature</strong> (for example Chandigarh, Ladakh, Lakshadweep, Andaman and Nicobar Islands, and Dadra and Nagar Haveli and Daman and Diu): CGST plus UTGST instead of SGST.</li>
<li><strong>Different states:</strong> you charge IGST at the full rate. At 18% that is a single 18% IGST line.</li>
</ul>
<p>Example: a Gujarat freelancer bills ₹50,000 for website development to a client in Pune. The place of supply is Maharashtra, a different state, so the invoice carries IGST at 18%, which is ₹9,000, for a total of ₹59,000. The same job for a client in Ahmedabad would carry CGST ₹4,500 and SGST ₹4,500, and the total would also be ₹59,000. Only the heads change.</p>

<h2>Do not assume 18% for everything</h2>
<p>18% is common for many professional and IT services, but not all. Some services are taxed at a different rate and some are exempt. Set the rate for each line on the invoice, based on the service you are actually providing, and ask your CA if you are unsure.</p>

<h2>The place of supply is not always your client's address</h2>
<p>For many services, the place of supply is the client's location, and that is a sensible default. For some services the law fixes it elsewhere, for example services connected with a property, or events. If your work falls into one of these, the place of supply is not simply where your client's office is. Check the rule for your service, then correct the place of supply on the invoice.</p>

<h2>Exporting a service</h2>
<p>If your client is outside India, the invoice may qualify as an export of services, which is generally treated as zero-rated under IGST if the conditions are met (including receiving payment in convertible foreign exchange). Most freelancers either file under a Letter of Undertaking or pay IGST and claim a refund. This is one to take to your CA before your first foreign invoice.</p>

<h2>Habits that save trouble later</h2>
<ul>
<li>Use one invoice series, never skip numbers, and never reuse one.</li>
<li>Put your GSTIN and your client's GSTIN on every invoice where it applies, and check it for typos.</li>
<li>Keep the proposal or agreement that describes the work. It is your evidence of what the invoice was for.</li>
<li>Make the payment details obvious, and add a payment link so clients can pay in one step.</li>
</ul>

<h2>Where Papr fits</h2>
<p>Papr lets you set the GST rate on each line and applies CGST and SGST, UTGST or IGST from the place of supply, which starts as your client's state and which you can change. Every invoice can carry a payment link. Papr is a tool and does not give tax advice, so keep your CA in the loop for the rules that apply to your services.</p>$post$, 'draft', 7, 'GST invoicing for freelancers in India', 'A plain guide to GST invoices for freelancers: required details, CGST/SGST vs IGST, place of supply and per-line rates.')
on conflict (slug) do nothing;

insert into public.posts (slug, title, excerpt, content_html, status, reading_time_minutes, meta_title, meta_description)
values ('proposal-format-for-agencies', 'A proposal format for agencies that closes deals and prevents disputes', 'Eight sections every agency proposal should have, from the client''s problem to payment terms and a clear next step.', $post$<p><em>Draft for review.</em></p>
<p>A good proposal does two jobs. It helps the client say yes, and it protects you from the argument that starts three weeks into the project. Here is a format that works for design, marketing, software and consulting agencies.</p>

<h2>1. Open with the client's problem, in their words</h2>
<p>Start with one short paragraph that restates what the client told you they want and why it matters to them. If the client reads it and thinks "yes, that is exactly it", the rest of the proposal is already easier. Do not start with your company history.</p>

<h2>2. Scope: what is included</h2>
<p>List the deliverables as specifically as you can. "Website" is vague. "Eight-page website, mobile responsive, with a contact form and a blog" is something you can both check later. Where you can, say how many rounds of revisions are included.</p>

<h2>3. Scope: what is not included</h2>
<p>This is the section most agencies skip, and the one that prevents the most disputes. Name the things a client might reasonably assume are included but are not: copywriting, photography, third-party licences, hosting, content entry, extra languages.</p>

<h2>4. Timeline and milestones</h2>
<p>Break the work into stages with dates, and say what you need from the client at each stage (content, feedback, approvals). Delays often come from the client side, so write down the dependency. For example: "The timeline assumes feedback within three working days of each delivery."</p>

<h2>5. Pricing, itemised</h2>
<p>Show a line for each service with its price, and show GST as a separate line so the total is clear. Set the GST rate per line based on the service, and make sure the place of supply is right, since that decides whether the client sees IGST or CGST and SGST. If a proposal covers different kinds of work, itemising keeps the conversation about the price of each part, not the whole.</p>

<h2>6. Payment terms</h2>
<p>State when you invoice and when you expect payment. A common pattern for projects is a deposit to start, milestone payments, and a balance on delivery. Write down the due date in days, what happens to late payments, and how to pay. If you take a deposit, say whether it is refundable.</p>

<h2>7. Terms that matter</h2>
<p>Keep this short and plain: who owns the work after payment, what happens if the project is cancelled, how changes to scope are handled and priced, and confidentiality. Have a lawyer review your standard terms once, and then reuse them.</p>

<h2>8. A clear next step and an expiry</h2>
<p>Tell the client exactly what to do next ("Sign below to accept, and we will send the first invoice") and how long the prices are valid. A proposal without a deadline tends to sit in an inbox.</p>

<h2>Making acceptance easy</h2>
<p>Every extra step between "I like this" and "accepted" costs you deals. Printing, signing, scanning and emailing back is the slowest route. With Papr, a client can sign a proposal with a digital signature, you can see its status from draft to sent to accepted, and an accepted proposal converts to an invoice without retyping. Which signature method is suitable for your contracts is a question for your lawyer.</p>

<h2>A quick checklist before you send</h2>
<ul>
<li>Does it restate the client's problem accurately?</li>
<li>Are deliverables, exclusions and revision rounds written down?</li>
<li>Do dates and client dependencies appear?</li>
<li>Is each price itemised, with GST shown separately?</li>
<li>Are payment terms, validity and next step clear?</li>
</ul>$post$, 'draft', 6, 'Proposal format for agencies', 'A practical eight-section proposal format for design, marketing and software agencies, with a pre-send checklist.')
on conflict (slug) do nothing;

insert into public.posts (slug, title, excerpt, content_html, status, reading_time_minutes, meta_title, meta_description)
values ('following-up-on-overdue-payments', 'How to follow up on overdue payments without damaging the relationship', 'A simple day 1, 7 and 14 routine, with message templates, for getting paid without awkwardness.', $post$<p><em>Draft for review. General information, not legal advice.</em></p>
<p>Chasing money is uncomfortable, and that is exactly why many small businesses do it late or not at all. A simple, repeatable routine takes the awkwardness out of it. Here is one you can use.</p>

<h2>Start before the invoice is late</h2>
<p>Most late payments are not refusals. The invoice went to the wrong person, sat in an approval queue, or was simply forgotten. So prevent the problem first:</p>
<ul>
<li>Agree the payment terms in the proposal, before work starts.</li>
<li>Send the invoice to the person who actually approves payments, not only to your day-to-day contact.</li>
<li>Put the due date, the amount and a way to pay on the invoice itself. A payment link makes paying a one-click job.</li>
<li>Send the invoice promptly. Every day you wait is a day added to the due date.</li>
</ul>

<h2>A follow-up routine</h2>
<p>Decide your timing in advance, so you are following a process and not making a judgement every time. One workable pattern:</p>
<ul>
<li><strong>Before the due date:</strong> an optional friendly reminder a few days ahead, particularly for large invoices.</li>
<li><strong>Day 1 after the due date:</strong> a short, polite message with the invoice attached and the payment link. Assume it was missed.</li>
<li><strong>Day 7:</strong> a second message that asks directly when payment will be made, and whether anything is blocking it.</li>
<li><strong>Day 14:</strong> a firmer message, ideally also a phone call, that refers to your agreed terms and gives a date.</li>
<li><strong>After that:</strong> escalate to the senior person, pause new work, and consider a formal notice.</li>
</ul>
<p>Papr's automated reminders follow this day 1, 7 and 14 pattern, so the first nudges go out without you having to remember.</p>

<h2>What to say</h2>
<p><strong>Day 1</strong></p>
<blockquote>Hi [Name], a quick note that invoice [number] for ₹[amount] was due on [date]. I have attached it again with a payment link. If it has already been paid, please ignore this and let me know the date so I can match it. Thank you!</blockquote>
<p><strong>Day 7</strong></p>
<blockquote>Hi [Name], following up on invoice [number], now a week past its due date. Could you let me know when we can expect payment, or whether anything is holding it up on your side? I am happy to resend it to a different contact if that helps.</blockquote>
<p><strong>Day 14</strong></p>
<blockquote>Hi [Name], invoice [number] for ₹[amount] is now 14 days overdue. Under the terms we agreed, payment was due on [date]. Please confirm today when payment will be made. I would like to resolve this without it affecting our work together.</blockquote>

<h2>Tips that make it work</h2>
<ul>
<li><strong>Be specific.</strong> Quote the invoice number, amount and date every time.</li>
<li><strong>Ask a question.</strong> "When can we expect payment?" gets an answer, while a statement does not.</li>
<li><strong>Keep a record.</strong> Save the messages and any promises of a payment date.</li>
<li><strong>Use a second channel.</strong> If email goes unanswered, try a call or WhatsApp.</li>
<li><strong>Offer a way out.</strong> A client who cannot pay in full may be able to pay in parts, and an agreed part-payment plan is better than silence. Record part-payments against the invoice so you always know the balance.</li>
</ul>

<h2>When it goes further</h2>
<p>If a client still does not pay, you can send a formal legal notice through a lawyer. If your business is registered as a micro or small enterprise under the MSME Development Act, there are specific rules on the time allowed for payment and on interest for late payment, which can strengthen your position. Whether they apply to you depends on your registration, so ask a lawyer or CA before relying on them.</p>

<h2>Know who owes you</h2>
<p>You cannot chase what you cannot see. Keep a single view of outstanding invoices by client, so you know who owes what and for how long. In Papr you can see what every client owes, and with the Claude connection you can simply ask, for example "Who owes me money this month?" or "Show me overdue payments".</p>$post$, 'draft', 5, 'How to follow up on overdue payments', 'A repeatable routine and ready-to-use message templates for chasing overdue invoices politely and firmly.')
on conflict (slug) do nothing;
