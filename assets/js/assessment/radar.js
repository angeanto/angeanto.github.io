/* One chart for the web scorecard and the email attachment */
(function (root) {
  const size = {width: 640, height: 490}
  const center = {x: 320, y: 242}
  const radius = 141
  const labels = {
    technical: {name: 'Technical', x: 320, y: 39, anchor: 'middle'},
    architecture: {name: 'Architecture', x: 618, y: 128, anchor: 'end'},
    business: {name: 'Business', x: 618, y: 299, anchor: 'end'},
    governance: {name: 'Governance', x: 320, y: 427, anchor: 'middle'},
    communication: {name: 'Stakeholders', x: 22, y: 299, anchor: 'start'},
    ai: {name: 'AI readiness', x: 22, y: 128, anchor: 'start'}
  }

  function point(index, scale) {
    const angle = (index * 60 - 90) * Math.PI / 180
    return {
      x: (center.x + Math.cos(angle) * radius * scale).toFixed(2),
      y: (center.y + Math.sin(angle) * radius * scale).toFixed(2)
    }
  }

  function coordinates(points) {
    return points.map(({x, y}) => x + ',' + y).join(' ')
  }

  function escapeXml(text) {
    return text.replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function render(result) {
    const axes = Object.entries(labels).map(([id, label], index) => {
      const dimension = result.dimensions.find(item => item.id === id)
      return {...label, dimension, boundary: point(index, 1), value: point(index, dimension.points / dimension.max)}
    })
    const summary = axes.map(({dimension}) => dimension.name + ' ' + dimension.points + ' out of ' + dimension.max).join(', ')
    const rings = [1, 2 / 3, 1 / 3].map(scale =>
      `<polygon points="${coordinates(axes.map((_, index) => point(index, scale)))}" fill="#ffffff" fill-opacity="0.35" stroke="#ded4bc" stroke-width="1.5"/>`
    ).join('')
    const spokes = axes.map(({boundary}) =>
      `<line x1="${center.x}" y1="${center.y}" x2="${boundary.x}" y2="${boundary.y}" stroke="#ded4bc" stroke-width="1.5"/>`
    ).join('')
    const shape = coordinates(axes.map(axis => axis.value))
    const markers = axes.map(({value, dimension}) => dimension.points > 0
      ? `<circle cx="${value.x}" cy="${value.y}" r="6.5" fill="#fffdf7" stroke="#976011" stroke-width="3.5"/>`
      : '').join('')
    const annotations = axes.map(({name, x, y, anchor, dimension}) =>
      `<g text-anchor="${anchor}">
        <text x="${x}" y="${y}" font-size="23" font-weight="400" fill="#4a4134">${name}</text>
        <text x="${x}" y="${y + 35}" font-size="30" fill="#211c16">${dimension.points}<tspan font-size="20" fill="#76664f">/${dimension.max}</tspan></text>
      </g>`
    ).join('')

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width} ${size.height}" role="img" aria-label="${escapeXml(summary)}">
      <title>Scores across six analytics dimensions</title>
      <desc>${escapeXml(summary)}. Points increase from the center to the outer ring.</desc>
      <defs>
        <linearGradient id="analyst-radar-surface" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop offset="0" stop-color="#fffdf8"/>
          <stop offset="1" stop-color="#fbf4e3"/>
        </linearGradient>
        <linearGradient id="analyst-radar-score" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop offset="0" stop-color="#f6c454" stop-opacity="0.64"/>
          <stop offset="1" stop-color="#c88112" stop-opacity="0.31"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="638" height="488" rx="28" fill="url(#analyst-radar-surface)" stroke="#eee1c6" stroke-width="2"/>
      ${rings}
      ${spokes}
      <circle cx="${center.x}" cy="${center.y}" r="3" fill="#a28149"/>
      <polygon points="${shape}" fill="url(#analyst-radar-score)" stroke="#976011" stroke-width="4" stroke-linejoin="round"/>
      ${markers}
      <g font-family="Poppins, system-ui, sans-serif" font-weight="600">${annotations}</g>
    </svg>`
  }

  const api = {render}
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.AnalystRadar = api
}(typeof window !== 'undefined' ? window : this))
