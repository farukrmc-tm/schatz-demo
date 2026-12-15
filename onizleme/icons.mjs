const paths = {
  home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  book:'M12 6c-4-2-7-2-10-1v14c3-1 6-1 10 1 4-2 7-2 10-1V5c-3-1-6-1-10 1v14',
  chart:'M4 20v-7M12 20V5M20 20V9',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  calendar:'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4',
  voice:'M11 4 5.5 9H3v6h2.5l5.5 5V4Zm4.5 4a6 6 0 0 1 0 8M18.5 5a10 10 0 0 1 0 14',
  save:'M7 3h10a2 2 0 0 1 2 2v16l-7-4-7 4V5a2 2 0 0 1 2-2Z',
  right:'M4 12h16m-7-7 7 7-7 7', left:'M20 12H4m7 7-7-7 7-7', next:'m9 5 7 7-7 7',
  down:'m6 9 6 6 6-6', close:'M6 6l12 12M6 18 18 6', check:'m5 12 4 4L20 5',
  pencil:'m4 15 11-11 5 5L9 20l-6 1ZM13 6l5 5M15 4l1.5-1.5a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L20 9',
  cards:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  test:'M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8 3h8v4H8zM8 14l3 3 5-6',
  match:'M3 6h2c7 0 6 12 13 12h3m-3-3 3 3-3 3M3 18h2c3 0 4-2 5-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3',
  race:'M13 2 4 14h7l-1 8 10-13h-8z',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
  repeat:'M20 10a8 8 0 0 0-14-4L3 9M3 4v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  play:'M6 3v18l14-9Z',pause:'M8 5v14M16 5v14',target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  filter:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Zm5 10a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Z'
};
export function icon(name, size=20) {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[name] || paths.book}"/></svg>`;
}
