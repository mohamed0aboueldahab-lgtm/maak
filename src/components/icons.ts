// أيقونات مرسومة يدوياً بمقاس 24×24 — مسارات مأخوذة من مجموعة Lucide (رخصة ISC).
export type IconNode = { tag: string; a: Record<string, string | number> };
export const ICONS: Record<string, IconNode[]> = {
  "activity": [
    { tag: "path", a: { d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" } },
  ],
  "alarm-clock": [
    { tag: "circle", a: { cx: "12", cy: "13", r: "8" } },
    { tag: "path", a: { d: "M12 9v4l2 2" } },
    { tag: "path", a: { d: "M5 3 2 6" } },
    { tag: "path", a: { d: "m22 6-3-3" } },
    { tag: "path", a: { d: "M6.38 18.7 4 21" } },
    { tag: "path", a: { d: "M17.64 18.67 20 21" } },
  ],
  "ambulance": [
    { tag: "path", a: { d: "M10 10H6" } },
    { tag: "path", a: { d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" } },
    { tag: "path", a: { d: "M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14" } },
    { tag: "path", a: { d: "M8 8v4" } },
    { tag: "path", a: { d: "M9 18h6" } },
    { tag: "circle", a: { cx: "17", cy: "18", r: "2" } },
    { tag: "circle", a: { cx: "7", cy: "18", r: "2" } },
  ],
  "arrow-down": [
    { tag: "path", a: { d: "M12 5v14" } },
    { tag: "path", a: { d: "m19 12-7 7-7-7" } },
  ],
  "arrow-left": [
    { tag: "path", a: { d: "m12 19-7-7 7-7" } },
    { tag: "path", a: { d: "M19 12H5" } },
  ],
  "arrow-left-right": [
    { tag: "path", a: { d: "M8 3 4 7l4 4" } },
    { tag: "path", a: { d: "M4 7h16" } },
    { tag: "path", a: { d: "m16 21 4-4-4-4" } },
    { tag: "path", a: { d: "M20 17H4" } },
  ],
  "arrow-right": [
    { tag: "path", a: { d: "M5 12h14" } },
    { tag: "path", a: { d: "m12 5 7 7-7 7" } },
  ],
  "arrow-up": [
    { tag: "path", a: { d: "m5 12 7-7 7 7" } },
    { tag: "path", a: { d: "M12 19V5" } },
  ],
  "bath": [
    { tag: "path", a: { d: "M10 4 8 6" } },
    { tag: "path", a: { d: "M17 19v2" } },
    { tag: "path", a: { d: "M2 12h20" } },
    { tag: "path", a: { d: "M7 19v2" } },
    { tag: "path", a: { d: "M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" } },
  ],
  "bed-double": [
    { tag: "path", a: { d: "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" } },
    { tag: "path", a: { d: "M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" } },
    { tag: "path", a: { d: "M12 4v6" } },
    { tag: "path", a: { d: "M2 18h20" } },
  ],
  "bell-off": [
    { tag: "path", a: { d: "M8.7 3A6 6 0 0 1 18 8a21 21 0 0 0 .6 5" } },
    { tag: "path", a: { d: "M17 17H4a2 2 0 0 1 0-4 12 12 0 0 1 1-5" } },
    { tag: "path", a: { d: "M12 22a2 2 0 0 0 2-2" } },
    { tag: "path", a: { d: "m2 2 20 20" } },
  ],
  "bell-ring": [
    { tag: "path", a: { d: "M10.268 21a2 2 0 0 0 3.464 0" } },
    { tag: "path", a: { d: "M22 8c0-2.3-.8-4.3-2-6" } },
    { tag: "path", a: { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" } },
    { tag: "path", a: { d: "M4 2C2.8 3.7 2 5.7 2 8" } },
  ],
  "book-open": [
    { tag: "path", a: { d: "M12 7v14" } },
    { tag: "path", a: { d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" } },
  ],
  "camera": [
    { tag: "path", a: { d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" } },
    { tag: "circle", a: { cx: "12", cy: "13", r: "3" } },
  ],
  "check": [
    { tag: "path", a: { d: "M20 6 9 17l-5-5" } },
  ],
  "chevron-down": [
    { tag: "path", a: { d: "m6 9 6 6 6-6" } },
  ],
  "chevron-up": [
    { tag: "path", a: { d: "m18 15-6-6-6 6" } },
  ],
  "circle-check": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "m9 12 2 2 4-4" } },
  ],
  "circle-question-mark": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" } },
    { tag: "path", a: { d: "M12 17h.01" } },
  ],
  "circle-x": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "m15 9-6 6" } },
    { tag: "path", a: { d: "m9 9 6 6" } },
  ],
  "clock": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "M12 6v6l4 2" } },
  ],
  "copy": [
    { tag: "rect", a: { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" } },
    { tag: "path", a: { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" } },
  ],
  "credit-card": [
    { tag: "rect", a: { width: "20", height: "14", x: "2", y: "5", rx: "2" } },
    { tag: "line", a: {  } },
  ],
  "door-open": [
    { tag: "path", a: { d: "M11 20H2" } },
    { tag: "path", a: { d: "M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z" } },
    { tag: "path", a: { d: "M11 4H8a2 2 0 0 0-2 2v14" } },
    { tag: "path", a: { d: "M14 12h.01" } },
    { tag: "path", a: { d: "M22 20h-3" } },
  ],
  "ear": [
    { tag: "path", a: { d: "M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" } },
    { tag: "path", a: { d: "M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" } },
  ],
  "file-text": [
    { tag: "path", a: { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" } },
    { tag: "path", a: { d: "M14 2v5a1 1 0 0 0 1 1h5" } },
    { tag: "path", a: { d: "M10 9H8" } },
    { tag: "path", a: { d: "M16 13H8" } },
    { tag: "path", a: { d: "M16 17H8" } },
  ],
  "flame": [
    { tag: "path", a: { d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" } },
  ],
  "glass-water": [
    { tag: "path", a: { d: "M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z" } },
    { tag: "path", a: { d: "M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0" } },
  ],
  "hand": [
    { tag: "path", a: { d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" } },
    { tag: "path", a: { d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" } },
    { tag: "path", a: { d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" } },
    { tag: "path", a: { d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" } },
  ],
  "hand-heart": [
    { tag: "path", a: { d: "M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16" } },
    { tag: "path", a: { d: "m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95" } },
    { tag: "path", a: { d: "m2 15 6 6" } },
    { tag: "path", a: { d: "m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91" } },
  ],
  "heart": [
    { tag: "path", a: { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" } },
  ],
  "heart-pulse": [
    { tag: "path", a: { d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" } },
    { tag: "path", a: { d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" } },
  ],
  "info": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "M12 16v-4" } },
    { tag: "path", a: { d: "M12 8h.01" } },
  ],
  "keyboard": [
    { tag: "path", a: { d: "M10 8h.01" } },
    { tag: "path", a: { d: "M12 12h.01" } },
    { tag: "path", a: { d: "M14 8h.01" } },
    { tag: "path", a: { d: "M16 12h.01" } },
    { tag: "path", a: { d: "M18 8h.01" } },
    { tag: "path", a: { d: "M6 8h.01" } },
    { tag: "path", a: { d: "M7 16h10" } },
    { tag: "path", a: { d: "M8 12h.01" } },
    { tag: "rect", a: { width: "20", height: "16", x: "2", y: "4", rx: "2" } },
  ],
  "languages": [
    { tag: "path", a: { d: "m5 8 6 6" } },
    { tag: "path", a: { d: "m4 14 6-6 2-3" } },
    { tag: "path", a: { d: "M2 5h12" } },
    { tag: "path", a: { d: "M7 2h1" } },
    { tag: "path", a: { d: "m22 22-5-10-5 10" } },
    { tag: "path", a: { d: "M14 18h6" } },
  ],
  "layout-grid": [
    { tag: "rect", a: { width: "7", height: "7", x: "3", y: "3", rx: "1" } },
    { tag: "rect", a: { width: "7", height: "7", x: "14", y: "3", rx: "1" } },
    { tag: "rect", a: { width: "7", height: "7", x: "14", y: "14", rx: "1" } },
    { tag: "rect", a: { width: "7", height: "7", x: "3", y: "14", rx: "1" } },
  ],
  "loader-circle": [
    { tag: "path", a: { d: "M21 12a9 9 0 1 1-6.219-8.56" } },
  ],
  "lock": [
    { tag: "rect", a: { width: "18", height: "11", x: "3", y: "11", rx: "2" } },
    { tag: "path", a: { d: "M7 11V7a5 5 0 0 1 10 0v4" } },
  ],
  "map-pin": [
    { tag: "path", a: { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" } },
    { tag: "circle", a: { cx: "12", cy: "10", r: "3" } },
  ],
  "maximize-2": [
    { tag: "path", a: { d: "M15 3h6v6" } },
    { tag: "path", a: { d: "m21 3-7 7" } },
    { tag: "path", a: { d: "m3 21 7-7" } },
    { tag: "path", a: { d: "M9 21H3v-6" } },
  ],
  "message-square-text": [
    { tag: "path", a: { d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" } },
    { tag: "path", a: { d: "M7 11h10" } },
    { tag: "path", a: { d: "M7 15h6" } },
    { tag: "path", a: { d: "M7 7h8" } },
  ],
  "mic": [
    { tag: "path", a: { d: "M12 19v3" } },
    { tag: "path", a: { d: "M19 10v2a7 7 0 0 1-14 0v-2" } },
    { tag: "rect", a: { x: "9", y: "2", width: "6", height: "13", rx: "3" } },
  ],
  "mic-off": [
    { tag: "path", a: { d: "M12 19v3" } },
    { tag: "path", a: { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33" } },
    { tag: "path", a: { d: "M16.95 16.95A7 7 0 0 1 5 12v-2" } },
    { tag: "path", a: { d: "M18.89 13.23A7 7 0 0 0 19 12v-2" } },
    { tag: "path", a: { d: "m2 2 20 20" } },
    { tag: "path", a: { d: "M9 9v3a3 3 0 0 0 5.12 2.12" } },
  ],
  "minus": [
    { tag: "path", a: { d: "M5 12h14" } },
  ],
  "package-search": [
    { tag: "path", a: { d: "M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14" } },
    { tag: "path", a: { d: "m7.5 4.27 9 5.15" } },
    { tag: "polyline", a: { points: "3.29 7 12 12 20.71 7" } },
    { tag: "line", a: {  } },
    { tag: "circle", a: { cx: "18.5", cy: "15.5", r: "2.5" } },
    { tag: "path", a: { d: "M20.27 17.27 22 19" } },
  ],
  "pencil": [
    { tag: "path", a: { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" } },
  ],
  "pencil-line": [
    { tag: "path", a: { d: "M13 21h8" } },
    { tag: "path", a: { d: "m15 5 4 4" } },
    { tag: "path", a: { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" } },
  ],
  "phone-call": [
    { tag: "path", a: { d: "M13 2a9 9 0 0 1 9 9" } },
    { tag: "path", a: { d: "M13 6a5 5 0 0 1 5 5" } },
    { tag: "path", a: { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" } },
  ],
  "pill": [
    { tag: "path", a: { d: "m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" } },
    { tag: "path", a: { d: "m8.5 8.5 7 7" } },
  ],
  "plus": [
    { tag: "path", a: { d: "M5 12h14" } },
    { tag: "path", a: { d: "M12 5v14" } },
  ],
  "plus-circle": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "M8 12h8" } },
    { tag: "path", a: { d: "M12 8v8" } },
  ],
  "presentation": [
    { tag: "path", a: { d: "M2 3h20" } },
    { tag: "path", a: { d: "M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" } },
    { tag: "path", a: { d: "m7 21 5-5 5 5" } },
  ],
  "receipt": [
    { tag: "path", a: { d: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" } },
    { tag: "path", a: { d: "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" } },
    { tag: "path", a: { d: "M12 17.5v-11" } },
  ],
  "repeat": [
    { tag: "path", a: { d: "m17 2 4 4-4 4" } },
    { tag: "path", a: { d: "M3 11v-1a4 4 0 0 1 4-4h14" } },
    { tag: "path", a: { d: "m7 22-4-4 4-4" } },
    { tag: "path", a: { d: "M21 13v1a4 4 0 0 1-4 4H3" } },
  ],
  "rotate-ccw": [
    { tag: "path", a: { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" } },
    { tag: "path", a: { d: "M3 3v5h5" } },
  ],
  "send": [
    { tag: "path", a: { d: "m22 2-7 20-4-9-9-4Z" } },
    { tag: "path", a: { d: "M22 2 11 13" } },
  ],
  "settings": [
    { tag: "path", a: { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" } },
    { tag: "circle", a: { cx: "12", cy: "12", r: "3" } },
  ],
  "shield-alert": [
    { tag: "path", a: { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" } },
    { tag: "path", a: { d: "M12 8v4" } },
    { tag: "path", a: { d: "M12 16h.01" } },
  ],
  "shield-check": [
    { tag: "path", a: { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" } },
    { tag: "path", a: { d: "m9 12 2 2 4-4" } },
  ],
  "shopping-cart": [
    { tag: "circle", a: { cx: "8", cy: "21", r: "1" } },
    { tag: "circle", a: { cx: "19", cy: "21", r: "1" } },
    { tag: "path", a: { d: "M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" } },
  ],
  "siren": [
    { tag: "path", a: { d: "M7 18v-6a5 5 0 1 1 10 0v6" } },
    { tag: "path", a: { d: "M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z" } },
    { tag: "path", a: { d: "M21 12h1" } },
    { tag: "path", a: { d: "M18.5 4.5 18 5" } },
    { tag: "path", a: { d: "M2 12h1" } },
    { tag: "path", a: { d: "M12 2v1" } },
    { tag: "path", a: { d: "m4.929 4.929.707.707" } },
    { tag: "path", a: { d: "M12 12v6" } },
  ],
  "smartphone": [
    { tag: "rect", a: { width: "14", height: "20", x: "5", y: "2", rx: "2" } },
    { tag: "path", a: { d: "M12 18h.01" } },
  ],
  "smile": [
    { tag: "circle", a: { cx: "12", cy: "12", r: "10" } },
    { tag: "path", a: { d: "M8 14s1.5 2 4 2 4-2 4-2" } },
    { tag: "line", a: {  } },
    { tag: "line", a: {  } },
  ],
  "square": [
    { tag: "rect", a: { width: "18", height: "18", x: "3", y: "3", rx: "2" } },
  ],
  "star": [
    { tag: "path", a: { d: "m12 2.5 2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.57l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96z" } },
  ],
  "stethoscope": [
    { tag: "path", a: { d: "M11 2v2" } },
    { tag: "path", a: { d: "M5 2v2" } },
    { tag: "path", a: { d: "M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" } },
    { tag: "path", a: { d: "M8 15a6 6 0 0 0 12 0v-3" } },
    { tag: "circle", a: { cx: "20", cy: "10", r: "2" } },
  ],
  "tag": [
    { tag: "path", a: { d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" } },
    { tag: "circle", a: { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor" } },
  ],
  "thermometer": [
    { tag: "path", a: { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" } },
  ],
  "trash-2": [
    { tag: "path", a: { d: "M10 11v6" } },
    { tag: "path", a: { d: "M14 11v6" } },
    { tag: "path", a: { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" } },
    { tag: "path", a: { d: "M3 6h18" } },
    { tag: "path", a: { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" } },
  ],
  "triangle-alert": [
    { tag: "path", a: { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" } },
    { tag: "path", a: { d: "M12 9v4" } },
    { tag: "path", a: { d: "M12 17h.01" } },
  ],
  "users": [
    { tag: "path", a: { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" } },
    { tag: "circle", a: { cx: "9", cy: "7", r: "4" } },
    { tag: "path", a: { d: "M22 21v-2a4 4 0 0 0-3-3.87" } },
    { tag: "path", a: { d: "M16 3.13a4 4 0 0 1 0 7.75" } },
  ],
  "utensils": [
    { tag: "path", a: { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" } },
    { tag: "path", a: { d: "M7 2v20" } },
    { tag: "path", a: { d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" } },
  ],
  "vibrate": [
    { tag: "path", a: { d: "m2 8 2 2-2 2 2 2-2 2" } },
    { tag: "path", a: { d: "m22 8-2 2 2 2-2 2 2 2" } },
    { tag: "rect", a: { width: "8", height: "14", x: "8", y: "5", rx: "1" } },
  ],
  "video-off": [
    { tag: "path", a: { d: "M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" } },
    { tag: "path", a: { d: "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" } },
    { tag: "path", a: { d: "m2 2 20 20" } },
  ],
  "volume-2": [
    { tag: "path", a: { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" } },
    { tag: "path", a: { d: "M16 9a5 5 0 0 1 0 6" } },
    { tag: "path", a: { d: "M19.364 18.364a9 9 0 0 0 0-12.728" } },
  ],
  "wifi": [
    { tag: "path", a: { d: "M12 20h.01" } },
    { tag: "path", a: { d: "M2 8.82a15 15 0 0 1 20 0" } },
    { tag: "path", a: { d: "M5 12.86a10 10 0 0 1 14 0" } },
    { tag: "path", a: { d: "M8.5 16.43a5 5 0 0 1 7 0" } },
  ],
  "x": [
    { tag: "path", a: { d: "M18 6 6 18" } },
    { tag: "path", a: { d: "m6 6 12 12" } },
  ],
  "zap": [
    { tag: "path", a: { d: "M13 2 3 14h9l-1 8 10-12h-9l1-8z" } },
  ],
  "video": [
    { tag: "path", a: { d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" } },
    { tag: "rect", a: { x: "2", y: "6", width: "14", height: "12", rx: "2" } },
  ],
};
