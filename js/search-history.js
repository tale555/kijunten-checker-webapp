// 検索履歴管理モジュール

const HISTORY_STORAGE_KEY = 'kijunten_search_history';
const MAX_HISTORY_ITEMS = 10; // 最大履歴数

/**
 * 検索履歴を取得
 * @returns {Array} 検索履歴の配列
 */
function getSearchHistory() {
    try {
        const historyJson = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!historyJson) {
            return [];
        }
        const history = JSON.parse(historyJson);
        return Array.isArray(history) ? history : [];
    } catch (error) {
        console.error('検索履歴の取得に失敗しました:', error);
        return [];
    }
}

/**
 * 検索履歴を保存
 * @param {Array} history - 検索履歴の配列
 */
function saveSearchHistory(history) {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
        console.error('検索履歴の保存に失敗しました:', error);
    }
}

/**
 * 検索履歴に追加
 * @param {string} address - 検索した住所
 * @param {number} lat - 緯度（オプション）
 * @param {number} lon - 経度（オプション）
 */
function addToSearchHistory(address, lat = null, lon = null) {
    try {
        // 座標情報を除いた住所のみを取得
        const cleanAddress = address ? address.split('（')[0].trim() : '';
        
        if (!cleanAddress || cleanAddress.length === 0) {
            return;
        }
        
        let history = getSearchHistory();
        
        // 既存の履歴から同じ住所を削除（重複を防ぐ）
        history = history.filter(item => item.address !== cleanAddress);
        
        // 新しい履歴を先頭に追加
        const newItem = {
            address: cleanAddress,
            lat: lat,
            lon: lon,
            timestamp: new Date().toISOString()
        };
        
        history.unshift(newItem);
        
        // 最大履歴数を超えた場合は古いものを削除
        if (history.length > MAX_HISTORY_ITEMS) {
            history = history.slice(0, MAX_HISTORY_ITEMS);
        }
        
        saveSearchHistory(history);
    } catch (error) {
        console.error('検索履歴の追加に失敗しました:', error);
    }
}

/**
 * 検索履歴をクリア
 */
function clearSearchHistory() {
    try {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (error) {
        console.error('検索履歴のクリアに失敗しました:', error);
    }
}

/**
 * 検索履歴のHTMLを生成
 * @returns {string} 検索履歴のHTML
 */
function generateSearchHistoryHTML() {
    const history = getSearchHistory();
    
    if (history.length === 0) {
        return '<p class="history-empty">検索履歴がありません</p>';
    }
    
    let html = '<div class="search-history-list">';
    
    history.forEach((item, index) => {
        const date = new Date(item.timestamp);
        const dateStr = date.toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        html += `
            <div class="history-item" data-address="${escapeHtml(item.address)}" data-index="${index}">
                <div class="history-item-content">
                    <div class="history-item-address">${escapeHtml(item.address)}</div>
                    <div class="history-item-date">${dateStr}</div>
                </div>
                <button class="history-item-delete" data-index="${index}" title="削除">×</button>
            </div>
        `;
    });
    
    html += '</div>';
    html += '<div class="history-actions">';
    html += '<button class="btn-history-clear" id="clear-history-btn">履歴を全て削除</button>';
    html += '</div>';
    
    return html;
}

/**
 * HTMLエスケープ
 * @param {string} text - エスケープするテキスト
 * @returns {string} エスケープされたテキスト
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 検索履歴を表示
 * @param {HTMLElement} container - 履歴を表示するコンテナ要素
 */
function displaySearchHistory(container) {
    if (!container) {
        console.error('検索履歴のコンテナ要素が見つかりません');
        return;
    }
    
    container.innerHTML = generateSearchHistoryHTML();
    
    // 履歴項目のクリックイベントを設定
    const historyItems = container.querySelectorAll('.history-item');
    historyItems.forEach(item => {
        const address = item.getAttribute('data-address');
        item.addEventListener('click', (e) => {
            // 削除ボタンがクリックされた場合は履歴を削除
            if (e.target.classList.contains('history-item-delete')) {
                e.stopPropagation();
                const index = parseInt(e.target.getAttribute('data-index'));
                removeFromSearchHistory(index);
                displaySearchHistory(container);
                return;
            }
            
            // 履歴項目がクリックされた場合はその住所で検索
            if (address) {
                // 直接入力フォームに住所を設定
                const addressInput = document.getElementById('address-input');
                if (addressInput) {
                    // 直接入力タブをアクティブにする
                    const directInputTab = document.getElementById('direct-input-tab');
                    if (directInputTab) {
                        directInputTab.click();
                    }
                    
                    addressInput.value = address;
                    
                    // 検索ボタンの状態を更新
                    if (typeof updateSearchButtonState === 'function') {
                        updateSearchButtonState();
                    }
                    
                    // フォーカスを設定
                    addressInput.focus();
                }
            }
        });
    });
    
    // 履歴クリアボタンのイベントを設定
    const clearBtn = container.querySelector('#clear-history-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('検索履歴を全て削除しますか？')) {
                clearSearchHistory();
                displaySearchHistory(container);
            }
        });
    }
}

/**
 * 検索履歴から項目を削除
 * @param {number} index - 削除する項目のインデックス
 */
function removeFromSearchHistory(index) {
    try {
        let history = getSearchHistory();
        if (index >= 0 && index < history.length) {
            history.splice(index, 1);
            saveSearchHistory(history);
        }
    } catch (error) {
        console.error('検索履歴の削除に失敗しました:', error);
    }
}

