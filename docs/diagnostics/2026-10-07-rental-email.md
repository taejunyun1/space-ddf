# Rental mail investigation — 2026-10-07

- Recipient: space.ddf@gmail.com; verified Cloudflare destination.
- Sender: Space DDF <rental@spaceddf.xyz>.
- The user's 16:09 KST request has a provider message ID and `sent` state. This means acceptance, not inbox delivery. The user reported no arrival.
- A separate plain-text test through the official Email Sending API returned `Delivered to: space.ddf@gmail.com`; the user confirmed inbox arrival. This verifies the direct API path only.
- A routing spam rejection at the original request time lacked sender, recipient, subject and message ID. Its association with the outbound notification is unproven.
- Inspected deployed mail Worker version 22e04d9c through the authenticated dashboard; its visible validation/send code matches local source. Recipient and sender restrictions match production intent.
- Reproduced an independent status bug: HTTP 202 containing `success: false`, no JSON, or acceptance without a message ID was recorded as sent. Added regression tests; all three failed before the guard and passed after it.
- Fixed the Pages/service response check to require explicit success and a nonempty message ID. Invalid acknowledgements remain failures eligible for existing retries. Admin wording now distinguishes acceptance from mailbox delivery.
- Targeted tests: 47 passed. Targeted lint and build:pages passed.
- Deployed retry Worker version be492771-c36d-461d-8f3f-64bfb0800963 and Pages deployment https://b48f83e9.space-ddf-home.pages.dev (production branch space-ddf).
- Verified live admin bundle contains updated acceptance label and notice; availability API HTTP 200.
- Prepared the synthetic notification with the real builder and identical Worker code/Cloudflare remote send binding. Invalid request was rejected HTTP 400 without sending.
- No application records were created, changed, or resent during this follow-up. Additional real Worker mail test is awaiting explicit user authorization; actual missing-delivery root cause remains unconfirmed.
