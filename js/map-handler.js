// 地図表示モジュール - Leafletを使用

let map = null; // グローバル変数で地図インスタンスを保持
let draggableMarker = null; // ドラッグ可能なマーカー（住所位置）を保持
let onMarkerDragCallback = null; // マーカードラッグ時のコールバック関数

/**
 * 地図を初期化
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {number} zoom - ズームレベル（オプション）
 * @returns {Object} Leafletの地図インスタンス
 */
function initMap(lat, lon, zoom = null) {
    // 既存の地図がある場合は削除
    if (map) {
        map.remove();
        map = null;
    }
    
    // ズームレベルが指定されていない場合は設定値を使用
    const initialZoom = zoom || CONFIG.MAP_INITIAL_ZOOM;
    
    // 地図を初期化
    map = L.map('map', {
        center: [lat, lon],
        zoom: initialZoom,
        zoomControl: true,
        attributionControl: true
    });
    
    // 国土地理院の地図タイルを追加
    L.tileLayer(`${CONFIG.GSI_TILE_BASE_URL}/{z}/{x}/{y}.png`, {
        attribution: CONFIG.GSI_TILE_ATTRIBUTION,
        maxZoom: 18,
        minZoom: 5
    }).addTo(map);
    
    // 地図が読み込まれたことを示す（少し待ってから）
    setTimeout(() => {
        map.invalidateSize();
    }, 100);
    
    // ダブルクリックでマーカーを移動する機能を追加
    map.on('dblclick', function(e) {
        const lat = e.latlng.lat;
        const lon = e.latlng.lng;
        
        console.log('=== 地図がダブルクリックされました ===');
        console.log('座標:', lat, lon);
        
        // ドラッグ可能なマーカーがある場合は移動
        if (draggableMarker) {
            console.log('マーカーを移動します:', lat, lon);
            draggableMarker.setLatLng([lat, lon]);
            
            // 地図の中心も移動（マーカーが画面内に表示されるように）
            map.setView([lat, lon], map.getZoom());
            
            // マーカードラッグ時のコールバックを実行（位置が更新されたことを通知）
            if (onMarkerDragCallback) {
                console.log('コールバックを実行します');
                onMarkerDragCallback(lat, lon);
            } else {
                console.warn('コールバックが設定されていません');
            }
            
            console.log('✅ マーカーがダブルクリック位置に移動しました:', lat, lon);
        } else {
            console.error('ドラッグ可能なマーカーが見つかりません');
        }
    });
    
    return map;
}

/**
 * 地図上にマーカーを追加
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {string} title - マーカーのタイトル（オプション）
 * @param {string} color - マーカーの色（オプション、デフォルトは赤）
 * @param {boolean} draggable - ドラッグ可能かどうか（オプション、デフォルトはfalse）
 * @returns {Object} Leafletのマーカー
 */
function addMarker(lat, lon, title = '', color = 'red', draggable = false) {
    if (!map) {
        console.error('地図が初期化されていません');
        return null;
    }
    
    // カスタムアイコンの色を設定
    const iconColor = color === 'red' ? '#e74c3c' : color === 'blue' ? '#3498db' : color;
    
    // カスタムアイコンを作成
    const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${iconColor}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
    });
    
    // マーカーを追加
    const markerOptions = {
        icon: customIcon,
        title: title,
        draggable: draggable
    };
    
    const marker = L.marker([lat, lon], markerOptions).addTo(map);
    
    // ドラッグ可能な場合、ドラッグイベントを追加
    if (draggable) {
        draggableMarker = marker;
        
        marker.on('dragend', function(e) {
            const position = marker.getLatLng();
            const newLat = position.lat;
            const newLon = position.lng;
            
            console.log('マーカーがドラッグされました:', newLat, newLon);
            
            // コールバック関数が設定されている場合は実行
            if (onMarkerDragCallback) {
                onMarkerDragCallback(newLat, newLon);
            }
        });
        
        // ポップアップにドラッグ可能であることを示すメッセージを追加
        marker.bindPopup(`${title || '指定した住所'}<br><small style="color: #7f8c8d;">ドラッグして位置を調整できます</small>`);
    } else {
        // ポップアップを追加（タイトルがある場合）
        if (title) {
            marker.bindPopup(title);
        }
    }
    
    return marker;
}

/**
 * 地図の中心を指定した座標に移動
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {number} zoom - ズームレベル（オプション）
 */
function setMapCenter(lat, lon, zoom = null) {
    if (!map) {
        console.error('地図が初期化されていません');
        return;
    }
    
    if (zoom) {
        map.setView([lat, lon], zoom);
    } else {
        map.setView([lat, lon]);
    }
    
    // 地図サイズを再計算
    setTimeout(() => {
        map.invalidateSize();
    }, 100);
}

/**
 * 地図をクリア（マーカーや円などを削除）
 */
function clearMap() {
    if (!map) {
        return;
    }
    
    // すべてのレイヤーをクリア
    map.eachLayer((layer) => {
        if (layer instanceof L.Marker || layer instanceof L.Circle || layer instanceof L.CircleMarker) {
            map.removeLayer(layer);
        }
    });
}

/**
 * 地図が初期化されているか確認
 * @returns {boolean} 地図が初期化されているかどうか
 */
function isMapInitialized() {
    return map !== null;
}

/**
 * 円を描画（検索範囲を表示）
 * @param {number} lat - 中心点の緯度
 * @param {number} lon - 中心点の経度
 * @param {number} radiusMeters - 半径（メートル）
 * @param {string} color - 円の色（オプション、デフォルトは青）
 * @param {string} label - ラベル（オプション）
 * @returns {Object} Leafletの円レイヤー
 */
function drawCircle(lat, lon, radiusMeters, color = '#3498db', label = '') {
    if (!map) {
        console.error('地図が初期化されていません');
        return null;
    }
    
    // 円のスタイルを設定
    const circleStyle = {
        color: color,
        fillColor: color,
        fillOpacity: 0.1,
        weight: 2,
        opacity: 0.8
    };
    
    // 円を描画
    const circle = L.circle([lat, lon], {
        radius: radiusMeters,
        ...circleStyle
    }).addTo(map);
    
    // ラベルがある場合はポップアップを追加
    if (label) {
        circle.bindPopup(label);
    }
    
    return circle;
}

/**
 * 基準点を複数表示
 * @param {Array} points - 基準点の配列 [{lat, lon, name, ...}, ...]
 * @returns {Array} マーカーの配列
 */
function addKijuntenMarkers(points) {
    if (!map) {
        console.error('地図が初期化されていません');
        return [];
    }
    
    if (!points || points.length === 0) {
        return [];
    }
    
    const markers = [];
    
    points.forEach((point, index) => {
        const title = point.name || `基準点${index + 1}`;
        const marker = addMarker(point.lat, point.lon, title, 'blue');
        if (marker) {
            markers.push(marker);
        }
    });
    
    return markers;
}

/**
 * マーカードラッグ時のコールバック関数を設定
 * @param {Function} callback - コールバック関数 (lat, lon) => void
 */
function setMarkerDragCallback(callback) {
    onMarkerDragCallback = callback;
}

/**
 * ドラッグ可能なマーカーの座標を取得
 * @returns {Object|null} {lat, lon} または null
 */
function getDraggableMarkerPosition() {
    if (draggableMarker) {
        const position = draggableMarker.getLatLng();
        return {
            lat: position.lat,
            lon: position.lng
        };
    }
    return null;
}

/**
 * すべてのマーカーと円を含めて表示範囲に合わせる
 */
function fitMapBounds() {
    if (!map) {
        return;
    }
    
    // すべてのマーカーと円の範囲を取得
    const bounds = [];
    
    map.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
            bounds.push(layer.getLatLng());
        } else if (layer instanceof L.Circle) {
            const circleBounds = layer.getBounds();
            bounds.push(circleBounds.getNorthEast());
            bounds.push(circleBounds.getSouthWest());
        }
    });
    
    if (bounds.length > 0) {
        const group = new L.featureGroup(bounds.map(latlng => L.marker(latlng)));
        map.fitBounds(group.getBounds().pad(0.2)); // 20%の余白を追加
    }
}

