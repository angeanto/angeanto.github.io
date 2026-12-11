const programme = 'https://data-conscious.com/senior-data-analyst-accelerator/#the-8-live-sessions'
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character])

const chartId = 'assessment-radar@data-conscious.com'

function encodePng(bytes) {
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
  }
  return btoa(binary)
}

export function renderReport(bank, result, answers, chartPng) {
  const subject = 'Your Senior Data Analyst Assessment scorecard'
  const context = 'The scores reflect how you handled the decisions in this assessment. Use them to pick something to practise.'
  const priorities = result.priorities.length
    ? result.priorities.map(dimension => ({
      name: dimension.name,
      suggestion: dimension.practice,
      session: dimension.session
    }))
    : [{
      name: 'Apply the same checks to your own work',
      suggestion: 'Choose a decision from a recent project. Write down what you knew at the time, the evidence you gathered and where you would check your reasoning again.'
    }]

  const review = bank.questions.map((question, index) => {
    const chosen = question.options.find(option => option.id === answers[question.id])
    return {
      heading: (index + 1) + '. ' + question.title + ' · ' + chosen.points + '/3',
      scenario: question.scenario,
      prompt: question.prompt,
      options: question.options.map(option => ({
        heading: option.points + '/3' + (option === chosen ? ' · Your choice' : '') + (option.points === 3 ? ' · Best fit' : ''),
        text: option.text,
        rationale: option.rationale
      }))
    }
  })

  const scoreLines = result.dimensions.map(dimension => dimension.name + ' · ' + dimension.points + '/' + dimension.max)
  const text = [
    subject,
    result.profile,
    context,
    'Your scores',
    scoreLines.join('\n'),
    'What to practise next',
    priorities.map(item => [item.name, item.suggestion, item.session].filter(Boolean).join('\n')).join('\n\n'),
    'Review your answers',
    review.map(item => [item.heading, item.scenario, item.prompt,
      ...item.options.map(option => [option.heading, option.text, option.rationale].join('\n'))
    ].join('\n\n')).join('\n\n'),
    'See the Accelerator sessions\n' + programme
  ].join('\n\n')

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${escape(subject)}</title></head>
<body>
  <div style="max-width:640px;margin:0 auto;font-family:Arial,sans-serif;color:#211c16">
    <p>DataConscious</p>
    <h1>${escape(result.profile)}</h1>
    <img src="cid:${chartId}" width="640" alt="${escape(scoreLines.join(', '))}" style="display:block;width:100%;max-width:640px;height:auto">
    <p>${escape(context)}</p>
    <h2>Your scores</h2>
    <ul>${scoreLines.map(line => `<li>${escape(line)}</li>`).join('')}</ul>
    <h2>What to practise next</h2>
    ${priorities.map(item => `<h3>${escape(item.name)}</h3><p>${escape(item.suggestion)}</p>${item.session ? `<p><a href="${programme}">${escape(item.session)}</a></p>` : ''}`).join('')}
    <h2>Review your answers</h2>
    ${review.map(item => `<h3>${escape(item.heading)}</h3><p>${escape(item.scenario)}</p><p><strong>${escape(item.prompt)}</strong></p><ol>${item.options.map(option => `<li><strong>${escape(option.heading)}</strong><p>${escape(option.text)}</p><p>${escape(option.rationale)}</p></li>`).join('')}</ol>`).join('')}
    <p><a href="${programme}">See the Accelerator sessions</a></p>
  </div>
</body>
</html>`
  return {subject, text, html, attachments: [{
    filename: 'assessment-scores.png',
    content: encodePng(chartPng),
    disposition: 'inline',
    id: chartId
  }]}
}
