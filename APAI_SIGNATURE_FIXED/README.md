# APAI Unified, new rebuild v1.0

This is a **new replacement**, not a modification of the previous APAI application.

## Run locally
Install Node.js 20+, run `npm start`, open http://localhost:3000. Set `ADMIN_PASSWORD` before starting to enable Back Office and InspectAI. Example: `ADMIN_PASSWORD=your-long-secret npm start` (replace secret).

## Deploy
`render.yaml` defines a Render Node web service with a persistent disk. Set `ADMIN_PASSWORD`, `RESEND_API_KEY`, `NOTIFY_FROM` in Render environment variables. `NOTIFY_FROM` must be a verified sender domain/address in Resend. Notifications go to AmericanPropertyAI@icloud.com. If mail isn't configured or fails, customer requests **still save** and Back Office shows the delivery status. The system does not automatically retry failed notifications.

## Features
Front Office request form; server-side persistent customer records; office password login; status/schedule; idempotent UUID InspectAI handoff; room-based findings and photo attachments; printable inspection report.

## Limitations / important
This is a clean foundation, **not feature parity** with the old InspectAI: offline Watson, full photo galleries, advanced reports, customer portals, invoices, existing data migration and PWA support are NOT implemented. Do not replace your production site without reviewing these gaps. Data is JSON on disk and requires the Render persistent disk or another durable volume. No customer data was imported. Image files are stored inline in JSON with small size limits. For production use, add rate limiting, password brute-force protection, secure backup, monitoring, and proper role-based accounts.

## Rebuild update
Added basic rate-limiting on admin login, input email validation, and a cached Watson quick-reference page. InspectAI field records still require a server connection: this is **not** full offline inspection synchronization.

## V3 additions
Business records screen for invoices, expenses, and communications. This is a basic record ledger, not a payment processor or full accounting platform.

## Release status
NOT TURNKEY. Requires verified email provider configuration, durable hosting, production authentication hardening, backups, data migration, full offline field operation, and end-to-end user acceptance testing. Do not deploy over the live application.

## V3 visual refresh
Premium navy-and-gold styling, property photography hero, service cards, improved responsive forms. No server workflow changes in this design pass.

## Signature Edition
Full responsive design refresh with editorial architectural hero, custom brand palette, premium navigation, service cards, and polished forms. Uses existing provided architectural photograph and APAI logo. Front-end workflows retained from V3.

**Not launch-certified:** backend security, live email sending, offline field mode, Watson knowledge and full cumulative functionality still need implementation and end-to-end verification.

Local preview fix: CSS, images and page links now use relative paths so opening public/index.html directly shows the intended navy/gold styling. API-backed forms require running the Node server; do not use file:// for functional testing. This is not a fully verified production release.
