import {readFile} from 'node:fs/promises'
import {createReportRenderer} from './report-renderer.mjs'

const [wasm, ...fonts] = await Promise.all([
  readFile(new URL(import.meta.resolve('@resvg/resvg-wasm/index_bg.wasm'))),
  readFile(new URL('./fonts/Poppins-Regular.ttf', import.meta.url)),
  readFile(new URL('./fonts/Poppins-SemiBold.ttf', import.meta.url))
])

export const renderPreviewReport = createReportRenderer(wasm, fonts)
