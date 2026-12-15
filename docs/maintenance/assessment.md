# Senior Data Analyst Assessment

Open `/senior-data-analyst-scorecard/` from the homepage or the Senior Data Analyst Accelerator page. The existing permalink, canonical URL and search exclusions stay in place. The first screen explains the assessment. Visitors answer one scenario at a time, review or edit any answer, then see their profile title and a six-axis spider chart of their scores. Visitors enter an email to receive the full interpretation, practice suggestions and answer rubric. The emailed report opens with the same chart.

## Edit the question bank

Edit [`_data/analyst_assessment.json`](../../_data/analyst_assessment.json). Questions appear in file order. Each has a stable ID, one dimension, a scenario, a decision prompt and four options. Each option has its own ID, visible text, points and a rationale. Use each integer from 0 to 3 exactly once within a question. Vary where the strongest option appears and keep the choices comparable in length and specificity.

Give the reader the decision, the facts that constrain it and a concrete reason to care about the outcome. Use short sentences and define terms the reader needs to act on. Each choice should be something a capable colleague might propose. The rationale should name what the choice would achieve and where it would fall short.

For a typo, leave the version and IDs in place. If you change a scenario's meaning, option IDs, dimensions or scoring, increment the version and update the website and email service together. The browser starts a new attempt when the previous version no longer matches. Version 5 uses standalone cases adapted from Accelerator Sessions 2 to 7. Each prompt states the decision and defines the course context needed to answer it. The six dimensions and 0-to-3 scoring scale are retained.

| Dimension | What the scenarios assess | Accelerator connection |
| --- | --- | --- |
| Technical & Analytical Thinking | Grain, point-in-time logic, inference and what can be estimated | Session 2, databases, SQL and data modeling |
| Data Architecture & Engineering | Durable keys, replay and safe publication of corrected history | Sessions 2 and 3, modeling and analytics engineering |
| Business Acumen & Strategy | KPI choice, commercial trade-offs and what the decision requires | Session 7, business thinking and strategy |
| Data Governance & Quality | Reconciliation, release rules, definitions and ownership | Session 5, governance and data quality |
| Communication & Stakeholder Management | Sequencing evidence, explaining uncertainty and decision ownership | Session 4, BI communication and executive insights |
| AI & Modern Analytics | Semantic correctness, review of generated artifacts and evaluation before release | Session 6, analytics and BI in the AI era |

## Scoring and profiles

Choices earn 0 to 3 points based on the trade-offs in each case. A 3 addresses the decision and its key constraint. A 2 makes useful progress but leaves a material gap. A 1 is plausible but misses the main risk or acts too early. A 0 gives the weakest response for the information available. The explanation on each choice names the specific gap.

Three questions contribute to each dimension for a maximum of 9 points. All dimensions carry equal weight and scores are reported independently. There is no speed bonus. The highest-scoring dimension supplies the profile name. The names are The Technical Specialist, The Analytics Architect, The Business Strategist, The Data Steward, The Business Translator and The AI-Augmented Analyst. Top ties show a combined profile and list all co-leading dimensions. Six equal scores produce an even result. The lowest dimensions supply practice suggestions, including ties. Perfect scores receive a general practice suggestion.

These scores describe responses to a small set of scenarios. Use them for development conversations and practice. The rubric is editorial and has yet to be calibrated with participants.

## Data and verification

Answers and progress are kept in the current browser and keyed by question-bank version. The page uses choice weights to calculate the profile title and chart locally. Each spoke uses the same scale from 0 to 9. It excludes the rationales and practice text from the rendered quiz. The report service receives the email address, question-bank version and selected option IDs when a participant submits the form. Analytics is separately optional and off by default. It records engagement events without sending the email, answers, scores or profile.

The email endpoint must be activated before publication. See [report delivery](../../_assessment-worker/README.md) for the sender, deployment, bot protection and inbox smoke test.

Run these checks before opening the PR.

```sh
node --check assets/js/assessment/core.js
node --check assets/js/assessment/radar.js
node --check assets/js/assessment/scorecard.js
node docs/maintenance/assessment-test.cjs
npm --prefix _assessment-worker ci
node --test _assessment-worker/worker-test.mjs
bundle exec jekyll doctor
JEKYLL_ENV=production bundle exec jekyll build --baseurl "" --destination /tmp/dc-assessment-preview
```

Open both pages in a browser. Complete an attempt, edit a reviewed answer, verify that the spider chart appears below the profile title and before the email form, and reload to verify resume. Check that the labels are readable on a phone. Compare the chart to the scores in the emailed report and confirm the email displays the embedded image. Keep temporary build output and local secrets untracked.
