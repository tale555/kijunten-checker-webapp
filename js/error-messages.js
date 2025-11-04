// エラーメッセージ管理モジュール

/**
 * エラーメッセージの定義
 */
const ERROR_MESSAGES = {
    // 入力エラー
    ADDRESS_EMPTY: '住所を入力してください。\n例：「広島県広島市中区大手町1丁目」',
    ADDRESS_TOO_SHORT: '住所が短すぎます。\n「都道府県名」から入力してください。\n例：「広島県広島市中区」',
    ADDRESS_INVALID: '住所の形式が正しくありません。\n「都道府県名 + 市区町村名 + 町名」の形式で入力してください。\n例：「広島県広島市中区大手町1丁目」',
    
    // ジオコーディングエラー
    GEOCODE_NOT_FOUND: '❌ 住所が見つかりませんでした\n\n以下の点を確認してください：\n・「広島県」から始まる住所か確認\n・都道府県名を含めて入力してください\n・郵便番号や建物名を削除してみてください\n・別の住所でお試しください\n\n【入力例】\n✅ 広島県広島市中区大手町1丁目\n✅ 広島県広島市安芸区矢野東\n❌ 730-0051（郵便番号のみ）\n❌ 大手町1丁目（都道府県名なし）',
    GEOCODE_API_ERROR: '⚠️ 住所検索サービスでエラーが発生しました\n\n考えられる原因：\n・サービスが一時的に利用できない\n・サーバーに問題が発生している\n\n【対処方法】\n・しばらく待ってから再度お試しください\n・数分後に再度検索してください',
    GEOCODE_NETWORK_ERROR: '⚠️ インターネット接続エラー\n\n【確認事項】\n・Wi-Fiやモバイルデータが接続されているか確認\n・他のウェブサイトが開けるか確認\n・ネットワーク設定を確認\n\n【対処方法】\n・接続を確認してから再度お試しください',
    GEOCODE_TIMEOUT: '⏱️ 住所検索に時間がかかりすぎています\n\n【対処方法】\n・もう一度お試しください\n・ネットワーク接続を確認してください\n・しばらく待ってから再度検索してください',
    
    // 基準点データエラー
    DATA_NOT_LOADED: '⚠️ 基準点データを読み込めませんでした\n\n【考えられる原因】\n・都道府県が正しく判定されていない\n・データファイルが見つからない\n\n【対処方法】\n・住所を「広島県」から始まる形式で入力してください\n・ページを再読み込みしてください',
    DATA_FILE_NOT_FOUND: '❌ 基準点データファイルが見つかりませんでした\n\n【対処方法】\n・ページを再読み込みしてください\n・しばらく待ってから再度お試しください',
    DATA_INVALID_FORMAT: '⚠️ 基準点データの形式が正しくありません\n\n【対処方法】\n・ページを再読み込みしてください\n・問題が続く場合は、管理者にお問い合わせください',
    DATA_NETWORK_ERROR: '⚠️ 基準点データの読み込み中にネットワークエラーが発生しました\n\n【確認事項】\n・インターネット接続を確認してください\n・Wi-Fiやモバイルデータが接続されているか確認\n\n【対処方法】\n・接続を確認してから再度お試しください',
    
    // 地図エラー
    MAP_NOT_INITIALIZED: '⚠️ 地図が表示されていません\n\n【対処方法】\n・まず住所を検索してください\n・検索結果が表示されたら、地図が自動的に表示されます',
    MAP_DISPLAY_ERROR: '❌ 地図の表示中にエラーが発生しました\n\n【対処方法】\n・ページを再読み込みしてください\n・ブラウザのキャッシュをクリアしてください（Ctrl+Shift+Delete）\n・別のブラウザでお試しください',
    
    // 出力エラー
    EXPORT_NO_RESULT: '⚠️ 検索結果がありません\n\n【対処方法】\n・まず住所を検索してから出力してください\n・検索結果が表示されていることを確認してください',
    EXPORT_MAP_NOT_READY: '⏳ 地図が準備できていません\n\n【対処方法】\n・地図が完全に読み込まれるまでお待ちください\n・数秒後に再度お試しください',
    EXPORT_ERROR: '❌ 出力中にエラーが発生しました\n\n【対処方法】\n・もう一度お試しください\n・ページを再読み込みしてから再度お試しください',
    EXPORT_TIMEOUT: '⏱️ 出力に時間がかかりすぎています\n\n【対処方法】\n・もう一度お試しください\n・地図が完全に読み込まれるまで待ってから再度お試しください',
    
    // 一般的なエラー
    UNKNOWN_ERROR: '❌ 予期しないエラーが発生しました\n\n【対処方法】\n・ページを再読み込みしてください（F5キーまたはCtrl+R）\n・しばらく待ってから再度お試しください\n・問題が続く場合は、管理者にお問い合わせください',
    NETWORK_ERROR: '⚠️ ネットワークエラーが発生しました\n\n【確認事項】\n・インターネット接続を確認してください\n・Wi-Fiやモバイルデータが接続されているか確認\n・他のウェブサイトが開けるか確認\n\n【対処方法】\n・接続を確認してから再度お試しください',
    TIMEOUT_ERROR: '⏱️ タイムアウトエラーが発生しました\n\n【対処方法】\n・もう一度お試しください\n・ネットワーク接続を確認してください\n・しばらく待ってから再度お試しください'
};

/**
 * エラーの種類を判定して適切なメッセージを返す
 * @param {Error} error - エラーオブジェクト
 * @param {string} context - エラーが発生したコンテキスト（'geocode', 'data', 'map', 'export'など）
 * @returns {string} ユーザー向けのわかりやすいメッセージ
 */
function getErrorMessage(error, context = 'general') {
    if (!error) {
        return ERROR_MESSAGES.UNKNOWN_ERROR;
    }
    
    const errorMessage = error.message || '';
    const errorString = errorMessage.toLowerCase();
    
    // コンテキストに応じたエラー判定
    switch (context) {
        case 'geocode':
            if (errorString.includes('住所が見つかりません') || errorString.includes('address not found')) {
                return ERROR_MESSAGES.GEOCODE_NOT_FOUND;
            }
            if (errorString.includes('apiエラー') || errorString.includes('api error')) {
                return ERROR_MESSAGES.GEOCODE_API_ERROR;
            }
            if (errorString.includes('ネットワーク') || errorString.includes('network') || errorString.includes('fetch failed')) {
                return ERROR_MESSAGES.GEOCODE_NETWORK_ERROR;
            }
            if (errorString.includes('タイムアウト') || errorString.includes('timeout')) {
                return ERROR_MESSAGES.GEOCODE_TIMEOUT;
            }
            break;
            
        case 'data':
            if (errorString.includes('データが見つかりません') || errorString.includes('file not found') || errorString.includes('404')) {
                return ERROR_MESSAGES.DATA_FILE_NOT_FOUND;
            }
            if (errorString.includes('ネットワーク') || errorString.includes('network') || errorString.includes('fetch failed')) {
                return ERROR_MESSAGES.DATA_NETWORK_ERROR;
            }
            if (errorString.includes('形式') || errorString.includes('format') || errorString.includes('invalid')) {
                return ERROR_MESSAGES.DATA_INVALID_FORMAT;
            }
            if (errorString.includes('読み込めません')) {
                return ERROR_MESSAGES.DATA_NOT_LOADED;
            }
            break;
            
        case 'map':
            if (errorString.includes('初期化') || errorString.includes('initialized')) {
                return ERROR_MESSAGES.MAP_NOT_INITIALIZED;
            }
            if (errorString.includes('表示')) {
                return ERROR_MESSAGES.MAP_DISPLAY_ERROR;
            }
            break;
            
        case 'export':
            if (errorString.includes('検索結果') || errorString.includes('result')) {
                return ERROR_MESSAGES.EXPORT_NO_RESULT;
            }
            if (errorString.includes('準備') || errorString.includes('ready')) {
                return ERROR_MESSAGES.EXPORT_MAP_NOT_READY;
            }
            if (errorString.includes('タイムアウト') || errorString.includes('timeout')) {
                return ERROR_MESSAGES.EXPORT_TIMEOUT;
            }
            return ERROR_MESSAGES.EXPORT_ERROR;
            
        default:
            if (errorString.includes('ネットワーク') || errorString.includes('network') || errorString.includes('fetch failed')) {
                return ERROR_MESSAGES.NETWORK_ERROR;
            }
            if (errorString.includes('タイムアウト') || errorString.includes('timeout')) {
                return ERROR_MESSAGES.TIMEOUT_ERROR;
            }
    }
    
    // デフォルトのメッセージを返す
    return error.message || ERROR_MESSAGES.UNKNOWN_ERROR;
}

/**
 * 入力検証エラーメッセージを返す
 * @param {string} address - 入力された住所
 * @returns {string|null} エラーメッセージ（エラーがない場合はnull）
 */
function validateAddressInput(address) {
    if (!address || address.trim() === '') {
        return ERROR_MESSAGES.ADDRESS_EMPTY;
    }
    
    if (address.trim().length < 2) {
        return ERROR_MESSAGES.ADDRESS_TOO_SHORT;
    }
    
    return null;
}

