const paths = {
 compare:'M3 4h7v16H3z M14 4h7v16h-7z',
 film:'M3 5h18v14H3z M10 9l5 3-5 3z',
 cube:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2 M12 17h.01',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 down:'m6 9 6 6 6-6', up:'m6 15 6-6 6 6', close:'M6 6l12 12 M18 6 6 18',
 expand:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 shrink:'M9 3v6H3 M21 9h-6V3 M15 21v-6h6 M3 15h6v6',
 plus:'M5 12h14 M12 5v14', minus:'M5 12h14',
 reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
 drag:'M8 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-4 0-5-2-10-9a1.8 1.8 0 0 1 3-2l2 2z',
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 prev:'M5 5v14 M19 5 8 12l11 7z', next:'M19 5v14 M5 5l11 7-11 7z',
 play:'M7 4v16l13-8z', pause:'M6 5h4v14H6z M14 5h4v14h-4z',
 loop:'M3 11V9a3 3 0 0 1 3-3h15l-4-4 M21 13v2a3 3 0 0 1-3 3H3l4 4 M17 10l4-4 M7 14l-4 4',
 phases:'M3 5h2v2H3z M3 11h2v2H3z M3 17h2v2H3z M10 6h11 M10 12h11 M10 18h11',
 bulb:'M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9z M10 21h4',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5 M12 7h.01',
 keys:'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
 check:'m4 12 5 5L20 6'
}

export function icon(name){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['play','pause','next','prev'].includes(name)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
