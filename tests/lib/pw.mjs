// Resolves Playwright from PW_DIR (default: the box's /workspace/tunes-debug). FORCE_ENGINE=chromium makes every "webkit" request run in Chromium,
// so one suite can be run in both engines.
import {createRequire} from 'module';
const req=createRequire((process.env.PW_DIR||'/workspace/tunes-debug')+'/');
const pw=req('playwright');
export const chromium=pw.chromium;
export const webkit=process.env.FORCE_ENGINE==='chromium'?pw.chromium:pw.webkit;
export default pw;
