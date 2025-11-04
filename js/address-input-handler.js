// 住所入力形式の切り替えとドロップダウン処理

/**
 * 都道府県リストを取得
 * @returns {Array} 都道府県名の配列
 */
function getPrefectureList() {
    return Object.keys(CONFIG.PREFECTURE_CODE_MAP).sort();
}

/**
 * 都道府県ドロップダウンを初期化
 */
function initializePrefectureDropdown() {
    const prefectureSelect = document.getElementById('prefecture-select');
    if (!prefectureSelect) return;
    
    const prefectures = getPrefectureList();
    
    // 広島県を先頭に持ってくる
    const hiroshimaIndex = prefectures.indexOf('広島県');
    if (hiroshimaIndex > -1) {
        prefectures.splice(hiroshimaIndex, 1);
        prefectures.unshift('広島県');
    }
    
    prefectures.forEach(prefecture => {
        const option = document.createElement('option');
        option.value = prefecture;
        option.textContent = prefecture;
        prefectureSelect.appendChild(option);
    });
}

/**
 * タブの切り替え
 */
function setupAddressInputTabs() {
    const directInputTab = document.getElementById('direct-input-tab');
    const dropdownInputTab = document.getElementById('dropdown-input-tab');
    const coordinateInputTab = document.getElementById('coordinate-input-tab');
    const directInputForm = document.getElementById('direct-input-form');
    const dropdownInputForm = document.getElementById('dropdown-input-form');
    const coordinateInputForm = document.getElementById('coordinate-input-form');
    
    if (!directInputTab || !dropdownInputTab || !coordinateInputTab || 
        !directInputForm || !dropdownInputForm || !coordinateInputForm) {
        return;
    }
    
    // 直接入力タブをクリック
    directInputTab.addEventListener('click', () => {
        directInputTab.classList.add('active');
        dropdownInputTab.classList.remove('active');
        coordinateInputTab.classList.remove('active');
        directInputForm.style.display = 'block';
        dropdownInputForm.style.display = 'none';
        coordinateInputForm.style.display = 'none';
        
        // 検索ボタンの有効/無効を更新
        updateSearchButtonState();
    });
    
    // 選択入力タブをクリック
    dropdownInputTab.addEventListener('click', () => {
        dropdownInputTab.classList.add('active');
        directInputTab.classList.remove('active');
        coordinateInputTab.classList.remove('active');
        directInputForm.style.display = 'none';
        dropdownInputForm.style.display = 'block';
        coordinateInputForm.style.display = 'none';
        
        // 検索ボタンの有効/無効を更新
        updateSearchButtonState();
    });
    
    // 座標入力タブをクリック
    coordinateInputTab.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('座標入力タブがクリックされました');
        
        coordinateInputTab.classList.add('active');
        directInputTab.classList.remove('active');
        dropdownInputTab.classList.remove('active');
        directInputForm.style.display = 'none';
        dropdownInputForm.style.display = 'none';
        coordinateInputForm.style.display = 'block';
        
        // 検索ボタンの有効/無効を更新
        updateSearchButtonState();
    });
    
    console.log('タブのイベントリスナーを設定しました');
}

/**
 * 現在選択されている入力形式から住所を取得
 * @returns {string|Object|null} 住所文字列、または座標オブジェクト {lat, lon}、またはnull
 */
function getAddressFromInput() {
    const directInputTab = document.getElementById('direct-input-tab');
    const coordinateInputTab = document.getElementById('coordinate-input-tab');
    
    if (coordinateInputTab && coordinateInputTab.classList.contains('active')) {
        // 座標入力形式
        const latitudeInput = document.getElementById('latitude-input');
        const longitudeInput = document.getElementById('longitude-input');
        
        const lat = latitudeInput ? parseFloat(latitudeInput.value) : null;
        const lon = longitudeInput ? parseFloat(longitudeInput.value) : null;
        
        if (lat !== null && lon !== null && !isNaN(lat) && !isNaN(lon)) {
            return { lat, lon };
        }
        return null;
    } else if (directInputTab && directInputTab.classList.contains('active')) {
        // 直接入力形式
        const addressInput = document.getElementById('address-input');
        return addressInput ? addressInput.value.trim() : '';
    } else {
        // ドロップダウン形式
        const prefectureSelect = document.getElementById('prefecture-select');
        const cityInput = document.getElementById('city-input');
        const townInput = document.getElementById('town-input');
        
        const parts = [];
        
        if (prefectureSelect && prefectureSelect.value) {
            parts.push(prefectureSelect.value);
        }
        
        if (cityInput && cityInput.value.trim()) {
            parts.push(cityInput.value.trim());
        }
        
        if (townInput && townInput.value.trim()) {
            parts.push(townInput.value.trim());
        }
        
        return parts.join('');
    }
}

/**
 * 検索ボタンの有効/無効を更新
 */
function updateSearchButtonState() {
    const input = getAddressFromInput();
    const searchBtn = document.getElementById('search-btn');
    
    if (searchBtn) {
        const coordinateInputTab = document.getElementById('coordinate-input-tab');
        const directInputTab = document.getElementById('direct-input-tab');
        
        if (coordinateInputTab && coordinateInputTab.classList.contains('active')) {
            // 座標入力形式の場合は緯度経度が入力されているか確認
            if (input && typeof input === 'object' && input.lat !== null && input.lon !== null) {
                // 座標の範囲をチェック（広島県の範囲）
                const isValidCoordinate = 
                    input.lat >= 34.0 && input.lat <= 34.9 &&
                    input.lon >= 132.0 && input.lon <= 133.5;
                searchBtn.disabled = !isValidCoordinate;
            } else {
                searchBtn.disabled = true;
            }
        } else if (directInputTab && directInputTab.classList.contains('active')) {
            // 直接入力形式の場合は従来の検証を使用
            const address = typeof input === 'string' ? input : '';
            searchBtn.disabled = !validateAddress(address);
        } else {
            // ドロップダウン形式の場合は都道府県が選択されているか確認
            const address = typeof input === 'string' ? input : '';
            const prefectureSelect = document.getElementById('prefecture-select');
            const hasPrefecture = prefectureSelect && prefectureSelect.value !== '';
            const hasInput = address.length > 0;
            searchBtn.disabled = !hasPrefecture || !hasInput;
        }
    }
}

/**
 * 住所入力欄の変更を監視
 */
function setupAddressInputListeners() {
    // 直接入力欄
    const addressInput = document.getElementById('address-input');
    if (addressInput) {
        addressInput.addEventListener('input', () => {
            updateSearchButtonState();
        });
    }
    
    // ドロップダウン形式の入力欄
    const prefectureSelect = document.getElementById('prefecture-select');
    const cityInput = document.getElementById('city-input');
    const townInput = document.getElementById('town-input');
    
    if (prefectureSelect) {
        prefectureSelect.addEventListener('change', () => {
            updateSearchButtonState();
        });
    }
    
    if (cityInput) {
        cityInput.addEventListener('input', () => {
            updateSearchButtonState();
        });
    }
    
    if (townInput) {
        townInput.addEventListener('input', () => {
            updateSearchButtonState();
        });
    }
    
    // 座標入力欄
    const latitudeInput = document.getElementById('latitude-input');
    const longitudeInput = document.getElementById('longitude-input');
    
    if (latitudeInput) {
        latitudeInput.addEventListener('input', () => {
            updateSearchButtonState();
        });
    }
    
    if (longitudeInput) {
        longitudeInput.addEventListener('input', () => {
            updateSearchButtonState();
        });
    }
}

/**
 * 初期化
 */
function initializeAddressInputHandler() {
    initializePrefectureDropdown();
    setupAddressInputTabs();
    setupAddressInputListeners();
}

