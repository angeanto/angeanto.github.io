const acceleratorUrl = 'https://data-conscious.com/senior-data-analyst-accelerator/'
const programme = acceleratorUrl + '#the-8-live-sessions'
const feedbackUrl = acceleratorUrl + '#participant-feedback'
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character])

const chartId = 'assessment-radar@data-conscious.com'
const logoId = 'assessment-logo@data-conscious.com'

function encodePng(bytes) {
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
  }
  return btoa(binary)
}

function inlinePng(filename, id, bytes) {
  return {filename, id, content: encodePng(bytes), disposition: 'inline'}
}

export function renderReport(bank, result, answers, chartPng, logoPng) {
  const subject = 'Your Senior Data Analyst Assessment scorecard'
  const heading = 'Your DataConscious assessment results'
  const intro = 'Thanks for taking the Senior Data Analyst Assessment. This report shows how you scored across six areas of analytics, explains your answers and suggests what to practise next.'
  const cohort = new Date() < new Date('2027-01-01T00:00:00+02:00')
    ? 'The next cohort starts in the first week of January 2027.'
    : ''
  const acceleratorHeading = 'Practise the decisions behind your score'
  const acceleratorBody = 'In eight live sessions, you’ll work through a marketplace case in DataConscious Labs. You’ll trace data from source to dashboard, check whether a metric can be trusted, and practise explaining what decision the evidence supports.'
  const acceleratorProof = 'Hear from past participants about how the programme helped them connect analysis with business needs and communicate their findings more clearly.'
  const acceleratorCta = 'Explore the programme and read participant feedback'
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
      options: question.options.map((option, position) => ({
        heading: 'Option ' + String.fromCharCode(65 + position) + ' · ' + option.points + '/3' + (option === chosen ? ' · Your choice' : ''),
        bestFit: option.points === 3,
        text: option.text,
        rationale: option.rationale
      }))
    }
  })

  const scoreLines = result.dimensions.map(dimension => dimension.name + ' · ' + dimension.points + '/' + dimension.max)
  const text = [
    heading,
    intro,
    'Your analyst profile',
    result.profile,
    'Your scores',
    scoreLines.join('\n'),
    'What to practise next',
    priorities.map(item => [item.name, item.suggestion, item.session].filter(Boolean).join('\n')).join('\n\n'),
    'Review your answers',
    review.map(item => [item.heading, item.scenario, item.prompt,
      ...item.options.map(option => [option.heading + (option.bestFit ? ' · Best fit' : ''), option.text, 'Feedback\n' + option.rationale].join('\n'))
    ].filter(Boolean).join('\n\n')).join('\n\n'),
    acceleratorHeading,
    'Senior Data Analyst Accelerator',
    cohort,
    acceleratorBody,
    acceleratorProof,
    acceleratorCta + '\n' + feedbackUrl
  ].join('\n\n')

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${escape(subject)}</title></head>
<body>
  <div style="max-width:640px;margin:0 auto;font-family:Arial,sans-serif;color:#211c16">
    <div style="text-align:center;padding:24px 0 20px">
      <img src="cid:${logoId}" width="156" height="39" alt="DataConscious" style="display:inline-block;width:156px;height:auto">
    </div>
    <h1 style="font-size:26px;line-height:1.25;margin:0 0 12px">${escape(heading)}</h1>
    <p style="font-size:16px;line-height:1.55;margin:0 0 24px">${escape(intro)}</p>
    <p style="font-size:13px;font-weight:bold;color:#655942;margin:0 0 5px">Your analyst profile</p>
    <h2 style="font-size:23px;margin:0 0 16px">${escape(result.profile)}</h2>
    <img src="cid:${chartId}" width="640" alt="${escape(scoreLines.join(', '))}" style="display:block;width:100%;max-width:640px;height:auto">
    <h2>Your scores</h2>
    <ul>${scoreLines.map(line => `<li>${escape(line)}</li>`).join('')}</ul>
    <h2>What to practise next</h2>
    ${priorities.map(item => `<h3>${escape(item.name)}</h3><p>${escape(item.suggestion)}</p>${item.session ? `<p><a href="${programme}">${escape(item.session)}</a></p>` : ''}`).join('')}
    <h2>Review your answers</h2>
    ${review.map(item => `
      <div style="border-top:1px solid #e8dfcb;margin-top:24px;padding-top:16px">
        <h3 style="margin:0 0 10px">${escape(item.heading)}</h3>
        <p>${escape(item.scenario)}</p>
        <p><strong>${escape(item.prompt)}</strong></p>
        ${item.options.map(option => `
          <div style="margin:16px 0 20px${option.bestFit ? ';background-color:#edf6ef;border:1px solid #90ab97;border-left:4px solid #326345;border-radius:8px;padding:12px' : ''}">
            ${option.bestFit ? '<p style="margin:0 0 8px"><strong style="display:inline-block;background-color:#27553b;color:#fff;border-radius:4px;padding:4px 8px;font-size:12px">Best fit</strong></p>' : ''}
            <p style="font-size:13px;font-weight:bold;color:#655942;margin:0 0 5px">${escape(option.heading)}</p>
            <p style="margin:0 0 8px">${escape(option.text)}</p>
            <div style="background-color:${option.bestFit ? '#fff' : '#f8f5ed'};border-left:3px solid ${option.bestFit ? '#639071' : '#b18b3b'};padding:9px 12px">
              <strong>Feedback</strong><br>${escape(option.rationale)}
            </div>
          </div>`).join('')}
      </div>`).join('')}
    <div style="background-color:#fbf6e8;border:1px solid #e6d9ba;border-top:4px solid #b18b3b;border-radius:12px;padding:22px;margin:32px 0 16px">
      <p style="font-size:13px;font-weight:bold;color:#655942;margin:0 0 7px">Senior Data Analyst Accelerator</p>
      <h2 style="font-size:23px;line-height:1.3;margin:0 0 12px">${escape(acceleratorHeading)}</h2>
      ${cohort ? `<p style="margin:0 0 12px"><strong>${escape(cohort)}</strong></p>` : ''}
      <p style="line-height:1.55;margin:0 0 12px">${escape(acceleratorBody)}</p>
      <p style="line-height:1.55;margin:0 0 16px">${escape(acceleratorProof)}</p>
      <a href="${feedbackUrl}" style="display:inline-block;background-color:#ecc52f;color:#211c16;border-radius:6px;padding:11px 15px;font-weight:bold;text-decoration:none">${escape(acceleratorCta)}</a>
    </div>
  </div>
</body>
</html>`
  return {subject, text, html, attachments: [
    inlinePng('assessment-scores.png', chartId, chartPng),
    inlinePng('data-conscious-logo.png', logoId, logoPng)
  ]}
}
