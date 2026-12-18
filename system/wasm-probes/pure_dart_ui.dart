import 'package:pure_dart_ui/pure_dart_ui.dart';

void main() {
  const size = Size(2, 3);
  const locale = Locale('en', 'US');
  if (size.width != 2 || locale.toLanguageTag() != 'en-US') {
    throw StateError('probe');
  }
}
