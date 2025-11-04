// リンク生成とクリップボードコピーモジュール

/**
 * 地理院地図へのリンクを生成
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {number} zoom - ズームレベル（オプション、デフォルト15）
 * @returns {string} 地理院地図へのURL
 */
function generateGeoinMapLink(lat, lon, zoom = 15) {
    return `https://maps.gsi.go.jp/#${zoom}/${lat}/${lon}/`;
}

/**
 * 地理院地図を新しいタブで開く
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {number} zoom - ズームレベル（オプション、デフォルト15）
 */
function openGeoinMap(lat, lon, zoom = 15) {
    const url = generateGeoinMapLink(lat, lon, zoom);
    window.open(url, '_blank');
}

/**
 * 基準点成果等閲覧サービスのURL
 */
const KIJUNTEN_SERVICE_URL = 'https://service.gsi.go.jp/kijunten/app/map/';

/**
 * 街区調査サイトのURL
 */
const GAIKU_CHOSA_URL = 'https://gaikuchosa.mlit.go.jp/gaiku/system/map.html';

/**
 * 基準点成果等閲覧サービスを新しいタブで開き、住所名をクリップボードにコピー
 * @param {string} address - 住所名（例：「広島県広島市中区」）
 * @returns {Promise<void>}
 */
async function openKijuntenService(address, lat = null, lon = null) {
    try {
        // 座標情報を含む場合は、元の住所部分のみを抽出
        // 「（調整位置: ...）」の部分を除去して、元の住所のみをコピー
        const addressOnly = address.split('（')[0].trim();
        
        // 座標情報が含まれている場合（調整位置がある場合）は、座標情報も含めてコピー
        let copyText = addressOnly;
        let message = '住所名をクリップボードにコピーしました。\n基準点成果等閲覧サービスの検索バーに貼り付けてください。';
        
        // 座標情報が含まれている場合（調整位置がある場合）は、座標情報も含めてコピー
        // ただし、逆ジオコーディングで住所が取得できた場合は、その住所のみを使用
        if (address.includes('（調整位置:') && lat !== null && lon !== null) {
            // 座標情報を抽出
            const coordsMatch = address.match(/（調整位置:\s*([\d.]+),\s*([\d.]+)）/);
            if (coordsMatch) {
                const coordLat = coordsMatch[1];
                const coordLon = coordsMatch[2];
                // 住所と座標情報を一緒にコピー（改行で区切る）
                copyText = `${addressOnly}\n座標: ${coordLat}, ${coordLon}`;
                message = '住所名と座標情報をクリップボードにコピーしました。\n基準点成果等閲覧サービスの検索バーには住所名を貼り付けてください。\n\n※地図上の位置を調整したため、座標情報も含めてコピーしています。';
            }
        } else if (lat !== null && lon !== null) {
            // 逆ジオコーディングで住所が取得できた場合（座標情報が含まれていない場合）
            // 住所のみをコピー（座標情報は不要）
            copyText = addressOnly;
            message = '住所名をクリップボードにコピーしました。\n基準点成果等閲覧サービスの検索バーに貼り付けてください。\n\n※地図上の位置を調整したため、新しい位置の住所を取得しました。';
        }
        
        // 住所名（または住所+座標）をクリップボードにコピー
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(copyText);
            console.log('住所名をクリップボードにコピーしました:', copyText);
            showCopySuccessMessage(message);
        } else {
            // フォールバック: クリップボードAPIが使えない場合
            console.warn('クリップボードAPIが使用できません');
            showCopyFallback(copyText);
        }
        
        // 新しいタブで基準点成果等閲覧サービスを開く
        window.open(KIJUNTEN_SERVICE_URL, '_blank');
        
    } catch (error) {
        console.error('クリップボードへのコピーに失敗しました:', error);
        // フォールバック: 手動でコピーしてもらう
        const addressOnly = address.split('（')[0].trim();
        showCopyFallback(addressOnly);
        // 新しいタブで基準点成果等閲覧サービスを開く
        window.open(KIJUNTEN_SERVICE_URL, '_blank');
    }
}

/**
 * 座標をクリップボードにコピー（オプション）
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @returns {Promise<void>}
 */
async function copyCoordinates(lat, lon) {
    const coordinates = `${lat}, ${lon}`;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(coordinates);
            console.log('座標をクリップボードにコピーしました:', coordinates);
            showCopySuccessMessage('座標をクリップボードにコピーしました。');
        } else {
            showCopyFallback(coordinates, '座標');
        }
    } catch (error) {
        console.error('クリップボードへのコピーに失敗しました:', error);
        showCopyFallback(coordinates, '座標');
    }
}

/**
 * コピー成功メッセージを表示
 * @param {string} message - メッセージ
 */
function showCopySuccessMessage(message) {
    // 簡易的なアラート（必要に応じてより洗練されたUIに変更可能）
    alert(message);
}

/**
 * クリップボードAPIが使えない場合のフォールバック
 * @param {string} text - コピーするテキスト
 * @param {string} label - ラベル（オプション、例：「住所名」「座標」）
 */
function showCopyFallback(text, label = '住所名') {
    // テキストエリアを作成して選択可能にする
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0';
    
    document.body.appendChild(textarea);
    textarea.select();
    
    try {
        document.execCommand('copy');
        alert(`${label}をクリップボードにコピーしました。`);
    } catch (error) {
        console.error('コピーに失敗しました:', error);
        // ユーザーに手動でコピーしてもらう
        prompt(`${label}をコピーしてください:`, text);
    }
    
    document.body.removeChild(textarea);
}

/**
 * 街区調査サイトを新しいタブで開き、住所名をクリップボードにコピー
 * @param {string} address - 住所名（例：「広島県広島市中区」）
 * @returns {Promise<void>}
 */
async function openGaikuChosa(address) {
    try {
        // 街区調査サイトでは住所のコピペができないため、座標情報を含む形式で表示
        // ただし、サイトはドロップダウンボックスしかないため、住所名をコピーしても意味がない
        const addressOnly = address.split('（')[0].trim(); // 座標情報を除いた住所のみ
        
        // メッセージを表示（ドロップダウンボックスしかないことを説明）
        showCopySuccessMessage('街区調査サイトを開きました。\n住所はドロップダウンボックスから選択してください。\nコピー&ペーストはできません。\n\n参考住所: ' + addressOnly);
        
        // 新しいタブで街区調査サイトを開く
        window.open(GAIKU_CHOSA_URL, '_blank');
        
        console.log('街区調査サイトを開きました（住所コピー不可）:', addressOnly);
        
    } catch (error) {
        console.error('エラー:', error);
        // 新しいタブで街区調査サイトを開く
        window.open(GAIKU_CHOSA_URL, '_blank');
        alert('街区調査サイトを開きました。\n住所はドロップダウンボックスから選択してください。');
    }
}

