# Cloudflare Security Operations

This runbook is part of the `spaceddf.xyz` release gate. Dashboard controls are intentionally
kept outside Wrangler source so a code deploy cannot silently remove them.

## Turnstile

The public rental form sends a Turnstile token with action `rental_request`. Pages Functions verify
the token with `TURNSTILE_SECRET_KEY` before any D1 or email work. The production widget must allow
`spaceddf.xyz`, and the Pages build must receive the public `VITE_TURNSTILE_SITE_KEY`.

## WAF rate limits (required)

Create these Cloudflare dashboard rate-limiting rules for the `spaceddf.xyz` zone:

| Rule | Match | Budget | Mitigation | Response |
| --- | --- | --- | --- | --- |
| Public rental submission | `POST /api/rentals/requests` | 5 requests per client IP per 10 minutes | Block for 10 minutes | HTTP 429 |
| Manager password login | `POST /admin` | 10 requests per client IP per 10 minutes | Block for 30 minutes | HTTP 429 |

Use the request method and exact path in each expression. These rules are release blockers and are
not represented in `wrangler.jsonc`; record the dashboard rule IDs and creation time in the private
deployment handoff, never in source control.

Validate from a disposable test IP or the dashboard test facility. Confirm a normal request remains
available, the threshold returns 429, and the mitigation expires. Never repeatedly guess the live
administrator password to test a limit.

## Response headers

Static files receive the policy in `public/_headers`. Pages Functions receive the same defense
headers through `functions/_middleware.js`, including CSP, `X-Frame-Options: DENY`, `nosniff`,
`Referrer-Policy`, and `Permissions-Policy`. Validate after every deploy:

```bash
node scripts/check-security-headers.mjs https://spaceddf.xyz
```

## Release checks

```bash
npx wrangler pages secret list --project-name space-ddf-home
SMOKE_BASE_URL=https://spaceddf.xyz npm run smoke:pages
```

The secret list must include `TURNSTILE_SECRET_KEY`, `MANAGE_AUTH_PASSWORD`, and
`MANAGE_AUTH_SECRET` as encrypted names. Do not print secret values.
