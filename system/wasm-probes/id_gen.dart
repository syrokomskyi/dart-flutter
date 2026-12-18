import 'package:id_gen/id_gen.dart';

void main() {
  final id = const UuidV4Gen().next;
  if (id.length != 36) throw StateError('probe');
}
