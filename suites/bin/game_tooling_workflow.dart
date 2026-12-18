import 'dart:convert';
import 'dart:io';

import 'package:animation_tools/spine/spine_animation_tools.dart';
import 'package:dart_tiledmap/dart_tiledmap.dart';
import 'package:pure_dart_ui/pure_dart_ui.dart' as pure_dart_ui;

Future<void> main() async {
  const tmx = '''
<map version="1.10" orientation="orthogonal" renderorder="right-down" width="2" height="1" tilewidth="16" tileheight="16" infinite="0" nextlayerid="2" nextobjectid="1">
  <tileset firstgid="1" name="demo" tilewidth="16" tileheight="16" tilecount="1" columns="1">
    <image source="tile.png" width="16" height="16"/>
  </tileset>
  <layer id="1" name="Ground" width="2" height="1">
    <data encoding="csv">1,0</data>
  </layer>
</map>
''';

  final map = TileMapParser.parseTmx(tmx);
  final firstTileRect = pure_dart_ui.Rect.fromLTWH(
    0,
    0,
    map.tileWidth.toDouble(),
    map.tileHeight.toDouble(),
  );

  final spine =
      SpineAnimationTools('../products/animation_tools/test/data/owl');
  await spine.copy('_output/game-tooling/owl_copy');
  final copied = Directory('_output/game-tooling/owl_copy');
  final extensions = copied
      .listSync()
      .whereType<File>()
      .map((file) => file.path.split('.').last)
      .toList()
    ..sort();

  print(
    jsonEncode({
      'suite': 'game-tooling',
      'mapSize': '${map.width}x${map.height}',
      'layers': map.layers.length,
      'tilesets': map.tilesets.length,
      'firstTileRect':
          '${firstTileRect.left},${firstTileRect.top} ${firstTileRect.width}x${firstTileRect.height}',
      'spineFiles': extensions,
      'spineCopy': copied.path,
    }),
  );
}
