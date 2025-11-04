# 逆ジオコーディングAPIの選択肢

座標（緯度・経度）から住所を取得する逆ジオコーディングAPIについて、主な選択肢をまとめます。

---

## 📌 無料で使えるAPI

### 1. **HeartRails Geo API**（推奨）
- **URL**: https://geoapi.heartrails.com/
- **特徴**: 
  - 完全無料
  - 郵便番号、住所、座標の相互変換に対応
  - 日本国内に特化
  - 会員登録不要
- **使いやすさ**: ⭐⭐⭐⭐⭐（非常に簡単）
- **API例**: 
  ```
  GET https://geoapi.heartrails.com/api/json?method=searchByGeoLocation&x=132.467802&y=34.269255
  ```

### 2. **農研機構 簡易逆ジオコーディングサービス**
- **URL**: https://aginfo.cgk.affrc.go.jp/ws/rgeocode.php
- **特徴**:
  - 完全無料
  - 日本国内に特化
  - 会員登録不要
- **使いやすさ**: ⭐⭐⭐⭐（簡単）
- **API例**:
  ```
  GET https://aginfo.cgk.affrc.go.jp/ws/rgeocode.php?lat=34.269255&lon=132.467802
  ```

### 3. **OpenCage Geocoding API**
- **URL**: https://opencagedata.com/
- **特徴**:
  - 無料プラン: 1日2,500件まで
  - 日本語対応
  - 会員登録必要（無料）
- **使いやすさ**: ⭐⭐⭐⭐（登録が必要だが簡単）
- **API例**:
  ```
  GET https://api.opencagedata.com/geocode/v1/json?q=34.269255+132.467802&key=YOUR_API_KEY
  ```

### 4. **OpenStreetMap Nominatim API**
- **URL**: https://nominatim.openstreetmap.org/reverse
- **特徴**:
  - 完全無料
  - 世界中の住所に対応
  - 会員登録不要
  - **注意**: CORS制限があるため、ブラウザから直接アクセスできない場合がある
- **使いやすさ**: ⭐⭐⭐（CORSの問題がある）
- **API例**:
  ```
  GET https://nominatim.openstreetmap.org/reverse?format=json&lat=34.269255&lon=132.467802
  ```

---

## 💰 有料だが簡単に使えるAPI

### 5. **Yahoo!リバースジオコーダーAPI**
- **URL**: https://developer.yahoo.co.jp/webapi/map/openlocalplatform/v1/reversegc.html
- **特徴**:
  - 1日5万件まで無料（非商用）
  - 商用利用は有料
  - Yahoo! JAPANアカウントが必要
  - 日本国内に特化
- **使いやすさ**: ⭐⭐⭐⭐（アカウント登録が必要）
- **API例**:
  ```
  GET https://map.yahooapis.jp/geo/V1/reverseGeoCoder?lat=34.269255&lon=132.467802&appid=YOUR_APP_ID
  ```

### 6. **Google Maps Geocoding API**
- **URL**: https://developers.google.com/maps/documentation/geocoding
- **特徴**:
  - 月額$200のクレジットが無料（約22,000円分）
  - 非常に高精度
  - 世界中の住所に対応
  - Googleアカウントが必要
- **使いやすさ**: ⭐⭐⭐（アカウント登録とAPIキー取得が必要）
- **API例**:
  ```
  GET https://maps.googleapis.com/maps/api/geocode/json?latlng=34.269255,132.467802&key=YOUR_API_KEY&language=ja
  ```

---

## 🎯 推奨選択肢

### 最も簡単で実用的な選択肢

1. **HeartRails Geo API**（最推奨）
   - 完全無料
   - 会員登録不要
   - 日本国内に特化
   - 使い方が簡単

2. **農研機構 簡易逆ジオコーディングサービス**
   - 完全無料
   - 会員登録不要
   - 日本国内に特化

---

## 📝 実装の難易度

### 簡単（会員登録不要）
- HeartRails Geo API
- 農研機構 簡易逆ジオコーディングサービス
- OpenStreetMap Nominatim API（CORSの問題あり）

### やや簡単（会員登録が必要）
- OpenCage Geocoding API
- Yahoo!リバースジオコーダーAPI
- Google Maps Geocoding API

---

## ⚠️ 注意点

1. **CORS制限**: ブラウザから直接アクセスできないAPIがある場合、バックエンドサーバー経由でアクセスする必要があります

2. **利用規約**: 各APIの利用規約を確認し、商用利用や利用制限に注意してください

3. **精度**: APIによって精度が異なる場合があります。特に日本国内の住所については、国内に特化したAPIの方が精度が高い傾向があります

---

## 🔧 実装例

### HeartRails Geo APIを使った実装例

```javascript
async function reverseGeocodeHeartRails(lat, lon) {
    try {
        const apiUrl = `https://geoapi.heartrails.com/api/json?method=searchByGeoLocation&x=${lon}&y=${lat}`;
        
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        if (data.response && data.response.location && data.response.location.length > 0) {
            const location = data.response.location[0];
            // 住所を組み立て
            const address = `${location.prefecture}${location.city}${location.town}`;
            return address;
        }
        
        return null;
    } catch (error) {
        console.error('逆ジオコーディングエラー:', error);
        return null;
    }
}
```

### 農研機構 簡易逆ジオコーディングサービスを使った実装例

```javascript
async function reverseGeocodeNARO(lat, lon) {
    try {
        const apiUrl = `https://aginfo.cgk.affrc.go.jp/ws/rgeocode.php?lat=${lat}&lon=${lon}`;
        
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        if (data && data.rgeocode && data.rgeocode.result) {
            const result = data.rgeocode.result;
            // 住所を組み立て
            const address = `${result.prefecture}${result.city}${result.town}`;
            return address;
        }
        
        return null;
    } catch (error) {
        console.error('逆ジオコーディングエラー:', error);
        return null;
    }
}
```

---

## 📚 参考資料

- [HeartRails Geo API ドキュメント](https://geoapi.heartrails.com/)
- [農研機構 簡易逆ジオコーディングサービス](https://aginfo.cgk.affrc.go.jp/ws/rgeocode.php)
- [Yahoo!リバースジオコーダーAPI](https://developer.yahoo.co.jp/webapi/map/openlocalplatform/v1/reversegc.html)
- [Google Maps Geocoding API](https://developers.google.com/maps/documentation/geocoding)

---

最終更新: 2025-11-02

