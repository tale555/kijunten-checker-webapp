// 近傍判定モジュール - 50m/100m範囲内の基準点を検索

/**
 * 指定した座標から指定した半径内の基準点を検索
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {number} radiusMeters - 半径（メートル）
 * @param {Array} kijuntenPoints - 基準点の配列 [{lat, lon, ...}]
 * @returns {Array} 範囲内の基準点の配列
 */
function findPointsWithinRadius(lat, lon, radiusMeters, kijuntenPoints) {
    if (!kijuntenPoints || kijuntenPoints.length === 0) {
        return [];
    }
    
    // turf.jsが読み込まれているかチェック
    if (typeof turf === 'undefined') {
        console.error('turf.jsが読み込まれていません');
        // turf.jsが無い場合のフォールバック（簡易計算）
        return findPointsWithinRadiusFallback(lat, lon, radiusMeters, kijuntenPoints);
    }
    
    const centerPoint = turf.point([lon, lat]);
    
    // メートルをキロメートルに変換（turf.jsの距離計算はキロメートル）
    const radiusKm = radiusMeters / 1000;
    
    // 円を作成
    const circle = turf.circle(centerPoint, radiusKm, {
        units: 'kilometers',
        steps: 64
    });
    
    // 範囲内の点を検索
    const pointsWithinCircle = kijuntenPoints.filter(point => {
        const pointFeature = turf.point([point.lon, point.lat]);
        return turf.booleanPointInPolygon(pointFeature, circle);
    });
    
    return pointsWithinCircle;
}

/**
 * turf.jsが無い場合のフォールバック（簡易計算）
 * ハーバーサイン公式を使用して距離を計算
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {number} radiusMeters - 半径（メートル）
 * @param {Array} kijuntenPoints - 基準点の配列
 * @returns {Array} 範囲内の基準点の配列
 */
function findPointsWithinRadiusFallback(lat, lon, radiusMeters, kijuntenPoints) {
    const pointsWithinRadius = [];
    
    for (const point of kijuntenPoints) {
        const distance = calculateDistance(lat, lon, point.lat, point.lon);
        if (distance <= radiusMeters) {
            pointsWithinRadius.push(point);
        }
    }
    
    return pointsWithinRadius;
}

/**
 * 2点間の距離を計算（ハーバーサイン公式）
 * @param {number} lat1 - 地点1の緯度
 * @param {number} lon1 - 地点1の経度
 * @param {number} lat2 - 地点2の緯度
 * @param {number} lon2 - 地点2の経度
 * @returns {number} 距離（メートル）
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // 地球の半径（メートル）
    
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c;
}

/**
 * 度をラジアンに変換
 * @param {number} degrees - 度
 * @returns {number} ラジアン
 */
function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * 50m/100mの判定ルールを適用
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {Array} kijuntenPoints - 基準点の配列
 * @returns {Object} 判定結果 {radius: 50または100, points: 基準点の配列, message: メッセージ}
 */
function checkProximityRule(lat, lon, kijuntenPoints) {
    if (!kijuntenPoints || kijuntenPoints.length === 0) {
        return {
            radius: null,
            points: [],
            message: '基準点データがありません'
        };
    }
    
    // 50m範囲内の基準点を検索
    const points50m = findPointsWithinRadius(lat, lon, CONFIG.SEARCH_RADIUS_50M, kijuntenPoints);
    
    // 50m範囲内に2点以上ある場合
    if (points50m.length >= CONFIG.MIN_POINTS_FOR_50M) {
        return {
            radius: CONFIG.SEARCH_RADIUS_50M,
            points: points50m,
            count: points50m.length,
            message: `50m範囲内に基準点が${points50m.length}点見つかりました`
        };
    }
    
    // 50m範囲内に1点以下の場合は100mをチェック
    const points100m = findPointsWithinRadius(lat, lon, CONFIG.SEARCH_RADIUS_100M, kijuntenPoints);
    
    // 100m範囲内に1点以上ある場合
    if (points100m.length > 0) {
        return {
            radius: CONFIG.SEARCH_RADIUS_100M,
            points: points100m,
            count: points100m.length,
            message: `100m範囲内に基準点が${points100m.length}点見つかりました`
        };
    }
    
    // 100m範囲内にも基準点がない場合
    return {
        radius: null,
        points: [],
        count: 0,
        message: '周辺基準点なし'
    };
}

/**
 * 判定結果をフォーマットして表示用の文字列を生成
 * @param {Object} result - checkProximityRuleの結果
 * @returns {string} フォーマットされた文字列
 */
function formatProximityResult(result) {
    if (result.radius === null) {
        return result.message;
    }
    
    const radiusLabel = result.radius === 50 ? '50m' : '100m';
    return `${radiusLabel}範囲内に基準点が${result.count}点見つかりました`;
}

