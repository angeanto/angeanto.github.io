(function () {
  const root = document.getElementById('assessment')
  if (!root) return

  const data = JSON.parse(document.getElementById('assessment-data').textContent)
  const screen = document.getElementById('screen')
  const status = document.getElementById('status')
  const key = 'dc-analyst-assessment'
  const consentKey = 'dc-assessment-measurement'
  const total = data.questions.length
  let storageOK = true
  let analyticsStarted = false
  let challengeScript
  let state = AnalystScorecard.restore(data, read(key)) || fresh()
  let consent = read(consentKey) === 'yes'

  function read(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      storageOK = false
      return null
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {
      storageOK = false
      status.textContent = 'This browser cannot save your progress. Keep this tab open until you finish.'
    }
  }

  function fresh() {
    return {version: data.version, answers: {}, index: 0, submitted: false}
  }

  function save() {
    write(key, JSON.stringify(state))
  }

  function track(name, params) {
    if (consent && analyticsStarted) window.gtag('event', name, {assessment_version: data.version, ...params})
  }

  function enableAnalytics() {
    const id = root.dataset.analyticsId
    if (!consent || analyticsStarted || !/^G-[A-Z0-9]+$/.test(id)) return
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', id, {send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false})
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id)
    document.head.appendChild(script)
    analyticsStarted = true
  }

  const measurement = document.getElementById('measurement')
  measurement.checked = consent
  measurement.addEventListener('change', () => {
    consent = measurement.checked
    write(consentKey, consent ? 'yes' : 'no')
    if (consent) enableAnalytics()
    else if (analyticsStarted) {
      save()
      location.reload()
    }
  })
  enableAnalytics()

  function el(tag, text, className) {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    return node
  }

  function button(text, action, primary = false) {
    const node = el('button', text, primary ? 'btn btn--primary' : 'btn btn--inverse')
    node.type = 'button'
    if (action) node.addEventListener('click', action)
    return node
  }

  function link(text, url, className, event) {
    const node = el('a', text, className)
    node.href = url
    if (event) node.addEventListener('click', () => track(event))
    return node
  }

  function show(title, className, focus = true) {
    const heading = el('h2', title)
    heading.tabIndex = -1
    screen.replaceChildren(heading)
    screen.className = className
    status.textContent = storageOK ? '' : 'This browser cannot save your progress. Keep this tab open until you finish.'
    if (focus) heading.focus()
    return heading
  }

  function actions(...buttons) {
    const row = el('div', undefined, 'assessment-actions')
    row.append(...buttons)
    screen.append(row)
    return row
  }

  function intro() {
    show('What would you do next?', 'assessment-intro', false)
    screen.append(
      el('p', 'A revenue drop after a source migration. A dashboard that contradicts Finance. An AI answer with the wrong denominator. Work through the decisions an experienced analyst faces when the evidence is incomplete.', 'assessment-lede'),
      el('p', total + ' scenarios · Six dimensions · About 15 minutes', 'assessment-meta')
    )

    const dimensions = el('ul', undefined, 'assessment-topic-list')
    for (const dimension of data.dimensions) dimensions.append(el('li', dimension.name))
    screen.append(dimensions, el('p', 'See your profile and chart when you finish. Enter your email to receive the answer explanations and practice suggestions.'))

    const label = state.submitted ? 'View saved scorecard' : Object.keys(state.answers).length ? 'Resume assessment' : 'Start assessment'
    const row = actions(button(label, () => {
      if (state.submitted) results()
      else {
        track('assessment_start')
        question(state.index)
      }
    }, true))
    if (Object.keys(state.answers).length) row.append(button('Start again', restart))
  }

  function restart() {
    show('Start a new attempt?', 'assessment-intro')
    screen.append(el('p', 'Starting again replaces the answers saved in this browser.'))
    actions(
      button('Keep current attempt', () => state.submitted ? results() : intro()),
      button('Replace and start again', () => {
        state = fresh()
        save()
        track('assessment_restart')
        question(0)
      }, true)
    )
  }

  function question(index, fromReview = false) {
    state.index = index
    save()

    const current = data.questions[index]
    const heading = show(current.title, 'assessment-question', false)
    const progressBox = el('div', undefined, 'assessment-progress')
    const counter = el('p', undefined, 'assessment-meta')
    const progress = el('progress')
    progress.max = total
    progress.setAttribute('aria-label', 'Questions answered')
    progressBox.append(counter, progress)
    screen.prepend(progressBox)
    screen.append(el('p', current.scenario, 'assessment-scenario'))

    const options = el('fieldset')
    options.append(el('legend', current.prompt))
    const next = button(fromReview || index === total - 1 ? 'Review answers' : 'Next question', () => {
      if (fromReview || index === total - 1) review()
      else question(index + 1)
    }, true)

    function updateProgress() {
      const answered = Object.keys(state.answers).length
      counter.textContent = 'Question ' + (index + 1) + ' of ' + total + ' · ' + answered + ' answered'
      progress.value = answered
      next.disabled = !state.answers[current.id]
    }

    for (const option of current.options) {
      const label = el('label', undefined, 'assessment-option')
      const radio = el('input')
      radio.type = 'radio'
      radio.name = current.id
      radio.value = option.id
      radio.checked = state.answers[current.id] === option.id
      radio.addEventListener('change', () => {
        state.answers[current.id] = option.id
        save()
        updateProgress()
        track('assessment_answer', {question_id: current.id})
      })
      label.append(radio, el('span', option.text))
      options.append(label)
    }

    screen.append(options)
    const row = actions()
    if (!fromReview && index) row.append(button('Back', () => question(index - 1)))
    row.append(next)
    if (!fromReview && index !== total - 1) row.append(button('Review all', review))
    updateProgress()
    heading.focus()
  }

  function review() {
    show('Review your answers', 'assessment-review')
    const missing = data.questions.findIndex(question => !state.answers[question.id])
    if (missing >= 0) screen.append(el('p', 'Answer all ' + total + ' scenarios to see your scorecard.'))
    const submit = button(missing === -1 ? 'See my profile' : 'Continue assessment', () => {
      if (missing >= 0) {
        question(missing)
        return
      }
      state.submitted = true
      save()
      track('assessment_complete')
      results()
    }, true)
    actions(submit)

    const list = el('ol', undefined, 'assessment-review-list')
    data.questions.forEach((current, index) => {
      const answer = current.options.find(option => option.id === state.answers[current.id])
      const row = el('li')
      row.append(el('strong', current.title), el('p', answer?.text ?? 'Unanswered'), button('Edit question ' + (index + 1), () => question(index, true)))
      list.append(row)
    })
    screen.append(list)
  }

  function accelerator() {
    const section = el('section', undefined, 'assessment-next')
    section.append(
      el('h3', 'Senior Data Analyst Accelerator'),
      el('p', 'Practise these decisions in a guided marketplace lab, from the source data through to the recommendation.'),
      link('Explore the programme', root.dataset.acceleratorUrl, 'btn btn--primary', 'assessment_accelerator_click'),
      link('Request a 15-minute call', root.dataset.acceleratorUrl + '#interest', 'assessment-explore', 'assessment_call_click')
    )
    return section
  }

  function reportForm() {
    const section = el('section', undefined, 'assessment-email')
    section.append(el('h3', 'Get your detailed scorecard by email'), el('p', 'See why each answer earned its score and what to practise next. This request is for one email.'))
    const form = el('form')
    const fields = el('div', undefined, 'assessment-email-fields')
    const label = el('label', 'Email address')
    const input = el('input')
    input.id = 'assessment-email'
    input.type = 'email'
    input.autocomplete = 'email'
    input.maxLength = 254
    input.required = true
    label.htmlFor = input.id
    const submit = button('Email my scorecard', null, true)
    submit.type = 'submit'
    const notice = el('p')
    notice.role = 'status'
    const challenge = el('div')
    fields.append(input, submit)
    form.append(label, fields, challenge, notice)
    section.append(form, link('Privacy policy', root.dataset.privacyUrl))

    let widget
    async function send(token) {
      try {
        const response = await fetch(root.dataset.reportUrl, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          credentials: 'omit',
          signal: AbortSignal.timeout(18000),
          body: JSON.stringify({email: input.value.trim(), version: data.version, answers: state.answers, token})
        })
        if (response.status !== 202) {
          const messages = {
            409: 'The question bank changed. Reload the page to start the current assessment.',
            429: 'Too many requests. Wait a few minutes before trying again.'
          }
          notice.textContent = messages[response.status] || 'We could not queue your email. Please try again.'
          return
        }
        notice.textContent = 'Your email is queued. Check your inbox in a few minutes.'
        input.value = ''
        track('assessment_email_requested')
      } catch {
        notice.textContent = 'The email service is unreachable. Please try again.'
      } finally {
        if (widget !== undefined) window.turnstile.remove(widget)
        widget = undefined
        submit.disabled = false
      }
    }

    form.addEventListener('submit', async event => {
      event.preventDefault()
      submit.disabled = true
      notice.textContent = 'Preparing your email…'
      if (!root.dataset.turnstileSiteKey) {
        await send()
        return
      }
      try {
        if (!challengeScript) challengeScript = new Promise((resolve, reject) => {
          const script = document.createElement('script')
          script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
          script.onload = resolve
          script.onerror = () => {
            challengeScript = undefined
            script.remove()
            reject(new Error('Verification unavailable'))
          }
          document.head.append(script)
        })
        await challengeScript

        const reset = () => {
          if (widget !== undefined) window.turnstile.remove(widget)
          widget = undefined
          notice.textContent = 'Verification did not finish. You can try again.'
          submit.disabled = false
        }
        widget = window.turnstile.render(challenge, {
          sitekey: root.dataset.turnstileSiteKey,
          action: 'assessment_report',
          callback: send,
          'error-callback': reset,
          'expired-callback': reset,
          'timeout-callback': reset
        })
      } catch {
        notice.textContent = 'Verification is unavailable. Please try again.'
        submit.disabled = false
      }
    })
    return section
  }

  function results() {
    const result = AnalystScorecard.score(data, state.answers)
    show(result.profile, 'assessment-results')
    const chart = el('figure', undefined, 'assessment-radar')
    chart.innerHTML = AnalystRadar.render(result)
    screen.append(chart)
    if (root.dataset.reportUrl) screen.append(reportForm())
    else screen.append(el('p', 'Email delivery is currently unavailable.'))
    screen.append(accelerator())
    const share = button('Copy assessment link', async () => {
      const url = document.querySelector('link[rel="canonical"]').href
      try {
        await navigator.clipboard.writeText(url)
        status.textContent = 'Assessment link copied.'
        track('assessment_share_copy')
      } catch {
        status.textContent = 'Copy this link to share the assessment.'
        status.append(' ', link(url, url))
      }
    })
    actions(
      share,
      button('Start again', restart)
    )
    track('assessment_result_view')
  }

  intro()
}())
