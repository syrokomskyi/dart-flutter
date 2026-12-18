import 'package:domain_price/domain_price.dart';

void main() {
  final price = DomainPrice('example.com').endingPriceEuro;
  if (price < -1) throw StateError('probe');
}
