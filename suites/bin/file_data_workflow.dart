import 'dart:convert';
import 'dart:io';

import 'package:datapipe/datapipe.dart';
import 'package:wfile/wfile.dart';

void main() {
  final files = WFile('_output/file-data', createPathIfNotExists: true);
  const text = 'fleet suite file/data workflow\nbytes move through typed pipes';
  files.writeAsText(text, 'notes.txt');

  final source = File(files.join('notes.txt'));
  final bytesPipe = (source.o | <int>[].o).cast<List<int>>();
  final encodedPipe = (bytesPipe | const Base64String().o).cast<Base64String>();
  final copy = File('_output/file-data/notes-copy.bin');
  final copiedPipe = (bytesPipe | copy.o).cast<File>();

  final roundTrip = copiedPipe.data.readAsStringSync() == text;
  print(
    jsonEncode({
      'suite': 'file-data',
      'mime': files.mime('notes.txt'),
      'binary': files.binary('notes.txt'),
      'textBytes': bytesPipe.data.length,
      'base64Length': encodedPipe.data.data.length,
      'copy': copiedPipe.data.path,
      'roundTrip': roundTrip,
    }),
  );
}
