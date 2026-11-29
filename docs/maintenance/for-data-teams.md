# For Data Teams

`_pages/for-data-teams.md` is the English landing page for team training and advisory at `/for-data-teams/`. It uses the shared masthead, footer and button styling. Page styles live in `_sass/_data-teams.scss`, imported by `assets/css/main.scss`.

The slide decks are private training material and are stored outside the website repository.

## DataConscious Labs walkthrough

The walkthrough connects ingestion and orchestration, SQL and dbt modeling, Git review, table and column lineage, BI and AI context, and experimental measurement. The five original screenshots live in `assets/images/lab/` and appear in a compact gallery beside the walkthrough. Each screenshot opens at full size.

## Client work and contact

Edit `_data/team_workshops.yml` to add clients to Trusted by. The section sits beside the hero on desktop and below the headline on mobile. Each entry has a `name`. Add these optional fields when the content is ready for public display.

- `logo` holds the site-relative path to client artwork under `assets/images/team-clients/`. CSS applies the grayscale treatment to the original artwork.
- `photos` lists images with a site-relative `path`, descriptive `alt` text, and the original `width` and `height` in pixels. Store the approved photo files under `assets/images/`.
- `quotes` lists approved `text` and `attribution`. Use the attribution agreed with the person quoted.

The page renders the supplied photos and testimonial text beside their client's logo. When there are multiple clients, visitors can cycle through all entries using the shared manual carousel script in `assets/js/accelerator-testimonials.js`. A single entry displays without controls. With scripting disabled, all entries remain visible. Keep client outcomes and testimonials grounded in the material provided for publication.

Both booking buttons use `booking_url` in the page front matter. The email link uses the address on the site's contact page.

## Local review

```sh
preview_dir=$(mktemp -d /tmp/data-teams-preview.XXXXXX)
bundle exec jekyll serve --destination "$preview_dir" --host 127.0.0.1
```

Open `http://127.0.0.1:4000/for-data-teams/`. Check the layout at phone and desktop widths, check the client carousel controls with the keyboard when multiple entries are present, confirm the five screenshots load and link to the original files, and check the booking and email link targets. If adding photos or testimonials, inspect their arrangement at both widths. Build output belongs outside the worktree and is already covered by the repository's ignore workflow.

For a production-mode check on the custom domain, pass `--baseurl ""` to `jekyll build`. This mirrors the live site at the domain root when local GitHub metadata infers a project path.
