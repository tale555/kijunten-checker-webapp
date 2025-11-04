// 設定ファイル - データソースとAPIエンドポイントの設定

const CONFIG = {
    // 国土地理院 住所検索API
    GSI_ADDRESS_API: 'https://msearch.gsi.go.jp/address-search/AddressSearch',
    
    // OpenStreetMap Nominatim API（逆ジオコーディング用）
    NOMINATIM_REVERSE_API: 'https://nominatim.openstreetmap.org/reverse',
    
    // HeartRails Geo API（逆ジオコーディング用、推奨）
    HEARTRAILS_GEO_API: 'https://geoapi.heartrails.com/api/json',
    
    // 国土地理院 地図タイル
    GSI_TILE_BASE_URL: 'https://cyberjapandata.gsi.go.jp/xyz/std',
    GSI_TILE_ATTRIBUTION: '© 国土地理院',
    
    // 基準点データのパス（都道府県別）
    KIJUNTEN_DATA_BASE_PATH: 'data/kijunten',
    
    // 検索範囲（メートル）
    SEARCH_RADIUS_50M: 50,
    SEARCH_RADIUS_100M: 100,
    
    // 判定ルール
    MIN_POINTS_FOR_50M: 2, // 50m範囲内に2点以上あれば50mを使用
    
    // 地図の初期設定
    MAP_INITIAL_ZOOM: 16,
    
    // A4サイズの設定（ピクセル、96dpi想定）
    A4_WIDTH_PX: 794,   // A4幅（mm）* 3.779528 = 210mm * 3.779528
    A4_HEIGHT_PX: 1123, // A4高（mm）* 3.779528 = 297mm * 3.779528
    // A4横向きサイズ（ランドスケープ）
    A4_LANDSCAPE_WIDTH_PX: 1123, // A4横向き幅（mm）* 3.779528 = 297mm * 3.779528
    A4_LANDSCAPE_HEIGHT_PX: 794,  // A4横向き高（mm）* 3.779528 = 210mm * 3.779528
    
    // 都道府県コードマッピング（住所から都道府県を判定する際に使用）
    PREFECTURE_CODE_MAP: {
        '北海道': '01',
        '青森県': '02',
        '岩手県': '03',
        '宮城県': '04',
        '秋田県': '05',
        '山形県': '06',
        '福島県': '07',
        '茨城県': '08',
        '栃木県': '09',
        '群馬県': '10',
        '埼玉県': '11',
        '千葉県': '12',
        '東京都': '13',
        '神奈川県': '14',
        '新潟県': '15',
        '富山県': '16',
        '石川県': '17',
        '福井県': '18',
        '山梨県': '19',
        '長野県': '20',
        '岐阜県': '21',
        '静岡県': '22',
        '愛知県': '23',
        '三重県': '24',
        '滋賀県': '25',
        '京都府': '26',
        '大阪府': '27',
        '兵庫県': '28',
        '奈良県': '29',
        '和歌山県': '30',
        '鳥取県': '31',
        '島根県': '32',
        '岡山県': '33',
        '広島県': '34',
        '山口県': '35',
        '徳島県': '36',
        '香川県': '37',
        '愛媛県': '38',
        '高知県': '39',
        '福岡県': '40',
        '佐賀県': '41',
        '長崎県': '42',
        '熊本県': '43',
        '大分県': '44',
        '宮崎県': '45',
        '鹿児島県': '46',
        '沖縄県': '47'
    }
};

// 外部で使用可能にする
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}

