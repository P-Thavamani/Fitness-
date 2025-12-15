import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../core/theme/app_theme.dart';

class LevelProgressBar extends StatelessWidget {
  final int currentXp;
  final int xpToNext;
  final double height;

  const LevelProgressBar({
    super.key,
    required this.currentXp,
    required this.xpToNext,
    this.height = 8,
  });

  @override
  Widget build(BuildContext context) {
    double progress = xpToNext > 0 ? currentXp / xpToNext : 0.0;
    progress = progress.clamp(0.0, 1.0);

    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'XP: $currentXp',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: AppTheme.mutedText,
              ),
            ),
            Text(
              'NEXT: $xpToNext',
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: AppTheme.mutedText,
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Container(
          height: height,
          decoration: BoxDecoration(
            color: AppTheme.borderGlow,
            borderRadius: BorderRadius.circular(height / 2),
          ),
          child: Stack(
            children: [
              Container(
                height: height,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [
                      AppTheme.primaryBlue,
                      AppTheme.accentCyan,
                    ],
                  ),
                  borderRadius: BorderRadius.circular(height / 2),
                ),
              )
                  .animate()
                  .scaleX(
                    duration: 1000.ms,
                    alignment: Alignment.centerLeft,
                    end: progress,
                    curve: Curves.easeOutCubic,
                  )
                  .then()
                  .shimmer(
                    duration: 2000.ms,
                    color: AppTheme.accentCyan.withOpacity(0.5),
                  ),
              
              // Glow effect
              if (progress > 0)
                Positioned(
                  right: 0,
                  child: Container(
                    width: 12,
                    height: height,
                    decoration: BoxDecoration(
                      gradient: RadialGradient(
                        colors: [
                          AppTheme.accentCyan.withOpacity(0.8),
                          Colors.transparent,
                        ],
                      ),
                      borderRadius: BorderRadius.circular(height / 2),
                    ),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 4),
        Text(
          '${(progress * 100).toInt()}% TO NEXT LEVEL',
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
            color: AppTheme.primaryBlue,
            fontWeight: FontWeight.bold,
            letterSpacing: 1,
          ),
        ),
      ],
    );
  }
}