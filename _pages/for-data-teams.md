---
title: "Training & Advisory for Data Teams"
permalink: /for-data-teams/
layout: splash
classes: data-teams-page
excerpt: "Training and advisory for data teams, from pipelines, Git and data governance to AI, A/B testing and measuring business impact."
booking_url: https://calendly.com/antonisangelakis
---

<div class="teams-intro">
  <section class="teams-hero">
    <p class="teams-kicker">Training &amp; advisory for data teams</p>
    <h1>You shipped it. <span>Did it move the business?</span></h1>
    <p class="teams-lead">I help data teams build reliable pipelines, agree on shared metrics and run experiments that guide what ships next.</p>
    <a class="btn btn--primary" href="{{ page.booking_url }}">Discuss your team’s needs <span aria-hidden="true">↗</span></a>
  </section>

  {% assign clients = site.data.team_workshops %}
  {% if clients.size > 0 %}
  <section class="teams-clients" aria-labelledby="teams-clients" {% if clients.size > 1 %}data-testimonial-carousel aria-roledescription="carousel"{% endif %}>
    <div class="teams-clients__head">
      <h2 id="teams-clients">Trusted by</h2>
      {% if clients.size > 1 %}
        <div class="teams-clients__controls" data-carousel-controls hidden>
          <button type="button" data-direction="-1" aria-label="Previous client" aria-controls="teams-client-slides">←</button>
          <span data-carousel-position aria-hidden="true"></span>
          <button type="button" data-direction="1" aria-label="Next client" aria-controls="teams-client-slides">→</button>
        </div>
      {% endif %}
    </div>
    <div id="teams-client-slides" {% if clients.size > 1 %}aria-live="polite"{% endif %}>
      {% for client in clients %}
        <article class="teams-client" data-carousel-slide {% if clients.size > 1 %}aria-roledescription="slide" aria-label="{{ forloop.index }} of {{ forloop.length }}"{% endif %}>
          <div class="teams-client__identity">
            {% if client.logo %}
              <img src="{{ client.logo | relative_url }}" alt="{{ client.name | escape }}">
            {% else %}
              {{ client.name | escape }}
            {% endif %}
          </div>
          {% if client.quotes.size > 0 or client.photos.size > 0 %}
            <div class="teams-client__evidence">
              {% for quote in client.quotes %}
                <figure class="teams-client__quote">
                  <blockquote><p>{{ quote.text | escape }}</p></blockquote>
                  <figcaption>{{ quote.attribution | escape }}</figcaption>
                </figure>
              {% endfor %}
              {% if client.photos.size > 0 %}
                <div class="teams-client__photos">
                  {% for photo in client.photos %}
                    <img src="{{ photo.path | relative_url }}" alt="{{ photo.alt | escape }}" loading="lazy" width="{{ photo.width }}" height="{{ photo.height }}">
                  {% endfor %}
                </div>
              {% endif %}
            </div>
          {% endif %}
        </article>
      {% endfor %}
    </div>
  </section>
  {% if clients.size > 1 %}
  <script src="{{ '/assets/js/accelerator-testimonials.js' | relative_url }}" defer></script>
  {% endif %}
  {% endif %}
</div>

<section class="teams-work" aria-labelledby="teams-work">
  <h2 id="teams-work">From checkout event to rollout decision</h2>

  <div class="teams-work__layout">
    <ol class="teams-journey" role="list">
      <li>
        <h3>Get the data into the warehouse</h3>
        <p>Move events from PostgreSQL into ClickHouse with dlt and Airflow. Spot gaps before they reach reporting.</p>
      </li>
      <li>
        <h3>Review model changes before release</h3>
        <p>Model events at the right grain in SQL and dbt. Use Git branches, pull requests, tests and model contracts to catch breaking changes.</p>
      </li>
      <li>
        <h3>Trace and govern the metrics</h3>
        <p>Use OpenMetadata for table and column lineage. Set KPI owners and shared definitions so BI reports agree on what counts.</p>
      </li>
      <li>
        <h3>Give AI the context to answer</h3>
        <p>Use semantic models for metric definitions and RAG to retrieve business context. Check chatbot answers against reference SQL and validation rules.</p>
      </li>
      <li>
        <h3>Measure what changed</h3>
        <p>Agree on success metrics and guardrails with Product, Engineering and leadership. Use A/B tests or quasi-experiments to recommend what ships next.</p>
      </li>
    </ol>

    <section class="teams-labs" aria-labelledby="teams-labs">
      <h3 id="teams-labs">Inside DataConscious Labs</h3>
      <div class="teams-labs__gallery">
        <figure>
          <a href="{{ '/assets/images/lab/airflow-dags.png' | relative_url }}"><img src="{{ '/assets/images/lab/airflow-dags.png' | relative_url }}" alt="Airflow interface listing demo DAGs with active and paused states" width="2048" height="1232" loading="lazy"></a>
          <figcaption>Airflow orchestration</figcaption>
        </figure>
        <figure>
          <a href="{{ '/assets/images/lab/dbt-contract-check.png' | relative_url }}"><img src="{{ '/assets/images/lab/dbt-contract-check.png' | relative_url }}" alt="dbt contract check reporting a missing canceled_order_rate column" width="1557" height="354" loading="lazy"></a>
          <figcaption>dbt contract check</figcaption>
        </figure>
        <figure>
          <a href="{{ '/assets/images/lab/customer-lineage.png' | relative_url }}"><img src="{{ '/assets/images/lab/customer-lineage.png' | relative_url }}" alt="Lineage of a customer field through source, snapshot, dimension and reporting models" width="1332" height="739" loading="lazy"></a>
          <figcaption>Column lineage</figcaption>
        </figure>
        <figure>
          <a href="{{ '/assets/images/lab/wren-question-sql.png' | relative_url }}"><img src="{{ '/assets/images/lab/wren-question-sql.png' | relative_url }}" alt="Saved business questions and reference SQL in Wren AI" width="1890" height="704" loading="lazy"></a>
          <figcaption>Wren AI reference SQL</figcaption>
        </figure>
        <figure>
          <a href="{{ '/assets/images/lab/wren-validation-rules.png' | relative_url }}"><img src="{{ '/assets/images/lab/wren-validation-rules.png' | relative_url }}" alt="Ambiguity and validation rules in Wren AI" width="1218" height="352" loading="lazy"></a>
          <figcaption>Wren AI validation rules</figcaption>
        </figure>
      </div>
    </section>
  </div>
</section>

<section class="teams-contact" aria-labelledby="teams-contact">
  <h2 id="teams-contact">What decision does your team need to make?</h2>
  <div class="teams-contact__actions">
    <a class="btn btn--primary" href="{{ page.booking_url }}">Discuss your team’s needs <span aria-hidden="true">↗</span></a>
    <a class="teams-email" href="mailto:antonisagg@outlook.com?subject=DataConscious%20team%20training">Email me</a>
  </div>
</section>
