# 你好，我是 Re-Amplus

ReAmplus 的第一只主页喵～ 这里记录编程、日常和偶尔冒出的奇思妙想。

[访问主页](https://re-amplus.github.io/re-amplus/) · [全部文章](https://re-amplus.github.io/re-amplus/articles/) · [订阅更新](https://re-amplus.github.io/re-amplus/feed.xml)

## 写文章

1. 打开 [写作页](https://re-amplus.github.io/re-amplus/write/)，填写标题和正文。分类和封面可选。可以用 Markdown 排版并实时预览。
2. 点 **准备发布**，写作页会复制带日期和标题的完整文章，生成文件名。如果浏览器禁止复制，手动复制弹窗里的全部文字。
3. 点 **去 GitHub 粘贴**，登录有仓库写入权限的账号。在 `_posts` 目录核对文件名，把内容粘贴到编辑区，点 **Commit changes…** 提交到 `main`。
4. 在 [Actions](https://github.com/Re-Amplus/re-amplus/actions) 查看部署进度。发布后刷新主页即可看到新文章。

也可以点 **下载 .md**，把文件原样[上传到 _posts](https://github.com/Re-Amplus/re-amplus/upload/main/_posts) 并提交。想修改已发布的内容，打开 [文章目录](https://github.com/Re-Amplus/re-amplus/tree/main/_posts)，选择原文件，点铅笔编辑并提交。

写作页只在当前浏览器保留一份草稿，不跨设备同步。首次下载或准备发布时会按北京时间生成文件名和文章日期。写下一篇前点 **新建**。重要内容请下载备份。仓库是公开的，请勿提交私密草稿。

## 直接用 Markdown 写

在 `_posts` 里新建 `年-月-日-短名称.md`，例如 `2026-12-17-hello.md`。可复制下面的内容，保留开头和结尾的三条短横线。

```markdown
---
title: "我的第一篇文章"
topic: "随笔"
---

这里写第一段。默认会用第一段作为首页摘要。

## 小标题

继续写正文。
```

- 可在第二行横线之前添加 `description: "自定义摘要"` 和 `cover: /assets/art/window.webp`。封面也可填写外部图片的完整 HTTPS 地址。
- 自己的图片可以上传到 `assets/images/`，在正文中用 `![图片说明](/re-amplus/assets/images/photo.jpg)` 引用。
- 首页展示最近三篇。第一篇正式文章发布后，首页、归档和搜索会自动隐藏 [示例文章](_samples/)。示例保留独立链接，不进入订阅源。
- 修改 [站点配置](_config.yml) 可更换名称、简介和 GitHub 地址。[关于页](about.html) 可直接编辑。

站点使用 GitHub Pages 和 Jekyll 构建。字体、插画和写作页的 Markdown 预览脚本均在仓库内。Outfit 和 Kalam 的授权见 [fonts](assets/fonts/)，markdown-it 的授权见 [vendor](assets/vendor/)。
