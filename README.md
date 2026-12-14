# 实验六 工程化体验

提交人：李舒鹏

[部署入口](https://ppp110888.github.io/se3306-exp6/) · [实验报告](实验报告.md) · [AI 使用声明](AI使用声明.md) · [复核记录](ai-review.md)

在 Node.js 20.19+ 或 22.12+ 环境运行。示例使用 npm 锁文件。

```sh
npm ci --prefix performance
npm run build --prefix performance
npm run preview --prefix performance -- --host 127.0.0.1

npm ci --prefix debug-demo
npm run api --prefix debug-demo
# 另开终端
npm run dev --prefix debug-demo -- --host 127.0.0.1
```

性能页面位于本机 4173 端口的 `/slow.html` 与 `/fast.html`。调试从本机 5173 端口的 `/user/42` 开始。退出后点「验证未授权请求」，在 Network 查看真实 HTTP 401。登录、模拟 500、虚拟滚动、评论转义及跨用户切换均可在首页操作。

线上工作台使用公开教学数据在浏览器内模拟接口状态。真实 HTTP 请求和服务端鉴权由本地 8787 端口的 Node 服务完成。项目没有接入第三方模型或使用密钥。

`evidence/` 保存四次测量原始报告及复现脚本。运行脚本前执行 `npm install --no-save --prefix .qa lighthouse playwright-core`，并启动上方对应服务。脚本使用 Microsoft Edge Chromium。
