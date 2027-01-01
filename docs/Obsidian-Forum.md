# Mobile View Actions 0.1.0 — a dropdown for crowded mobile headers and a bottom-left ribbon shortcut

I’m sharing the first release of **Mobile View Actions**, a mobile-only plugin for Obsidian.

When several plugins add actions to a note’s header, those buttons can take up most of the available width. I ran into this with Commander. I wanted to keep the shortcuts I had already configured and still be able to read the note title.

## How it works

In the main workspace, tap the double chevron at the top right to open extra actions. The plugin forwards a tap to the original button. It leaves recognized built-in actions in place and skips sidebar headers.

With the native interface enabled, a menu button at the left end of the bottom navigation bar opens your ribbon. The **Open ribbon** command is also available in the command palette.

Both menus have independent settings. For a narrow ribbon, choose **Vertical list**, turn off **Show names**, and leave **Maximum rows** at **0**. The list grows upward to just below the header, then scrolls. You can also choose a horizontal strip or a grid, adjust icon size, and set a row limit.

On the web interface, you can scroll the header itself. Native buttons are rendered outside the web view, so the equivalent layout opens a horizontal strip beneath the header.

## Installation and testing

[Source and instructions](https://github.com/SliverWind-GinNoKaze/mobile-view-actions) · [Release files](https://github.com/SliverWind-GinNoKaze/mobile-view-actions/releases/tag/0.1.0)

Extract the release ZIP into your vault’s community plugins directory and enable **Mobile View Actions**. For BRAT, use `SliverWind-GinNoKaze/mobile-view-actions`.

I tested Android with Obsidian 1.16.2 and the web layout in the desktop mobile emulator. The native integration uses internal APIs, so future Obsidian updates may affect it. The dropdown supports ordinary taps. Long-press and drag gestures from third-party buttons are not reproduced.

I’d particularly appreciate reports from iPhone users and people using custom views. Please include your app version, operating system, whether Native interface is enabled, and the steps to reproduce any issue. [Report an issue](https://github.com/SliverWind-GinNoKaze/mobile-view-actions/issues).
