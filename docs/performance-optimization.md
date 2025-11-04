# パフォーマンス最適化ガイド

このシステムのパフォーマンス最適化について説明します。

## 最適化の概要

### キャッシュ戦略

#### HTMLファイル
- **キャッシュ**: しない（常に最新版を取得）
- **理由**: 更新内容がすぐに反映されるようにするため

#### CSS、JavaScriptファイル
- **キャッシュ**: 1週間
- **理由**: 更新頻度が低いため、キャッシュして読み込み速度を向上

#### 画像ファイル
- **キャッシュ**: 1ヶ月
- **理由**: 画像は更新頻度が低いため、長期間キャッシュ

#### データファイル（GeoJSON）
- **キャッシュ**: 1週間
- **理由**: 基準点データは更新頻度が低いため、キャッシュして読み込み速度を向上

### 圧縮

- **GZIP圧縮**: 有効化（可能な場合）
- **対象**: HTML、CSS、JavaScript、JSONファイル
- **効果**: ファイルサイズを大幅に削減（約70%削減）

## ホスティング環境別の設定

### Netlify

`netlify.toml` ファイルが自動的に使用されます。

**デプロイ方法**:
1. Netlifyアカウントにログイン
2. リポジトリを接続
3. ビルド設定は不要（静的サイト）
4. 公開ディレクトリ: `.`（ルート）

### Vercel

`vercel.json` ファイルが自動的に使用されます。

**デプロイ方法**:
1. Vercelアカウントにログイン
2. プロジェクトをインポート
3. 設定は自動検出

### Cloudflare Pages

`_headers` ファイルが自動的に使用されます。

**デプロイ方法**:
1. Cloudflareアカウントにログイン
2. Pagesを選択
3. プロジェクトを接続

### Apacheサーバー

`.htaccess` ファイルが使用されます。

**注意**: `.htaccess` が有効になっている必要があります。

## CDNの活用

### 外部ライブラリ

以下のライブラリはCDNから読み込んでいます：

- **Leaflet**: `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js`
- **turf.js**: `https://unpkg.com/@turf/turf@6.5.0/turf.min.js`
- **jsPDF**: `https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js`
- **html2canvas**: `https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js`

**メリット**:
- キャッシュの可能性が高い（他のサイトでも使用されているため）
- サーバー負荷を削減
- 読み込み速度の向上

## データ読み込みの最適化

### 都道府県別の分割

基準点データを都道府県別に分割することで：

- **必要なデータのみ読み込む**: 1都道府県分のみ読み込む
- **ファイルサイズの削減**: 小さいファイルを読み込む
- **読み込み速度の向上**: 読み込み時間の短縮

### キャッシュ機能

一度読み込んだデータはブラウザのメモリにキャッシュ：

```javascript
const dataCache = {};
// 同じ都道府県のデータは再読み込み不要
```

## ブラウザキャッシュの確認

### Chrome DevTools

1. F12キーで開発者ツールを開く
2. Networkタブを選択
3. ページを再読み込み
4. キャッシュの状態を確認（"from disk cache"など）

### キャッシュのクリア

開発中はブラウザのキャッシュをクリアする必要がある場合があります：

- **Windows**: Ctrl + Shift + Delete
- **Mac**: Cmd + Shift + Delete

## パフォーマンスの測定

### 推奨ツール

- **Google PageSpeed Insights**: https://pagespeed.web.dev/
- **Lighthouse** (Chrome DevTools)
- **WebPageTest**: https://www.webpagetest.org/

### 目標値

- **First Contentful Paint (FCP)**: 1.8秒以下
- **Largest Contentful Paint (LCP)**: 2.5秒以下
- **Total Blocking Time (TBT)**: 200ms以下
- **Cumulative Layout Shift (CLS)**: 0.1以下

## トラブルシューティング

### キャッシュが効かない場合

1. サーバーの設定を確認（.htaccess、netlify.tomlなど）
2. ブラウザのキャッシュをクリア
3. 開発者ツールでヘッダーを確認

### 圧縮が効かない場合

1. サーバーの設定を確認（mod_deflateなど）
2. ファイルタイプが正しく設定されているか確認

## 参考情報

- [MDN: HTTP キャッシュ](https://developer.mozilla.org/ja/docs/Web/HTTP/Caching)
- [Web.dev: キャッシュ戦略](https://web.dev/i18n/ja/http-cache/)

