// A4出力モジュール - jsPDF + html2canvasを使用

/**
 * 地図をA4サイズでPDF/PNGとして出力
 * @param {Object} result - ジオコーディング結果
 * @param {Object} proximityResult - 近傍判定結果（オプション）
 * @param {string} format - 出力形式 ('pdf' または 'png')
 * @returns {Promise<void>}
 */
async function exportToA4(result, proximityResult = null, format = 'pdf') {
    if (!result) {
        throw new Error('検索結果がありません');
    }
    
    if (!map) {
        throw new Error('地図が表示されていません');
    }
    
    try {
        // 出力ボタンを無効化（処理中、印刷の場合は不要だが念のため）
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            exportBtn.disabled = true;
            exportBtn.textContent = '印刷中...';
        }
        
        // 地図コンテナを取得
        const mapContainer = document.getElementById('map');
        if (!mapContainer) {
            throw new Error('地図コンテナが見つかりません');
        }
        
        // 地図のサイズを再計算（確実に描画するため）
        map.invalidateSize();
        
        // 少し待ってからキャプチャ（地図の描画完了を待つ）
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // html2canvasで地図をキャプチャ
        const canvas = await html2canvas(mapContainer, {
            backgroundColor: '#ffffff',
            scale: 2, // 高解像度でキャプチャ
            useCORS: true,
            logging: false,
            width: mapContainer.offsetWidth,
            height: mapContainer.offsetHeight
        });
        
        if (format === 'pdf') {
            // PDFとして出力
            await exportToPDF(canvas, result, proximityResult);
        } else {
            // PNGとして出力
            await exportToPNG(canvas, result);
        }
        
        // 出力ボタンを再有効化（印刷の場合は不要だが念のため）
        if (exportBtn) {
            exportBtn.disabled = false;
            exportBtn.textContent = '印刷';
        }
        
    } catch (error) {
        console.error('出力エラー:', error);
        throw error;
    }
}

/**
 * 地図をPDFとして出力
 * @param {HTMLCanvasElement} canvas - キャプチャしたcanvas
 * @param {Object} result - ジオコーディング結果
 * @param {Object} proximityResult - 近傍判定結果（オプション）
 */
async function exportToPDF(canvas, result, proximityResult = null) {
    // jsPDFのインスタンスを作成（横向き）
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: 'landscape', // 横向き
        unit: 'px',
        format: [CONFIG.A4_LANDSCAPE_WIDTH_PX, CONFIG.A4_LANDSCAPE_HEIGHT_PX]
    });
    
    // キャンバスの画像データを取得
    const imgData = canvas.toDataURL('image/png', 1.0);
    
    // 画像のサイズをA4横向きに合わせて計算
    const pdfWidth = CONFIG.A4_LANDSCAPE_WIDTH_PX;
    const pdfHeight = CONFIG.A4_LANDSCAPE_HEIGHT_PX;
    
    // 画像のアスペクト比を維持しながらA4横向きに収める
    const imgAspectRatio = canvas.width / canvas.height;
    const pdfAspectRatio = pdfWidth / pdfHeight;
    
    let finalWidth, finalHeight;
    
    if (imgAspectRatio > pdfAspectRatio) {
        // 画像の方が横長：幅に合わせる
        finalWidth = pdfWidth;
        finalHeight = (canvas.height * pdfWidth) / canvas.width;
    } else {
        // PDFの方が横長：高さに合わせる
        finalHeight = pdfHeight;
        finalWidth = (canvas.width * pdfHeight) / canvas.height;
    }
    
    // 中央に配置
    const x = (pdfWidth - finalWidth) / 2;
    const y = (pdfHeight - finalHeight) / 2;
    
    // PDFに画像を追加
    pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
    
    // 結果情報をテキストで追加（下部に配置）
    const margin = 10;
    const textY = pdfHeight - margin - 30; // 下部から30px上
    
    pdf.setFontSize(10);
    pdf.text(`住所: ${result.address}`, margin, textY);
    
    if (proximityResult && proximityResult.radius) {
        const radiusLabel = proximityResult.radius === 50 ? '50m' : '100m';
        pdf.text(`検索範囲: ${radiusLabel}`, margin, textY + 10);
        pdf.text(`基準点数: ${proximityResult.count}点`, margin, textY + 20);
    }
    
    // PDFをダウンロード
    const fileName = `基準点チェック_${result.address.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
}

/**
 * 地図をPNGとして出力
 * @param {HTMLCanvasElement} canvas - キャプチャしたcanvas
 * @param {Object} result - ジオコーディング結果
 */
async function exportToPNG(canvas, result) {
    // 新しいcanvasを作成（A4横向きサイズ）
    const a4Canvas = document.createElement('canvas');
    a4Canvas.width = CONFIG.A4_LANDSCAPE_WIDTH_PX;
    a4Canvas.height = CONFIG.A4_LANDSCAPE_HEIGHT_PX;
    const ctx = a4Canvas.getContext('2d');
    
    // 背景を白で塗りつぶし
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, a4Canvas.width, a4Canvas.height);
    
    // 画像のサイズをA4横向きに合わせて計算
    const imgAspectRatio = canvas.width / canvas.height;
    const pdfAspectRatio = a4Canvas.width / a4Canvas.height;
    
    let finalWidth, finalHeight;
    
    if (imgAspectRatio > pdfAspectRatio) {
        // 画像の方が横長：幅に合わせる
        finalWidth = a4Canvas.width;
        finalHeight = (canvas.height * a4Canvas.width) / canvas.width;
    } else {
        // PDFの方が横長：高さに合わせる
        finalHeight = a4Canvas.height;
        finalWidth = (canvas.width * a4Canvas.height) / canvas.height;
    }
    
    // 中央に配置
    const x = (a4Canvas.width - finalWidth) / 2;
    const y = (a4Canvas.height - finalHeight) / 2;
    
    // 画像を描画
    ctx.drawImage(canvas, x, y, finalWidth, finalHeight);
    
    // PNGとしてダウンロード
    a4Canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const fileName = `基準点チェック_${result.address.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.png`;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
    }, 'image/png', 1.0);
}

/**
 * 印刷画面を開く
 * @param {Object} result - ジオコーディング結果
 * @param {Object} proximityResult - 近傍判定結果（オプション）
 */
async function exportMap(result, proximityResult = null) {
    console.log('印刷処理を開始します（exportMap関数）');
    
    // ボタンのテキストは変更しない（印刷ダイアログを開くだけ）
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        // ボタンはそのままにする（テキスト変更なし）
        console.log('ボタンの状態:', exportBtn.textContent);
    }
    
    // 地図のサイズを再計算（確実に描画するため）
    if (map) {
        map.invalidateSize();
        // 少し待ってから印刷（地図の描画完了を待つ）
        await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    console.log('ブラウザの印刷ダイアログを開きます（window.print()）');
    
    // ブラウザの印刷画面を開く（印刷ダイアログが表示される）
    // 注意：ブラウザの設定によっては、印刷ダイアログではなく直接PDFとして保存される場合があります
    window.print();
    
    console.log('window.print()が呼ばれました');
}

/**
 * 印刷用のスタイルを準備（CSSで処理）
 * この関数は呼び出し用（実際の処理はCSSの@media printで行う）
 */
function preparePrint() {
    // 印刷用の準備処理があればここに記述
    // 実際の印刷スタイルはCSSで定義
}

