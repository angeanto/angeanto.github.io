const assert = require('node:assert/strict')
const data = require('../../_data/analyst_assessment.json')
const {score, restore} = require('../../assets/js/assessment/core.js')
const {render} = require('../../assets/js/assessment/radar.js')

assert.equal(data.questions.length, 18)
assert.equal(data.dimensions.length, 6)
assert.equal(new Set(data.dimensions.map(dimension => dimension.id)).size, 6)
assert.equal(new Set(data.questions.map(question => question.id)).size, 18)
assert.doesNotMatch(JSON.stringify(data), /[;—]/)
for (const dimension of data.dimensions) {
  assert.equal(data.questions.filter(question => question.dimension === dimension.id).length, 3)
  assert.ok(dimension.profile && dimension.practice && dimension.session)
}
for (const question of data.questions) {
  assert.ok(question.title && question.scenario && question.prompt)
  assert.equal(new Set(question.options.map(option => option.id)).size, 4)
  assert.deepEqual(question.options.map(option => option.points).sort(), [0, 1, 2, 3])
  assert.ok(question.options.every(option => option.text && option.rationale))
}

function answerKey(pointsByDimension) {
  return Object.fromEntries(data.questions.map(question => {
    const points = pointsByDimension[question.dimension] ?? 0
    return [question.id, question.options.find(option => option.points === points).id]
  }))
}

const max = score(data, answerKey(Object.fromEntries(data.dimensions.map(dimension => [dimension.id, 3]))))
assert.equal(max.profile, 'Even scores across all six dimensions')
assert.equal(max.priorities.length, 0)
assert.ok(max.dimensions.every(dimension => dimension.points === 9 && dimension.max === 9))
assert.equal(score(data, {}).priorities.length, 6)
for (const strongest of data.dimensions) {
  assert.equal(score(data, answerKey({[strongest.id]: 3})).profile, strongest.profile)
}
const answers = answerKey({technical: 3, communication: 3, ai: 2, business: 1, governance: 2})
const mixed = score(data, answers)
assert.equal(mixed.profile, 'Combined profile')
assert.deepEqual(mixed.strongest.map(dimension => dimension.id), ['technical', 'communication'])
assert.deepEqual(mixed.priorities.map(dimension => dimension.id), ['architecture'])
assert.deepEqual(mixed.dimensions.map(dimension => dimension.points), [9, 0, 3, 6, 9, 6])
const chart = render(mixed)
assert.match(chart, /viewBox="0 0 640 490"/)
assert.match(chart, /Data Architecture &amp; Engineering 0 out of 9/)
assert.match(chart, /Communication &amp; Stakeholder Management 9 out of 9/)
assert.match(chart, /AI &amp; Modern Analytics 6 out of 9/)
assert.equal((chart.match(/<polygon /g) || []).length, 4)
assert.match(render(score(data, {})), /points="(?:320\.00,242\.00 ?){6}"/)
assert.doesNotMatch(render(max), /NaN|undefined/)
assert.equal(restore(data, '{broken'), null)
assert.equal(restore(data, JSON.stringify({version: '1.1.0', answers})), null)
assert.equal(restore(data, JSON.stringify({version: data.version, answers, submitted: true})).submitted, true)
const invalid = restore(data, JSON.stringify({version: data.version, answers: {[data.questions[0].id]: 'unknown'}, index: 99, submitted: true}))
assert.deepEqual(invalid.answers, {})
assert.equal(invalid.index, 0)
assert.equal(invalid.submitted, false)
console.log('Assessment checks passed')
