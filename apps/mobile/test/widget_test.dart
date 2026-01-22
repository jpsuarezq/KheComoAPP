// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter_test/flutter_test.dart';
import 'package:khecomo/main.dart';
import 'package:khecomo/screens/splash_screen.dart';

void main() {
  testWidgets('Splash screen shows branding text', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(const KheComoApp());

    // Verify that our branding text is present
    expect(find.text('Descubre qué comer hoy'), findsOneWidget);

    // Verify that the splash screen is the initial route
    expect(find.byType(SplashScreen), findsOneWidget);
  });
}
