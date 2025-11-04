#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
複数のGeoJSONファイルを1つに結合するスクリプト

広島県を複数の地域に分けてダウンロードしたGeoJSONファイルを結合します。

使用方法:
    python merge_geojson_files.py input1.geojson input2.geojson ... output.geojson
    
または、ワイルドカードを使用:
    python merge_geojson_files.py region_*.geojson output.geojson
"""

import json
import sys
import argparse
from pathlib import Path


def load_geojson(file_path):
    """
    GeoJSONファイルを読み込む
    
    Args:
        file_path: GeoJSONファイルのパス
    
    Returns:
        dict: GeoJSONデータ
    """
    path = Path(file_path)
    
    if not path.exists():
        print(f"エラー: ファイルが見つかりません: {file_path}")
        return None
    
    try:
        with open(path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # GeoJSON形式の検証
        if data.get('type') != 'FeatureCollection':
            print(f"警告: {file_path} はFeatureCollectionではありません（スキップ）")
            return None
        
        if 'features' not in data:
            print(f"警告: {file_path} にfeaturesがありません（スキップ）")
            return None
        
        return data
    
    except json.JSONDecodeError as e:
        print(f"エラー: {file_path} のJSON形式が不正です: {e}")
        return None
    except Exception as e:
        print(f"エラー: {file_path} の読み込みに失敗しました: {e}")
        return None


def merge_geojson_files(input_files, output_file, remove_duplicates=True):
    """
    複数のGeoJSONファイルを1つに結合
    
    Args:
        input_files: 入力GeoJSONファイルのパスのリスト
        output_file: 出力GeoJSONファイルのパス
        remove_duplicates: 重複を削除するか（座標が同じ基準点）
    """
    all_features = []
    total_features = 0
    loaded_files = 0
    
    print(f"結合対象ファイル数: {len(input_files)}")
    
    # 各ファイルを読み込む
    for input_file in input_files:
        print(f"\n読み込み中: {input_file}")
        geojson_data = load_geojson(input_file)
        
        if geojson_data is None:
            continue
        
        features = geojson_data.get('features', [])
        feature_count = len(features)
        print(f"  → {feature_count}個の基準点を読み込みました")
        
        all_features.extend(features)
        total_features += feature_count
        loaded_files += 1
    
    print(f"\n読み込み完了:")
    print(f"  ファイル数: {loaded_files}/{len(input_files)}")
    print(f"  総基準点数: {total_features}")
    
    # 重複を削除（オプション）
    if remove_duplicates:
        print("\n重複をチェック中...")
        unique_features = []
        seen_coordinates = set()
        duplicates = 0
        
        for feature in all_features:
            geometry = feature.get('geometry', {})
            coordinates = geometry.get('coordinates', [])
            
            if len(coordinates) >= 2:
                # 座標を文字列に変換して比較（小数点以下6桁で丸める）
                lon = round(coordinates[0], 6)
                lat = round(coordinates[1], 6)
                coord_key = (lon, lat)
                
                if coord_key not in seen_coordinates:
                    seen_coordinates.add(coord_key)
                    unique_features.append(feature)
                else:
                    duplicates += 1
            else:
                # 座標が不正な場合は含める（エラー対応）
                unique_features.append(feature)
        
        print(f"  重複を削除: {duplicates}個")
        print(f"  残り: {len(unique_features)}個")
        all_features = unique_features
    
    # 結合されたGeoJSONを作成
    merged_geojson = {
        "type": "FeatureCollection",
        "features": all_features
    }
    
    # 出力ファイルを保存
    output_path = Path(output_file)
    try:
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(merged_geojson, f, ensure_ascii=False, indent=2)
        
        print(f"\n結合完了:")
        print(f"  出力ファイル: {output_file}")
        print(f"  総フィーチャー数: {len(all_features)}")
        print(f"  ファイルサイズ: {output_path.stat().st_size / 1024:.2f} KB")
        
    except Exception as e:
        print(f"エラー: 出力ファイルの保存に失敗しました: {e}")
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(
        description='複数のGeoJSONファイルを1つに結合するスクリプト',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用例:
  # 複数ファイルを指定
  python merge_geojson_files.py region1.geojson region2.geojson region3.geojson merged.geojson
  
  # ワイルドカードを使用（WindowsではPowerShellが必要）
  python merge_geojson_files.py region_*.geojson merged.geojson
  
  # 重複削除を無効化
  python merge_geojson_files.py region1.geojson region2.geojson merged.geojson --keep-duplicates
        """
    )
    
    parser.add_argument('inputs', nargs='+', help='入力GeoJSONファイルのパス（複数可）')
    parser.add_argument('output', help='出力GeoJSONファイルのパス')
    parser.add_argument('--keep-duplicates', action='store_true', help='重複を保持する（デフォルトは削除）')
    
    args = parser.parse_args()
    
    # ワイルドカード展開（Windowsの場合）
    input_files = []
    for pattern in args.inputs:
        path = Path(pattern)
        if '*' in str(path) or '?' in str(path):
            # ワイルドカードパターン
            input_files.extend([str(p) for p in Path(path.parent if path.parent != Path('.') else Path('.').cwd()).glob(path.name)])
        else:
            input_files.append(pattern)
    
    if not input_files:
        print("エラー: 入力ファイルが見つかりません")
        sys.exit(1)
    
    # ソート（ファイル名順）
    input_files.sort()
    
    merge_geojson_files(
        input_files,
        args.output,
        remove_duplicates=not args.keep_duplicates
    )


if __name__ == '__main__':
    main()

