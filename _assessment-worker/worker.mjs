import bank from '../_data/analyst_assessment.json' with {type: 'json'}
import core from '../assets/js/assessment/core.js'

const maxRequestBytes = 8192
const action = 'assessment_report'

function reply(status, origin, message) {
  const headers = {
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  }
  return new Response(message ? JSON.stringify({message}) : null, {status, headers})
}

async function parseRequest(request) {
  if (!request.body) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  let bytes = 0

  try {
    while (true) {
      const {done, value} = await reader.read()
      if (done) return JSON.parse(text + decoder.decode())
      bytes += value.byteLength
      if (bytes > maxRequestBytes) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, {stream: true})
    }
  } catch {
    return null
  }
}

function validAnswers(answers) {
  return answers && typeof answers === 'object' && !Array.isArray(answers)
    && Object.keys(answers).length === bank.questions.length
    && bank.questions.every(question => question.options.some(option => option.id === answers[question.id]))
}

async function verifyToken(token, ip, env) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({secret: env.TURNSTILE_SECRET, response: token, remoteip: ip}),
    signal: AbortSignal.timeout(6000)
  })
  if (!response.ok) throw new Error('Verification service returned an error')
  const result = await response.json()
  return result.success
    && result.action === action
    && result.hostname === new URL(env.WEBSITE_ORIGIN).hostname
}

async function rateKey(email) {
  const bytes = new TextEncoder().encode(email.toLowerCase())
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(hash, value => value.toString(16).padStart(2, '0')).join('')
}

export function createReportWorker(renderReport) {
  return {fetch: handleRequest}

  async function handleRequest(request, env) {
    const origin = request.headers.get('Origin')
    if (new URL(request.url).pathname !== '/api/assessment/report') return new Response(null, {status: 404})
    if (!origin || origin !== env.WEBSITE_ORIGIN) return new Response(null, {status: 403})
    if (request.method === 'OPTIONS') return reply(204, origin)
    if (request.method !== 'POST') return reply(405, origin, 'Use POST.')
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return reply(415, origin, 'Send JSON.')
    }
    const ip = request.headers.get('CF-Connecting-IP')
    if (!ip || !env.TURNSTILE_SECRET || !env.MAILERSEND_API_TOKEN || !env.FROM_EMAIL) {
      return reply(503, origin, 'Email delivery is unavailable.')
    }

    try {
      if (!(await env.IP_LIMIT.limit({key: ip})).success) return reply(429, origin, 'Try again later.')
      const body = await parseRequest(request)
      if (body && body.version !== bank.version) return reply(409, origin, 'Reload the assessment for the current version.')
      const email = typeof body?.email === 'string' ? body.email.trim() : ''
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        || !validAnswers(body?.answers)
        || typeof body?.token !== 'string' || body.token.length < 1 || body.token.length > 2048) {
        return reply(400, origin, 'Complete the assessment and provide a valid email address.')
      }
      if (!await verifyToken(body.token, ip, env)) return reply(403, origin, 'Verification expired. Try again.')
      if (!(await env.ADDRESS_LIMIT.limit({key: await rateKey(email)})).success) return reply(429, origin, 'Try again later.')

      const report = await renderReport(bank, core.score(bank, body.answers), body.answers)
      const provider = await fetch('https://api.mailersend.com/v1/email', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + env.MAILERSEND_API_TOKEN,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...report,
          from: {email: env.FROM_EMAIL, name: 'DataConscious'},
          to: [{email}],
          settings: {track_clicks: false, track_opens: false}
        }),
        signal: AbortSignal.timeout(8000)
      })
      if (provider.status === 202 && provider.headers.has('x-message-id')) {
        return reply(202, origin, 'Your email is queued.')
      }
      return reply(502, origin, 'The email service could not queue your scorecard.')
    } catch {
      return reply(502, origin, 'Email delivery is temporarily unavailable.')
    }
  }
}
