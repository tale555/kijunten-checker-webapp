// 逆ジオコーディングモジュール - 座標→住所変換

/**
 * 緯度経度から住所を取得する（逆ジオコーディング）
 * OpenStreetMap Nominatim APIを使用して、座標に対応する住所を取得
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @returns {Promise<string|null>} 住所文字列（取得できない場合はnull）
 */
/**
 * 座標から都道府県を推定（簡易版）
 * 座標範囲から都道府県を判定する
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @returns {string} 都道府県名（推定できない場合は空文字列）
 */
function estimatePrefectureFromCoordinates(lat, lon) {
    // 日本の主要な都道府県の座標範囲（簡易版）
    // 注意: これは簡易的な判定で、完全に正確ではありません
    const prefectureBounds = {
        '北海道': { latMin: 41.0, latMax: 45.6, lonMin: 139.0, lonMax: 146.0 },
        '青森県': { latMin: 40.0, latMax: 41.6, lonMin: 139.0, lonMax: 141.6 },
        '岩手県': { latMin: 38.5, latMax: 40.6, lonMin: 140.5, lonMax: 142.0 },
        '宮城県': { latMin: 37.8, latMax: 39.0, lonMin: 140.0, lonMax: 141.8 },
        '秋田県': { latMin: 38.8, latMax: 40.6, lonMin: 139.5, lonMax: 141.0 },
        '山形県': { latMin: 37.8, latMax: 39.0, lonMin: 139.5, lonMax: 140.5 },
        '福島県': { latMin: 36.8, latMax: 38.0, lonMin: 139.5, lonMax: 141.0 },
        '茨城県': { latMin: 35.8, latMax: 36.9, lonMin: 139.5, lonMax: 140.8 },
        '栃木県': { latMin: 36.0, latMax: 37.0, lonMin: 139.0, lonMax: 140.2 },
        '群馬県': { latMin: 36.0, latMax: 36.9, lonMin: 138.5, lonMax: 139.5 },
        '埼玉県': { latMin: 35.5, latMax: 36.4, lonMin: 138.8, lonMax: 140.0 },
        '千葉県': { latMin: 35.0, latMax: 36.0, lonMin: 139.5, lonMax: 140.8 },
        '東京都': { latMin: 35.4, latMax: 35.9, lonMin: 139.0, lonMax: 139.9 },
        '神奈川県': { latMin: 35.0, latMax: 35.7, lonMin: 138.8, lonMax: 139.8 },
        '新潟県': { latMin: 36.5, latMax: 38.5, lonMin: 137.5, lonMax: 139.5 },
        '富山県': { latMin: 36.4, latMax: 36.9, lonMin: 136.8, lonMax: 137.5 },
        '石川県': { latMin: 36.0, latMax: 37.5, lonMin: 136.0, lonMax: 137.5 },
        '福井県': { latMin: 35.5, latMax: 36.2, lonMin: 135.8, lonMax: 136.8 },
        '山梨県': { latMin: 35.2, latMax: 35.9, lonMin: 138.0, lonMax: 139.0 },
        '長野県': { latMin: 35.5, latMax: 36.8, lonMin: 137.5, lonMax: 138.5 },
        '岐阜県': { latMin: 35.2, latMax: 36.4, lonMin: 136.5, lonMax: 137.8 },
        '静岡県': { latMin: 34.5, latMax: 35.8, lonMin: 137.5, lonMax: 139.0 },
        '愛知県': { latMin: 34.5, latMax: 35.3, lonMin: 136.5, lonMax: 137.5 },
        '三重県': { latMin: 33.8, latMax: 35.2, lonMin: 135.8, lonMax: 136.8 },
        '滋賀県': { latMin: 34.8, latMax: 35.6, lonMin: 135.5, lonMax: 136.3 },
        '京都府': { latMin: 34.5, latMax: 35.6, lonMin: 135.0, lonMax: 136.0 },
        '大阪府': { latMin: 34.2, latMax: 34.9, lonMin: 135.0, lonMax: 135.8 },
        '兵庫県': { latMin: 34.0, latMax: 35.5, lonMin: 134.0, lonMax: 135.5 },
        '奈良県': { latMin: 33.8, latMax: 34.7, lonMin: 135.5, lonMax: 136.2 },
        '和歌山県': { latMin: 33.5, latMax: 34.5, lonMin: 135.0, lonMax: 136.0 },
        '鳥取県': { latMin: 35.0, latMax: 35.6, lonMin: 133.0, lonMax: 134.5 },
        '島根県': { latMin: 34.5, latMax: 35.6, lonMin: 131.5, lonMax: 133.5 },
        '岡山県': { latMin: 34.2, latMax: 35.2, lonMin: 133.0, lonMax: 134.5 },
        '広島県': { latMin: 34.0, latMax: 34.9, lonMin: 132.0, lonMax: 133.5 },
        '山口県': { latMin: 33.8, latMax: 34.8, lonMin: 130.5, lonMax: 132.5 },
        '徳島県': { latMin: 33.5, latMax: 34.3, lonMin: 133.5, lonMax: 134.5 },
        '香川県': { latMin: 34.0, latMax: 34.5, lonMin: 133.5, lonMax: 134.5 },
        '愛媛県': { latMin: 33.0, latMax: 34.2, lonMin: 132.0, lonMax: 133.5 },
        '高知県': { latMin: 32.8, latMax: 33.8, lonMin: 132.5, lonMax: 134.0 },
        '福岡県': { latMin: 33.0, latMax: 34.0, lonMin: 130.0, lonMax: 131.5 },
        '佐賀県': { latMin: 33.0, latMax: 33.6, lonMin: 129.5, lonMax: 130.5 },
        '長崎県': { latMin: 32.5, latMax: 34.5, lonMin: 128.5, lonMax: 130.0 },
        '熊本県': { latMin: 32.0, latMax: 33.2, lonMin: 130.0, lonMax: 131.5 },
        '大分県': { latMin: 32.8, latMax: 33.6, lonMin: 130.5, lonMax: 132.0 },
        '宮崎県': { latMin: 31.5, latMax: 32.8, lonMin: 130.5, lonMax: 132.0 },
        '鹿児島県': { latMin: 30.5, latMax: 32.0, lonMin: 129.0, lonMax: 131.0 },
        '沖縄県': { latMin: 24.0, latMax: 27.0, lonMin: 122.5, lonMax: 131.0 }
    };
    
    // 座標が含まれる都道府県を探す
    for (const [prefecture, bounds] of Object.entries(prefectureBounds)) {
        if (lat >= bounds.latMin && lat <= bounds.latMax &&
            lon >= bounds.lonMin && lon <= bounds.lonMax) {
            return prefecture;
        }
    }
    
    return '';
}

/**
 * 緯度経度から住所を取得する（逆ジオコーディング）
 * HeartRails Geo APIを使用して、座標から詳細な住所を取得
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {string} originalAddress - 元の住所（フォールバック用）
 * @returns {Promise<string|null>} 住所文字列（取得できない場合はnull）
 */
async function reverseGeocode(lat, lon, originalAddress = '') {
    try {
        console.log('逆ジオコーディング開始:', lat, lon);
        
        // HeartRails Geo APIを使用して逆ジオコーディング
        // 注意: パラメータは x=経度, y=緯度 の順
        const apiUrl = `${CONFIG.HEARTRAILS_GEO_API}?method=searchByGeoLocation&x=${lon}&y=${lat}`;
        
        console.log('HeartRails Geo APIを呼び出します:', apiUrl);
        
        let response;
        try {
            response = await fetch(apiUrl);
            console.log('✅ APIレスポンス取得成功:', response.status, response.statusText);
        } catch (fetchError) {
            console.error('❌ API呼び出しエラー:', fetchError);
            throw fetchError;
        }
        
        if (!response.ok) {
            console.error('❌ APIエラー:', response.status, response.statusText);
            throw new Error(`APIエラー: ${response.status} ${response.statusText}`);
        }
        
        let data;
        try {
            data = await response.json();
            console.log('✅ JSON解析成功');
            console.log('逆ジオコーディング結果（全体）:', JSON.stringify(data, null, 2));
        } catch (jsonError) {
            console.error('❌ JSON解析エラー:', jsonError);
            const text = await response.text();
            console.error('レスポンステキスト:', text);
            throw jsonError;
        }
        
        // 住所情報を抽出
        // HeartRails APIのレスポンス形式を確認
        if (data.response) {
            console.log('response オブジェクト:', data.response);
            
            // locationが配列の場合
            if (data.response.location && Array.isArray(data.response.location) && data.response.location.length > 0) {
                const location = data.response.location[0];
                console.log('location オブジェクト:', location);
                
                // 住所を組み立て（都道府県、市区町村、町名）
                let addressParts = [];
                
                if (location.prefecture) {
                    addressParts.push(location.prefecture);
                }
                if (location.city) {
                    addressParts.push(location.city);
                }
                if (location.town) {
                    addressParts.push(location.town);
                }
                
                if (addressParts.length > 0) {
                    const address = addressParts.join('');
                    console.log('取得した住所:', address);
                    return address;
                } else {
                    console.warn('住所パーツが空です。location:', location);
                }
            } else {
                console.warn('location が配列ではないか、空です。response:', data.response);
            }
        } else {
            console.warn('response オブジェクトがありません。data:', data);
        }
        
        // フォールバック: 座標から都道府県を推定
        console.warn('HeartRails APIで住所が取得できなかったため、都道府県を推定します');
        const estimatedPrefecture = estimatePrefectureFromCoordinates(lat, lon);
        
        if (estimatedPrefecture) {
            console.log('推定された都道府県:', estimatedPrefecture);
            return estimatedPrefecture;
        }
        
        // それでも取得できない場合、元の住所の都道府県部分を保持
        if (originalAddress) {
            const originalPrefecture = extractPrefecture(originalAddress);
            if (originalPrefecture) {
                return originalPrefecture;
            }
        }
        
        console.warn('住所情報が取得できませんでした');
        return null;
        
    } catch (error) {
        console.error('逆ジオコーディングエラー:', error);
        
        // エラーが発生した場合、フォールバックとして都道府県を推定
        try {
            const estimatedPrefecture = estimatePrefectureFromCoordinates(lat, lon);
            if (estimatedPrefecture) {
                console.log('エラー後のフォールバック: 推定された都道府県:', estimatedPrefecture);
                return estimatedPrefecture;
            }
        } catch (fallbackError) {
            console.error('フォールバック処理も失敗:', fallbackError);
        }
        
        return null;
    }
}

/**
 * 座標から住所文字列を生成（フォールバック用）
 * 実際の住所が取得できない場合、座標情報を含む形式で生成
 * 基準点閲覧サービスで使用するため、元の住所を保持しつつ座標情報を追加
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {string} originalAddress - 元の住所
 * @returns {string} 住所文字列（座標情報を含む）
 */
function generateAddressFromCoordinates(lat, lon, originalAddress) {
    // 座標情報を含む形式で住所を生成
    // 基準点閲覧サービスでは住所名が必要なので、元の住所を保持しつつ座標情報を追加
    // 注意: 座標情報は「（調整位置: ...）」として追加するが、基準点閲覧サービスでは
    // 元の住所部分のみを使用することを想定
    
    // 既に座標情報が含まれている場合は除去
    const cleanAddress = originalAddress ? originalAddress.split('（')[0].trim() : '';
    
    if (!cleanAddress) {
        // 元の住所がない場合、座標情報のみを表示
        return `調整位置（緯度: ${lat.toFixed(6)}, 経度: ${lon.toFixed(6)}）`;
    }
    
    // 座標情報を追加（位置が変わったことを明確に示す）
    const coordinates = `（調整位置: ${lat.toFixed(6)}, ${lon.toFixed(6)}）`;
    return cleanAddress + coordinates;
}

