import 'package:domain_price/domain_price.dart';

void main() {
  final price = DomainPrice('example.com').endingPriceEuro;
  if (price != 12) throw StateError('probe');
}
