import 'package:json_dart/json_dart.dart';

void main() {
  final json = <String, dynamic>{'ok': true}.sJsonWithSignificantFields;
  if (!json.contains('ok')) throw StateError('probe');
}
