#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CSVからGeoJSONへの変換スクリプト

国土地理院の基準点データ（CSV形式）をGeoJSON形式に変換します。

使用方法:
    python convert_csv_to_geojson.py input.csv output.geojson

または、国土地理院のCSV形式を自動検出:
    python convert_csv_to_geojson.py input.csv output.geojson --auto-detect
"""

import csv
import json
import sys
import argparse
from pathlib import Path


def detect_column_mapping(headers):
    """
    CSVのヘッダーから緯度・経度・基準点名などの列を自動検出
    
    Args:
        headers: CSVのヘッダー行（リスト）
    
    Returns:
        dict: 列名のマッピング
    """
    # 小文字に変換して比較
    lower_headers = [h.lower() if h else "" for h in headers]
    
    mapping = {}
    
    # 経度（longitude, lon, 経度）
    for i, h in enumerate(lower_headers):
        if any(keyword in h for keyword in ['経度', 'longitude', 'lon', 'x']):
            mapping['longitude'] = headers[i]
            break
    
    # 緯度（latitude, lat, 緯度）
    for i, h in enumerate(lower_headers):
        if any(keyword in h for keyword in ['緯度', 'latitude', 'lat', 'y']):
            mapping['latitude'] = headers[i]
            break
    
    # 基準点名（name, 点名, 名称）
    for i, h in enumerate(lower_headers):
        if any(keyword in h for keyword in ['点名', '名称', 'name', '基準点名', '点名識別番号']):
            mapping['name'] = headers[i]
            break
    
    # 標高（height, elevation, 標高）
    for i, h in enumerate(lower_headers):
        if any(keyword in h for keyword in ['標高', 'height', 'elevation', 'elev']):
            mapping['height'] = headers[i]
            break
    
    # 基準点種別（type, 種別）
    for i, h in enumerate(lower_headers):
        if any(keyword in h for keyword in ['種別', 'type', '種類', '等級']):
            mapping['type'] = headers[i]
            break
    
    return mapping


def parse_coordinate(value, is_longitude=True):
    """
    座標値を浮動小数点数に変換
    
    Args:
        value: 座標値（文字列）
        is_longitude: True=経度、False=緯度
    
    Returns:
        float: 座標値、変換失敗時はNone
    """
    if not value or value.strip() == '':
        return None
    
    try:
        # カンマ区切りを削除（例: "133.045,352" → "133.045352"）
        cleaned = value.replace(',', '').strip()
        coord = float(cleaned)
        
        # 簡易的な範囲チェック
        if is_longitude:
            if not (120.0 <= coord <= 150.0):  # 日本の経度範囲
                print(f"警告: 経度値が異常です: {coord}")
        else:
            if not (24.0 <= coord <= 46.0):  # 日本の緯度範囲
                print(f"警告: 緯度値が異常です: {coord}")
        
        return coord
    except (ValueError, AttributeError):
        print(f"警告: 座標値の変換に失敗しました: {value}")
        return None


def parse_height(value):
    """
    標高値を浮動小数点数に変換
    
    Args:
        value: 標高値（文字列）
    
    Returns:
        float: 標高値、変換失敗時はNone
    """
    if not value or value.strip() == '':
        return None
    
    try:
        cleaned = value.replace(',', '').strip()
        return float(cleaned)
    except (ValueError, AttributeError):
        return None


def convert_csv_to_geojson(input_file, output_file, prefecture_code=None, prefecture_name=None, auto_detect=True, column_mapping=None):
    """
    CSVファイルをGeoJSON形式に変換
    
    Args:
        input_file: 入力CSVファイルのパス
        output_file: 出力GeoJSONファイルのパス
        prefecture_code: 都道府県コード（2桁）
        prefecture_name: 都道府県名
        auto_detect: 列の自動検出を使用するか
        column_mapping: 手動で列マッピングを指定（dict）
    """
    input_path = Path(input_file)
    output_path = Path(output_file)
    
    if not input_path.exists():
        print(f"エラー: 入力ファイルが見つかりません: {input_file}")
        sys.exit(1)
    
    # デフォルトの都道府県情報
    if not prefecture_name:
        prefecture_name = "広島県"
    if not prefecture_code:
        prefecture_code = "34"
    
    features = []
    skipped_rows = 0
    
    try:
        # CSVファイルを開く（文字エンコーディングを自動検出）
        encodings = ['utf-8', 'shift_jis', 'cp932', 'euc-jp']
        csv_data = None
        encoding_used = None
        
        for enc in encodings:
            try:
                with open(input_path, 'r', encoding=enc, newline='') as f:
                    csv_data = list(csv.reader(f))
                encoding_used = enc
                break
            except UnicodeDecodeError:
                continue
        
        if csv_data is None:
            print("エラー: CSVファイルの文字エンコーディングが判別できませんでした")
            sys.exit(1)
        
        print(f"文字エンコーディング: {encoding_used}")
        print(f"CSV行数: {len(csv_data)}")
        
        if len(csv_data) < 2:
            print("エラー: CSVファイルにヘッダー行とデータ行がありません")
            sys.exit(1)
        
        # ヘッダー行を取得
        headers = csv_data[0]
        print(f"CSVヘッダー: {headers}")
        
        # 列マッピングを取得
        if column_mapping:
            mapping = column_mapping
            print("手動で列マッピングを指定しました")
        elif auto_detect:
            mapping = detect_column_mapping(headers)
            print(f"自動検出された列マッピング: {mapping}")
        else:
            # デフォルトマッピング（国土地理院の一般的な形式を想定）
            mapping = {
                'longitude': headers[0] if len(headers) > 0 else None,
                'latitude': headers[1] if len(headers) > 1 else None,
                'name': headers[2] if len(headers) > 2 else None,
            }
            print(f"デフォルト列マッピング: {mapping}")
        
        # 必要な列が検出されているか確認
        if 'longitude' not in mapping or 'latitude' not in mapping:
            print("エラー: 経度・緯度の列が見つかりませんでした")
            print("利用可能な列:", headers)
            sys.exit(1)
        
        # データ行を処理
        for row_idx, row in enumerate(csv_data[1:], start=2):
            if len(row) < len(headers):
                # 列数が不足している行はスキップ
                skipped_rows += 1
                continue
            
            try:
                # 座標を取得
                lon = parse_coordinate(row[headers.index(mapping['longitude'])], is_longitude=True)
                lat = parse_coordinate(row[headers.index(mapping['latitude'])], is_longitude=False)
                
                if lon is None or lat is None:
                    skipped_rows += 1
                    continue
                
                # プロパティを作成
                properties = {}
                
                # 基準点名
                if 'name' in mapping and mapping['name']:
                    name_value = row[headers.index(mapping['name'])] if mapping['name'] in headers else None
                    if name_value:
                        properties['name'] = str(name_value).strip()
                
                # 標高
                if 'height' in mapping and mapping['height']:
                    height_value = parse_height(row[headers.index(mapping['height'])] if mapping['height'] in headers else None)
                    if height_value is not None:
                        properties['height'] = height_value
                
                # 基準点種別
                if 'type' in mapping and mapping['type']:
                    type_value = row[headers.index(mapping['type'])] if mapping['type'] in headers else None
                    if type_value:
                        properties['type'] = str(type_value).strip()
                
                # 都道府県情報
                properties['prefecture'] = prefecture_name
                
                # GeoJSONフィーチャーを作成
                feature = {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [lon, lat]
                    },
                    "properties": properties
                }
                
                features.append(feature)
                
            except (ValueError, IndexError) as e:
                print(f"警告: {row_idx}行目の処理でエラー: {e}")
                skipped_rows += 1
                continue
        
        print(f"変換完了: {len(features)}個の基準点を変換しました")
        if skipped_rows > 0:
            print(f"スキップされた行: {skipped_rows}行")
        
        # GeoJSONファイルを作成
        geojson = {
            "type": "FeatureCollection",
            "features": features
        }
        
        # 出力ファイルを保存
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(geojson, f, ensure_ascii=False, indent=2)
        
        print(f"GeoJSONファイルを保存しました: {output_file}")
        print(f"総フィーチャー数: {len(features)}")
        
    except Exception as e:
        print(f"エラー: 変換処理中にエラーが発生しました: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(
        description='CSVからGeoJSONへの変換スクリプト',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
使用例:
  # 基本的な使用方法（自動検出）
  python convert_csv_to_geojson.py input.csv output.geojson
  
  # 都道府県情報を指定
  python convert_csv_to_geojson.py input.csv output.geojson --prefecture-code 34 --prefecture-name "広島県"
        """
    )
    
    parser.add_argument('input', help='入力CSVファイルのパス')
    parser.add_argument('output', help='出力GeoJSONファイルのパス')
    parser.add_argument('--prefecture-code', help='都道府県コード（2桁）', default='34')
    parser.add_argument('--prefecture-name', help='都道府県名', default='広島県')
    parser.add_argument('--no-auto-detect', action='store_true', help='列の自動検出を無効化')
    
    args = parser.parse_args()
    
    convert_csv_to_geojson(
        args.input,
        args.output,
        prefecture_code=args.prefecture_code,
        prefecture_name=args.prefecture_name,
        auto_detect=not args.no_auto_detect
    )


if __name__ == '__main__':
    main()

