import 'package:dart_tiledmap/dart_tiledmap.dart';

void main() {
  final map = TileMapParser.parseTmx('<map version="1.10" orientation="orthogonal" renderorder="right-down" width="1" height="1" tilewidth="8" tileheight="8" infinite="0" nextlayerid="1" nextobjectid="1"/>');
  if (map.width != 1) throw StateError('probe');
}
