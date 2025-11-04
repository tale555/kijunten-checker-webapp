# デプロイ準備完了

最終更新: 2025-11-02

## ✅ デプロイ準備状況

### 実装完了機能
- ✅ 住所検索機能（直接入力、選択入力、座標入力）
- ✅ 基準点データ読み込み機能
- ✅ 近傍判定機能（50m/100m）
- ✅ 地図表示機能（マーカー、ドラッグ、ダブルクリック）
- ✅ 印刷機能
- ✅ エラーメッセージ改善
- ✅ 検索履歴機能
- ✅ URL共有機能
- ✅ 逆ジオコーディング機能
- ✅ 外部サイトリンク機能

### 設定ファイル
- ✅ `netlify.toml` - Netlify用設定
- ✅ `vercel.json` - Vercel用設定
- ✅ `_headers` - Cloudflare Pages用設定

### ドキュメント
- ✅ `README.md` - 基本説明
- ✅ `docs/deployment-guide.md` - デプロイガイド
- ✅ `docs/pre-deployment-checklist.md` - デプロイ前チェックリスト
- ✅ `docs/test-checklist-updated.md` - テストチェックリスト
- ✅ `docs/test-execution-guide.md` - テスト実行ガイド

---

## 🚀 デプロイ手順（クイックスタート）

### Netlifyでのデプロイ（推奨）

1. **GitHubにリポジトリをプッシュ**
   ```bash
   git add .
   git commit -m "デプロイ準備完了"
   git push origin main
   ```

2. **Netlifyでサイトを作成**
   - [Netlify](https://www.netlify.com/) にアクセス
   - 「Add new site」→「Import an existing project」
   - GitHubリポジトリを選択
   - ビルド設定：
     - Build command: （空欄）
     - Publish directory: `.` または `kijunten_checker_webapp`
   - 「Deploy site」をクリック

3. **デプロイ完了を確認**
   - デプロイが完了するまで待つ（数分）
   - 生成されたURLにアクセスして動作確認

### Vercelでのデプロイ

1. **GitHubにリポジトリをプッシュ**
   （Netlifyと同じ）

2. **Vercelでプロジェクトを作成**
   - [Vercel](https://vercel.com/) にアクセス
   - 「Add New...」→「Project」
   - GitHubリポジトリを選択
   - プロジェクト設定：
     - Framework Preset: Other
     - Root Directory: `./kijunten_checker_webapp`（必要に応じて）
     - Build Command: （空欄）
     - Output Directory: `.`
   - 「Deploy」をクリック

3. **デプロイ完了を確認**
   （Netlifyと同じ）

### Cloudflare Pagesでのデプロイ

1. **GitHubにリポジトリをプッシュ**
   （Netlifyと同じ）

2. **Cloudflare Pagesでプロジェクトを作成**
   - [Cloudflare](https://www.cloudflare.com/) にアクセス
   - 「Pages」→「Create a project」
   - 「Connect to Git」を選択
   - リポジトリを選択
   - ビルド設定：
     - Framework preset: None
     - Build command: （空欄）
     - Build output directory: `.` または `kijunten_checker_webapp`
   - 「Save and Deploy」をクリック

3. **デプロイ完了を確認**
   （Netlifyと同じ）

---

## 📋 デプロイ前の最終確認

デプロイ前に `docs/pre-deployment-checklist.md` を確認してください。

### 必須確認項目
- [ ] すべてのファイルが存在する
- [ ] ローカルで動作確認済み
- [ ] エラーが発生しない
- [ ] 設定ファイルが正しい

---

## 🔍 デプロイ後の確認

デプロイ後、以下を確認してください：

1. **サイトの表示**
   - ページが正常に表示される
   - すべてのリソースが読み込まれる

2. **基本機能**
   - 住所検索が動作する
   - 地図が表示される
   - 基準点データが読み込まれる

3. **新機能**
   - 検索履歴機能が動作する
   - URL共有機能が動作する
   - 座標入力機能が動作する
   - マーカー操作が動作する

4. **パフォーマンス**
   - 読み込み速度が許容範囲内
   - API呼び出しが正常に動作する

---

## 🆘 トラブルシューティング

### よくある問題

1. **404エラー**
   - リダイレクトルールを確認
   - `index.html` のパスを確認

2. **リソースが読み込まれない**
   - ファイルパスを確認
   - 相対パスが正しいか確認

3. **機能が動作しない**
   - ブラウザのコンソールでエラーを確認
   - APIエンドポイントを確認

詳細は `docs/deployment-guide.md` の「トラブルシューティング」セクションを参照してください。

---

## 📚 参考ドキュメント

- `docs/deployment-guide.md` - 詳細なデプロイガイド
- `docs/pre-deployment-checklist.md` - デプロイ前チェックリスト
- `docs/test-checklist-updated.md` - テストチェックリスト
- `README.md` - 基本説明

---

最終更新: 2025-11-02

