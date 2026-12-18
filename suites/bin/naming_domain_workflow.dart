import 'dart:convert';

import 'package:domain_aim/domain_aim.dart';
import 'package:domain_available/domain_available.dart';
import 'package:domain_price/domain_price.dart';
import 'package:id_gen/id_gen.dart';
import 'package:thematic_names/thematic_names.dart';

class DeterministicAvailabilityCheck extends BaseDomainChecker {
  const DeterministicAvailabilityCheck()
      : super('deterministic-fixture', doc: 'offline fleet-suite fixture');

  @override
  Future<List<CheckedDomain>> registeredStatus(
    String domainOrHisName, {
    Set<String> tlds = defaultTlds,
  }) async =>
      [
        for (final tld in tlds)
          CheckedDomain(
            domainOrHisName,
            tld,
            registeredStatus: domainOrHisName.startsWith('taken')
                ? RegisteredStatus.taken
                : RegisteredStatus.available,
          ),
      ];
}

Future<void> main() async {
  final names = Names.stars(randomizeOnInit: false);
  final name = names.next.title;
  final slug = HumanIdGen(
    options: HumanIdGenOptions(lowerCase: true),
  ).get(name);

  final availability = await DomainAvailable(
    slug,
    checker: const DeterministicAvailabilityCheck(),
  ).firstRegisteredStatus(tlds: {'com'});
  final domain = availability.domain;
  final price = DomainPrice(domain).endingPriceEuro;
  final grade = Appraiser.personalBusinessCard().appraiseDomain(domain);
  final sanitized = 'https://www.$domain/path'.sanitizeDomain;

  print(
    jsonEncode({
      'suite': 'naming-domain',
      'name': name,
      'slug': slug,
      'domain': domain,
      'sanitizedDomain': sanitized,
      'availability': availability.registeredStatus.name,
      'priceEuro': price,
      'grade': grade?.name,
    }),
  );
}
