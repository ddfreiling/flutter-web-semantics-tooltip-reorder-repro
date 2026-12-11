# Flutter web: showing a tooltip moves the whole page in the semantics DOM

Minimal repro for a Flutter semantics ordering bug that shows on web: when a tooltip appears on a page that also has a Slider, the semantics node of the page changes place among its siblings. When the tooltip hides, the web engine moves the page back by removing and re-adding its whole element, with every control inside it.

The page, the Slider's value indicator (shown through an `OverlayPortal`) and the visible tooltip all have semantics nodes with the same rect. Cause: `_SemanticsSortGroup.sortedWithinKnot` in `packages/flutter/lib/src/semantics/semantics.dart` gives siblings with the same center a traversal order that depends on how many of them there are. Two such siblings keep paint order (`[a, b]`); three come out as `[b, a, c]`.

## Run

```sh
flutter run -d chrome
```

1. Wait for the app to load. In the Chrome window that opened, open **Chrome** DevTools for the app tab (⌥⌘J / Ctrl+Shift+J; not Flutter DevTools) and paste the contents of [`move_logger.js`](move_logger.js) into the console. It prints `Logger installed.`
2. Hover the "Two" button until its tooltip shows, then move the pointer away and wait for the tooltip to hide.

Control case: add `?noslider` to the URL and reload. Without the Slider, only two nodes share the rect, and the bug does not show.

## Expected

Only the tooltip's own elements are added and removed, and the order of the existing children does not change. This is what the `?noslider` control shows:

```
Logger installed. n1 children: n2. Now hover "Two" until its tooltip shows, then move the pointer away.
  added n10 (1 elements) to n1
n1 children: n2, n10
  added n11 (2 elements) to n10
n1 children: n2, n10
  removed n10 (1 elements) from n1
  removed n11 (2 elements) from n10
n1 children: n2
```

## Actual

With the Slider, showing the tooltip puts the Slider's overlay node `n12` before the page `n2`. Hiding it removes and re-adds `n2`, the page with all its controls (11 elements):

```
Logger installed. n1 children: n2, n12. Now hover "Two" until its tooltip shows, then move the pointer away.
  added n13 (1 elements) to n1
  removed n12 (1 elements) from n1
  added n12 (1 elements) to n1
n1 children: n12, n2, n13
  added n14 (2 elements) to n13
n1 children: n12, n2, n13
  removed n2 (11 elements) from n1
  added n2 (11 elements) to n1
  removed n13 (1 elements) from n1
  removed n14 (2 elements) from n13
n1 children: n2, n12
```

Node ids can differ between versions.

Seen with Flutter 3.50.2 (stable) and 3.51.0-1.0.pre-641 (master), dart2js, in Chrome.
