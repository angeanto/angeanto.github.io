/* Shared scoring and saved-attempt validation */
(function (root) {
  function selectedOption(question, answers) {
    return question.options.find(option => option.id === answers[question.id])
  }

  function score(data, answers) {
    const dimensions = data.dimensions.map(dimension => {
      const questions = data.questions.filter(question => question.dimension === dimension.id)
      const points = questions.reduce((sum, question) => sum + (selectedOption(question, answers)?.points ?? 0), 0)
      const max = questions.length * 3

      return {...dimension, points, max}
    })
    const highest = Math.max(...dimensions.map(dimension => dimension.points))
    const lowest = Math.min(...dimensions.map(dimension => dimension.points))
    const strongest = dimensions.filter(dimension => dimension.points === highest)
    const priorities = dimensions.filter(dimension => dimension.points === lowest && dimension.points < dimension.max)
    const profile = strongest.length === dimensions.length
      ? 'Even scores across all six dimensions'
      : strongest.length === 1 ? strongest[0].profile : 'Combined profile'

    return {dimensions, strongest, priorities, profile}
  }

  function restore(data, raw) {
    try {
      const state = JSON.parse(raw)
      if (!state || state.version !== data.version || !state.answers
        || typeof state.answers !== 'object' || Array.isArray(state.answers)) return null

      const answers = {}
      for (const question of data.questions) {
        const option = selectedOption(question, state.answers)
        if (option) answers[question.id] = option.id
      }

      const index = Number.isInteger(state.index) && state.index >= 0 && state.index < data.questions.length ? state.index : 0
      return {version: data.version, answers, index, submitted: state.submitted === true && Object.keys(answers).length === data.questions.length}
    } catch {
      return null
    }
  }

  const api = {score, restore}
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.AnalystScorecard = api
}(typeof window !== 'undefined' ? window : this))
