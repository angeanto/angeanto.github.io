# DataConscious website

Personal Jekyll site for Antonis Angelakis, based on Minimal Mistakes.

## Build locally

Use Ruby 3.2.2 (`.ruby-version`) and Bundler 2.4.10 (`Gemfile.lock`). Activate the correct Ruby before running:

```sh
bundle install
build_dir=$(mktemp -d /tmp/angeanto-build.XXXXXX)
bundle exec jekyll build --destination "$build_dir" --trace
```

Use an external temporary destination because some generated `_site/` files are already tracked. Do not edit generated files directly.

## Netlify dependency installation

The lockfile supports macOS ARM and Netlify's Linux x86-64 environment. Keep both platforms when updating dependencies.

The initial PR #71 preview failed during dependency installation because the locked `rubyzip` 2.4 release was no longer available from RubyGems. The lockfile now uses 2.4.1, within the remote theme plugin's existing `< 3.0` requirement. A successful build with locally cached gems does not prove a fresh CI install can succeed; verify clean dependency installation when changing the lockfile.

After dependency installation was fixed, the preview built the site successfully but failed in the separate Algolia indexing step with an unreachable-server error. Site search is disabled in `_config.yml`, so `netlify.toml` now runs only `bundle exec jekyll build`. Deployments no longer depend on the unavailable search service or update its index.

If search is restored later, validate the Algolia application and credentials and design indexing separately from pull-request previews. Do not run indexing as a local build test: it writes to an external index.

Work on branches and submit changes for pull-request review. Never merge into `main` or `master` automatically.

## Course content and Accelerator page

Direct-link checkout documents are published at `/privacy-policy/` and `/terms-of-service/`. They share the website's styles but are omitted from navigation, the sitemap and local search, with `noindex` metadata. See [legal page maintenance](docs/maintenance/legal-pages.md) for source provenance and Stripe handoff details.

Current university enrollment links in `_pages/dmcb.md` and `_pages/about.md` use program `prog-482` (fourth cycle). The homepage and Programs page lead visitors to `/dmcb/`; update the two direct enrollment links together when enrollment changes. The course page links to the published alumni podcast; the previous third-cycle poster is retained as an asset but no longer displayed there. Historical course pages are separate.

The Accelerator is now authored in `_pages/senior-data-analyst-accelerator.md` at `/senior-data-analyst-accelerator/`. Programs, the homepage and the final header/footer link point to this page. The Programs page describes the two Accelerator cohorts (September 2026 and January 2027) and four university-course cycles without time-sensitive availability claims. See [Accelerator maintenance and migration](docs/maintenance/accelerator/README.md).

## For Data Teams

`_pages/for-data-teams.md` serves `/for-data-teams/` and is linked from `_data/navigation.yml`. The page follows an end-to-end DataConscious Labs workflow from ingestion and version-controlled dbt models through lineage, BI, AI and experimentation. Its compact gallery links to the five original Lab screenshots at full size. Both discussion buttons use the existing Calendly booking link. The Trusted by section sits in the hero and uses grayscale client logos and displays each client's optional photos and testimonials in the same entry. Its entries are managed in `_data/team_workshops.yml`. See [For Data Teams maintenance](docs/maintenance/for-data-teams.md) for editing and preview checks.

## Social preview

The site description and canonical URL are defined in `_config.yml`. The default Open Graph image is `assets/images/social/data-conscious-preview.png`, a 1200×630 card using the centered DataConscious mark. The homepage repeats the image and its dimensions under `header.og_image` so compatible clients request a large image card. The shared layout relies on `_includes/seo.html` as its single metadata source; do not add a second `{% seo %}` tag. Rebuild the site and inspect the generated Open Graph and Twitter metadata after changing the description or preview image.

## DataConscious navigation and visual identity

Header and footer navigation use the same order: Home, Programs, For Teams, Insights, Speaking, About and The Senior Data Analyst Accelerator. Programs (`_pages/programs.md`) groups individual and team offers. The For Teams page describes the role of DataConscious Labs in workshops. Existing course, About and Insights permalinks are unchanged.

`index.md` is the sole homepage. The inherited paginated article listing moved to `articles/index.html`; the archive is linked from Insights. Pagination uses `/articles/page:num/`, and the existing `/page2/` address redirects to its new location.

`_pages/tag-archive.md` serves `/tags/`, which is the destination used by article tag links. Keep it in place when changing the Insights structure so taxonomy links remain browsable.

The shared identity uses the owner-supplied DataConscious wordmark, Poppins (Google Fonts), white backgrounds, charcoal text and Labs gold (#e5b600) for primary actions. The website uses dark button text for contrast. The logo is served locally; Google Fonts requires network access. Homepage styling is under `.brand-home` in `assets/css/main.scss`; the old homepage inline CSS was removed.

The newsletter retains MailerLite form `veywtM`, in an expandable block lower on the homepage. No subscriber destination was changed. The workshop photograph already existed in the repository. Five unique screenshots supplied by the owner live in `assets/images/lab/`; the duplicate dbt attachment is stored once. Captions distinguish demonstration DAGs and a failed contract check from successful production output. Screenshots have not been retouched. The About profile uses the owner-supplied `assets/images/me/antonis-profile-2026.jpeg`; no stock or generated imagery was introduced.

The site uses the supplied Labs artwork, Poppins font and gold palette. Programme pages live in this repository; MailerLite manages the embedded interest form and its follow-up automation. Retiring the old Labs hostname requires redirects in the hosting service that currently serves that hostname.

## UI consistency and accessibility

The homepage Accelerator card uses the shared gold primary button style for Enroll Now, the interest action and Read More. Keep these actions on the common button styles rather than adding card-specific color overrides.

See [UI review and design system](docs/maintenance/ui-review.md) for palette, typography, rounded components, navigation states, page coverage and verification limits. Change the Sass tokens before theme imports when adjusting the shared palette. Navigation JavaScript changes require regenerating `assets/js/main.min.js` using `npm run build:js`.

## Recommendations

`_data/testimonials.yml` contains the three recommendations transcribed from owner-supplied LinkedIn screenshots. `_includes/testimonials.html` renders exact excerpts on the homepage and full text on About, with author, relationship context and recommendation date. Do not imply company endorsement or Accelerator participation: these comments concern past course, mentoring and colleague experiences. Each excerpt links to its full on-site recommendation. Profile URLs and portraits were not invented or extracted.

## Homepage cohort enrollment

The homepage hero in `index.md` places the Accelerator enrollment and scorecard card above a compact LinkedIn card. Both use `.hero-promo-card` styles and the shared gold primary button. `_data/accelerator.yml` holds the product URL, upcoming enrollment cohort, price, Stripe Payment Link and MailerLite embed ID. All enrollment buttons, including the scorecard results, read `checkout_url` from this shared file. When replacing the Stripe Payment Link, update that value; update cohort and price fields only when the offer also changes. Enrollment sections on the product page explicitly identify the upcoming cohort; the course has eight weekly sessions of approximately 1.5 hours, with participants voting on session dates. The original owner-supplied architecture image is retained under `assets/images/lab/accelerator-architecture.png`. No payment credentials belong in this repository.

## Senior Data Analyst Scorecard

The `/senior-data-analyst-scorecard/` page, linked from the homepage hero, provides ten scenario questions, immediate scoring, answer explanations, and a direct next step into the Accelerator. Results offer enrollment, a 15-minute call request, and programme details before the expandable score breakdown. It follows the current DataConscious typography and palette in a centered layout without an author sidebar. See [assessment maintenance](docs/maintenance/assessment.md) for scoring, storage, and validation.

## First-cohort employer logos

The homepage Accelerator card has a secondary **Read More** button linking to the full programme and a compact employer strip below its actions, before the scorecard. It shares the product page’s logos, hover-to-pause behavior and reduced-motion fallback, with no visible motion controls.

The Accelerator displays a charcoal logo strip inside the introductory card, below the 15-minute conversation text and beside “The programme at a glance,” before the section navigation. Update `_data/cohort_employers.yml` for participant employers and display widths. Original artwork lives in `assets/images/cohort-employers/`; color and sizing are applied by the website. See [logo strip maintenance](docs/maintenance/accelerator/README.md#first-cohort-employer-logos).

## Header logo and favicons

`assets/images/branding/data-conscious-wordmark-transparent.png` is the owner-supplied “DataConscious Labs Logo-text.png”, cropped to its visible bounds (935×232) while preserving its existing alpha transparency and original colors. `_config.yml` selects it for the shared masthead. `_includes/masthead.html` displays the wordmark above “by Antonis Angelakis” in a single home link; the brand name is provided by the image with accessible alt text. Responsive sizes are in `assets/css/main.scss`.

The owner-supplied “DataConscious Labs Logo-no-text.png” supplies the 16, 32 and 96px PNG favicons, the multi-resolution ICO (16/32/48px), and the 180px Apple touch icon in the same directory, all named `favicon-transparent*`. `_includes/head/custom.html` declares them across pages. Icons are cropped, centered on a transparent 640×640 canvas with padding, then resized; artwork, alpha transparency and colors are preserved. Both source PNGs already contain transparency; no background removal or artwork regeneration is needed. The previous assets remain available at their original URLs. Use new filenames or a version suffix when replacing icons to avoid stale browser caches. No new dependencies or ignore rules are needed; builds stay outside the repository.

## AI solutions

The unlisted `/ai/` page lives in `_pages/ai.md` and shares the current DataConscious homepage components. It is included in the normal website build and deployment, with no homepage or navigation link. No additional hosting project or DNS record is needed. Short descriptions highlight key capabilities; hypothetical scenarios are labeled “Illustrative use case”. Both contact buttons open the dedicated MailerLite enquiry form configured in `_data/ai.yml`. See [AI page maintenance](docs/maintenance/ai-solutions.md).

AI solutions presentation: page-scoped service-card styling is in `_sass/_ai-solutions.scss`; see [maintenance notes](docs/maintenance/ai-solutions.md) for content and enquiry-form details.

### Accelerator participant feedback

Shared testimonials use manual arrow navigation below the homepage introduction and below the hero on the Accelerator page. Edit `_data/accelerator_testimonials.yml`; see [maintenance notes](docs/maintenance/accelerator/participant-feedback.md).
