import 'dart:convert';
import 'dart:io';

import 'package:image/image.dart';
import 'package:replace_palette/replace_palette.dart';
import 'package:uni_color_model/uni_color_model.dart' as color_model;
import 'package:uni_color_name/uni_color_name.dart';
import 'package:uni_color_palette/uni_color_palette.dart' as color_palette;

Future<void> main() async {
  final sourceHsl = color_model.HslDoubleColor.hsl(214, 0.72, 0.48);
  final sourceRgb = sourceHsl.rgbInt8Color;

  final paletteColors =
      color_palette.zeplinPalette.list.take(16).toList(growable: false);
  final palette = UniPalette<int>(
    paletteColors,
    name: 'Zeplin workflow sample',
    license: color_palette.zeplinPalette.license,
    source: color_palette.zeplinPalette.source,
  );
  final names = UniColorName<int>(palette);
  final closest = names.closest(sourceRgb, const RgbColorSquareDistance<int>());

  final image = Image(width: 48, height: 32, numChannels: 3);
  for (var y = 0; y < image.height; ++y) {
    for (var x = 0; x < image.width; ++x) {
      image.setPixelRgb(
        x,
        y,
        (sourceRgb.r + x * 3).clamp(0, 255),
        (sourceRgb.g + y * 5).clamp(0, 255),
        (sourceRgb.b + (x + y) * 2).clamp(0, 255),
      );
    }
  }

  final dressed = await const Dresser().dress(image, palette);
  final output = File('_output/color-image/palette.png')
    ..createSync(recursive: true)
    ..writeAsBytesSync(encodePng(dressed));

  print(
    jsonEncode({
      'suite': 'color-image',
      'sourceHsl': [sourceHsl.hue, sourceHsl.saturation, sourceHsl.lightness],
      'sourceRgb': [sourceRgb.r, sourceRgb.g, sourceRgb.b],
      'closestName': closest.name,
      'paletteColors': palette.count,
      'output': output.path,
      'outputBytes': output.lengthSync(),
    }),
  );
}
