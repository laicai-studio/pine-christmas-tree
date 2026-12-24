# 松林初雪 · Pine Christmas Tree 🎄

一棵会下雪、放烟花的音乐圣诞树。<br>
A musical Christmas tree with falling snow and fireworks.

**[在线体验 Live Demo](https://diplay.ink/christmas/free)** · [使用许可 License](./LICENSE)

<img src="./assets/pine-poster.jpg" width="270" alt="松绿色圣诞树、金色灯带与夜空中的烟花">

## 🎁 更多圣诞跨年特效

整理了 22 款圣诞树、浪漫烟花、跨年倒计时等网页特效，包含有声视频、在线体验、GitHub 源码链接和新手教程。

**[免费领取特效合集 ↗](https://pan.quark.cn/s/9d5629eed196)**

## 打开网页

在仓库首页选择 **Code → Download ZIP**，解压后双击 `index.html` 即可观看。保留同目录下的脚本、样式和 `assets` 文件夹。页面无需安装依赖，离线也能播放。访问外部链接需要联网。

如果没有声音，点金色喇叭按钮就能听到《铃儿响叮当》。空间足够时，按钮也会显示「开启声音」。播放栏会自动收起，右上角保留「去定制」。轻点画面可以显示或隐藏操作。开启减少动态效果或省流量模式后，点播放开始欣赏。

## 修改跳转地址

打开 [config.js](./config.js)，在单引号内填写完整的 HTTPS 网址。保存后刷新网页即可生效。

| 配置项      | 入口               | 默认去向                                             |
| ----------- | ------------------ | ---------------------------------------------------- |
| `customize` | 右上角「去定制」   | 平安喜乐的圣诞树兑换页，可从「没有兑换码？」联系定制 |
| `sample`    | 底部「看定制样片」 | 薰衣草紫定制样片                                     |

将任一地址改为 `''` 可以隐藏对应入口。只有主动点击才会在当前窗口打开链接。下方的原作者署名和项目链接独立于这两个入口。

## 使用许可 · License

可免费使用、修改和商用。发布原作或修改版时，须保留署名和原项目链接，如 [来财 · 松林初雪](https://github.com/laicai-studio/pine-christmas-tree)。分发源码或其主要部分时须附上 [LICENSE](./LICENSE)。

Free to use and modify, even for commercial projects. When sharing any version, credit 来财 (Laicai) and link to the [original project](https://github.com/laicai-studio/pine-christmas-tree). Include the [LICENSE](./LICENSE) when distributing all or a substantial part of the source code.

## 网页与素材

- `index.html` 和 `style.css` 定义页面与横竖屏布局。
- `player.js` 处理视频播放、静音、重播、循环、全屏及跟随播放进度的 Canvas 飘雪。
- `assets/` 包含松绿免费款的封面和 12 秒有声视频。圣诞树、烟花和画面中的英文祝福已经合成在视频里。页面不包含定制生成器。

所有页面资源都使用相对路径。可将本目录作为静态站点根目录，也可放在 GitHub Pages 项目子路径下。

## 声音来源

《铃儿响叮当》器乐改编使用 [Versilian Community Sample Library](https://github.com/sgossner/VCSL) 的乐器采样。烟花声使用 [Rudmer_Rotteveel](https://freesound.org/people/Rudmer_Rotteveel/sounds/336008/)、[johnnyguitar01](https://freesound.org/people/johnnyguitar01/sounds/422079/) 和 [Heigh-hoo](https://freesound.org/people/Heigh-hoo/sounds/21410/) 的录音。
