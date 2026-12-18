# MakerLog

![MakerLog 互動式個人作品集](.github/media/project-cover.png)

**2026 多媒體網頁設計期末實作 · 賽道 B**

MakerLog 收錄 8 件網頁、遊戲與硬體作品。訪客可以透過分類與關鍵字找到作品，查看案例、開發紀錄，以及下載 PDF 作品履歷。

[線上 Demo](https://mixcyanx.github.io/makerlog/) · [設計規範](https://mixcyanx.github.io/makerlog/design.html) · [LIVORO 案例](https://mixcyanx.github.io/makerlog/projects/unity-rehab.html)

## 功能與使用流程

- 首頁播放 LIVORO 示範錄影，點擊畫面可切換播放狀態。
- 焦點作品可切換預覽，作品展間可同時依分類和關鍵字查找。
- 個別作品連至案例或公開展示頁，並提供開發時間軸與履歷 PDF。
- 桌機、平板與手機採用三欄、兩欄、一欄的響應式展間。
- LIVORO 遊戲檔案目前非公開，本站提供示範錄影與案例說明。

## 系統拓撲

```mermaid
flowchart TD
    DEV["本機開發與驗證"] -->|git push| REPO["GitHub · main 分支"]
    REPO -->|Pages 建置與發布| HOST["GitHub Pages · HTTPS"]
    HOST -->|HTML / CSS / JavaScript| BROWSER["桌機與手機瀏覽器"]
    HOST -->|projects.json| BROWSER
    HOST -->|WebP / MP4 / PDF| BROWSER
    BROWSER -->|點擊外部展示連結| EXT["其他公開作品網站"]
```

本站為靜態前端架構，無需伺服器程式或資料庫。原生 JavaScript 在瀏覽器讀取同源 JSON，建立作品卡片並處理搜尋、分類、焦點切換與影片互動。

## 專案結構

| 路徑 | 用途 |
| --- | --- |
| `index.html` | 首頁、焦點作品、展間、時間軸、履歷入口 |
| `style.css` | CSS Grid、媒體查詢、OKLCH 色票、流體字級、動效 |
| `site.js` | 原生互動、作品資料載入與影片播放控制 |
| `projects.json` | 作品資訊、分類、標籤及資源路徑 |
| `design.html` | 色票、字階與五種按鈕狀態 |
| `projects/unity-rehab.html` | LIVORO 案例 |
| `assets/` | Logo、WebP 預覽、MP4 示範與 PDF 履歷 |
| `.nojekyll` | GitHub Pages 靜態網站發布設定 |

## 本機開發與測試

需要 Git、Python 3 及現代瀏覽器。無須安裝前端套件。

```bash
git clone https://github.com/Mixcyanx/makerlog.git
cd makerlog
python -m http.server 8000
```

瀏覽 [http://localhost:8000/](http://localhost:8000/)。Windows 如安裝 Python Launcher，可用 `py -m http.server 8000`。

## GitHub Pages 部署流程

1. 在本機使用 HTTP 伺服器檢查首頁、作品篩選、案例及履歷下載。
2. 將修改提交並推至 GitHub 的 `main` 分支。

```bash
git status
git add README.md index.html style.css site.js projects.json
git commit -m "Update MakerLog portfolio and documentation"
git push origin main
```

若同時修改資產或其他頁面，提交前將對應檔案加入暫存區。

3. GitHub 儲存庫 Settings → Pages → Build and deployment 選擇 Deploy from a branch，來源設為 `main`、`/(root)`。本專案已使用此設定。
4. 在 Actions 查看 Pages build and deployment 是否完成，再開啟公開網址。應使用 HTTPS 並保留專案路徑 `/makerlog/`。

## 響應式、動態與無障礙

| 檢查項目 | 實作 |
| --- | --- |
| 1440px / 390px | CSS Grid、媒體查詢、收合式手機選單 |
| OKLCH 與流體字級 | 共用 CSS 色票、clamp()、容器查詢單位 |
| 元件狀態 | Default、Hover、Active、Focus、Disabled，設計規範頁展示 |
| 原生動態 | CSS 動畫、IntersectionObserver、影片靜音循環及點擊控制 |
| 鍵盤與動態偏好 | 焦點外框、具名控制項、aria-pressed、prefers-reduced-motion |
| 效能 | 懶載入圖片、WebP、約 2.4 MB H.264 Fast Start MP4 |
| SEO 基礎 | 語意化 HTML、頁面標題、描述、替代文字及獨立案例頁 |

無障礙以 WCAG 2.2 AA 為設計參考。上述為已實作的項目，完整合規性仍需進一步逐項審核。使用 AI 協助版面規劃、程式除錯和測試，並以瀏覽器實際操作驗證成果。

## 常見排錯 FAQ

| 問題 | 可能原因與處理 |
| --- | --- |
| 本機只顯示作品連結清單 | 直接開啟 file:// 時，瀏覽器可能阻擋 JSON fetch。請使用本機 HTTP 伺服器或公開網址。 |
| 推送更新後網站仍為舊版 | 查看 Actions 是否完成，使用 Ctrl+F5 重新載入，確認 main 分支內容。 |
| 圖片或頁面 404 | 檢查 GitHub 路徑大小寫以及相對路徑是否保留 /makerlog/。 |
| 影片未自動播放 | 確認瀏覽器允許靜音播放及系統減少動態偏好，點擊影片畫面即可播放。 |
| 搜尋沒有結果 | 確認目前分類，清除關鍵字或切回全部。 |
| Pages 部署失敗 | 開啟 Actions 日誌，確認來源為 main 根目錄、index.html 存在且推送成功。 |

## 期末查驗

- [公開網站](https://mixcyanx.github.io/makerlog/)
- [README 與原始碼](https://github.com/Mixcyanx/makerlog)
- [Pages 部署紀錄](https://github.com/Mixcyanx/makerlog/actions)
