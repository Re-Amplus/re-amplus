# 你好，我是 Re-Amplus

ReAmplus 的第一只主页喵～ 这里记录编程、日常和偶尔冒出的奇思妙想。

[访问主页](https://re-amplus.github.io/re-amplus/) · [全部文章](https://re-amplus.github.io/re-amplus/articles/) · [我的书架](https://re-amplus.github.io/re-amplus/shelf/) · [订阅更新](https://re-amplus.github.io/re-amplus/feed.xml)

## 阅读

- 按 `/` 搜索标题、分类或正文。也可以在文章列表选一个分类，再点「随机一篇」。
- 点文章上的书签即可收藏。从书架的「最近阅读」打开未读完的文章，可以回到上次阅读的位置。清空阅读记录会保留收藏。
- 文章工具栏可以打开目录、调整字号和行距、复制链接。代码块有独立的复制按钮。
- 点击耳机图标打开「云海电台」，可选海浪、细雨或风铃。声音在浏览器中生成，收起面板会继续播放，离开页面后停止。

书架和阅读偏好保存在当前浏览器，不会同步到账号。共用设备时，退出账号后这些记录仍在。

## 账号

[登录或注册](https://re-amplus.github.io/re-amplus/login/) 后可以查看账号和修改密码。新账号默认为读者。用户名使用 3–24 位英文字母、数字或下划线，不区分大小写。本站不收集真实邮箱，暂不支持邮箱找回密码。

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

站点使用 GitHub Pages、Jekyll 和 Supabase Auth。Outfit 和 Kalam 的授权见 [fonts](assets/fonts/)，markdown-it 和 supabase-js 2.120.1 的授权见 [vendor](assets/vendor/)。
