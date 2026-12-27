# CineArm 官网 · cinearm.top

[![在线访问](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E8%AE%BF%E9%97%AE-cinearm.top-00a9a6)](https://cinearm.top)
[![English](https://img.shields.io/badge/lang-English-4fd1cf)](https://cinearm.top/en/)
[![Pages](https://img.shields.io/github/deployments/Kikuku10/CineArm-Site/github-pages?label=GitHub%20Pages&logo=github)](https://cinearm.top)
[![Last commit](https://img.shields.io/github/last-commit/Kikuku10/CineArm-Site)](https://github.com/Kikuku10/CineArm-Site/commits/main)
[![Repo size](https://img.shields.io/github/repo-size/Kikuku10/CineArm-Site)](https://github.com/Kikuku10/CineArm-Site)
[![Built with](https://img.shields.io/badge/built%20with-HTML%20%2B%20CSS-blue)](#)

> CineArm 下载、软件教程、机型参数和选购记录。

**[在线访问 → cinearm.top](https://cinearm.top)** ｜ [English](https://cinearm.top/en/)

![首页](assets/img/readme-home.jpg)

---

## 这个仓库是什么

静态站点（HTML、CSS 和原生 JavaScript），部署在 GitHub Pages，绑定自定义域名 `cinearm.top`。
**没有构建步骤** —— 改完直接推 `main`，大约一分钟自动发布。

## 页面

| 路径 | 内容 |
| --- | --- |
| `index.html` | 首页含工作台预览、宣传片、运镜示例、机型、授权与下载 |
| `download.html` | CineArm 安装包、系统要求、越疆 V3 / V4 软件入口 |
| `features.html` | 使用指南，含 20 篇教程和关键词搜索 |
| `docs/*.html` | 功能详解：工作台、时间线、路径、速度、跟焦、输出轨道… |
| `robots.html` | 支持机型与系列参数对照 |
| `devices.html` | 支持的设备：跟焦马达、索尼相机控制 |
| `basics.html` | 入门科普：机械臂由什么组成、控制柜、示教器、防抖算法 |
| `guide.html` | 选购指南、验机清单和购买记录 |
| `plans.html` | 价格：免费版与 ¥999 完整版对比 |
| `thanks.html` | 鸣谢名单与支持方式 |
| `sitemap.html` | 全站目录 |
| `faq.html` | 常见问题（一条一句答案） |
| `disclaimer.html` | 免责声明 |
| `shortcuts.html` | 快捷键速查卡（A4 打印） |
| `en/` | 全部页面的英文镜像 |
| `share-poster.html` | 「一图流」海报的源页面 |

## 本地预览

```sh
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000
```

## 目录结构

```
.
├── assets/
│   ├── site.css          # 全站样式（单文件）
│   ├── layout.js         # 导航、目录、关键词搜索与截图预览
│   ├── home.js           # 截图切换与视频播放
│   ├── demo/             # 首页宣传片（默认静音循环）与运镜短片
│   └── img/              # editor/ 下为中英文功能截图，另含分享图和海报
├── docs/                 # 功能详解（中文 20 篇）
├── en/                   # 英文镜像（同样 20 篇 + 顶层页面）
├── app-icon.svg          # 站点图标
├── CNAME                 # cinearm.top
└── .nojekyll
```

## 维护约定

- **改样式**：`assets/site.css`，然后把全站 `site.css?v=N` 统一加一，避免浏览器用旧缓存。
- 下载统一指向 `download.html`，越疆软件用 `download.html#dobot`。保留首页旧书签跳转及 `docs/` 目录入口。更新教程时同步检查目录的搜索词。
- **功能详解页**与中英文目录同步生成。旧版 `build_v2.py` 仍含 v0.1.49 文案，不可直接覆盖现有页面。
- 主导航共 7 个栏目。全站目录收录每个页面，软件教程的标题与侧栏、前后页链接及目录保持一致。修改时同步中英文。
- **新增页面**：记得同时补 `en/` 镜像与 `hreflang`。

## 相关仓库

- [CineArm-Releases](https://github.com/Kikuku10/CineArm-Releases) —— 安装包与版本记录

## 说明

本站为个人项目，非公司官网。内容为个人经验分享，价格随行情变化，不构成购买建议。
详见 [免责声明](https://cinearm.top/disclaimer.html)。


---

## English

A personal site about shooting with a collaborative robot arm — not a company page.

**Live: [cinearm.top](https://cinearm.top)** · [English edition](https://cinearm.top/en/)

| Page | What it covers |
| --- | --- |
| `index.html` | Workspace previews, film, shots, supported arms and downloads |
| `download.html` | CineArm releases, installation and Dobot controller software |
| `features.html` | Searchable user guide with 20 tutorials |
| `docs/*.html` | Deep dives: workspace, timeline, paths, speed, focus, output tracks… |
| `robots.html` | Supported Dobot models and series comparison |
| `devices.html` | Supported focus motors and Sony camera control |
| `basics.html` | How an arm works: cabinet types, teach pendants, what “shake suppression” really means |
| `guide.html` | Used-arm buying guide: inspection, price bands, real mistakes |
| `plans.html` | Pricing: free tier vs 999 CNY full version |
| `thanks.html` | Acknowledgements and how to support |
| `sitemap.html` | Site map: find a page by what you want to do |
| `faq.html` | Short answers to the questions people ask most |
| `en/` | Full English mirror of every page |

### Stack

HTML, CSS and vanilla JavaScript, served by GitHub Pages with a custom domain.
No build step — push to `main` and the site updates in about a minute.

```sh
python3 -m http.server 8000   # local preview
```

### Editing notes

- Styles live in `assets/site.css`. After editing, bump `site.css?v=N` across all pages to bust the cache.
- Keep both feature indexes and their articles in sync. The legacy external generator contains outdated v0.1.49 copy.
- The main navigation has seven sections. Keep both site maps, tutorial titles and navigation links in sync.

### Disclaimer

Personal project, not a company website. Content is personal experience; prices move and nothing here is buying advice.
See the [disclaimer](https://cinearm.top/disclaimer.html).
