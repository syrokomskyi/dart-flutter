import 'package:uni_color_name/uni_color_name.dart';

void main() {
  final color = UniColorName(zeplinPalette).value('black');
  if (color == null) throw StateError('probe');
}
