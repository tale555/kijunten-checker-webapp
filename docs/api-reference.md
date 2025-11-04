# APIリファレンス

このシステムで使用するAPIの詳細な仕様です。

## 国土地理院 住所検索API

### エンドポイント
```
GET https://msearch.gsi.go.jp/address-search/AddressSearch
```

### パラメータ
| パラメータ | 型 | 必須 | 説明 |
|----------|-----|------|------|
| q | string | 必須 | 検索する住所文字列 |

### リクエスト例
```javascript
const address = '広島県広島市中区';
const url = `https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(address)}`;

fetch(url)
  .then(response => response.json())
  .then(data => {
    console.log(data);
  });
```

### レスポンス例
```json
{
  "results": [
    {
      "prefecture": "広島県",
      "address": "広島県広島市中区...",
      "location": {
        "lat": 34.380335501774326,
        "lon": 133.0453529030091
      }
    }
  ]
}
```

### エラーハンドリング
- 住所が見つからない場合: `results` が空配列になる
- APIエラーの場合: HTTPステータスコードで判定

---

## 国土地理院 地図タイル

### タイルURL形式
```
https://cyberjapandata.gsi.go.jp/xyz/{種類}/{z}/{x}/{y}.{拡張子}
```

### パラメータ
- `種類`: タイルの種類（std, hillshade, dem等）
- `z`: ズームレベル（0-18）
- `x`: タイルのX座標
- `y`: タイルのY座標
- `拡張子`: png（画像）または txt（標高データ）

### 使用例
```javascript
// 標準地図タイル（ズームレベル16、タイル座標）
const tileUrl = 'https://cyberjapandata.gsi.go.jp/xyz/std/16/56428/25148.png';
```

### Leafletでの使用例
```javascript
L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png', {
  attribution: '© 国土地理院',
  maxZoom: 18
}).addTo(map);
```

---

## 基準点データ（ローカルGeoJSON）

### ファイル形式
GeoJSON形式（FeatureCollection）

### 構造例
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [133.045352, 34.380335]
      },
      "properties": {
        "name": "基準点名",
        "height": 142,
        "type": "基準点種別"
      }
    }
  ]
}
```

### 読み込み例
```javascript
fetch('data/kijunten/prefecture_34.geojson')
  .then(response => response.json())
  .then(data => {
    // GeoJSONデータを処理
  });
```

---

## 空間計算（turf.js）

### 距離計算
```javascript
const point1 = turf.point([133.045352, 34.380335]);
const point2 = turf.point([133.046352, 34.381335]);
const distance = turf.distance(point1, point2, {units: 'meters'});
```

### 円内の点検索
```javascript
const center = turf.point([133.045352, 34.380335]);
const radius = 50; // メートル
const circle = turf.circle(center, radius / 1000, {units: 'kilometers'});

const pointsWithin = turf.pointsWithinPolygon(
  turf.featureCollection(基準点の配列),
  circle
);
```

