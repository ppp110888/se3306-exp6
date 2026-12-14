import { demoApi } from '../../mock/demo-api.mjs'

export interface User {
  id: number
  name: string
  fans: number
  canEdit: boolean
}

export interface Fan {
  id: number
  name: string
}

async function request<T>(path: string, method = 'GET'): Promise<T> {
  const token = localStorage.getItem('token')
  // 空 token 不发送 Authorization，避免拼出 Bearer null。
  const headers = new Headers(token ? { Authorization: 'Bearer ' + token } : {})
  let res: Response
  if (import.meta.env.VITE_STATIC === '1') {
    const url = new URL(path, location.origin)
    const [status, payload] = demoApi(url.pathname, method, headers.get('Authorization') ?? '', url.searchParams.get('fail') === '1')
    res = new Response(JSON.stringify(payload), { status })
  } else {
    res = await fetch(path, { method, headers })
  }
  if (res.status === 401) {
    localStorage.removeItem('token')
    throw new Error('401 登录状态已失效，请重新登录')
  }
  if (!res.ok) throw new Error(String(res.status))
  return res.json() as Promise<T>
}

export function getUser(id: number, fail = false) {
  // 可在下一行设置 id === 42 的条件断点，进入 request 检查 token 和 headers。
  return request<User>('/api/user/' + id + (fail ? '?fail=1' : ''))
}
export function getFans(id: number) {
  return request<Fan[]>('/api/user/' + id + '/fans')
}
export const createSession = () => request<{ token: string }>('/api/login', 'POST')
export const sendChat = () => request<{ message: string }>('/api/chat', 'POST')
