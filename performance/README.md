# 教学11 性能示例项目：观影清单

> 用途：教学11“性能审计”段的课堂示例。同一个页面的问题版与优化版，跑两次 Lighthouse 对比。
> 技术栈：Vite 6 + Vue 3 + TypeScript，无后端，数据本地生成。

## 一、怎么跑

```bash
cd 教学11_性能示例
pnpm install
pnpm build
pnpm preview
```

打开 `http://localhost:4173/slow.html` 与 `http://localhost:4173/fast.html`。

也可以用开发服务器：

```bash
pnpm dev
```

开发服务器地址是 `http://localhost:5173/slow.html`，但**测性能要用 build 加 preview**，开发态有热更新与未压缩代码，分数不准。

## 二、怎么测 Lighthouse

1. 打开 Chrome 无痕窗口，避免插件干扰；
2. 访问 `http://localhost:4173/slow.html`；
3. F12 打开 DevTools，切到 Lighthouse 面板；
4. 设备选 Mobile，类别勾 Performance 与 Best Practices，点 Analyze page load；
5. 记下三个数：FCP、LCP、TBT，以及 Performance 总分；
6. 换成 `fast.html` 再跑一次，对比同一组数字。

建议每个页面跑三次取中位数，本地机器波动会影响结果。

## 三、问题版与优化版怎么对应

| 问题 | 问题版 slow.html | 优化版 fast.html | 影响的指标 |
|---|---|---|---|
| 主线程阻塞 | head 里同步空转 900 毫秒 | 去掉长任务，非关键逻辑放 requestIdleCallback | TBT、FCP |
| 首屏大图 | 1600x900 噪声图，1.5 MB，无宽高 | 960x540 小图，10 KB，宽高与骨架预留 | LCP、CLS |
| 列表过长 | 一次渲染 2000 行 | 首屏 30 行，按钮加载更多 | TBT、内存 |
| 图片解码 | 未设置 decoding，同步解码 | decoding=async，loading=lazy | LCP |
| 样式阻塞 | 外部 CSS 放 head 未压缩 | 关键样式内联，其余随包 | FCP |

## 四、课堂上怎么讲

1. 先跑 slow，让学生看三个数：LCP 常在两三秒，TBT 几百毫秒；
2. 打开 Performance 面板，指出那条 900 毫秒的长任务；
3. 打开 Network 面板，指出 1.5 MB 的 hero-large.jpg；
4. 再跑 fast，同一台机器、同一个网络，数字立刻好看；
5. 回到表格：**每一项优化对应哪个指标**，这是本段的落点；
6. 最后一句话：先测量，再优化，改完再测一次。

## 五、学生课后任务

对着自己的期末项目跑一次 Lighthouse，截图三项：优化前分数、改动了什么、优化后分数。三张图加上一段 100 字说明。

## 六、注意

- 本地预览服务的网络是回环，Network 面板里的下载时间偏乐观，讲“体积与主线程”比讲“加载毫秒数”更稳；
- 噪声大图是我故意生成的，别换成真实照片，体积不可控；
- 若机器较慢，900 毫秒长任务可改小，但不要低于 500 毫秒，否则 Performance 面板里不明显。
