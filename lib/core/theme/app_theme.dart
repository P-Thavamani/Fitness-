import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  // System Colors
  static const Color primaryBlue = Color(0xFF00D4FF);
  static const Color secondaryBlue = Color(0xFF0099CC);
  static const Color accentCyan = Color(0xFF00FFFF);
  static const Color darkBackground = Color(0xFF0A0A0A);
  static const Color panelBackground = Color(0xFF1A1A2E);
  static const Color borderGlow = Color(0xFF16213E);
  
  // Status Colors
  static const Color successGreen = Color(0xFF00FF88);
  static const Color warningOrange = Color(0xFFFF6B35);
  static const Color dangerRed = Color(0xFFFF3366);
  static const Color neutralGray = Color(0xFF8892B0);
  
  // Text Colors
  static const Color primaryText = Color(0xFFFFFFFF);
  static const Color secondaryText = Color(0xFFCCD6F6);
  static const Color mutedText = Color(0xFF8892B0);
  
  static ThemeData get darkTheme {
    return ThemeData(
      brightness: Brightness.dark,
      primaryColor: primaryBlue,
      scaffoldBackgroundColor: darkBackground,
      
      // App Bar Theme
      appBarTheme: AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        titleTextStyle: GoogleFonts.orbitron(
          color: primaryText,
          fontSize: 20,
          fontWeight: FontWeight.bold,
        ),
      ),
      
      // Text Theme
      textTheme: TextTheme(
        headlineLarge: GoogleFonts.orbitron(
          color: primaryText,
          fontSize: 32,
          fontWeight: FontWeight.bold,
        ),
        headlineMedium: GoogleFonts.orbitron(
          color: primaryText,
          fontSize: 24,
          fontWeight: FontWeight.bold,
        ),
        titleLarge: GoogleFonts.orbitron(
          color: primaryText,
          fontSize: 20,
          fontWeight: FontWeight.w600,
        ),
        bodyLarge: GoogleFonts.roboto(
          color: secondaryText,
          fontSize: 16,
        ),
        bodyMedium: GoogleFonts.roboto(
          color: secondaryText,
          fontSize: 14,
        ),
        labelLarge: GoogleFonts.orbitron(
          color: primaryBlue,
          fontSize: 14,
          fontWeight: FontWeight.w600,
        ),
      ),
      
      // Button Theme
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primaryBlue,
          foregroundColor: darkBackground,
          textStyle: GoogleFonts.orbitron(
            fontWeight: FontWeight.bold,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
        ),
      ),
      
      // Input Theme
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: panelBackground,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: borderGlow),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: borderGlow),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: primaryBlue, width: 2),
        ),
        labelStyle: GoogleFonts.roboto(color: mutedText),
        hintStyle: GoogleFonts.roboto(color: mutedText),
      ),
      
      // Card Theme
      cardTheme: CardTheme(
        color: panelBackground,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: borderGlow, width: 1),
        ),
      ),
    );
  }
  
  // System Panel Decoration
  static BoxDecoration get systemPanelDecoration {
    return BoxDecoration(
      color: panelBackground,
      borderRadius: BorderRadius.circular(12),
      border: Border.all(color: primaryBlue.withOpacity(0.3), width: 1),
      boxShadow: [
        BoxShadow(
          color: primaryBlue.withOpacity(0.1),
          blurRadius: 10,
          spreadRadius: 2,
        ),
      ],
    );
  }
  
  // Glowing Border Decoration
  static BoxDecoration get glowingBorder {
    return BoxDecoration(
      borderRadius: BorderRadius.circular(8),
      border: Border.all(color: primaryBlue, width: 2),
      boxShadow: [
        BoxShadow(
          color: primaryBlue.withOpacity(0.5),
          blurRadius: 8,
          spreadRadius: 1,
        ),
      ],
    );
  }
}