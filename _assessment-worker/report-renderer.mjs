import {initWasm, Resvg} from '@resvg/resvg-wasm'
import radar from '../assets/js/assessment/radar.js'
import {renderReport} from './report.mjs'

export function createReportRenderer(wasm, fontBuffers, logoPng) {
  let ready

  return async function render(bank, result, answers) {
    ready ??= initWasm(wasm)
    await ready

    const svg = new Resvg(radar.render(result), {
      fitTo: {mode: 'zoom', value: 2},
      font: {fontBuffers, defaultFontFamily: 'Poppins', loadSystemFonts: false}
    })
    try {
      const chart = svg.render()
      try {
        return renderReport(bank, result, answers, chart.asPng(), logoPng)
      } finally {
        chart.free()
      }
    } finally {
      svg.free()
    }
  }
}
