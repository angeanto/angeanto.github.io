import wasm from '@resvg/resvg-wasm/index_bg.wasm'
import regular from './fonts/Poppins-Regular.ttf'
import semibold from './fonts/Poppins-SemiBold.ttf'
import logo from '../assets/images/branding/data-conscious-wordmark-transparent.png'
import {createReportRenderer} from './report-renderer.mjs'
import {createReportWorker} from './worker.mjs'

const render = createReportRenderer(wasm, [new Uint8Array(regular), new Uint8Array(semibold)], new Uint8Array(logo))
export default createReportWorker(render)
