# Mobile View Actions

Keep your note title readable when plugins add buttons to the mobile header. Tap the double chevron in the top right to see extra actions. On phones using the native interface, tap the menu icon at the left end of the bottom navigation bar to open the ribbon.

## Install

Download [the latest release](https://github.com/SliverWind-GinNoKaze/mobile-view-actions/releases/latest). Extract the ZIP into your vault's community plugins folder, usually `.obsidian/plugins/`. The resulting `mobile-view-actions` folder should contain `main.js`, `manifest.json` and `styles.css`. Reload the app and enable **Mobile View Actions** in Community plugins.

You can also use BRAT with `SliverWind-GinNoKaze/mobile-view-actions`. The plugin runs only on mobile. It has English and Chinese settings.

## Customize

Both menus start with a vertical list and visible labels. Open the plugin settings to configure them independently.

| Setting | Header actions | Ribbon |
| --- | --- | --- |
| Vertical list | Drops down from the top right | Opens upward and stops below the header |
| Horizontal strip | Opens beneath the header | Opens above the navigation bar |
| Grid | 2–5 columns | 2–5 columns |
| Additional layout | Inline horizontal scrolling on the web interface | System ribbon menu |

Turn off **Show names** for a single column of icons, a compact strip or an icon grid. Choose 16–28 px icons. Leave maximum rows at zero to fit the available space. Longer lists scroll. The system menu and inline controls use the app's own layout.

The **Open ribbon** command also works from the command palette. On narrow screens, adding the ribbon button can move other navigation items into the app's overflow menu.

## Compatibility and limits

- Tested on Android with Obsidian 1.16.2 and in the 1.16.2 desktop mobile emulator with the web interface. iOS and earlier versions have not been verified.
- The header adapter targets direct action buttons in main workspace views. It preserves recognized built-in roles such as More options, view mode and bookmark. Buttons without a known role, including Commander actions, are treated as extras. Custom views can define their own unrecognized controls.
- The native interface uses internal button groups and navigation methods that can change between releases. Native controls live outside the web view, so inline scrolling uses a dropdown strip there. The plugin restores its changes when unloaded.
- Menu entries forward ordinary taps. Long presses, drag gestures and custom context menus on third-party buttons are not replicated.
- No telemetry, network requests, accounts, or access outside the vault. Invoked actions still run in their originating plugins.

## Development

Use Node.js 22.13+ and run `npm ci`, `npm run check`, then `npm run build`. Copy the three release files into a separate test vault. See [regression checks](TESTING.md).

## 中文

右上角双箭头收起 Commander 等插件添加的操作。使用原生界面时，点击底部导航栏最左侧的三横线可以打开功能区。两处可分别选择单列、横向或网格布局，独立设置名称、图标尺寸、行数和列数。单列关闭名称后就是可上下滑动的一列图标。行数设为 0 时自动适应可用高度。

网页界面还可直接在标题栏内横滑。原生界面会在右上角按钮下方展开横滑条。功能区可切回系统菜单。
