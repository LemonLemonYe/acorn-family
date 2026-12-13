# 开发与打包

## 网页

源码入口是 `src/index.html`，由 `scripts/build.cjs` 按顺序嵌入 CSS、JavaScript 和 29 张 WebP 图片。开发时改动 `src/` 或 `assets/` 后重新构建。直接编辑 `dist/` 的内容会在下次构建时丢失。

```sh
npm ci
npm run build
npm test
```

测试默认启动本机 Chrome。若只安装 Playwright 的 Chromium，可执行以下命令。

```sh
npx playwright install chromium
ACORN_BROWSER=chromium npm test
```

测试先打开离线网页，检查关卡地图、彩蛋册与得分提示，再加载安卓适配后的本地资源并模拟原生接口。输入回放每秒 120 步，按位记录向右、持续跳跃、起跳和向左。修改关卡地形或速度后需重新验证回放。测试产生的榜单只存在于临时浏览器上下文。

## 关卡与原画

| 关卡 | 主场景 | 主要代码 |
| --- | --- | --- |
| 01 风车山谷 | bg.png | world.js、switches.js |
| 02 沉船寻宝 | wreckOutside.png、wreckHold.png、wreckVault.png | ocean.js |
| 03 云上竹海 | sky2.png | courses.js、switches.js |
| 04 流金沙海 | sky3.png | courses.js、treasures.js |
| 05 元宵灯夜 | sky4.png | courses.js、switches.js |
| 06 初雪山谷 | sky5.png | courses.js、treasures.js |
| 07 蓝冰海湾 | sky6.png | world.js、switches.js |
| 08 九霄仙境 | sky7.png | extras.js、courses.js、switches.js |

主场景在 `assets/scenes/`，可选服装在 `assets/characters/`，动作和道具图集在 `assets/sprites/`。更换图集时需保留透明通道和角色顺序。构建器按照连通区域定位精灵，并缓存压缩结果到 `.cache/`。更换图片时若保留了旧时间戳，可移走此目录后重新构建。

## 安卓本地开发

已采用 macOS、Bash、JDK 21、Android SDK Platform 35 和 Build Tools 35.0.0 验证。构建使用 Android SDK 命令行工具和 zip，无需 Gradle。请先让 `JAVA_HOME` 指向 JDK，`ANDROID_HOME` 指向本机 SDK 根目录。若未设置 `ANDROID_HOME`，脚本也会读取 `ANDROID_SDK_ROOT`。

```sh
npm run android
```

开发包是 `dist/acorn-family-dev.apk`，包名为 `studio.acorn.cloudjourney.dev`。首次构建在已忽略的 `android/build/` 生成开发密钥，用于后续覆盖开发包。开发包与正式包可以共存，两者存档独立。已配置 adb 时可运行以下命令。

```sh
adb install -r dist/acorn-family-dev.apk
```

## 正式包

正式包使用 `studio.acorn.cloudjourney`。要延续已有安装的升级链，需在仓库外保管原签名文件与密码，并单独进行安全备份。GitHub 仓库和版本附件均不含这些文件。

发布时通过本机环境提供以下三项，再执行 `npm run android`。不要把真实值写入版本库或打包日志。

| 环境变量 | 值 |
| --- | --- |
| `ACORN_KEYSTORE` | 原签名密钥库的绝对路径 |
| `ACORN_PASSWORD_FILE` | 本地口令文件的绝对路径，首行是口令 |
| `ACORN_KEY_ALIAS` | 密钥条目名称 |

脚本生成 `dist/acorn-family.apk` 并检查签名和对齐。三项变量全部未设置时只构建开发包。仅设置一部分时会报错。发布新版本前，递增 `android/AndroidManifest.xml` 中的 versionCode，更新 versionName、package.json 和锁文件中的版本号。

## 发布前核对

1. 在干净检出目录运行 `npm ci` 和 `npm test`。
2. 从竖屏桌面冷启动，检查横屏、圆形图标、彩蛋册滚动、返回手势、按键设置和合影导出。
3. 用已安装的上版正式包验证覆盖升级，检查原有本地记录是否保留。
4. 把正式包和离线网页作为 GitHub Release 附件上传并附 SHA-256 校验文件。开发包和本地密钥不进入版本库。
