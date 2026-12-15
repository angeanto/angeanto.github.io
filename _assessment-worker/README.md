# Assessment report delivery

The website is static on GitHub Pages. This Cloudflare Worker accepts the scorecard request, scores the submitted option IDs against the same source bank, and sends the detailed report by email. The report opens with the DataConscious wordmark and an introduction. It renders the shared website chart to a PNG and places it below the profile title. The wordmark and chart are embedded in the email. The report retains the six scores as text for readers who block images. It does not keep an application copy of the report. The dated January 2027 cohort line in `report.mjs` expires on 1 January in Athens. Update that line and its cutoff when announcing a new cohort. The repository excludes the Worker code and answer rationales from the published site output.

The adapter uses [MailerSend's transactional email API](https://developers.mailersend.com/api/v1/email). [MailerLite directs transactional delivery to MailerSend](https://www.mailerlite.com/features/email-marketing-api). The result request does not create or update a MailerLite subscriber. It does not request newsletter consent.

## Production setup

1. In MailerSend, configure an authenticated sender domain and a token with permission to send from it.
2. In [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/), create a widget for `data-conscious.com`. It must be able to run the `assessment_report` action. The public site key goes into Jekyll. Keep the secret on the Worker.
3. Run `npm ci` here to install the pinned renderer, then deploy using Wrangler 4.36 or later. Set `MAILERSEND_API_TOKEN`, `TURNSTILE_SECRET` and `FROM_EMAIL` as Worker secrets. Confirm the configured rate limit namespace IDs are available in the account. The public response supports only the configured website origin.
4. Add the public endpoint and widget key to the website's `_config.yml`. Use the deployed Worker host and keep the path `/api/assessment/report`. Leave delivery disabled until the endpoint and widget are ready.

```yaml
assessment_report_url: "https://<worker-host>/api/assessment/report"
assessment_turnstile_site_key: "<public-site-key>"
```

5. On a review build with the intended origin, complete the assessment and request one report to an address controlled by the owner. Check the chart appears below the profile title on mobile. Compare it with the six scores and check the selected answers and explanations. Check response failures and delivery in the MailerSend activity log before merging.

The Worker requires a successful Turnstile verification and applies limits per client IP and recipient within each Cloudflare location. These limits are approximate. Provider acceptance produces HTTP 202 and confirms queueing. The provider can still reject or bounce a queued message later. Review rate limits and provider capacity before a public launch.

Run `node --test _assessment-worker/worker-test.mjs` from the repository root with Node 22 or later. It renders the real PNG with the bundled Poppins fonts and uses mocked Turnstile and MailerSend responses. Deploy the site and Worker from the same question-bank version. If a browser submits a stale version, the Worker returns 409 and the page prompts the visitor to reload.
