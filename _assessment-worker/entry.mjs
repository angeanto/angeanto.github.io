import wasm from '@resvg/resvg-wasm/index_bg.wasm'
import regular from './fonts/Poppins-Regular.ttf'
import semibold from './fonts/Poppins-SemiBold.ttf'
import {createReportRenderer} from './report-renderer.mjs'
import {createReportWorker} from './worker.mjs'

const render = createReportRenderer(wasm, [new Uint8Array(regular), new Uint8Array(semibold)])
export default createReportWorker(render)
