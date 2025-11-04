# GitHubリポジトリ作成・プッシュ手順

最終更新: 2025-11-02

## 📋 手順概要

1. GitHubで新しいリポジトリを作成
2. ローカルのプロジェクトをGitに初期化
3. ファイルをコミット
4. GitHubにプッシュ

---

## 🚀 ステップ1: GitHubでリポジトリを作成

### 1-1. GitHubダッシュボードで「New」ボタンをクリック

- 左サイドバーの「Top repositories」の横にある緑色の「New」ボタンをクリック

### 1-2. リポジトリの設定を入力

- **Repository name**: `kijunten-checker-webapp`（または任意の名前）
- **Description**: `基準点チェッカー Webアプリケーション`（任意）
- **Public** または **Private** を選択
  - Public: 誰でも見られる（無料）
  - Private: 自分だけが見られる（無料プランでも可能）

### 1-3. 初期化オプションはすべて外す

⚠️ **重要**: 以下のチェックボックスはすべて外してください：
- ✅ Add a README file（**外す** - 既にREADME.mdがあるため）
- ✅ Add .gitignore（**外す** - 既に.gitignoreがあるため）
- ✅ Choose a license（**外す** - 必要に応じて後で追加可能）

### 1-4. 「Create repository」をクリック

リポジトリが作成されます。

---

## 🔧 ステップ2: ローカルでGitを初期化

### 2-1. プロジェクトフォルダに移動

```powershell
cd kijunten_checker_webapp
```

### 2-2. Gitを初期化

```powershell
git init
```

### 2-3. すべてのファイルをステージング

```powershell
git add .
```

### 2-4. 初回コミット

```powershell
git commit -m "初期コミット: 基準点チェッカーWebアプリ"
```

---

## 📤 ステップ3: GitHubにプッシュ

### 3-1. リモートリポジトリを追加

GitHubで作成したリポジトリのURLをコピーして、以下のコマンドを実行します。

**例: HTTPSの場合**
```powershell
git remote add origin https://github.com/tale555/kijunten-checker-webapp.git
```

**例: SSHの場合**
```powershell
git remote add origin git@github.com:tale555/kijunten-checker-webapp.git
```

> **注意**: `tale555` と `kijunten-checker-webapp` の部分は、実際のGitHubユーザー名とリポジトリ名に置き換えてください。

### 3-2. メインブランチを設定

```powershell
git branch -M main
```

### 3-3. GitHubにプッシュ

```powershell
git push -u origin main
```

### 3-4. 認証情報の入力

初回プッシュ時、GitHubの認証情報を求められます：
- **ユーザー名**: GitHubのユーザー名（例: `tale555`）
- **パスワード**: GitHubのパスワード（またはPersonal Access Token）

> **注意**: パスワードの代わりにPersonal Access Tokenを使用する場合は、事前に作成してください。
> 詳細: https://docs.github.com/ja/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token

---

## ✅ 確認

プッシュが成功すると、GitHubのリポジトリページにすべてのファイルが表示されます。

---

## 🔄 今後の変更をプッシュする場合

ファイルを変更した後、以下のコマンドでプッシュできます：

```powershell
git add .
git commit -m "変更内容の説明"
git push
```

---

## 🐛 トラブルシューティング

### エラー: "remote origin already exists"

既にリモートリポジトリが設定されている場合：

```powershell
git remote remove origin
git remote add origin https://github.com/tale555/kijunten-checker-webapp.git
```

### エラー: "authentication failed"

認証情報が正しくない場合：
1. GitHubのユーザー名とパスワード（またはPersonal Access Token）を確認
2. Personal Access Tokenを使用する場合は、適切な権限（repo）を設定

### エラー: "failed to push some refs"

リモートリポジトリに既にファイルがある場合：

```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## 📚 次のステップ

GitHubへのプッシュが完了したら、Netlifyでのデプロイに進みます。

詳細は `docs/deployment-guide.md` を参照してください。

---

最終更新: 2025-11-02

