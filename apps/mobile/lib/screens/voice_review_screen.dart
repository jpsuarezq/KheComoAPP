import 'dart:async';
import 'package:flutter/material.dart';
import 'package:record/record.dart';
import 'package:path_provider/path_provider.dart';
import 'dart:io';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../core/theme/app_theme.dart';
import '../models/restaurant.dart';

class VoiceReviewScreen extends StatefulWidget {
  final Restaurant restaurant;

  const VoiceReviewScreen({super.key, required this.restaurant});

  @override
  State<VoiceReviewScreen> createState() => _VoiceReviewScreenState();
}

class _VoiceReviewScreenState extends State<VoiceReviewScreen> {
  late AudioRecorder _audioRecorder;
  bool _isRecording = false;
  String? _audioPath;
  Timer? _timer;
  int _recordDuration = 0;

  @override
  void initState() {
    super.initState();
    _audioRecorder = AudioRecorder();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _audioRecorder.dispose();
    super.dispose();
  }

  Future<void> _startRecording() async {
    try {
      if (await _audioRecorder.hasPermission()) {
        final directory = await getApplicationDocumentsDirectory();
        final path =
            '${directory.path}/review_${DateTime.now().millisecondsSinceEpoch}.m4a';

        const config = RecordConfig();

        await _audioRecorder.start(config, path: path);

        setState(() {
          _isRecording = true;
          _recordDuration = 0;
        });
        _startTimer();
      }
    } catch (e) {
      debugPrint('Error starting record: $e');
    }
  }

  Future<void> _stopRecording() async {
    _timer?.cancel();
    final path = await _audioRecorder.stop();

    setState(() {
      _isRecording = false;
      _audioPath = path;
    });

    if (_audioPath != null) {
      _showReviewPreview();
    }
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      setState(() => _recordDuration++);
    });
  }

  String _formatDuration(int seconds) {
    final minutes = seconds ~/ 60;
    final remainingSeconds = seconds % 60;
    return '${minutes.toString().padLeft(2, '0')}:${remainingSeconds.toString().padLeft(2, '0')}';
  }

  void _showReviewPreview() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        height: MediaQuery.of(context).size.height * 0.4,
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(30)),
        ),
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            const Text(
              '¡Reseña grabada!',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: AppColors.violet,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              '¿Quieres enviar tu reseña para que nuestra IA la procese?',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 16, color: AppColors.grey600),
            ),
            const Spacer(),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.pop(context),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      side: const BorderSide(color: AppColors.violet),
                    ),
                    child: const Text('Grabar de nuevo'),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      Navigator.pop(context);
                      _uploadAndProcess();
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.violet,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                    child: const Text(
                      'Enviar Reseña',
                      style: TextStyle(color: Colors.white),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _uploadAndProcess() async {
    if (_audioPath == null) return;

    try {
      final supabase = Supabase.instance.client;
      final file = File(_audioPath!);
      final fileName = 'review_${DateTime.now().millisecondsSinceEpoch}.m4a';
      final filePath = 'audio/$fileName';

      // 1. Upload to Storage
      await supabase.storage
          .from('reviews')
          .upload(
            filePath,
            file,
            fileOptions: const FileOptions(cacheControl: '3600', upsert: false),
          );

      // 2. Create Review Record
      final reviewResponse = await supabase
          .from('reviews')
          .insert({
            'user_id': supabase.auth.currentUser?.id,
            'restaurant_id': widget.restaurant.id,
            'audio_url': filePath,
            'status': 'processing',
          })
          .select()
          .single();

      final reviewId = reviewResponse['id'];

      // 3. Trigger Edge Function (Async)
      // We don't await this to avoid blocking the UI,
      // but we show a processing status.
      supabase.functions
          .invoke(
            'process-review',
            body: {
              'record_id': reviewId,
              'bucket': 'reviews',
              'path': filePath,
            },
          )
          .then((_) {
            debugPrint('Edge function triggered successfully');
          })
          .catchError((e) {
            debugPrint('Error triggering edge function: $e');
          });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              '¡Gracias! Estamos procesando tu reseña con IA... 🤖',
            ),
            backgroundColor: AppColors.violet,
          ),
        );
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error al procesar: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: AppColors.brandGradient),
        child: SafeArea(
          child: Column(
            children: [
              Align(
                alignment: Alignment.topLeft,
                child: IconButton(
                  icon: const Icon(Icons.close, color: Colors.white, size: 30),
                  onPressed: () => Navigator.pop(context),
                ),
              ),
              const Spacer(),
              Text(
                widget.restaurant.name,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Cuéntanos tu experiencia...',
                style: TextStyle(color: Colors.white70, fontSize: 18),
              ),
              const Spacer(),
              // Timer Display
              Text(
                _formatDuration(_recordDuration),
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 64,
                  fontWeight: FontWeight.w200,
                  fontFamily: 'monospace',
                ),
              ),
              const SizedBox(height: 48),
              // Recording Button
              GestureDetector(
                onLongPressStart: (_) => _startRecording(),
                onLongPressEnd: (_) => _stopRecording(),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  padding: EdgeInsets.all(_isRecording ? 40 : 20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.2),
                        blurRadius: 20,
                        spreadRadius: 5,
                      ),
                    ],
                  ),
                  child: Icon(
                    _isRecording ? Icons.mic : Icons.mic_none,
                    size: 80,
                    color: _isRecording ? AppColors.magenta : AppColors.violet,
                  ),
                ),
              ),
              const SizedBox(height: 24),
              Text(
                _isRecording
                    ? 'Suelta para finalizar'
                    : 'Mantén presionado para grabar',
                style: const TextStyle(color: Colors.white, fontSize: 16),
              ),
              const Spacer(flex: 2),
            ],
          ),
        ),
      ),
    );
  }
}
