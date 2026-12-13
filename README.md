<div align="center">
  <img src="docs/images/icon.png" width="108" alt="小栗追金币">
  <h1>橡果一家 · 云游八境</h1>
  <p>选栗爸、小栗或栗妈，穿过沉船、雪桥和云上的仙境，找齐十个隐藏彩蛋。</p>
  <p><a href="https://github.com/LemonLemonYe/acorn-family/releases/tag/v1.2.1">下载安卓安装包、离线网页版与游戏实录</a> · <a href="docs/development.md">开发与打包</a></p>
</div>

![八关地图](docs/images/map.png)

## 直接玩

从 [Releases](https://github.com/LemonLemonYe/acorn-family/releases) 下载。私有仓库需要先登录有访问权限的 GitHub 账号。

| 文件 | 用法 |
| --- | --- |
| `acorn-family-1.2.1.apk` | Android 8.0 及以上，横屏运行。使用原签名，可覆盖更新 1.2.0。 |
| `acorn-family-1.2.1.html` | 下载到电脑，用 Chrome 或 Edge 直接打开。图片和游戏逻辑都在文件里。 |
| `acorn-family-1.2.1-gameplay.zip` | 6 段横屏 MP4，包含换装、山谷、雪桥、莲花、机关和沉船。 |
| `SHA256SUMS.txt` | 校验上述三个文件。 |

## 怎么玩

- **手机**　左侧摇杆移动，轻推慢走，同向推满 1 秒自动加速。松手、轻推或转向结束加速。右侧跳跃，水下按住上浮、松手下潜。可在地图和暂停页调整按键大小与透明度。
- **键盘**　方向键左右或 A、D 移动，空格、方向键上或 W 跳跃或上浮。Esc 或 P 暂停，M 切换声音。
- **换装**　水手服、星月装、粉色古装和橘色古装均可给一家三口穿。
- **计分**　金币每枚 10 分，彩蛋每个 500 分，同一局的同一彩蛋只计一次。
- **上榜**　从第一关开始连续挑战，通关八关或耗尽爱心时结算。每关三颗心，同一昵称只保留最佳成绩。选关练习和中途退出不上榜。

本机 Top 10、服装、按键偏好和收集进度保存在当前应用或浏览器的本地存储中。不同设备之间不共享。更换浏览器、移动 HTML 文件、清除应用数据或卸载可能导致旧记录不可见。

<details>
<summary>查看沉船操作与彩蛋册（含彩蛋名称）</summary>

![沉船操作](docs/images/shipwreck.png)
![彩蛋册](docs/images/album.png)

</details>

## 从源码构建

使用 Node.js 22.12+ 和 npm，在仓库根目录执行以下命令。

```sh
npm ci
npm run build
```

打开生成的 `dist/index.html` 即可开始。安装桌面版 Chrome 后可运行 `npm test`，重放八关并验证计分、冲刺和榜单。配置 Android SDK 后运行 `npm run android` 即可生成独立安装的开发包。详细步骤见[开发说明](docs/development.md)。

| 目录 | 内容 |
| --- | --- |
| [src](src) | HTML 模板、界面样式、动作物理、关卡、机关、彩蛋和本地排行榜 |
| [assets](assets) | 角色设定、场景、动作精灵与图标原画 |
| [scripts](scripts) | 精灵定位、WebP 压缩、单文件网页构建 |
| [android](android) | Android WebView 容器、返回手势、合影导出、图标和签名脚本 |
| [tests](tests) | Playwright 冒烟测试和八关输入回放 |
| [docs/art](docs/art) | 美术制作提示词，供后续调整画风时参考 |
