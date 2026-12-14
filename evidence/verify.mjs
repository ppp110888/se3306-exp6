import { chromium } from '../.qa/node_modules/playwright-core/index.mjs'
import assert from 'node:assert/strict'
const root = process.argv[2] || 'http://127.0.0.1:5173'
const remote = root.startsWith('https:')
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage(); page.setDefaultTimeout(6500); page.on('pageerror', e => console.error(e))
  const entry = remote ? root + 'debug/#/user/42/fans' : root + '/user/42/fans'
  await page.goto(entry)
  await page.getByRole('heading', {name:'请先登录'}).waitFor()
  assert.match(decodeURIComponent(page.url()), /redirect=\/user\/42\/fans/)
  await page.getByRole('button',{name:'验证未授权请求'}).click()
  await page.getByText(/401.*重新登录/).waitFor()
  if (!remote) {
    const result = await fetch(root + '/api/user/42')
    assert.equal(result.status, 401)
    assert.equal((await result.json()).receivedHeader, '未发送')
  }
  await page.getByRole('button',{name:'登录',exact:true}).click()
  await page.getByText('当前渲染 16 行').waitFor()
  assert.equal(await page.locator('.row').count(),16)
  await page.getByLabel('虚拟滚动').uncheck()
  await page.getByText('当前渲染 5000 行').waitFor()
  assert.equal(await page.locator('.row').count(),5000)
  await page.getByLabel('虚拟滚动').check()
  await page.locator('.scroll').evaluate(el => { el.scrollTop = 3200 })
  await page.locator('.row').first().filter({hasText:'101 · 李雷的粉丝 101'}).waitFor()
  await page.getByRole('link',{name:'韩梅梅的粉丝'}).click()
  await page.getByText('1 · 韩梅梅的粉丝 1',{exact:true}).waitFor()
  await page.getByRole('link',{name:'用户主页'}).click()
  await page.getByText('姓名：李雷').waitFor()
  await page.getByRole('button',{name:'编辑',exact:true}).waitFor()
  await page.getByLabel('不判空').check()
  await page.getByRole('alert').filter({hasText:'组件渲染失败'}).waitFor()
  await page.getByLabel('不判空').uncheck()
  await page.getByText('姓名：李雷').waitFor()
  await page.getByLabel('模拟 500').check()
  await page.getByRole('alert').filter({hasText:'接口失败：500'}).waitFor()
  await page.getByLabel('模拟 500').uncheck()
  await page.getByText('姓名：李雷').waitFor()
  await page.getByRole('button',{name:'调用服务端聊天示例'}).click()
  await page.getByText(/教学模拟回复/).waitFor()
  await page.getByText('安全写法 · 评论转义').click()
  await page.getByRole('textbox',{name:'评论'}).fill('<strong>纯文本</strong>')
  assert.equal(await page.locator('[data-comment]').textContent(),'<strong>纯文本</strong>')
  assert.equal(await page.locator('[data-comment] strong').count(),0)
  if (!remote) await page.screenshot({path:'evidence/debug-verified.png'})
  for (const [variant, count] of [['slow',2000],['fast',30]]) {
    const perf = remote ? root + 'performance/' : 'http://127.0.0.1:4173/'
    const image = page.waitForResponse(r => /hero-(large|small)\.jpg$/.test(r.url()), { timeout: 45000 })
    await page.goto(perf + variant + '.html', { waitUntil: 'domcontentloaded', timeout: 45000 })
    assert.equal((await image).status(),200)
    await page.locator('li').nth(count-1).waitFor()
    assert.equal(await page.locator('li').count(),count)
    const timing = await page.evaluate(() => ({
      dom: document.querySelectorAll('*').length,
      imageBytes: performance.getEntriesByType('resource').find(r => r.name.includes('hero-'))?.decodedBodySize,
    }))
    console.log(variant, count, timing)
  }
  console.log('PASS: auth redirect and return, 401, 500, null recovery, list virtualization, Query key, comment escaping, chat and performance assets')
} finally {
  await browser.close()
}
