const TOKEN = 'demo-token-abc'
const users = new Map([[42, '李雷'], [43, '韩梅梅']])

export function demoApi(path, method, authorization = '', fail = false) {
  if (path === '/api/login' && method === 'POST') return [200, { token: TOKEN }]
  if (path === '/api/chat' && method === 'POST') {
    if (authorization !== 'Bearer ' + TOKEN) return [401, { message: '请先登录' }]
    return [200, { message: '教学模拟回复。真实上游凭据应由服务端读取和使用。' }]
  }
  const match = /^\/api\/user\/(\d+)(\/fans)?$/.exec(path)
  if (!match || method !== 'GET') return [404, { message: '未找到接口' }]
  if (authorization !== 'Bearer ' + TOKEN) {
    return [401, { message: '未授权', receivedHeader: authorization ? '存在但无效' : '未发送' }]
  }
  if (fail) return [500, { message: '模拟服务异常' }]
  const id = Number(match[1])
  if (!users.has(id)) return [404, { message: '用户不存在' }]
  if (!match[2]) return [200, { id, name: users.get(id), fans: 5000, canEdit: id === 42 }]
  return [200, Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: users.get(id) + '的粉丝 ' + (i + 1) }))]
}
