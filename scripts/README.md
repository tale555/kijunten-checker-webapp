# データ変換スクリプト

このディレクトリには、基準点データの変換・結合を行うPythonスクリプトが含まれています。

## 📋 含まれるスクリプト

### 1. `convert_csv_to_geojson.py`
**用途**: CSV形式の基準点データをGeoJSON形式に変換

### 2. `merge_geojson_files.py`
**用途**: 複数のGeoJSONファイルを1つに結合（広島県を地域ごとに分けたデータを結合）

---

## 🚀 使い方（広島県のデータ準備）

### ステップ1: CSVファイルをダウンロード

1. 国土地理院の基準点成果等閲覧サービスにアクセス
   - URL: https://service.gsi.go.jp/kijunten/app/map/
   
2. 広島県を4〜5地域に分けて、各地域のCSVファイルをダウンロード
   - 詳細は `広島県データ分割方法.md` を参照

3. ダウンロードしたCSVファイルを分かりやすい場所に保存
   - 例: `広島県_地域1_広島市周辺.csv`

---

### ステップ2: CSVをGeoJSONに変換

各地域のCSVファイルを個別にGeoJSONに変換します。

**基本的な使用方法**:
```bash
python scripts/convert_csv_to_geojson.py 広島県_地域1_広島市周辺.csv region1.geojson
```

**都道府県情報を指定する場合**:
```bash
python scripts/convert_csv_to_geojson.py 広島県_地域1_広島市周辺.csv region1.geojson --prefecture-code 34 --prefecture-name "広島県"
```

**全地域を一括変換**（例）:
```bash
python scripts/convert_csv_to_geojson.py 広島県_地域1_広島市周辺.csv region1.geojson
python scripts/convert_csv_to_geojson.py 広島県_地域2_呉市周辺.csv region2.geojson
python scripts/convert_csv_to_geojson.py 広島県_地域3_福山市周辺.csv region3.geojson
python scripts/convert_csv_to_geojson.py 広島県_地域4_三次市周辺.csv region4.geojson
```

---

### ステップ3: GeoJSONファイルを結合

複数の地域データを1つのGeoJSONファイルに結合します。

**基本的な使用方法**:
```bash
python scripts/merge_geojson_files.py region1.geojson region2.geojson region3.geojson region4.geojson merged.geojson
```

**すべてのregionファイルを一括結合**（ワイルドカード使用）:
```bash
python scripts/merge_geojson_files.py region*.geojson merged.geojson
```

---

### ステップ4: 結合したファイルを配置

結合したGeoJSONファイルを、正しい場所に配置します。

1. 結合したファイル（`merged.geojson`）を `data/kijunten/` フォルダに移動
2. ファイル名を `prefecture_34.geojson` に変更（既存のサンプルを上書き）

```bash
# Windows PowerShellの場合
Move-Item merged.geojson data\kijunten\prefecture_34.geojson -Force

# または手動でコピー・名前変更
```

---

## 📝 詳細な使い方

### `convert_csv_to_geojson.py` のオプション

```
使用方法:
    python convert_csv_to_geojson.py input.csv output.geojson [オプション]

オプション:
    --prefecture-code CODE    都道府県コード（2桁、デフォルト: 34）
    --prefecture-name NAME    都道府県名（デフォルト: 広島県）
    --no-auto-detect          列の自動検出を無効化

使用例:
    python convert_csv_to_geojson.py input.csv output.geojson
    python convert_csv_to_geojson.py input.csv output.geojson --prefecture-code 34 --prefecture-name "広島県"
```

**機能**:
- CSVファイルの文字エンコーディングを自動検出（UTF-8、Shift-JIS、CP932など）
- 経度・緯度・基準点名・標高などの列を自動検出
- 座標値の妥当性チェック（日本の範囲内）
- エラー行のスキップと警告表示

---

### `merge_geojson_files.py` のオプション

```
使用方法:
    python merge_geojson_files.py input1.geojson input2.geojson ... output.geojson [オプション]

オプション:
    --keep-duplicates          重複を保持する（デフォルトは削除）

使用例:
    python merge_geojson_files.py region1.geojson region2.geojson merged.geojson
    python merge_geojson_files.py region*.geojson merged.geojson
    python merge_geojson_files.py region1.geojson region2.geojson merged.geojson --keep-duplicates
```

**機能**:
- 複数のGeoJSONファイルを1つに結合
- 重複する基準点を自動削除（座標が同じ基準点）
- 結合結果の統計情報を表示

---

## ⚠️ 注意事項

### CSVファイルの形式

スクリプトは以下の列を含むCSVファイルに対応しています：
- **経度**（longitude, lon, 経度など）
- **緯度**（latitude, lat, 緯度など）
- **基準点名**（name, 点名, 名称など）- オプション
- **標高**（height, elevation, 標高など）- オプション
- **基準点種別**（type, 種別, 種類など）- オプション

列名が標準的でない場合は、自動検出機能が列を特定します。

### 文字エンコーディング

スクリプトは以下のエンコーディングを順に試行します：
1. UTF-8
2. Shift-JIS
3. CP932
4. EUC-JP

もしエンコーディングエラーが発生した場合は、CSVファイルをUTF-8に変換してから使用してください。

---

## 🐛 トラブルシューティング

### エラー: 経度・緯度の列が見つかりませんでした

**原因**: CSVファイルの列名が自動検出できなかった

**解決方法**:
1. CSVファイルを開いて、ヘッダー行を確認
2. 列名に「経度」「緯度」「longitude」「latitude」などのキーワードが含まれているか確認
3. 必要に応じて、CSVファイルのヘッダー行を修正

---

### エラー: CSVファイルの文字エンコーディングが判別できませんでした

**原因**: サポートされていない文字エンコーディング

**解決方法**:
1. CSVファイルをテキストエディタ（VS Code、メモ帳など）で開く
2. 「名前を付けて保存」→「エンコード」を「UTF-8」に変更して保存
3. 保存し直したファイルを使用

---

### 警告: 経度値が異常です

**原因**: 座標値が日本の範囲外（または単位が違う）

**解決方法**:
1. CSVファイルを開いて、該当する行を確認
2. 座標値の単位を確認（度（°）である必要がある）
3. 必要に応じて、CSVファイルを修正

---

## 📚 参考資料

- `../作業手順_基準点データ準備.md` - データ準備の詳細手順
- `../広島県データ分割方法.md` - 広島県データの分割方法
- `../data/kijunten/README.md` - データ配置の説明

---

## 🔧 開発者向け情報

### スクリプトの要件

- Python 3.6以上
- 標準ライブラリのみ使用（追加パッケージ不要）

### テスト方法

1. サンプルCSVファイルを作成
2. スクリプトを実行して変換結果を確認
3. 出力されたGeoJSONファイルをオンラインツール（https://geojson.io/）で確認

