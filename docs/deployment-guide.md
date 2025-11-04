# デプロイガイド

このガイドでは、基準点チェッカーをWeb上に公開する方法を説明します。

## 前提条件

- GitHub、GitLab、BitbucketなどのGitリポジトリにコードをアップロード済み
- デプロイ先のアカウント（Netlify、Vercel、Cloudflare Pagesのいずれか）

---

## GitHubリポジトリの作成（初回のみ）

### ステップ1: GitHubでリポジトリを作成

1. GitHubダッシュボードで「New」ボタンをクリック
2. リポジトリの設定を入力：
   - **Repository name**: `kijunten-checker-webapp`（任意の名前）
   - **Description**: `基準点チェッカー Webアプリケーション`（任意）
   - **Public** または **Private** を選択
3. ⚠️ **重要**: 初期化オプションはすべて外す（README、.gitignore、license）
4. 「Create repository」をクリック

### ステップ2: ローカルでGitを初期化してプッシュ

```powershell
# プロジェクトフォルダに移動
cd kijunten_checker_webapp

# Gitを初期化
git init

# すべてのファイルをステージング
git add .

# 初回コミット
git commit -m "初期コミット: 基準点チェッカーWebアプリ"

# メインブランチを設定
git branch -M main

# リモートリポジトリを追加（GitHubで作成したリポジトリのURLを使用）
git remote add origin https://github.com/ユーザー名/kijunten-checker-webapp.git

# GitHubにプッシュ
git push -u origin main
```

> **注意**: `ユーザー名` の部分は実際のGitHubユーザー名に置き換えてください。

---

## ホスティング環境の選択

### 推奨順位

1. **Netlify**（推奨）
   - 設定が簡単
   - 無料プランで十分
   - カスタムドメイン対応

2. **Vercel**
   - 高速
   - GitHubとの連携が簡単
   - 無料プランで十分

3. **Cloudflare Pages**
   - CDNが高速
   - 無料プランで十分
   - セキュリティ機能が充実

---

## Netlifyでのデプロイ

### ステップ1: アカウントの作成

1. [Netlify](https://www.netlify.com/) にアクセス
2. 「Sign up」をクリック
3. GitHub、GitLab、Bitbucket、またはEmailでアカウントを作成

### ステップ2: サイトの作成

#### 方法A: GitHub経由（推奨）

1. Netlifyダッシュボードで「Add new site」→「Import an existing project」をクリック
2. 接続するGitプロバイダーを選択（GitHub推奨）
3. リポジトリを選択
4. ビルド設定：
   - **Build command**: （空欄のまま）
   - **Publish directory**: `.`（ルート）
5. 「Deploy site」をクリック

#### 方法B: ドラッグ&ドロップ

1. Netlifyダッシュボードで「Add new site」→「Deploy manually」をクリック
2. `kijunten_checker_webapp` フォルダ全体をドラッグ&ドロップ
3. デプロイが完了するまで待つ

### ステップ3: カスタムドメインの設定（オプション）

1. サイトの「Domain settings」をクリック
2. 「Add custom domain」をクリック
3. ドメイン名を入力

### ステップ4: 設定の確認

`netlify.toml` ファイルが自動的に読み込まれます。以下の設定が適用されます：
- キャッシュヘッダー
- セキュリティヘッダー
- リダイレクトルール

---

## Vercelでのデプロイ

### ステップ1: アカウントの作成

1. [Vercel](https://vercel.com/) にアクセス
2. 「Sign Up」をクリック
3. GitHub、GitLab、Bitbucket、またはEmailでアカウントを作成

### ステップ2: プロジェクトの作成

1. Vercelダッシュボードで「Add New...」→「Project」をクリック
2. GitHubリポジトリを選択（またはインポート）
3. プロジェクト設定：
   - **Framework Preset**: Other
   - **Root Directory**: `./kijunten_checker_webapp`（リポジトリのルートにフォルダがある場合）
   - **Build Command**: （空欄のまま）
   - **Output Directory**: `.`（または空欄）
4. 「Deploy」をクリック

### ステップ3: カスタムドメインの設定（オプション）

1. プロジェクトの「Settings」→「Domains」をクリック
2. ドメイン名を追加

### ステップ4: 設定の確認

`vercel.json` ファイルが自動的に読み込まれます。以下の設定が適用されます：
- キャッシュヘッダー
- セキュリティヘッダー
- リライトルール

---

## Cloudflare Pagesでのデプロイ

### ステップ1: アカウントの作成

1. [Cloudflare](https://www.cloudflare.com/) にアクセス
2. アカウントを作成（無料プランでOK）

### ステップ2: Pagesプロジェクトの作成

1. Cloudflareダッシュボードで「Pages」を選択
2. 「Create a project」→「Connect to Git」をクリック
3. Gitプロバイダーを選択（GitHub推奨）
4. リポジトリを選択
5. ビルド設定：
   - **Framework preset**: None
   - **Build command**: （空欄のまま）
   - **Build output directory**: `.`（ルート）
6. 「Save and Deploy」をクリック

### ステップ3: カスタムドメインの設定（オプション）

1. プロジェクトの「Custom domains」をクリック
2. ドメイン名を追加

### ステップ4: 設定の確認

`_headers` ファイルが自動的に読み込まれます。以下の設定が適用されます：
- キャッシュヘッダー
- セキュリティヘッダー

---

## デプロイ後の確認

### 1. サイトが正常に表示されるか確認

- トップページが表示されるか
- 住所入力欄が空欄で表示されるか
- タブが正しく表示されるか（直接入力、選択入力、座標入力）
- 検索ボタンが動作するか

### 2. 機能のテスト

以下の機能をテストしてください：
- ✅ 住所検索が動作するか（直接入力、選択入力、座標入力）
- ✅ 地図が表示されるか
- ✅ 基準点データが読み込めるか
- ✅ マーカー操作が動作するか（ドラッグ、ダブルクリック）
- ✅ 検索履歴機能が動作するか
- ✅ URL共有機能が動作するか
- ✅ エラーメッセージが正しく表示されるか
- ✅ 外部サイトリンクが動作するか
- ✅ 印刷機能が動作するか

### 3. パフォーマンスの確認

- [Google PageSpeed Insights](https://pagespeed.web.dev/)でスコアを確認
- 読み込み速度を確認
- 基準点データの読み込み速度を確認

---

## トラブルシューティング

### デプロイに失敗する場合

#### エラー: "Build failed"

**原因**: ビルドコマンドが設定されている

**解決方法**:
- ビルドコマンドを削除（静的サイトなので不要）
- 公開ディレクトリを `.` に設定

#### エラー: "404 Not Found"

**原因**: ルート設定が正しくない

**解決方法**:
- Netlify: `netlify.toml` のリダイレクトルールを確認
- Vercel: `vercel.json` のリライトルールを確認
- Cloudflare Pages: `_headers` ファイルを確認

#### エラー: "Asset not found"

**原因**: ファイルパスが正しくない

**解決方法**:
- すべてのファイルが正しいパスにあるか確認
- `index.html` の相対パスを確認

### キャッシュが効かない場合

1. デプロイ後に数分待つ（CDNの反映待ち）
2. ブラウザのキャッシュをクリア
3. 開発者ツールでヘッダーを確認

---

## 継続的なデプロイ（自動デプロイ）

### Gitリポジトリに接続している場合

以下の場合に自動的に再デプロイされます：
- **main/masterブランチ**にプッシュした場合
- **プルリクエスト**を作成した場合

### 手動デプロイ

1. ホスティングサービスのダッシュボードで「Deploy」をクリック
2. 最新のコミットを選択
3. 再デプロイを実行

---

## 環境変数の設定（現在は不要）

現在のシステムでは環境変数は不要ですが、将来的にAPIキーなどが必要になった場合：

### Netlify

1. サイトの「Site settings」→「Environment variables」
2. 変数を追加

### Vercel

1. プロジェクトの「Settings」→「Environment Variables」
2. 変数を追加

### Cloudflare Pages

1. プロジェクトの「Settings」→「Environment variables」
2. 変数を追加

---

## パフォーマンス最適化

デプロイ後、以下の設定が自動的に適用されます：

- ✅ キャッシュヘッダー（ファイルタイプごとに最適化）
- ✅ GZIP圧縮（可能な場合）
- ✅ CDN配信（全ホスティングサービスで対応）
- ✅ HTTPS（自動的に有効化）

詳細は `docs/performance-optimization.md` を参照してください。

---

## 推奨事項

### セキュリティ

- ✅ HTTPSは自動的に有効化されます
- ✅ セキュリティヘッダーが自動的に設定されます
- ✅ CORS設定が正しく機能します

### 監視

- Google Analytics（オプション）を追加することを検討
- エラー監視サービス（Sentryなど）の追加を検討

### バックアップ

- Gitリポジトリにすべてのコードを保存
- 定期的にバックアップを取得

---

## 参考リンク

- [Netlify ドキュメント](https://docs.netlify.com/)
- [Vercel ドキュメント](https://vercel.com/docs)
- [Cloudflare Pages ドキュメント](https://developers.cloudflare.com/pages/)

