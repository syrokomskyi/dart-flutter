import 'package:domain_available/domain_available.dart';
import 'package:http/http.dart';

void main() async {
  final checker = DomainAvailable(
    'example',
    checker: RdapCheck(request: (uri) async => Response('', 404)),
  );
  final statuses = await checker.registeredStatus(tlds: {'com'});
  if (statuses.length != 1) throw StateError('probe');
}
