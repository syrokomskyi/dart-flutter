import 'package:astronomical_measurements/astronomical_measurements.dart';

void main() {
  final distance = Distance.parsecs(1) + Distance.lightYears(1);
  if (distance.units.isEmpty) throw StateError('probe');
}
