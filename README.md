# 護眼綠 greenbackfont

在手機上用柔和的護眼綠底、放大的米白字閱讀文章。

**使用說明（Android／iPhone）：** https://khcheng77.github.io/greenbackfont/bookmarklet/install.html

- **閱讀頁**（`index.html`）：貼上文字，用大字顯示。也是 PWA：可安裝到主畫面、離線可用。Android 安裝後在 LINE 等 App 按「分享」選「護眼綠」；iPhone 用「捷徑」把文字送進來（`#t=`，長文章也可以）。
- **一鍵書籤**（`bookmarklet/install.html`）：Android Chrome 書籤。
  - 「護眼綠」：一般網站，整頁換成綠底大白字，可調字級。
  - 「護眼FB」：Facebook／Instagram／Threads，點選貼文後用全螢幕閱讀畫面顯示。

## 修改書籤

```sh
cd bookmarklet
npx terser gbf.js -c passes=2,unsafe=true -m -o gbf.min.js
npx terser gbfr.js -c passes=2,unsafe=true -m -o gbfr.min.js
node build.js   # 產生 install.html
```
