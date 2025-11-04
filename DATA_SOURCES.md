# データソース・API・ライセンス情報

このシステムで使用するデータソース、API、ライブラリの情報をまとめています。

## 1. 国土地理院 地図タイル

### 概要
標準地図、陰影起伏図、等高線などを表示するための地図タイルサービスです。

### URL形式
- 標準地図: `https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png`
- 陰影起伏図: `https://cyberjapandata.gsi.go.jp/xyz/hillshade/{z}/{x}/{y}.png`
- 標高タイル（標高値）: `https://cyberjapandata.gsi.go.jp/xyz/dem/{z}/{x}/{y}.txt`

### 利用規約
- 出典：国土地理院
- 商用利用：可能（利用規約に準拠）
- 利用規約URL: https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html

### アクセス制限
- 過度なアクセスは控える（目安：1秒間に数回程度）
- キャッシュを適切に使用する

---

## 2. 国土地理院 住所検索API

### 概要
住所文字列から緯度経度を取得するためのAPIです。

### APIエンドポイント
```
https://msearch.gsi.go.jp/address-search/AddressSearch?q={住所文字列}
```

### 使用例
```
https://msearch.gsi.go.jp/address-search/AddressSearch?q=広島県広島市中区
```

### レスポンス形式
JSON形式で返却されます：
```json
{
  "results": [
    {
      "prefecture": "広島県",
      "address": "広島県広島市中区...",
      "location": {
        "lat": 34.380335,
        "lon": 133.045352
      }
    }
  ]
}
```

### 利用規約
- 無料で利用可能
- 過度なアクセスは控える
- 利用規約URL: 国土地理院の利用規約に準拠

---

## 3. 基準点データ

### データソース
国土地理院が提供する基準点成果等閲覧サービスから、基準点データを取得します。

### 参照サイト
- 基準点成果等閲覧サービス: https://service.gsi.go.jp/kijunten/app/map/
- 街区調査: https://gaikuchosa.mlit.go.jp/gaiku/system/map.html

### データ取得方法
1. **オープンデータ（推奨）**
   - 国土地理院が提供する基準点のCSV/GeoJSON形式のデータ
   - 都道府県別に分割されたデータを利用可能
   - ダウンロード先: 国土地理院のオープンデータサイト

2. **データ形式**
   - GeoJSON形式を推奨（JavaScriptで扱いやすい）
   - CSV形式も利用可能（変換が必要）

### データ項目（想定）
- 基準点名
- 緯度（lat）
- 経度（lon）
- 標高（height）
- 基準点種別

### 利用規約
- 国土地理院の利用規約に準拠
- 出典表示が必要

---

## 4. 使用ライブラリ

### Leaflet（地図表示）
- **用途**: 地図タイルの表示、マーカー、円の描画
- **ライセンス**: BSD 2-Clause License（無料・商用可）
- **CDN**: `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js`

### turf.js（空間計算）
- **用途**: 緯度経度の距離計算、円内の点検索
- **ライセンス**: MIT License（無料・商用可）
- **CDN**: `https://unpkg.com/@turf/turf@6.5.0/turf.min.js`

### jsPDF（PDF生成）
- **用途**: A4サイズのPDF出力
- **ライセンス**: MIT License（無料・商用可）
- **CDN**: `https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js`

### html2canvas（Canvas変換）
- **用途**: HTML要素をCanvas/画像に変換
- **ライセンス**: MIT License（無料・商用可）
- **CDN**: `https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js`

---

## 5. データ保存場所

### プロジェクト内の配置
- 基準点データ（GeoJSON）: `data/kijunten/` フォルダ配下
- 都道府県別に分割: `data/kijunten/prefecture_{都道府県コード}.geojson`

### データ更新頻度
- 基準点データは定期的に更新される可能性がある
- 必要に応じて手動で更新する

---

## 6. 注意事項

### CORS（Cross-Origin Resource Sharing）
- 国土地理院のAPIはCORS対応済み（ブラウザから直接アクセス可能）
- 外部ライブラリはCDN経由で読み込む（CORS対応済み）

### アクセス頻度
- 月2-3回程度の利用であれば問題なし
- 同時2-3人での利用も問題なし
- ただし、過度なアクセスは控える

### データの取得と準備
- 基準点データは事前にダウンロード・加工が必要
- 都道府県別に分割することで、必要なデータのみ読み込める

---

## 7. 参考リンク

- [国土地理院 利用規約](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html)
- [基準点成果等閲覧サービス](https://service.gsi.go.jp/kijunten/app/map/)
- [街区調査](https://gaikuchosa.mlit.go.jp/gaiku/system/map.html)
- [Leaflet 公式サイト](https://leafletjs.com/)
- [turf.js 公式サイト](https://turfjs.org/)

