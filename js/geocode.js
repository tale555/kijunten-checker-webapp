// ジオコーディングモジュール - 住所→座標変換

/**
 * 住所を緯度経度に変換する（国土地理院の住所検索APIを使用）
 * @param {string} address - 検索する住所
 * @returns {Promise<Object>} 緯度経度と住所情報を含むオブジェクト
 * @throws {Error} APIエラーまたは住所が見つからない場合
 */
async function geocodeAddress(address) {
    if (!address || address.trim() === '') {
        throw new Error('住所が入力されていません');
    }

    const apiUrl = `${CONFIG.GSI_ADDRESS_API}?q=${encodeURIComponent(address.trim())}`;
    
    try {
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`APIエラー: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // デバッグ用：実際のAPIレスポンスをコンソールに出力
        console.log('APIレスポンス:', data);
        
        // レスポンス形式の確認（国土地理院APIの実際のレスポンスに合わせて調整が必要な可能性あり）
        // 複数のレスポンス形式に対応
        let results = null;
        
        // 実際のAPIレスポンス形式に対応
        if (Array.isArray(data) && data.length > 0) {
            // 配列形式で直接返される場合（実際のAPIレスポンス形式）
            results = data;
        } else if (data.results && Array.isArray(data.results) && data.results.length > 0) {
            // results プロパティに配列がある場合
            results = data.results;
        } else if (data.features && Array.isArray(data.features) && data.features.length > 0) {
            // GeoJSON形式の場合
            results = data.features;
        } else {
            console.error('住所が見つかりませんでした。APIレスポンス:', data);
            throw new Error('住所が見つかりませんでした');
        }
        
        if (!results || results.length === 0) {
            console.error('住所が見つかりませんでした。APIレスポンス:', data);
            throw new Error('住所が見つかりませんでした');
        }
        
        // 最初の結果を使用
        const result = results[0];
        console.log('使用する結果:', result);
        
        // 緯度経度の取得（APIレスポンス形式に応じて調整が必要）
        let lat, lon;
        
        // 実際のAPIレスポンス形式に対応（GeoJSON形式）
        if (result.geometry && result.geometry.coordinates && Array.isArray(result.geometry.coordinates)) {
            // GeoJSON形式の場合 [経度, 緯度]
            [lon, lat] = result.geometry.coordinates;
        } else if (result.location && result.location.lat && result.location.lon) {
            // location.lat/lon 形式
            lat = result.location.lat;
            lon = result.location.lon;
        } else if (result.location && Array.isArray(result.location)) {
            // locationが配列形式の場合 [経度, 緯度] または [緯度, 経度]
            [lon, lat] = result.location;
        } else if (result.lat && result.lon) {
            // lat/lon プロパティが直接ある場合
            lat = parseFloat(result.lat);
            lon = parseFloat(result.lon);
        } else if (result.coordinates && Array.isArray(result.coordinates)) {
            // coordinatesが直接ある場合
            [lon, lat] = result.coordinates;
        } else {
            console.error('座標情報が取得できませんでした。結果:', result);
            throw new Error('座標情報が取得できませんでした');
        }
        
        // 住所の取得（properties.title またはその他のプロパティから）
        let resultAddress = address; // デフォルトは入力した住所
        if (result.properties && result.properties.title) {
            resultAddress = result.properties.title;
        } else if (result.properties && result.properties.address) {
            resultAddress = result.properties.address;
        } else if (result.address) {
            resultAddress = result.address;
        } else if (result.title) {
            resultAddress = result.title;
        }
        
        // 都道府県の判定
        const prefecture = extractPrefecture(resultAddress || result.prefecture || address);
        const prefectureCode = CONFIG.PREFECTURE_CODE_MAP[prefecture] || null;
        
        return {
            lat: lat,
            lon: lon,
            address: resultAddress,
            prefecture: prefecture,
            prefectureCode: prefectureCode,
            originalResult: result // デバッグ用
        };
        
    } catch (error) {
        // エラーの種類に応じてメッセージを調整
        const errorMessage = error.message || '';
        const errorString = errorMessage.toLowerCase();
        
        if (errorString.includes('住所が見つかりません') || errorString.includes('address not found')) {
            throw new Error('住所が見つかりませんでした。都道府県から入力してください。');
        } else if (errorString.includes('apiエラー') || errorString.includes('api error') || error.status) {
            throw new Error('住所検索サービスでエラーが発生しました。しばらく待ってから再度お試しください。');
        } else if (errorString.includes('ネットワーク') || errorString.includes('network') || errorString.includes('fetch failed')) {
            throw new Error('インターネット接続を確認してください。');
        } else if (errorString.includes('タイムアウト') || errorString.includes('timeout')) {
            throw new Error('住所検索に時間がかかりすぎています。もう一度お試しください。');
        } else {
            // 元のエラーメッセージをそのまま返す（main.jsで処理される）
            throw error;
        }
    }
}

/**
 * 住所文字列から都道府県名を抽出
 * @param {string} address - 住所文字列
 * @returns {string} 都道府県名（見つからない場合は空文字列）
 */
function extractPrefecture(address) {
    if (!address) return '';
    
    // 都道府県のリストから一致するものを探す
    const prefectures = Object.keys(CONFIG.PREFECTURE_CODE_MAP);
    
    for (const prefecture of prefectures) {
        if (address.includes(prefecture)) {
            return prefecture;
        }
    }
    
    return '';
}

/**
 * 住所の妥当性をチェック（簡易版）
 * @param {string} address - チェックする住所
 * @returns {boolean} 有効な住所かどうか
 */
function validateAddress(address) {
    if (!address || address.trim() === '') {
        return false;
    }
    
    // 最低限の長さチェック
    if (address.trim().length < 2) {
        return false;
    }
    
    return true;
}

