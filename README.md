<div align="center">

# cwzbb's blog

**一个水墨风的个人网站**

墨色山峦 · 淡墨卡片 · 雪落无声

[![访问主站](https://img.shields.io/badge/访问主站-cuiiii.com-385755?style=flat-square)](https://cuiiii.com/)
[![Hexo](img/badges/frame-hexo.svg)](https://hexo.io/)
[![Butterfly](img/badges/theme-butterfly.svg)](https://butterfly.js.org/)
[![GitHub Pages](img/badges/hosted-github-pages.svg)](https://cuiwenzhe1.github.io/)

[![首页，水墨剑客与落雪](img/readme/cover.webp)](https://cuiiii.com/)

[文章归档](https://cuiiii.com/archives/) · [人物志](https://cuiiii.com/people/) · [作品集](https://cuiiii.com/projects/) · [关于本站](https://cuiiii.com/site/about/) · [留言板](https://cuiiii.com/comments/)

</div>

## 这是什么

我是小崔，信息安全专业在读。这个站用来写靶场通关过程、备考笔记、自己做的小工具，偶尔也记点生活里的小事。

博客从 Hexo 和 Butterfly 起步。后来我给首页添了雪，把发文记录放进一张月历，又把建站以来的改动排在一条山路上。现在每写完一篇文章，除了归档里多一行，日历上也会多一个圈。

## 最近文章

- 2026-12-20　[FoloMind 拾页：让AI翻到那一页](<https://cuiiii.com/2026/12/20/folomind/>)
- 2026-10-30　[cmc备考总结暨考研数学一轮复习](<https://cuiiii.com/2026/10/30/cmc%E5%A4%87%E8%80%83%E6%80%BB%E7%BB%93%E6%9A%A8%E8%80%83%E7%A0%94%E6%95%B0%E5%AD%A6%E4%B8%80%E8%BD%AE%E5%A4%8D%E4%B9%A0/>)
- 2026-10-20　[php学习](<https://cuiiii.com/2026/10/20/php%E5%AD%A6%E4%B9%A0/>)

## 几个花心思做的地方

### 墨历 · 从日期翻到文章

<p align="center">
  <a href="https://cuiiii.com/"><img src="img/readme/calendar.webp" width="420" alt="首页墨历，12 月 20 日有绿色圆圈，23 日为深色圆底"></a>
</p>

看图里的 **12 月 20 日**，绿圈代表那天发过文章，点开就能读到 [FoloMind 拾页](https://cuiiii.com/2026/12/20/folomind/)。深色圆底是今天，朱红色标出节日和节气。左边写农历，底下倒数离下一个节气还有几天。

这里有个小麻烦。国庆每年都是 10 月 1 日，春节得查农历，清明又跟着节气走。于是我把三种日期分开记在节日表里。

```js
{ name: '国庆节', solar: [10, 1] },
{ name: '春节', lunar: lunar('正月', '初一') },
{ name: '清明', term: [4, 1] },
```

每次运行 `hexo generate`，脚本按天汇总文章，再算出节日和节气，合在一份 [heatmap.json](data/heatmap.json) 里。浏览器读取当天的数据，画出月历，给有文章的格子加上链接。农历换算留在构建时完成。

### 人物志 · 从一张海报走进故事

[![人物志展厅，灯光下的 Linus Torvalds 双照海报](img/readme/gallery.webp)](https://cuiiii.com/people/)

第一篇写 [Linus Torvalds](https://cuiiii.com/people/linus/)。一个学生的爱好项目怎么成了 Linux？十几年后，他为什么又花时间写了 Git？

展厅把两张不同时期的照片放在一起。点「查看故事」进入独立页面，向下滚动时，终端里的文字逐字出现，接着讲到 Linux 的授权选择。这里用 **GSAP 和 ScrollTrigger** 把动画进度和阅读位置联系起来，每一章有自己的触发区间。

### 建设进程 · 把更新记录排成一条山路

[![建设进程，薄雾山水间沿路排列的竖排更新标题](img/readme/time.webp)](https://cuiiii.com/site/time/)

从左边的「建站」走到最右边，就是这个博客到今天为止的变化。点沿途的日期能看详情，也可以用键盘左右键在节点间切换。

山路是一条 SVG 曲线。按横坐标等分，陡坡上的点就会隔得远。这里按**路径长度**分配位置，先用 `getTotalLength()` 量出全长，再用 `getPointAtLength()` 找到每个节点的坐标。

```js
const length = path.getTotalLength()
const t = (i + 0.5) / nodes.length
const point = path.getPointAtLength(t * length)
```

两端各留半个间距。往 YAML 里添一条记录，山路上的节点会重新排布，下面的「最近改了什么」也会跟着更新。

### 水墨首页 · 从首屏到页脚

- **落雪**用 Canvas 绘制。画布铺满窗口，鼠标可以穿过雪片点到下面的链接。右下角能关雪，浏览器用 `localStorage` 记住选择。
- **正文**用自托管的霞鹜文楷。字体按字符范围拆成 WOFF2 子集，浏览器根据文章里出现的字加载对应文件。
- **置顶轮播**在构建时单独挑出置顶文章，普通列表再做分页。「说说」有[自己的页面](https://cuiiii.com/shuoshuo/)，和长文分开读。
- **页脚**用 [SVG 画远山和飞燕](img/ink-mountains.svg)，友链头像从站点数据里取。换一位朋友的头像，友链页和页脚会一起更新。

## 建站技术

| 部分 | 实现 |
| --- | --- |
| 静态生成 | Hexo 8、Markdown、定制的 Butterfly 5.7.0 主题和 Pug 模板 |
| 页面数据 | YAML 管理作品、建设进程和友链。作品列表和 [HotO2 详情页](https://cuiiii.com/projects/hoto2/) 从同一条项目记录生成 |
| 站内切换 | PJAX 局部换页，建设进程在切换完成后重新绑定节点 |
| 评论与留言 | 文章评论用 Giscus，关联 GitHub Discussions。[留言板](https://cuiiii.com/comments/) 用 Twikoo，审核后公开 |
| 访问统计 | Vercount 显示页脚计数，51.LA 用于访问分析 |
| 发布 | EdgeOne Pages 构建[主站](https://cuiiii.com/)，GitHub Actions 将静态文件和这份 README 发布到 [GitHub Pages 镜像](https://cuiwenzhe1.github.io/) |

## 最近改了什么

- 2026-12-23　**在 GitHub 看博客更新**　打开博客的公开仓库，就能看到最近三篇文章和三次站点更新。
- 2026-12-13　**人物志与建设进程改版**　人物志展厅换成双照排版，建设进程用薄雾山水作背景，沿途的节点标题改为竖排。
- 2026-12-11　**关于本站与留言板**　新增水墨「关于本站」，留言板开放，作品集更新为 HotO2。

[沿山路看完整建设进程 →](https://cuiiii.com/site/time/)

---

感谢 [Jerry 的 Butterfly](https://github.com/jerryc127/hexo-theme-butterfly)、[霞鹜文楷](https://github.com/lxgw/LxgwWenKai)，以及 [jiangjiazhi](https://github.com/jiangjiazhi) 和 [Fomalhaut](https://github.com/fomalhaut1998/hexo-theme-fomalhaut) 公开的农历换算实现。

<div align="center">
<sub>© 2025–2026 Cui Wenzhe</sub>
</div>
