import { createServer } from 'node:http'
import { demoApi } from '../mock/demo-api.mjs'

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  // 真实第三方集成应在这里读取 process.env 中的凭据。教学模拟无需凭据。
  const [status, payload] = demoApi(url.pathname, req.method, req.headers.authorization, url.searchParams.get('fail') === '1')
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(payload))
}).listen(8787, '127.0.0.1', () => console.log('Mock API http://127.0.0.1:8787'))
