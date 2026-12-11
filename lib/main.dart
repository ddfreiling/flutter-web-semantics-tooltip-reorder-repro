import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart';

// Control case: open the app with ?noslider to leave out the Slider.
final bool withSlider = !Uri.base.queryParameters.containsKey('noslider');

void main() {
  runApp(const MaterialApp(home: Repro()));
  SemanticsBinding.instance.ensureSemantics();
}

class Repro extends StatefulWidget {
  const Repro({super.key});
  @override
  State<Repro> createState() => _ReproState();
}

class _ReproState extends State<Repro> {
  double value = 0.3;
  @override
  Widget build(BuildContext context) => Scaffold(
    body: Column(
      children: [
        // The Slider shows its value indicator through an OverlayPortal,
        // whose semantics node has the same rect as the page.
        if (withSlider)
          Slider(value: value, onChanged: (v) => setState(() => value = v)),
        // A visible tooltip adds a third node with that rect.
        for (final label in ['One', 'Two', 'Three'])
          Tooltip(
            message: 'Tip $label',
            child: TextButton(onPressed: () {}, child: Text(label)),
          ),
      ],
    ),
  );
}
