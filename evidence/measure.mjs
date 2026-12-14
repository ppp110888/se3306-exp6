import { chromium } from '../.qa/node_modules/playwright-core/index.mjs'
import lighthouse from '../.qa/node_modules/lighthouse/core/index.js'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

for (const [variant, idx] of [['slow',1],['slow',2],['slow',3],['fast',1]]) {
  const profile = await mkdtemp(join(tmpdir(), 'lab6-'))
  const port = 19126
  const context = await chromium.launchPersistentContext(profile, {channel:'msedge', headless:true, args:['--remote-debugging-port=' + port]})
  try {
    const url = 'http://127.0.0.1:4173/' + variant + '.html'
    const run = await lighthouse(url, {port, onlyCategories:['performance'], output:['json','html'], logLevel:'error'})
    if (run.lhr.runtimeError) throw Error(run.lhr.runtimeError.message)
    await writeFile('evidence/' + variant + '-' + idx + '.report.json',run.report[0])
    await writeFile('evidence/' + variant + '-' + idx + '.report.html',run.report[1])
    const {audits, categories} = run.lhr
    console.log(variant, idx, categories.performance.score, audits['largest-contentful-paint'].numericValue, audits['total-blocking-time'].numericValue)
  } finally {
    await context.close()
    await rm(profile,{recursive:true,force:true})
  }
}
