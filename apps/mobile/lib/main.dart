import 'package:flutter/material.dart';
import 'core/theme/app_theme.dart';
import 'screens/splash_screen.dart';

import 'package:supabase_flutter/supabase_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // TODO: Move these to a secure configuration or .env file
  await Supabase.initialize(
    url: 'https://cmxynfcrqrdsxzzmbekt.supabase.co',
    anonKey: 'sb_publishable_i0KTH1c5LMsOwRgbEMsh3g_Sd95ww8M',
  );

  runApp(const KheComoApp());
}

class KheComoApp extends StatelessWidget {
  const KheComoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Khé Como?',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      home: const SplashScreen(),
    );
  }
}
