import 'package:flutter_test/flutter_test.dart';
import 'package:barbery/main.dart';
import 'package:flutter/material.dart';

void main() {
  testWidgets('AC-01: Home page displays responsive layout with hero section',
      (tester) async {
    await tester.pumpWidget(const BarberyApp());

    expect(find.text('Barbery'), findsOneWidget);
    expect(find.text('Agende seu horário'),
        findsOneWidget);
    expect(find.text('Login'), findsOneWidget);
    expect(find.text('Cadastro'), findsOneWidget);
  });

  testWidgets('AC-01: Feature placeholder cards are displayed on home page',
      (tester) async {
    await tester.pumpWidget(const BarberyApp());

    expect(find.text('Agendamentos'), findsOneWidget);
    expect(find.text('Serviços'), findsOneWidget);
    expect(find.text('Pagamentos'), findsOneWidget);
  });

  testWidgets('AC-02: Navigation to login page works from home',
      (tester) async {
    await tester.pumpWidget(const BarberyApp());

    await tester.tap(find.text('Login'));
    await tester.pumpAndSettle();

    expect(find.text('Entrar'), findsOneWidget);
  });

  testWidgets('AC-02: Navigation to register page works from home',
      (tester) async {
    await tester.pumpWidget(const BarberyApp());

    await tester.tap(find.text('Cadastro'));
    await tester.pumpAndSettle();

    expect(find.text('Criar Conta'), findsOneWidget);
  });

  testWidgets('AC-03: Home page has placeholder sections for future features',
      (tester) async {
    await tester.pumpWidget(const BarberyApp());

    expect(find.text('Em breve'), findsOneWidget);
  });

  testWidgets('Responsive navigation drawer appears on small screens',
      (tester) async {
    tester.view.physicalSize = const Size(400, 800);
    tester.view.devicePixelRatio = 1.0;

    await tester.pumpWidget(const BarberyApp());

    await tester.tap(find.byIcon(Icons.menu));
    await tester.pumpAndSettle();

    expect(find.text('Home'), findsOneWidget);
    expect(find.text('Login'), findsAtLeast(1));
    expect(find.text('Cadastro'), findsAtLeast(1));

    addTearDown(() {
      tester.view.resetPhysicalSize();
      tester.view.resetDevicePixelRatio();
    });
  });
}
