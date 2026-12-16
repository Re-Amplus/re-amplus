# 你好，我是 Re-Amplus

ReAmplus 的第一只主页喵～ 这里记录编程、日常和偶尔冒出的奇思妙想。

[访问主页](https://re-amplus.github.io/re-amplus/) · [全部文章](https://re-amplus.github.io/re-amplus/articles/) · [订阅更新](https://re-amplus.github.io/re-amplus/feed.xml)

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
