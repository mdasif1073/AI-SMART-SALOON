import "dart:math";

import "package:fl_chart/fl_chart.dart";
import "package:flutter/material.dart";
import "package:google_fonts/google_fonts.dart";

void main() {
  runApp(const BeautyPassportApp());
}

class BeautyPassportApp extends StatelessWidget {
  const BeautyPassportApp({super.key});

  @override
  Widget build(BuildContext context) {
    final baseTheme = ThemeData(
      useMaterial3: true,
      colorScheme: const ColorScheme.dark(
        primary: Color(0xFFB88CFF),
        secondary: Color(0xFF5AF0D3),
        surface: Color(0xFF17111F),
        background: Color(0xFF0E0A14),
        error: Color(0xFFFF5C7A),
      ),
    );

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: baseTheme.copyWith(
        scaffoldBackgroundColor: const Color(0xFF0E0A14),
        textTheme: GoogleFonts.spaceGroteskTextTheme(baseTheme.textTheme).copyWith(
          displayLarge: GoogleFonts.playfairDisplay(
            fontSize: 34,
            fontWeight: FontWeight.w700,
            color: Colors.white,
          ),
          titleLarge: GoogleFonts.playfairDisplay(
            fontSize: 22,
            fontWeight: FontWeight.w700,
            color: Colors.white,
          ),
          titleMedium: GoogleFonts.playfairDisplay(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: Colors.white,
          ),
          bodyMedium: GoogleFonts.spaceGrotesk(
            fontSize: 14,
            fontWeight: FontWeight.w400,
            color: Colors.white70,
          ),
        ),
      ),
      home: const PassportDashboard(),
    );
  }
}

class PassportDashboard extends StatefulWidget {
  const PassportDashboard({super.key});

  @override
  State<PassportDashboard> createState() => _PassportDashboardState();
}

class _PassportDashboardState extends State<PassportDashboard> {
  final TextEditingController codeController = TextEditingController(text: "AZ-9214");
  final TextEditingController nameController = TextEditingController();

  PassportData activePassport = DummyData.passports.first;
  bool loaded = true;
  bool faceScanComplete = false;
  bool reviewImproved = true;
  bool reviewNeedNew = false;
  int cycleStep = 0;

  @override
  void dispose() {
    codeController.dispose();
    nameController.dispose();
    super.dispose();
  }

  void loadPassport() {
    final code = codeController.text.trim().toUpperCase();
    final match = DummyData.passports.firstWhere(
      (passport) => passport.code.toUpperCase() == code,
      orElse: () => DummyData.passports.first,
    );
    setState(() {
      activePassport = match;
      loaded = true;
      faceScanComplete = false;
      nameController.text = "";
    });
  }

  void saveName() {
    final name = nameController.text.trim();
    if (name.isEmpty) {
      return;
    }
    setState(() {
      activePassport = activePassport.copyWith(userName: name);
      faceScanComplete = true;
    });
  }

  void simulateFaceScan() {
    setState(() {
      faceScanComplete = true;
    });
  }

  void runCycleUpdate() {
    final update = DummyData.cycleUpdates[cycleStep % DummyData.cycleUpdates.length];
    setState(() {
      activePassport = activePassport.applyUpdate(update);
      cycleStep += 1;
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final greeting = faceScanComplete && activePassport.userName.isNotEmpty
        ? "Welcome back, ${activePassport.userName}"
        : "Beauty Passport";

    return Scaffold(
      body: Stack(
        children: [
          const _BackgroundGlow(),
          SafeArea(
            child: ListView(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
              children: [
                _HeaderBar(greeting: greeting, code: activePassport.code),
                const SizedBox(height: 18),
                _PassportAccessCard(
                  controller: codeController,
                  onLoad: loadPassport,
                  onScan: simulateFaceScan,
                  loaded: loaded,
                ),
                const SizedBox(height: 16),
                _ProfileRow(
                  nameController: nameController,
                  onSaveName: saveName,
                  passport: activePassport,
                ),
                const SizedBox(height: 16),
                _StatsRow(passport: activePassport),
                const SizedBox(height: 18),
                _ChartCard(passport: activePassport),
                const SizedBox(height: 18),
                _SectionTitle(title: "Visit Timeline"),
                const SizedBox(height: 8),
                ...activePassport.visits.map((visit) => _VisitCard(visit: visit)),
                const SizedBox(height: 18),
                _SectionTitle(title: "Routine Suggestions"),
                const SizedBox(height: 8),
                _RoutineCard(passport: activePassport),
                const SizedBox(height: 18),
                _SectionTitle(title: "Suggested Products"),
                const SizedBox(height: 8),
                _ProductCarousel(products: activePassport.products),
                const SizedBox(height: 18),
                _SectionTitle(title: "Salon Feedback"),
                const SizedBox(height: 8),
                _ReviewCard(
                  improved: reviewImproved,
                  needNew: reviewNeedNew,
                  onImprovedChanged: (value) => setState(() => reviewImproved = value),
                  onNeedNewChanged: (value) => setState(() => reviewNeedNew = value),
                ),
                const SizedBox(height: 18),
                _CycleUpdateCard(onUpdate: runCycleUpdate),
                const SizedBox(height: 28),
                Text(
                  "Dummy data only. No backend connected.",
                  textAlign: TextAlign.center,
                  style: theme.textTheme.bodySmall?.copyWith(color: Colors.white38),
                ),
                const SizedBox(height: 12),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _BackgroundGlow extends StatelessWidget {
  const _BackgroundGlow();

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF100A19), Color(0xFF0B0F1A), Color(0xFF130D1F)],
            ),
          ),
        ),
        Positioned(
          top: -80,
          left: -50,
          child: _GlowOrb(color: const Color(0xFF7A4DFF).withOpacity(0.4), size: 220),
        ),
        Positioned(
          top: 160,
          right: -40,
          child: _GlowOrb(color: const Color(0xFF5AF0D3).withOpacity(0.35), size: 200),
        ),
        Positioned(
          bottom: -60,
          left: 40,
          child: _GlowOrb(color: const Color(0xFFFF8EB3).withOpacity(0.3), size: 240),
        ),
      ],
    );
  }
}

class _GlowOrb extends StatelessWidget {
  const _GlowOrb({required this.color, required this.size});

  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(
          colors: [color, Colors.transparent],
        ),
      ),
    );
  }
}

class _HeaderBar extends StatelessWidget {
  const _HeaderBar({required this.greeting, required this.code});

  final String greeting;
  final String code;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(greeting, style: theme.textTheme.displayLarge),
            const SizedBox(height: 6),
            Text(
              "Passport Code: $code",
              style: theme.textTheme.bodyMedium?.copyWith(color: Colors.white60),
            ),
          ],
        ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            color: Colors.white.withOpacity(0.08),
            border: Border.all(color: Colors.white.withOpacity(0.15)),
          ),
          child: Row(
            children: [
              Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: Color(0xFF5AF0D3),
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 6),
              Text("Live", style: theme.textTheme.bodySmall?.copyWith(color: Colors.white70)),
            ],
          ),
        ),
      ],
    );
  }
}

class _PassportAccessCard extends StatelessWidget {
  const _PassportAccessCard({
    required this.controller,
    required this.onLoad,
    required this.onScan,
    required this.loaded,
  });

  final TextEditingController controller;
  final VoidCallback onLoad;
  final VoidCallback onScan;
  final bool loaded;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return _FrostedCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text("Enter your unique code", style: theme.textTheme.titleMedium),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: controller,
                  style: theme.textTheme.bodyLarge?.copyWith(color: Colors.white),
                  decoration: InputDecoration(
                    filled: true,
                    fillColor: Colors.white.withOpacity(0.06),
                    hintText: "AZ-9214",
                    hintStyle: theme.textTheme.bodyMedium?.copyWith(color: Colors.white38),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: BorderSide.none,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              FilledButton(
                onPressed: onLoad,
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFF7A4DFF),
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                child: const Text("Load"),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: Text(
                  loaded
                      ? "Passport loaded with dummy data."
                      : "Paste your code to unlock your passport.",
                  style: theme.textTheme.bodySmall?.copyWith(color: Colors.white54),
                ),
              ),
              TextButton(
                onPressed: onScan,
                child: const Text("Simulate Face Scan"),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ProfileRow extends StatelessWidget {
  const _ProfileRow({
    required this.nameController,
    required this.onSaveName,
    required this.passport,
  });

  final TextEditingController nameController;
  final VoidCallback onSaveName;
  final PassportData passport;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      children: [
        Expanded(
          child: _FrostedCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Owner name", style: theme.textTheme.titleMedium),
                const SizedBox(height: 8),
                TextField(
                  controller: nameController,
                  style: theme.textTheme.bodyLarge?.copyWith(color: Colors.white),
                  decoration: InputDecoration(
                    filled: true,
                    fillColor: Colors.white.withOpacity(0.06),
                    hintText: passport.userName.isEmpty ? "Add your name" : passport.userName,
                    hintStyle: theme.textTheme.bodyMedium?.copyWith(color: Colors.white38),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: BorderSide.none,
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                FilledButton(
                  onPressed: onSaveName,
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF5AF0D3),
                    foregroundColor: const Color(0xFF051013),
                    padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: const Text("Save Name"),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _FrostedCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Next appointment", style: theme.textTheme.titleMedium),
                const SizedBox(height: 10),
                Text(passport.nextVisitDate, style: theme.textTheme.bodyLarge),
                const SizedBox(height: 4),
                Text(
                  passport.nextVisitTime,
                  style: theme.textTheme.bodyMedium?.copyWith(color: Colors.white54),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(12),
                    color: const Color(0xFF7A4DFF).withOpacity(0.2),
                    border: Border.all(color: const Color(0xFF7A4DFF).withOpacity(0.4)),
                  ),
                  child: Text(
                    passport.favoriteSalon,
                    style: theme.textTheme.bodySmall?.copyWith(color: Colors.white70),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _StatsRow extends StatelessWidget {
  const _StatsRow({required this.passport});

  final PassportData passport;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: _StatCard(
            label: "Total visits",
            value: passport.visits.length.toString(),
            accent: const Color(0xFF7A4DFF),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _StatCard(
            label: "Total spend",
            value: "${passport.totalSpend.toStringAsFixed(0)} AED",
            accent: const Color(0xFFFF8EB3),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _StatCard(
            label: "Top service",
            value: passport.favoriteService,
            accent: const Color(0xFF5AF0D3),
          ),
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({required this.label, required this.value, required this.accent});

  final String label;
  final String value;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return _FrostedCard(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: theme.textTheme.bodySmall?.copyWith(color: Colors.white60)),
          const SizedBox(height: 8),
          Text(value, style: theme.textTheme.titleMedium?.copyWith(color: accent)),
        ],
      ),
    );
  }
}

class _ChartCard extends StatelessWidget {
  const _ChartCard({required this.passport});

  final PassportData passport;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return _FrostedCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text("Beauty analytics", style: theme.textTheme.titleMedium),
          const SizedBox(height: 12),
          SizedBox(
            height: 180,
            child: BarChart(
              BarChartData(
                alignment: BarChartAlignment.spaceBetween,
                barGroups: List.generate(passport.monthlySpend.length, (index) {
                  final value = passport.monthlySpend[index];
                  return BarChartGroupData(
                    x: index,
                    barRods: [
                      BarChartRodData(
                        toY: value,
                        width: 12,
                        borderRadius: BorderRadius.circular(6),
                        gradient: const LinearGradient(
                          colors: [Color(0xFF7A4DFF), Color(0xFFFF8EB3)],
                          begin: Alignment.bottomCenter,
                          end: Alignment.topCenter,
                        ),
                      ),
                    ],
                  );
                }),
                titlesData: FlTitlesData(
                  leftTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      getTitlesWidget: (value, meta) => Padding(
                        padding: const EdgeInsets.only(top: 6),
                        child: Text(
                          passport.monthLabels[value.toInt()],
                          style: theme.textTheme.bodySmall?.copyWith(color: Colors.white54),
                        ),
                      ),
                    ),
                  ),
                ),
                gridData: const FlGridData(show: false),
                borderData: FlBorderData(show: false),
              ),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            height: 120,
            child: LineChart(
              LineChartData(
                minY: 0,
                maxY: passport.weeklyVisits.reduce(max).toDouble() + 1,
                gridData: const FlGridData(show: false),
                titlesData: const FlTitlesData(show: false),
                borderData: FlBorderData(show: false),
                lineBarsData: [
                  LineChartBarData(
                    spots: List.generate(
                      passport.weeklyVisits.length,
                      (index) => FlSpot(index.toDouble(), passport.weeklyVisits[index].toDouble()),
                    ),
                    isCurved: true,
                    barWidth: 3,
                    gradient: const LinearGradient(
                      colors: [Color(0xFF5AF0D3), Color(0xFF7A4DFF)],
                    ),
                    dotData: const FlDotData(show: false),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 6),
          Text(
            "Weekly visit frequency",
            style: theme.textTheme.bodySmall?.copyWith(color: Colors.white54),
          ),
        ],
      ),
    );
  }
}

class _VisitCard extends StatelessWidget {
  const _VisitCard({required this.visit});

  final SalonVisit visit;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return _FrostedCard(
      margin: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(visit.salon, style: theme.textTheme.titleMedium),
              ),
              Text(
                visit.cost,
                style: theme.textTheme.bodyMedium?.copyWith(color: const Color(0xFF5AF0D3)),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text("${visit.date} - ${visit.time}", style: theme.textTheme.bodySmall),
          const SizedBox(height: 6),
          Text(
            "${visit.service} | ${visit.hairstyle}",
            style: theme.textTheme.bodyMedium?.copyWith(color: Colors.white70),
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: visit.products
                .map(
                  (item) => Chip(
                    label: Text(item),
                    backgroundColor: Colors.white.withOpacity(0.08),
                    side: BorderSide(color: Colors.white.withOpacity(0.2)),
                    labelStyle: theme.textTheme.bodySmall?.copyWith(color: Colors.white70),
                  ),
                )
                .toList(),
          ),
        ],
      ),
    );
  }
}

class _RoutineCard extends StatelessWidget {
  const _RoutineCard({required this.passport});

  final PassportData passport;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return _FrostedCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text("Auto routine", style: theme.textTheme.titleMedium),
          const SizedBox(height: 12),
          ...passport.routine.map(
            (item) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                children: [
                  Container(
                    width: 8,
                    height: 8,
                    decoration: BoxDecoration(color: item.accent, shape: BoxShape.circle),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(item.title, style: theme.textTheme.bodyMedium),
                  ),
                  Text(item.time, style: theme.textTheme.bodySmall?.copyWith(color: Colors.white54)),
                ],
              ),
            ),
          ),
          const Divider(color: Colors.white12),
          const SizedBox(height: 8),
          Text(
            passport.routineNote,
            style: theme.textTheme.bodySmall?.copyWith(color: Colors.white60),
          ),
        ],
      ),
    );
  }
}

class _ProductCarousel extends StatelessWidget {
  const _ProductCarousel({required this.products});

  final List<ProductSuggestion> products;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 190,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemBuilder: (context, index) => _ProductCard(product: products[index]),
        separatorBuilder: (_, __) => const SizedBox(width: 12),
        itemCount: products.length,
      ),
    );
  }
}

class _ProductCard extends StatelessWidget {
  const _ProductCard({required this.product});

  final ProductSuggestion product;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      width: 160,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [product.tone.withOpacity(0.9), const Color(0xFF13101F)],
        ),
        border: Border.all(color: Colors.white.withOpacity(0.12)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(product.name, style: theme.textTheme.titleMedium),
          const SizedBox(height: 6),
          Text(product.category, style: theme.textTheme.bodySmall?.copyWith(color: Colors.white60)),
          const Spacer(),
          Text(
            product.reason,
            style: theme.textTheme.bodySmall?.copyWith(color: Colors.white70),
          ),
          const SizedBox(height: 8),
          Text(product.price, style: theme.textTheme.bodyMedium?.copyWith(color: Colors.white)),
        ],
      ),
    );
  }
}

class _ReviewCard extends StatelessWidget {
  const _ReviewCard({
    required this.improved,
    required this.needNew,
    required this.onImprovedChanged,
    required this.onNeedNewChanged,
  });

  final bool improved;
  final bool needNew;
  final ValueChanged<bool> onImprovedChanged;
  final ValueChanged<bool> onNeedNewChanged;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return _FrostedCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text("Did the last products improve your hair/skin?", style: theme.textTheme.bodyMedium),
          const SizedBox(height: 10),
          SwitchListTile.adaptive(
            value: improved,
            onChanged: onImprovedChanged,
            title: const Text("Yes, improved"),
            activeColor: const Color(0xFF5AF0D3),
          ),
          SwitchListTile.adaptive(
            value: needNew,
            onChanged: onNeedNewChanged,
            title: const Text("Suggest another pair"),
            activeColor: const Color(0xFFFF8EB3),
          ),
        ],
      ),
    );
  }
}

class _CycleUpdateCard extends StatelessWidget {
  const _CycleUpdateCard({required this.onUpdate});

  final VoidCallback onUpdate;

  @override
  Widget build(BuildContext context) {
    return _FrostedCard(
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Salon update cycle", style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 6),
                Text(
                  "Tap after a new visit to see the dashboard update.",
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Colors.white60),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          FilledButton(
            onPressed: onUpdate,
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFF7A4DFF),
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            child: const Text("Update"),
          ),
        ],
      ),
    );
  }
}

class _FrostedCard extends StatelessWidget {
  const _FrostedCard({
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.margin = EdgeInsets.zero,
  });

  final Widget child;
  final EdgeInsets padding;
  final EdgeInsets margin;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: margin,
      padding: padding,
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: Colors.white.withOpacity(0.12)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.35),
            blurRadius: 24,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: child,
    );
  }
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return Text(title, style: Theme.of(context).textTheme.titleLarge);
  }
}

class DummyData {
  static final passports = <PassportData>[
    PassportData(
      code: "AZ-9214",
      userName: "",
      favoriteSalon: "Luna Luxe Salon",
      favoriteService: "Keratin Ritual",
      nextVisitDate: "May 24, 2026",
      nextVisitTime: "2:00 PM",
      totalSpend: 2460,
      monthLabels: const ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"],
      monthlySpend: const [280, 360, 420, 390, 510, 500],
      weeklyVisits: const [1, 1, 2, 1, 0, 2, 1],
      routineNote: "Maintain the shine with heat protectant and a weekly scalp reset.",
      routine: const [
        RoutineItem(title: "Silk serum + wide-tooth comb", time: "Morning", accent: Color(0xFFFF8EB3)),
        RoutineItem(title: "Scalp tonic + massage", time: "Evening", accent: Color(0xFF5AF0D3)),
        RoutineItem(title: "Overnight hydration mask", time: "Weekly", accent: Color(0xFF7A4DFF)),
      ],
      products: const [
        ProductSuggestion(
          name: "Aura Gloss Serum",
          category: "Haircare",
          reason: "Tames frizz and adds gloss",
          price: "AED 220",
          tone: Color(0xFF7A4DFF),
        ),
        ProductSuggestion(
          name: "Velvet Cloud Mask",
          category: "Skin care",
          reason: "Brightens and calms redness",
          price: "AED 190",
          tone: Color(0xFFFF8EB3),
        ),
        ProductSuggestion(
          name: "Soft Wave Mist",
          category: "Styling",
          reason: "Defines curls without crunch",
          price: "AED 140",
          tone: Color(0xFF5AF0D3),
        ),
      ],
      visits: const [
        SalonVisit(
          salon: "Luna Luxe Salon",
          date: "Apr 26, 2026",
          time: "6:20 PM",
          service: "Keratin Ritual",
          hairstyle: "Layered Luxe Bob",
          cost: "AED 820",
          products: ["Aura Gloss Serum", "Silk Shield Spray"],
        ),
        SalonVisit(
          salon: "Nova Heritage",
          date: "Mar 11, 2026",
          time: "5:10 PM",
          service: "Hydra Facial",
          hairstyle: "Soft Curtain Bangs",
          cost: "AED 560",
          products: ["Velvet Cloud Mask"],
        ),
        SalonVisit(
          salon: "Luna Luxe Salon",
          date: "Jan 23, 2026",
          time: "3:40 PM",
          service: "Gloss + Trim",
          hairstyle: "Glossy Midi Cut",
          cost: "AED 430",
          products: ["Soft Wave Mist"],
        ),
      ],
    ),
    PassportData(
      code: "QB-1108",
      userName: "Noura",
      favoriteSalon: "Studio Bloom",
      favoriteService: "Hair Spa",
      nextVisitDate: "May 19, 2026",
      nextVisitTime: "11:30 AM",
      totalSpend: 1980,
      monthLabels: const ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"],
      monthlySpend: const [220, 300, 360, 280, 420, 400],
      weeklyVisits: const [1, 0, 1, 1, 1, 2, 1],
      routineNote: "Focus on scalp detox and UV protection before outdoor sessions.",
      routine: const [
        RoutineItem(title: "UV shield spray", time: "Morning", accent: Color(0xFFFF8EB3)),
        RoutineItem(title: "Cooling scalp scrub", time: "Weekend", accent: Color(0xFF5AF0D3)),
        RoutineItem(title: "Hydration veil mask", time: "Weekly", accent: Color(0xFF7A4DFF)),
      ],
      products: const [
        ProductSuggestion(
          name: "Glow Shield Oil",
          category: "Haircare",
          reason: "Protects color and smooths",
          price: "AED 180",
          tone: Color(0xFF7A4DFF),
        ),
        ProductSuggestion(
          name: "Pure Calm Cleanser",
          category: "Skin care",
          reason: "Balances oil without stripping",
          price: "AED 150",
          tone: Color(0xFFFF8EB3),
        ),
        ProductSuggestion(
          name: "Satin Curl Cream",
          category: "Styling",
          reason: "Keeps curls soft and defined",
          price: "AED 165",
          tone: Color(0xFF5AF0D3),
        ),
      ],
      visits: const [
        SalonVisit(
          salon: "Studio Bloom",
          date: "Apr 18, 2026",
          time: "7:00 PM",
          service: "Hair Spa",
          hairstyle: "Soft Wolf Cut",
          cost: "AED 690",
          products: ["Glow Shield Oil"],
        ),
        SalonVisit(
          salon: "Riviera Atelier",
          date: "Mar 02, 2026",
          time: "2:45 PM",
          service: "Deep Clean Facial",
          hairstyle: "Gloss Bob",
          cost: "AED 520",
          products: ["Pure Calm Cleanser"],
        ),
      ],
    ),
  ];

  static final cycleUpdates = <CycleUpdate>[
    CycleUpdate(
      newVisit: const SalonVisit(
        salon: "Luna Luxe Salon",
        date: "May 10, 2026",
        time: "4:40 PM",
        service: "Scalp Reset Therapy",
        hairstyle: "Soft Wave Layers",
        cost: "AED 640",
        products: ["Aura Gloss Serum", "Soft Wave Mist"],
      ),
      addedSpend: 640,
      note: "Added a scalp reset and switched to softer waves.",
    ),
    CycleUpdate(
      newVisit: const SalonVisit(
        salon: "Studio Bloom",
        date: "May 07, 2026",
        time: "1:30 PM",
        service: "Color Gloss",
        hairstyle: "Copper Glow",
        cost: "AED 520",
        products: ["Glow Shield Oil"],
      ),
      addedSpend: 520,
      note: "Color gloss visit updated product pairing.",
    ),
  ];
}

class PassportData {
  const PassportData({
    required this.code,
    required this.userName,
    required this.favoriteSalon,
    required this.favoriteService,
    required this.nextVisitDate,
    required this.nextVisitTime,
    required this.totalSpend,
    required this.monthLabels,
    required this.monthlySpend,
    required this.weeklyVisits,
    required this.routine,
    required this.routineNote,
    required this.products,
    required this.visits,
  });

  final String code;
  final String userName;
  final String favoriteSalon;
  final String favoriteService;
  final String nextVisitDate;
  final String nextVisitTime;
  final double totalSpend;
  final List<String> monthLabels;
  final List<double> monthlySpend;
  final List<int> weeklyVisits;
  final List<RoutineItem> routine;
  final String routineNote;
  final List<ProductSuggestion> products;
  final List<SalonVisit> visits;

  PassportData copyWith({String? userName}) {
    return PassportData(
      code: code,
      userName: userName ?? this.userName,
      favoriteSalon: favoriteSalon,
      favoriteService: favoriteService,
      nextVisitDate: nextVisitDate,
      nextVisitTime: nextVisitTime,
      totalSpend: totalSpend,
      monthLabels: monthLabels,
      monthlySpend: monthlySpend,
      weeklyVisits: weeklyVisits,
      routine: routine,
      routineNote: routineNote,
      products: products,
      visits: visits,
    );
  }

  PassportData applyUpdate(CycleUpdate update) {
    final updatedVisits = [update.newVisit, ...visits];
    final updatedMonthly = List<double>.from(monthlySpend);
    updatedMonthly[updatedMonthly.length - 1] += update.addedSpend / 2;
    return PassportData(
      code: code,
      userName: userName,
      favoriteSalon: update.newVisit.salon,
      favoriteService: update.newVisit.service,
      nextVisitDate: "Jun 12, 2026",
      nextVisitTime: "3:30 PM",
      totalSpend: totalSpend + update.addedSpend,
      monthLabels: monthLabels,
      monthlySpend: updatedMonthly,
      weeklyVisits: weeklyVisits.map((value) => max(0, value - 1)).toList(),
      routine: routine,
      routineNote: update.note,
      products: products.reversed.toList(),
      visits: updatedVisits,
    );
  }
}

class SalonVisit {
  const SalonVisit({
    required this.salon,
    required this.date,
    required this.time,
    required this.service,
    required this.hairstyle,
    required this.cost,
    required this.products,
  });

  final String salon;
  final String date;
  final String time;
  final String service;
  final String hairstyle;
  final String cost;
  final List<String> products;
}

class ProductSuggestion {
  const ProductSuggestion({
    required this.name,
    required this.category,
    required this.reason,
    required this.price,
    required this.tone,
  });

  final String name;
  final String category;
  final String reason;
  final String price;
  final Color tone;
}

class RoutineItem {
  const RoutineItem({required this.title, required this.time, required this.accent});

  final String title;
  final String time;
  final Color accent;
}

class CycleUpdate {
  const CycleUpdate({required this.newVisit, required this.addedSpend, required this.note});

  final SalonVisit newVisit;
  final double addedSpend;
  final String note;
}
