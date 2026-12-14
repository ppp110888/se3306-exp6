# 调试案例代码：/user/42 白屏 → 401 → 断点 → token 没存 → 卡 300ms

这套代码是课件第 2、3 页的“可运行版”：**五个坑都是真的**，不是画出来的。学生照着走一遍，F12 里每一屏都能对上。

## 一、跑起来（两个终端）

```bash
# 终端 1：mock 后端（零依赖，Node 18+ 即可）
node server/server.mjs

# 终端 2：前端
npm install
npm run dev
```

打开 http://localhost:5173 ，会自动跳到 `/user/42`。

> 为什么要有 mock 后端：401 必须由服务器返回，前端自己造不出来。`server.mjs` 只认 `Authorization: Bearer demo-token-abc`，其它一律 401，并把收到的值回显在响应里。

## 二、五个坑分别在哪

| 步骤 | 现象 | 代码位置 | 讲课要点 |
|---|---|---|---|
| ① 白屏 + Console 红字 | `Cannot read properties of null (reading 'name')` | `src/views/UserProfile.vue` 的 `{{ user.name }}` | 顶栏“不判空”开关默认打开；关掉它换成 `user?.name` 就止血 |
| ② 接口 401 | Network 里 `/api/user/42` 红色 401 | `src/api/request.ts` 的 `Bearer ${token}` | Response 里会回显 `收到的 Authorization 是「Bearer null」` |
| ③ 条件断点 | 代码停在 `if (id === 42)` | `src/api/request.ts` 的 `getUser()` | 右键该行 → Add conditional breakpoint → 输入 `id === 42`；Hover `token` 看到 null |
| ④ 登录态没了 | Application → Local Storage 里 `token` 不存在 | 顶栏“退出（清空 token）”按钮 | 点“登录”写入 token，再刷新；也可在 Application 面板手动删 |
| ⑤ 滚动卡顿 | 5000 行一次渲染，滚动掉帧 | `src/views/FansList.vue` 的 `v-for="f in fans"` | 顶栏取消“开启虚拟滚动”再录制 Performance，能看到一条长任务 |

## 三、课堂演示脚本（照着点就行）

1. 打开 http://localhost:5173/user/42 ，页面内容区全白，顶栏还在。
2. F12 → Console：一行红字 `Cannot read properties of null (reading 'name')`，点右侧 `UserProfile.vue:12` 直接跳到出错行。
3. 勾掉顶栏“不判空（复现白屏）”——页面回来了，但姓名是空的：**止血不等于修好**。
4. Network → 勾 Preserve log → 刷新：`user/42` 是 401。点开 → Headers 里 `Authorization: Bearer null`；Response 里服务器把收到的值原样回显。
5. Sources → `request.ts` → 在 `if (id === 42)` 上右键加条件断点 → 刷新 → 停住 → Hover `token`，是 `null`。
6. Application → Local Storage → `http://localhost:5173`：没有 `token` 这一项。点顶栏“登录（写入 token）”，刷新，接口通了，姓名出现。
7. 点“粉丝列表（5000）”→ 取消顶栏“开启虚拟滚动” → Performance 录制 → 快速滑动 → 停止：主线程一条长任务，展开能看到 `renderList`。
8. 重新勾上“开启虚拟滚动”，再录一次，长任务消失。

## 四、为什么这么设计（讲给学生的三句话）

- **白屏只是症状**：`user.name` 报错说明“数据还没到”，加 `?.` 只是让页面别崩，数据仍然是空的。
- **401 是证据**：不要拿到 401 就去读 JS 逻辑，先看请求头带没带凭证——`Bearer null` 已经把答案写在脸上了。
- **断点是最贵的一步**：它是用来“验证猜想”的，不是用来“找感觉”的。前面两步已经告诉你 token 是 null，断点只是确认，接着该去 Application 找“为什么没存”。

## 五、文件清单

```
debug-demo/
├─ index.html
├─ package.json
├─ vite.config.ts          # /api 代理到 8787
├─ server/server.mjs       # 零依赖 mock：401 / 用户 / 5000 粉丝
└─ src/
   ├─ main.ts              # 挂了 errorHandler，子组件崩了顶栏还能用
   ├─ App.vue              # 演示开关栏（登录、退出、不判空、虚拟滚动）
   ├─ demoState.ts         # 两个开关的共享状态
   ├─ api/request.ts       # ★ 第 2、3 步的核心文件
   ├─ router/index.ts
   └─ views/
      ├─ UserProfile.vue   # ★ 第 1 步：{{ user.name }}
      └─ FansList.vue      # ★ 第 5 步：5000 行 vs 虚拟滚动
```

## 六、常见问题

- **端口占用**：改 `server/server.mjs` 的 `PORT`，同时改 `vite.config.ts` 里的代理地址。
- **不想装依赖**：没有 `npm install` 就跑不了（Vue 单文件组件需要编译），这一步省不掉。
- **想看真实 401 的响应体**：Network 选中请求 → Response 标签，能看到 `{"message":"未授权：收到的 Authorization 是「Bearer null」"}`。
- **把案例讲成“修好版”**：顶栏两个开关都关掉，就是修好之后的样子，可以留作对照。