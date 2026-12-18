# Third-party notices

`@north-foundry/web-ui` is MIT licensed (see the repository's `LICENSE`). Its XP and Vista themes are
recreations built on the work of the projects below, whose authors we thank. Each is MIT
licensed; its notice follows, as its licence requires.

Windows, Windows XP and Windows Vista are trademarks of Microsoft Corporation. These themes are
unofficial recreations and are not affiliated with or endorsed by Microsoft.

## XP.css

- Author: Adam Hammad ([botoxparty](https://github.com/botoxparty)), on top of 98.css by
  Jordan Scales ([jdan](https://github.com/jdan)).
- Project: [XP.css](https://github.com/botoxparty/XP.css) 0.2.6,
  [botoxparty.github.io/XP.css](https://botoxparty.github.io/XP.css/); 98.css at
  [github.com/jdan/98.css](https://github.com/jdan/98.css).
- Used in: `src/styles/themes/xp.css` and `src/styles/themes/xp-chrome.css`, whose colours,
  measurements and shapes follow it; the pixel artwork in `src/styles/images/xp/`, but for the
  hourglass; the fonts in `src/styles/fonts/xp/`; the XP control scale and families in
  `src/styles/primitives.css`.
- Not from XP.css: the XP switch, which neither XP.css nor Windows XP has, is North Foundry's own
  design, assembled from XP.css's check box, push button and progress bar. The XP spinner's
  hourglass (`hourglass-glass.svg` and `hourglass-ink.svg` in `src/styles/images/xp/`) is North
  Foundry's own pixel drawing after Windows XP's animated hourglass pointer. The XP badges, which
  neither has, are North Foundry's own design from XP's title bar, close button, push button and
  text box. The XP tooltip, which XP.css lacks, is North Foundry's own drawing of Windows XP's, and
  so are the XP toasts, after its notification balloons, and the XP date picker, after its date box
  and month calendar. The XP number field's step buttons are North Foundry's own drawing of
  Windows XP's up-down control, built from XP.css's scroll-bar arrow buttons. The XP dialog's close
  button is North Foundry's own drawing of Windows XP's, and the menus' tick and submenu arrow are
  its own pixel drawings of the Windows menu glyphs.

```text
Copyright 2020 Adam Hammad, Jordan Scales

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## 7.css

- Author: Khang Nguyen Duy ([khang-nd](https://github.com/khang-nd)), on top of XP.css and 98.css,
  whose notice is above.
- Project: [7.css](https://github.com/khang-nd/7.css) 0.21.1,
  [khang-nd.github.io/7.css](https://khang-nd.github.io/7.css/).
- Used in: `src/styles/themes/vista.css` and `src/styles/themes/vista-chrome.css`, whose push
  buttons, check boxes, radio buttons, text fields, selects, combo boxes, menus, progress bars,
  tabs, tree views, sliders, scroll bars and dialogs copy its values, as tooltips and toasts copy
  its balloon's; the Vista families and shadows in
  `src/styles/primitives.css`; and its slider thumbs, scroll-bar grips and scroll-bar arrows in
  `src/styles/images/vista/`, copied or turned for vertical use, with its licence beside them.
- Not from 7.css: the Vista switch, which neither 7.css nor Windows Vista has, is North Foundry's
  own design, assembled from 7.css's progress bar well and push button. The Vista spinner is
  North Foundry's own drawing, in CSS gradients, of Windows 7's busy pointer: its colours are
  sampled from 7.css's copy of the pointer, but none of its artwork is used. The Vista badges,
  which neither has, are North Foundry's own design from Aero's glossy bars, push button and text
  field. The Vista date picker, which 7.css lacks, is North Foundry's own drawing of Windows
  Vista's date box and month calendar, and its number field's step buttons of Windows Vista's
  up-down control. The Vista dialog's close button is North Foundry's own drawing of Windows
  Vista's, and the menus' tick and submenu arrow are its own pixel drawings of the Windows menu
  glyphs.

```text
MIT License

Copyright (c) 2021 Khang Nguyen Duy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
