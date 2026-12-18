import 'package:thematic_images/thematic_images.dart';

void main() async {
  final image = await LocalImages(width: 1, height: 1, key: 0).next;
  if (image.width != 1 || image.height != 1) throw StateError('probe');
}
