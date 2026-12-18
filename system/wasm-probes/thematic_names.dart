import 'package:thematic_names/thematic_names.dart';

void main() {
  final name = Names.planets(randomizeOnInit: false).next;
  if (name.title.isEmpty) throw StateError('probe');
}
