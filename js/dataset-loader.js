// 基準点データセット読み込みモジュール

/**
 * 都道府県コードから基準点データファイルのパスを生成
 * @param {string} prefectureCode - 都道府県コード（2桁）
 * @returns {string} データファイルのパス
 */
function getDatasetPath(prefectureCode) {
    if (!prefectureCode) {
        throw new Error('都道府県コードが指定されていません');
    }
    
    // 2桁にゼロパディング
    const code = prefectureCode.padStart(2, '0');
    return `${CONFIG.KIJUNTEN_DATA_BASE_PATH}/prefecture_${code}.geojson`;
}

/**
 * 基準点データを読み込む
 * @param {string} prefectureCode - 都道府県コード（2桁）
 * @returns {Promise<Object>} GeoJSONデータ
 * @throws {Error} データ読み込みエラー
 */
async function loadKijuntenData(prefectureCode) {
    if (!prefectureCode) {
        throw new Error('都道府県コードが指定されていません');
    }
    
    const filePath = getDatasetPath(prefectureCode);
    
    try {
        const response = await fetch(filePath);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`都道府県コード ${prefectureCode} のデータが見つかりません`);
            }
            throw new Error(`データ読み込みエラー: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // GeoJSON形式の検証
        if (!data.type || data.type !== 'FeatureCollection') {
            throw new Error('無効なGeoJSON形式です');
        }
        
        if (!data.features || !Array.isArray(data.features)) {
            throw new Error('GeoJSONのfeaturesが無効です');
        }
        
        return data;
        
    } catch (error) {
        if (error.message.includes('都道府県コード')) {
            throw error;
        } else if (error.message.includes('データ読み込みエラー')) {
            throw error;
        } else if (error.message.includes('fetch')) {
            throw new Error('ネットワークエラーが発生しました。インターネット接続を確認してください。');
        } else {
            throw error;
        }
    }
}

/**
 * 読み込んだ基準点データをキャッシュする（オプション）
 */
const dataCache = {};

/**
 * キャッシュを使用して基準点データを読み込む
 * @param {string} prefectureCode - 都道府県コード（2桁）
 * @returns {Promise<Object>} GeoJSONデータ
 */
async function loadKijuntenDataCached(prefectureCode) {
    // キャッシュに存在する場合はそれを返す
    if (dataCache[prefectureCode]) {
        console.log(`都道府県コード ${prefectureCode} のデータをキャッシュから読み込み`);
        return dataCache[prefectureCode];
    }
    
    // データを読み込む
    const data = await loadKijuntenData(prefectureCode);
    
    // キャッシュに保存
    dataCache[prefectureCode] = data;
    
    return data;
}

/**
 * GeoJSONデータから基準点の配列を取得
 * @param {Object} geojsonData - GeoJSONデータ
 * @returns {Array} 基準点の配列 [{lat, lon, name, height, type, ...}]
 */
function extractKijuntenPoints(geojsonData) {
    if (!geojsonData || !geojsonData.features) {
        return [];
    }
    
    return geojsonData.features.map(feature => {
        const coords = feature.geometry.coordinates;
        const props = feature.properties || {};
        
        return {
            lon: coords[0],  // 経度
            lat: coords[1],  // 緯度
            name: props.name || '',
            height: props.height || null,
            type: props.type || '',
            prefecture: props.prefecture || '',
            properties: props // 元のプロパティも保持
        };
    });
}

