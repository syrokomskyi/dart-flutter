import 'package:domain_aim/domain_aim.dart';

void main() {
  final grade = Appraiser.personalBusinessCard().appraiseDomain('example.com');
  if (grade == null) throw StateError('probe');
}
