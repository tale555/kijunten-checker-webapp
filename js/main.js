// メインJavaScript
console.log('基準点チェッカー アプリケーション');

// DOM要素の取得（初期化時に再取得）
let addressInput = null;
let searchBtn = null;
let resultSection = null;
let errorSection = null;
let errorMessage = null;
let resultInfo = null;
let exportBtn = null;
let loadingIndicator = null;
let mapLoading = null;

// 現在の検索結果を保持
let currentSearchResult = null;
// 現在の基準点データを保持
let currentKijuntenData = null;
let currentKijuntenPoints = [];
// 現在の近傍判定結果を保持
let currentProximityResult = null;

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    console.log('アプリケーション初期化完了');
    
    // DOM要素を取得
    addressInput = document.getElementById('address-input');
    searchBtn = document.getElementById('search-btn');
    resultSection = document.getElementById('result-section');
    errorSection = document.getElementById('error-section');
    errorMessage = document.getElementById('error-message');
    resultInfo = document.getElementById('result-info');
    exportBtn = document.getElementById('export-btn');
    loadingIndicator = document.getElementById('loading-indicator');
    mapLoading = document.getElementById('map-loading');
    
    // 入力欄を空欄にする（起動時）
    if (addressInput) addressInput.value = '';
    const cityInput = document.getElementById('city-input');
    const townInput = document.getElementById('town-input');
    const latitudeInput = document.getElementById('latitude-input');
    const longitudeInput = document.getElementById('longitude-input');
    
    if (cityInput) cityInput.value = '';
    if (townInput) townInput.value = '';
    if (latitudeInput) latitudeInput.value = '';
    if (longitudeInput) longitudeInput.value = '';
    
    // 住所入力形式の初期化
    initializeAddressInputHandler();
    
    // 入力欄の変更を監視して検索ボタンの有効/無効を切り替え（直接入力用）
    if (addressInput) {
        addressInput.addEventListener('input', () => {
            updateSearchButtonState();
        });
        
        // Enterキーでも検索できるように（直接入力用）
        addressInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !searchBtn.disabled) {
                handleSearch();
            }
        });
    }
    
    // ドロップダウン形式でもEnterキーで検索できるように
    
    if (cityInput) {
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !searchBtn.disabled) {
                handleSearch();
            }
        });
    }
    if (townInput) {
        townInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !searchBtn.disabled) {
                handleSearch();
            }
        });
    }
    
    // 座標入力でもEnterキーで検索できるように
    if (latitudeInput) {
        latitudeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !searchBtn.disabled) {
                handleSearch();
            }
        });
    }
    if (longitudeInput) {
        longitudeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !searchBtn.disabled) {
                handleSearch();
            }
        });
    }
    
    // 検索ボタンのイベントリスナー
    searchBtn.addEventListener('click', handleSearch);
    
    // 出力ボタンのイベントリスナー
    exportBtn.addEventListener('click', handleExport);
    
    // 初期状態で検索ボタンを無効化
    searchBtn.disabled = true;
    
    // 検索履歴機能の初期化
    initializeSearchHistory();
    
    // URLパラメータから検索結果を読み込む（共有機能）
    loadFromURLParams();
});

/**
 * 検索処理を実行
 */
async function handleSearch() {
    const input = getAddressFromInput();
    
    // 座標入力の場合
    if (input && typeof input === 'object' && input.lat !== null && input.lon !== null) {
        // UI状態の更新
        setSearching(true);
        hideError();
        hideResult();
        
        try {
            // 座標から逆ジオコーディングで住所を取得
            const reverseAddress = await reverseGeocode(input.lat, input.lon);
            
            // 検索結果オブジェクトを作成
            const result = {
                lat: input.lat,
                lon: input.lon,
                address: reverseAddress || `座標: ${input.lat.toFixed(6)}, ${input.lon.toFixed(6)}`,
                prefectureCode: '34' // 広島県のコード（座標範囲チェック済み）
            };
            
            // 結果を保持
            currentSearchResult = result;
            
            // 検索履歴に追加（URLパラメータから読み込んだ場合は追加しない）
            if (!window.isLoadingFromURL) {
                addToSearchHistory(result.address, result.lat, result.lon);
                // 履歴を更新
                const historyContainer = document.getElementById('history-container');
                if (historyContainer && historyContainer.style.display !== 'none') {
                    displaySearchHistory(historyContainer);
                }
            }
            
            console.log('座標検索結果:', result);
            
            // 基準点データの読み込みと近傍判定を実行
            await processKijuntenDataForResult(result);
            
            // 処理完了
            setSearching(false);
            
        } catch (error) {
            console.error('座標検索エラー:', error);
            const errorMessage = getErrorMessage(error, 'geocode');
            showError(errorMessage);
            setSearching(false);
        }
        return;
    }
    
    // 住所入力の場合（従来の処理）
    const address = typeof input === 'string' ? input : '';
    
    // 入力検証
    const validationError = validateAddressInput(address);
    if (validationError) {
        showError(validationError);
        return;
    }
    
    // UI状態の更新
    setSearching(true);
    hideError();
    hideResult();
    
    try {
        // ジオコーディング実行
        const result = await geocodeAddress(address);
        
        // 結果を保持
        currentSearchResult = result;
        
        // 検索履歴に追加（URLパラメータから読み込んだ場合は追加しない）
        if (!window.isLoadingFromURL) {
            addToSearchHistory(result.address, result.lat, result.lon);
            // 履歴を更新
            const historyContainer = document.getElementById('history-container');
            if (historyContainer && historyContainer.style.display !== 'none') {
                displaySearchHistory(historyContainer);
            }
        }
        
        console.log('ジオコーディング結果:', result);
        
        // 基準点データの読み込みと近傍判定を実行
        await processKijuntenDataForResult(result);
        
    } catch (error) {
        console.error('ジオコーディングエラー:', error);
        const errorMessage = getErrorMessage(error, 'geocode');
        showError(errorMessage);
        showMapLoading(false);
    } finally {
        setSearching(false);
    }
}

/**
 * 基準点データの読み込みと近傍判定を実行
 * @param {Object} result - ジオコーディング結果
 */
async function processKijuntenDataForResult(result) {
    // 都道府県コードが取得できた場合、基準点データを読み込む
    if (result.prefectureCode) {
        try {
            // データ読み込み開始
            showMapLoading(true);
            
            // 基準点データを読み込み（キャッシュ付き）
            const kijuntenData = await loadKijuntenDataCached(result.prefectureCode);
            currentKijuntenData = kijuntenData;
            
            // 基準点の配列を抽出
            currentKijuntenPoints = extractKijuntenPoints(kijuntenData);
            
            console.log(`都道府県コード ${result.prefectureCode} の基準点データを読み込みました（${currentKijuntenPoints.length}点）`);
            
            // 近傍判定を実行（50m/100mルール）
            const proximityResult = checkProximityRule(result.lat, result.lon, currentKijuntenPoints);
            currentProximityResult = proximityResult;
            
            console.log('近傍判定結果:', proximityResult);
            
            // データ読み込み完了
            showMapLoading(false);
            
            // 地図を表示
            displayMap(result, proximityResult);
            
            // 結果を表示（近傍判定結果も含める）
            showResult(result, currentKijuntenPoints, proximityResult);
            
        } catch (dataError) {
            console.error('基準点データ読み込みエラー:', dataError);
            // データ読み込みエラーは警告として表示（検索は成功しているため）
            const dataErrorMessage = getErrorMessage(dataError, 'data');
            showResult(result, [], dataErrorMessage);
            showMapLoading(false);
        }
    } else {
        // 都道府県コードが取得できなかった場合
        console.warn('都道府県コードが取得できませんでした');
        showResult(result, []);
        showMapLoading(false);
    }
}

/**
 * 検索中のUI状態を設定
 * @param {boolean} isSearching - 検索中かどうか
 */
function setSearching(isSearching) {
    searchBtn.disabled = isSearching;
    
    // すべての入力欄を無効化/有効化
    const addressInput = document.getElementById('address-input');
    const cityInput = document.getElementById('city-input');
    const townInput = document.getElementById('town-input');
    const latitudeInput = document.getElementById('latitude-input');
    const longitudeInput = document.getElementById('longitude-input');
    const prefectureSelect = document.getElementById('prefecture-select');
    
    if (addressInput) addressInput.disabled = isSearching;
    if (cityInput) cityInput.disabled = isSearching;
    if (townInput) townInput.disabled = isSearching;
    if (latitudeInput) latitudeInput.disabled = isSearching;
    if (longitudeInput) longitudeInput.disabled = isSearching;
    if (prefectureSelect) prefectureSelect.disabled = isSearching;
    
    if (isSearching) {
        searchBtn.textContent = '検索中...';
        loadingIndicator.style.display = 'flex';
    } else {
        searchBtn.textContent = '検索';
        loadingIndicator.style.display = 'none';
        // 検索ボタンの状態を更新
        updateSearchButtonState();
    }
}

/**
 * 結果セクションを表示
 * @param {Object} result - ジオコーディング結果
 * @param {Array} kijuntenPoints - 基準点の配列（オプション）
 * @param {Object|string} proximityResultOrWarning - 近傍判定結果または警告メッセージ（オプション）
 */
function showResult(result, kijuntenPoints = [], proximityResultOrWarning = null) {
    // 結果情報を表示
    let infoHtml = `
        <h3>検索結果</h3>
        <p><strong>住所:</strong> ${result.address}</p>
        <p><strong>緯度:</strong> ${result.lat.toFixed(6)}</p>
        <p><strong>経度:</strong> ${result.lon.toFixed(6)}</p>
    `;
    
    if (result.prefecture) {
        infoHtml += `<p><strong>都道府県:</strong> ${result.prefecture}</p>`;
    }
    
    // 近傍判定結果の表示は削除（検索範囲、見つかった基準点数なども非表示）
    
    // リンクボタンを追加
    infoHtml += generateLinkButtonsHtml();
    
    resultInfo.innerHTML = infoHtml;
    
    // リンクボタンのイベントリスナーを追加
    setupLinkButtons(result);
    
    // URLを更新（共有用）
    updateURLForSharing(result);
    
    resultSection.style.display = 'block';
    errorSection.style.display = 'none';
}

/**
 * 結果セクションを非表示
 */
function hideResult() {
    resultSection.style.display = 'none';
}

/**
 * エラーメッセージを表示
 * @param {string} message - エラーメッセージ
 */
function showError(message) {
    errorMessage.textContent = message;
    errorSection.style.display = 'block';
    resultSection.style.display = 'none';
}

/**
 * エラーセクションを非表示
 */
function hideError() {
    errorSection.style.display = 'none';
}

/**
 * 地図読み込み中の表示を制御
 * @param {boolean} isLoading - 読み込み中かどうか
 */
function showMapLoading(isLoading) {
    if (mapLoading) {
        mapLoading.style.display = isLoading ? 'flex' : 'none';
    }
}

/**
 * 地図を表示（中心点、基準点、円を表示）
 * @param {Object} result - ジオコーディング結果
 * @param {Object} proximityResult - 近傍判定結果（オプション）
 */
function displayMap(result, proximityResult = null) {
    try {
        // 地図を初期化
        const mapInstance = initMap(result.lat, result.lon);
        
        if (!mapInstance) {
            console.error('地図の初期化に失敗しました');
            return;
        }
        
        // 中心点（住所）にマーカーを追加（赤色、ドラッグ可能）
        addMarker(result.lat, result.lon, result.address || '指定した住所', 'red', true);
        
        // マーカードラッグ時のコールバックを設定
        setMarkerDragCallback(async (newLat, newLon) => {
            // マーカーがドラッグされたら、現在の検索結果の座標を更新
            if (currentSearchResult) {
                currentSearchResult.lat = newLat;
                currentSearchResult.lon = newLon;
                
                // 逆ジオコーディングで座標から住所を取得
                console.log('=== マーカー位置更新開始 ===');
                console.log('新しい座標:', newLat, newLon);
                console.log('現在の住所:', currentSearchResult.address);
                
                const originalAddress = currentSearchResult.address || '';
                const cleanAddress = originalAddress.split('（')[0].trim();
                console.log('クリーンな住所:', cleanAddress);
                
                // 逆ジオコーディングを実行
                const reverseAddress = await reverseGeocode(newLat, newLon, cleanAddress);
                console.log('逆ジオコーディング結果:', reverseAddress);
                
                // 逆ジオコーディングで詳細な住所を取得
                let newAddress;
                
                if (reverseAddress && reverseAddress !== cleanAddress) {
                    // 逆ジオコーディングで住所が取得できた場合、その住所を使用
                    // 座標情報も追加して位置が変わったことを明確に示す
                    newAddress = generateAddressFromCoordinates(newLat, newLon, reverseAddress);
                    console.log('✅ 逆ジオコーディングで新しい住所を取得:', reverseAddress);
                    console.log('✅ 座標情報を含む住所:', newAddress);
                } else {
                    // 逆ジオコーディングで住所が取得できない場合、元の住所を保持しつつ座標情報を追加
                    newAddress = generateAddressFromCoordinates(newLat, newLon, cleanAddress);
                    console.log('⚠️ 逆ジオコーディングで新しい住所を取得できませんでした。元の住所を使用:', cleanAddress);
                    console.log('⚠️ 座標情報を含む住所:', newAddress);
                }
                
                // 住所を更新
                currentSearchResult.address = newAddress;
                console.log('✅ currentSearchResult.address を更新:', currentSearchResult.address);
                
                // リンクボタンを再生成してイベントリスナーを設定（より確実な方法）
                recreateLinkButtons(currentSearchResult);
                
                // 緯度経度と住所の表示も更新
                console.log('=== 表示更新を実行します ===');
                console.log('更新する住所:', newAddress);
                updateCoordinatesDisplay(newLat, newLon, newAddress);
                
                console.log('=== マーカー位置更新完了 ===');
                console.log('最終的な住所:', currentSearchResult.address);
            }
        });
        
        // 近傍判定結果がある場合
        if (proximityResult && proximityResult.radius) {
            const radius = proximityResult.radius;
            const points = proximityResult.points || [];
            
            // 円の色を決定（50mは青、100mはオレンジ）
            const circleColor = radius === 50 ? '#3498db' : '#f39c12';
            const circleLabel = `${radius}m範囲内に${points.length}点の基準点が見つかりました`;
            
            // 検索範囲の円を描画
            drawCircle(result.lat, result.lon, radius, circleColor, circleLabel);
            
            // 基準点をマーカーで表示（青色）
            if (points.length > 0) {
                addKijuntenMarkers(points);
            }
            
            console.log(`${radius}m範囲内に${points.length}点の基準点を表示しました`);
        } else if (proximityResult && proximityResult.message === '周辺基準点なし') {
            // 基準点がない場合も円は表示しない（要件に応じて調整可能）
            console.log('周辺基準点なし');
        }
        
        // 地図の表示範囲を調整（すべてのマーカーと円が表示されるように）
        setTimeout(() => {
            fitMapBounds();
        }, 300);
        
        console.log('地図を表示しました');
        
    } catch (error) {
        console.error('地図表示エラー:', error);
    }
}

/**
 * リンクボタンのHTMLを生成
 * @param {Object} result - ジオコーディング結果
 * @returns {string} ボタンのHTML
 */
function generateLinkButtonsHtml() {
    return `
        <div class="link-buttons" style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap; justify-content: space-between; align-items: center;">
            <div class="link-buttons-left" style="display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn-link" id="geoin-map-btn" style="padding: 8px 16px; background-color: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;">
                    地理院地図で確認する
                </button>
                <button class="btn-link" id="kijunten-service-btn" style="padding: 8px 16px; background-color: #27ae60; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;">
                    基準点成果等閲覧サービスで確認
                </button>
                <button class="btn-link" id="gaiku-chosa-btn" style="padding: 8px 16px; background-color: #9b59b6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;">
                    街区調査サイトで確認
                </button>
            </div>
            <div class="link-buttons-right">
                <button class="btn-link btn-link-share" id="share-url-btn" style="padding: 8px 16px; background-color: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem;">
                    この検索結果を共有
                </button>
            </div>
        </div>
        <p style="color: #7f8c8d; font-size: 0.85rem; margin-top: 10px;">
            💡 地図上のマーカーをドラッグするか、地図をダブルクリックして位置を調整できます
        </p>
    `;
}

/**
 * リンクボタンのイベントリスナーを設定
 * @param {Object} result - ジオコーディング結果
 */
function setupLinkButtons(result) {
    // 地理院地図ボタン
    const geoinBtn = document.getElementById('geoin-map-btn');
    if (geoinBtn) {
        // 既存のイベントリスナーを削除（onclick属性をクリア）
        geoinBtn.onclick = null;
        // 新しいイベントリスナーを設定（onclick属性を直接設定）
        geoinBtn.onclick = () => {
            openGeoinMap(result.lat, result.lon);
        };
    }
    
    // 基準点成果等閲覧サービスボタン
    const kijuntenBtn = document.getElementById('kijunten-service-btn');
    if (kijuntenBtn) {
        // 既存のイベントリスナーを削除（onclick属性をクリア）
        kijuntenBtn.onclick = null;
        // 新しいイベントリスナーを設定（onclick属性を直接設定）
        kijuntenBtn.onclick = async () => {
            await openKijuntenService(result.address, result.lat, result.lon);
        };
    }
    
    // 街区調査サイトボタン
    const gaikuChosaBtn = document.getElementById('gaiku-chosa-btn');
    if (gaikuChosaBtn) {
        // 既存のイベントリスナーを削除（onclick属性をクリア）
        gaikuChosaBtn.onclick = null;
        // 新しいイベントリスナーを設定（onclick属性を直接設定）
        gaikuChosaBtn.onclick = async () => {
            await openGaikuChosa(result.address);
        };
    }
    
    // URL共有ボタン
    const shareUrlBtn = document.getElementById('share-url-btn');
    if (shareUrlBtn) {
        // 既存のイベントリスナーを削除（onclick属性をクリア）
        shareUrlBtn.onclick = null;
        // 新しいイベントリスナーを設定（onclick属性を直接設定）
        shareUrlBtn.onclick = async () => {
            await shareSearchResult(result);
        };
    }
}

/**
 * リンクボタンを再生成してイベントリスナーを設定
 * @param {Object} result - ジオコーディング結果
 */
function recreateLinkButtons(result) {
    console.log('リンクボタンを再生成します', result);
    
    // ボタンの親要素を取得
    const resultInfo = document.getElementById('result-info');
    if (!resultInfo) {
        console.error('result-info要素が見つかりません');
        return;
    }
    
    // 既存のボタンコンテナを探す
    const linkButtonsContainer = resultInfo.querySelector('.link-buttons');
    if (linkButtonsContainer) {
        // ボタンコンテナとヒントメッセージを含む親要素を取得
        const hintMessage = linkButtonsContainer.nextElementSibling;
        const container = linkButtonsContainer.parentElement;
        
        // ボタンコンテナとヒントメッセージを削除
        linkButtonsContainer.remove();
        if (hintMessage && hintMessage.tagName === 'P') {
            hintMessage.remove();
        }
        
        // 新しいボタンHTMLを挿入
        container.insertAdjacentHTML('beforeend', generateLinkButtonsHtml());
        
        // 少し待ってからイベントリスナーを設定（DOMが完全に更新されるまで待つ）
        setTimeout(() => {
            setupLinkButtons(result);
            console.log('リンクボタンのイベントリスナーを設定しました');
        }, 10);
    } else {
        console.error('.link-buttons要素が見つかりません');
    }
}

/**
 * リンクボタンを更新（マーカードラッグ後の座標で更新）
 * 注意: この関数はsetupLinkButtonsを使用するように変更されました
 * @param {Object} result - ジオコーディング結果（更新された座標を含む）
 * @deprecated setupLinkButtonsを直接使用してください
 */
function updateLinkButtons(result) {
    // setupLinkButtonsを再実行することで、イベントリスナーを確実に再設定
    setupLinkButtons(result);
}

/**
 * 緯度経度と住所の表示を更新
 * @param {number} lat - 緯度
 * @param {number} lon - 経度
 * @param {string} address - 住所（オプション）
 */
function updateCoordinatesDisplay(lat, lon, address = null) {
    const resultInfo = document.getElementById('result-info');
    if (!resultInfo) {
        console.error('result-info要素が見つかりません');
        return;
    }
    
    console.log('=== updateCoordinatesDisplay 開始 ===');
    console.log('緯度:', lat, '経度:', lon, '住所:', address);
    
    // より確実な方法: DOM要素を直接更新
    const paragraphs = resultInfo.querySelectorAll('p');
    console.log('見つかった段落の数:', paragraphs.length);
    
    // 住所、緯度、経度の段落を探して更新
    let addressUpdated = false;
    let latUpdated = false;
    let lonUpdated = false;
    
    for (const p of paragraphs) {
        const text = p.textContent || p.innerText || '';
        const html = p.innerHTML || '';
        
        // 住所を更新
        if (!addressUpdated && (text.includes('住所:') || html.includes('住所:'))) {
            p.innerHTML = `<strong>住所:</strong> ${address || ''}`;
            console.log('✅ 住所を更新しました:', address);
            addressUpdated = true;
        }
        
        // 緯度を更新
        if (!latUpdated && (text.includes('緯度:') || html.includes('緯度:'))) {
            p.innerHTML = `<strong>緯度:</strong> ${lat.toFixed(6)}`;
            console.log('✅ 緯度を更新しました:', lat.toFixed(6));
            latUpdated = true;
        }
        
        // 経度を更新
        if (!lonUpdated && (text.includes('経度:') || html.includes('経度:'))) {
            p.innerHTML = `<strong>経度:</strong> ${lon.toFixed(6)}`;
            console.log('✅ 経度を更新しました:', lon.toFixed(6));
            lonUpdated = true;
        }
        
        // 全て更新できたら終了
        if (addressUpdated && latUpdated && lonUpdated) {
            break;
        }
    }
    
    // 更新できなかった項目をログに出力
    if (!addressUpdated) {
        console.error('❌ 住所の更新に失敗しました');
    }
    if (!latUpdated) {
        console.error('❌ 緯度の更新に失敗しました');
    }
    if (!lonUpdated) {
        console.error('❌ 経度の更新に失敗しました');
    }
    
    // リンクボタンを再設定（HTMLが変更された可能性があるため）
    if (currentSearchResult) {
        setupLinkButtons(currentSearchResult);
        console.log('✅ リンクボタンを再設定しました');
    }
    
    console.log('=== updateCoordinatesDisplay 完了 ===');
}

/**
 * A4出力処理を実行
 */
async function handleExport() {
    if (!currentSearchResult) {
        showError(ERROR_MESSAGES.EXPORT_NO_RESULT);
        return;
    }
    
    if (!isMapInitialized()) {
        showError(ERROR_MESSAGES.MAP_NOT_INITIALIZED);
        return;
    }
    
    try {
        await exportMap(currentSearchResult, currentProximityResult);
        console.log('A4出力が完了しました');
        
    } catch (error) {
        console.error('A4出力エラー:', error);
        const errorMessage = getErrorMessage(error, 'export');
        showError(errorMessage);
    }
}

/**
 * 検索履歴機能の初期化
 */
function initializeSearchHistory() {
    const historyContainer = document.getElementById('history-container');
    const historyToggleBtn = document.getElementById('history-toggle-btn');
    
    if (!historyContainer || !historyToggleBtn) {
        console.warn('検索履歴の要素が見つかりません');
        return;
    }
    
    // 履歴を表示
    displaySearchHistory(historyContainer);
    
    // 履歴の表示/非表示を切り替え
    historyToggleBtn.addEventListener('click', () => {
        const isVisible = historyContainer.style.display !== 'none';
        historyContainer.style.display = isVisible ? 'none' : 'block';
        const icon = historyToggleBtn.querySelector('.history-toggle-icon');
        if (icon) {
            icon.textContent = isVisible ? '▼' : '▲';
        }
    });
}

/**
 * URLパラメータから検索結果を読み込む（共有機能）
 */
async function loadFromURLParams() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const address = urlParams.get('address');
        const lat = urlParams.get('lat');
        const lon = urlParams.get('lon');
        
        if (address && lat && lon) {
            // URLパラメータがある場合、自動的に検索を実行
            console.log('URLパラメータから検索を実行:', { address, lat, lon });
            
            // URLパラメータから読み込んでいることを示すフラグを設定
            window.isLoadingFromURL = true;
            
            // 直接入力フォームに住所を設定
            const addressInput = document.getElementById('address-input');
            if (addressInput) {
                // 直接入力タブをアクティブにする
                const directInputTab = document.getElementById('direct-input-tab');
                if (directInputTab) {
                    directInputTab.click();
                }
                
                addressInput.value = address;
                
                // 検索を実行
                await handleSearch();
                
                // フラグをリセット
                window.isLoadingFromURL = false;
            }
        }
    } catch (error) {
        console.error('URLパラメータからの読み込みエラー:', error);
        window.isLoadingFromURL = false;
    }
}

/**
 * 検索結果をURLに反映（共有用）
 * @param {Object} result - 検索結果
 */
function updateURLForSharing(result) {
    try {
        if (!result || !result.address || result.lat === undefined || result.lon === undefined) {
            return;
        }
        
        // 座標情報を除いた住所のみを取得
        const cleanAddress = result.address.split('（')[0].trim();
        
        // URLパラメータを設定
        const urlParams = new URLSearchParams({
            address: cleanAddress,
            lat: result.lat.toString(),
            lon: result.lon.toString()
        });
        
        // URLを更新（履歴を追加しない）
        const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
        window.history.pushState({}, '', newUrl);
        
        console.log('URLを更新しました:', newUrl);
    } catch (error) {
        console.error('URL更新エラー:', error);
    }
}

/**
 * 検索結果を共有（URLをクリップボードにコピー）
 * @param {Object} result - 検索結果
 */
async function shareSearchResult(result) {
    try {
        if (!result || !result.address || result.lat === undefined || result.lon === undefined) {
            alert('検索結果が正しくありません。');
            return;
        }
        
        // 座標情報を除いた住所のみを取得
        const cleanAddress = result.address.split('（')[0].trim();
        
        // URLパラメータを設定
        const urlParams = new URLSearchParams({
            address: cleanAddress,
            lat: result.lat.toString(),
            lon: result.lon.toString()
        });
        
        // 完全なURLを生成
        const shareUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
        
        // クリップボードにコピー
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            alert('検索結果のURLをクリップボードにコピーしました。\n\nこのURLを共有すると、他の人が同じ検索結果を確認できます。');
            console.log('URLをクリップボードにコピーしました:', shareUrl);
        } else {
            // フォールバック: テキストエリアを使用
            const textarea = document.createElement('textarea');
            textarea.value = shareUrl;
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
                alert('検索結果のURLをクリップボードにコピーしました。\n\nこのURLを共有すると、他の人が同じ検索結果を確認できます。');
            } catch (error) {
                console.error('コピーに失敗しました:', error);
                // ユーザーに手動でコピーしてもらう
                prompt('以下のURLをコピーしてください:', shareUrl);
            }
            
            document.body.removeChild(textarea);
        }
    } catch (error) {
        console.error('URL共有エラー:', error);
        alert('URLのコピーに失敗しました。もう一度お試しください。');
    }
}

