import 'dart:convert';
import 'dart:io';

import 'package:test/test.dart';

Future<Map<String, dynamic>> runSuite(String name) async {
  final result = await Process.run('dart', ['run', 'bin/$name.dart']);
  expect(
    result.exitCode,
    0,
    reason: 'stdout:\n${result.stdout}\nstderr:\n${result.stderr}',
  );

  final lines = const LineSplitter()
      .convert(result.stdout as String)
      .where((line) => line.trim().startsWith('{'))
      .toList();
  expect(lines, isNotEmpty, reason: 'stdout:\n${result.stdout}');
  return jsonDecode(lines.last) as Map<String, dynamic>;
}

void main() {
  test(
      'color image workflow composes color models, names, palettes, and replacement',
      () async {
    final report = await runSuite('color_image_workflow');

    expect(report['suite'], 'color-image');
    expect(report['closestName'], isA<String>());
    expect(report['paletteColors'], greaterThanOrEqualTo(8));
    expect(report['outputBytes'], greaterThan(100));
    expect(File(report['output'] as String).existsSync(), isTrue);
  });

  test('file data workflow composes wfile and datapipe', () async {
    final report = await runSuite('file_data_workflow');

    expect(report['suite'], 'file-data');
    expect(report['mime'], startsWith('text'));
    expect(report['roundTrip'], isTrue);
    expect(report['base64Length'], greaterThan(10));
  });

  test(
      'game tooling workflow composes tiled parsing, geometry, and spine copying',
      () async {
    final report = await runSuite('game_tooling_workflow');

    expect(report['suite'], 'game-tooling');
    expect(report['mapSize'], '2x1');
    expect(report['firstTileRect'], '0.0,0.0 16.0x16.0');
    expect(
        report['spineFiles'], containsAll(<dynamic>['atlas', 'json', 'webp']));
  });

  test(
      'naming domain workflow composes naming, ids, appraisal, pricing, and availability seam',
      () async {
    final report = await runSuite('naming_domain_workflow');

    expect(report['suite'], 'naming-domain');
    expect(report['domain'], endsWith('.com'));
    expect(report['slug'], isNotEmpty);
    expect(report['priceEuro'], isNonNegative);
    expect(report['grade'], isNotNull);
    expect(report['availability'], 'available');
  });
}
