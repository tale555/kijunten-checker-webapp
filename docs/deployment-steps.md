# デプロイ手順（ステップバイステップ）

最終更新: 2025-11-02

## 🚀 デプロイ手順

### ステップ1: デプロイ前の準備

1. **デプロイ前チェックリストを確認**
   - `docs/pre-deployment-checklist.md` を参照
   - すべての項目にチェックを入れる

2. **ローカルでの動作確認**
   - ローカルサーバーで動作確認
   - すべての機能が正常に動作することを確認

3. **Gitリポジトリの確認**
   - すべての変更がコミットされている
   - 不要なファイルがコミットされていない（`.gitignore`を確認）

---

### ステップ2: GitHubにプッシュ（GitHub使用時）

1. **変更をコミット**
   ```bash
   git add .
   git commit -m "デプロイ準備完了"
   ```

2. **GitHubにプッシュ**
   ```bash
   git push origin main
   ```

---

### ステップ3: デプロイサービスの選択

以下のいずれかを選択してください：

#### オプションA: Netlify（推奨）

1. **Netlifyにアクセス**
   - [https://www.netlify.com/](https://www.netlify.com/)
   - アカウントを作成（GitHub、GitLab、Bitbucket、またはEmail）

2. **サイトを作成**
   - 「Add new site」→「Import an existing project」
   - GitHubリポジトリを選択
   - ビルド設定：
     - Build command: （空欄）
     - Publish directory: `.` または `kijunten_checker_webapp`
   - 「Deploy site」をクリック

3. **デプロイ完了を待つ**
   - 数分でデプロイが完了
   - 生成されたURLを確認

#### オプションB: Vercel

1. **Vercelにアクセス**
   - [https://vercel.com/](https://vercel.com/)
   - アカウントを作成（GitHub推奨）

2. **プロジェクトを作成**
   - 「Add New...」→「Project」
   - GitHubリポジトリを選択
   - プロジェクト設定：
     - Framework Preset: Other
     - Root Directory: `./kijunten_checker_webapp`（必要に応じて）
     - Build Command: （空欄）
     - Output Directory: `.`
   - 「Deploy」をクリック

3. **デプロイ完了を待つ**
   （Netlifyと同じ）

#### オプションC: Cloudflare Pages

1. **Cloudflareにアクセス**
   - [https://www.cloudflare.com/](https://www.cloudflare.com/)
   - アカウントを作成（無料プランでOK）

2. **Pagesプロジェクトを作成**
   - 「Pages」→「Create a project」
   - 「Connect to Git」を選択
   - リポジトリを選択
   - ビルド設定：
     - Framework preset: None
     - Build command: （空欄）
     - Build output directory: `.` または `kijunten_checker_webapp`
   - 「Save and Deploy」をクリック

3. **デプロイ完了を待つ**
   （Netlifyと同じ）

---

### ステップ4: デプロイ後の確認

1. **サイトの表示確認**
   - 生成されたURLにアクセス
   - ページが正常に表示されることを確認

2. **機能の確認**
   - 住所検索が動作するか
   - 地図が表示されるか
   - 基準点データが読み込まれるか
   - 検索履歴機能が動作するか
   - URL共有機能が動作するか
   - 座標入力機能が動作するか

3. **パフォーマンスの確認**
   - ページの読み込み速度を確認
   - API呼び出しが正常に動作するか

4. **ブラウザのコンソールでエラーを確認**
   - F12キーで開発者ツールを開く
   - 「Console」タブでエラーがないか確認

---

### ステップ5: カスタムドメインの設定（オプション）

1. **Netlifyの場合**
   - サイトの「Domain settings」をクリック
   - 「Add custom domain」をクリック
   - ドメイン名を入力

2. **Vercelの場合**
   - プロジェクトの「Settings」→「Domains」をクリック
   - ドメイン名を追加

3. **Cloudflare Pagesの場合**
   - プロジェクトの「Custom domains」をクリック
   - ドメイン名を追加

---

## 📋 デプロイ確認項目

### 必須確認項目

- [ ] サイトが正常に表示される
- [ ] すべてのリソース（CSS、JavaScript）が読み込まれる
- [ ] エラーが発生しない（ブラウザのコンソールで確認）
- [ ] 住所検索が動作する
- [ ] 地図が表示される
- [ ] 基準点データが読み込まれる

### 推奨確認項目

- [ ] 検索履歴機能が動作する
- [ ] URL共有機能が動作する
- [ ] 座標入力機能が動作する
- [ ] マーカー操作が動作する
- [ ] 外部サイトリンクが動作する
- [ ] モバイルで表示が正しい

---

## 🐛 トラブルシューティング

### よくある問題

1. **404エラー**
   - 原因: リダイレクトルールが正しくない
   - 解決: `netlify.toml`、`vercel.json`、`_headers` を確認

2. **リソースが読み込まれない**
   - 原因: ファイルパスが正しくない
   - 解決: 相対パスを確認

3. **機能が動作しない**
   - 原因: JavaScriptエラー
   - 解決: ブラウザのコンソールでエラーを確認

詳細は `docs/deployment-guide.md` の「トラブルシューティング」セクションを参照してください。

---

## 📚 参考ドキュメント

- `docs/deployment-guide.md` - 詳細なデプロイガイド
- `docs/pre-deployment-checklist.md` - デプロイ前チェックリスト
- `docs/deployment-ready.md` - デプロイ準備完了サマリー
- `README.md` - 基本説明

---

最終更新: 2025-11-02

