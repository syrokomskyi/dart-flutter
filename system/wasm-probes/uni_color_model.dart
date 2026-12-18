import 'package:uni_color_model/uni_color_model.dart';

void main() {
  final color = ArgbInt8Color.argb(255, 1, 2, 3);
  final hsl = color.hslDoubleColor;
  if (color.channel0 != 255 || hsl.channel0 != null) throw StateError('probe');
}
