import assert from 'node:assert/strict'
import {test} from 'node:test'
import bank from '../_data/analyst_assessment.json' with {type: 'json'}
import {createReportWorker} from './worker.mjs'
import {renderPreviewReport} from './report-preview.mjs'

const worker = createReportWorker(renderPreviewReport)

test('validates, scores and queues a transactional report', async context => {
  const origin = 'https://data-conscious.com'
  const endpoint = 'https://assessment.example.com/api/assessment/report'
  const limit = {limit: async () => ({success: true})}
  const env = {
    WEBSITE_ORIGIN: origin,
    MAILERSEND_API_TOKEN: 'test-token',
    TURNSTILE_SECRET: 'test-secret',
    FROM_EMAIL: 'scorecard@example.com',
    IP_LIMIT: limit,
    ADDRESS_LIMIT: limit
  }
  const answers = Object.fromEntries(bank.questions.map(question =>
    [question.id, question.options.find(option => option.points === 3).id]
  ))
  const recipient = 'participant@example.com'
  const valid = {email: recipient, version: bank.version, answers, token: 'test-turnstile'}
  const request = (body, site = origin) => new Request(endpoint, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'Origin': site, 'CF-Connecting-IP': '192.0.2.1'},
    body: JSON.stringify(body)
  })
  let verification = true
  let providerStatus = 202
  let sends = 0

  context.mock.method(globalThis, 'fetch', async (url, options) => {
    const payload = JSON.parse(options.body)
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      assert.equal(payload.response, valid.token)
      return Response.json({success: verification, action: 'assessment_report', hostname: 'data-conscious.com'})
    }
    assert.equal(url, 'https://api.mailersend.com/v1/email')
    assert.equal(options.headers.Authorization, 'Bearer test-token')
    assert.deepEqual(payload.to, [{email: recipient}])
    for (const dimension of bank.dimensions) assert.ok(payload.text.includes(dimension.name + ' · 9/9'))
    for (const question of bank.questions) {
      assert.ok(payload.text.includes(question.title))
      for (const option of question.options) assert.ok(payload.text.includes(option.rationale))
    }
    assert.doesNotMatch(payload.text, /[;—]/)
    assert.match(payload.html, /Technical &amp; Analytical Thinking/)
    assert.equal((payload.html.match(/<strong>Feedback<\/strong>/g) ?? []).length, bank.questions.length * 4)
    assert.equal((payload.html.match(/>Best fit<\/strong>/g) ?? []).length, bank.questions.length)
    assert.equal((payload.html.match(/background-color:#edf6ef/g) ?? []).length, bank.questions.length)
    assert.match(payload.text, /Option [A-D] · 3\/3 · Your choice · Best fit/)
    assert.match(payload.text, /Option A · [0-3]\/3[^\n]*\n[^\n]+\nFeedback\n/)
    const [chart, logo] = payload.attachments
    assert.equal(logo.disposition, 'inline')
    assert.equal(Buffer.from(logo.content, 'base64').subarray(1, 4).toString(), 'PNG')
    assert.ok(payload.html.indexOf('cid:' + logo.id) < payload.html.indexOf('Your DataConscious assessment results</h1>'))
    assert.ok(payload.html.indexOf('Your analyst profile') < payload.html.indexOf('cid:' + chart.id))
    assert.equal(chart.disposition, 'inline')
    assert.ok(payload.html.indexOf('cid:' + chart.id) < payload.html.indexOf('Your scores'))
    const image = Buffer.from(chart.content, 'base64')
    assert.equal(image.subarray(1, 4).toString(), 'PNG')
    assert.equal(image.readUInt32BE(16), 1280)
    assert.equal(image.readUInt32BE(20), 980)
    assert.match(payload.html, /Practise the decisions behind your score/)
    assert.match(payload.html, /senior-data-analyst-accelerator\/#participant-feedback/)
    assert.match(payload.text, /Explore the programme and read participant feedback/)
    assert.equal(payload.settings.track_opens, false)
    sends += 1
    return new Response(null, {status: providerStatus, headers: {'x-message-id': 'test-message'}})
  })

  assert.equal((await worker.fetch(request(valid, 'https://other.example.com'), env)).status, 403)
  assert.equal((await worker.fetch(request({...valid, version: 1}), env)).status, 409)
  assert.equal((await worker.fetch(request({...valid, answers: {}}), env)).status, 400)
  assert.equal((await worker.fetch(request({...valid, token: ''}), env)).status, 400)
  assert.equal((await worker.fetch(request({...valid, email: 'x'.repeat(9000)}), env)).status, 400)
  assert.equal((await worker.fetch(request(valid), {...env, IP_LIMIT: {limit: async () => ({success: false})}})).status, 429)
  verification = false
  assert.equal((await worker.fetch(request(valid), env)).status, 403)
  assert.equal(sends, 0)
  verification = true
  const accepted = await worker.fetch(request(valid), env)
  assert.equal(accepted.status, 202)
  assert.equal(accepted.headers.get('Access-Control-Allow-Origin'), origin)
  providerStatus = 422
  assert.equal((await worker.fetch(request(valid), env)).status, 502)
  assert.equal(sends, 2)
})
