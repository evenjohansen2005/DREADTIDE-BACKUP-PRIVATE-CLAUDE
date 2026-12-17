/* FIGHT ENGINE v1 presets (brief 066). The DEFAULT and six named presets; each preset changes ONE or TWO axes of the default.
   Open one with index.html?preset=<name>, or switch live in the DEV strip (key H hides it). */
window.FIGHT_DEFAULT = { wave: 'together', size: 27, crew: 'rail', boss: 'adds', pace: 'tense', frame: 'full',
  extras: { fever: false, chain: false, loot: true, sink: false, cinema: false }, hpMul: 1, dmgMul: 1 };
window.FIGHT_PRESETS = {
  default:   {},
  drip:      { wave: 'drip' },                                   // front enemy first, they die one by one
  horde:     { wave: 'horde', size: 22 },                        // 10+ fodder and 2-3 real ones, wider camera
  laststand: { crew: 'line', boss: 'alone' },                    // three mates fight beside him; the boss knocks them out one by one
  close:     { size: 32, frame: 'bare' },                        // the captain big, nothing on screen but plate and cards
  calm:      { pace: 'calm', wave: 'mixed' },                    // softer enemies, the wave shape changes every wave
  showtime:  { frame: 'theirs', extras: { fever: true, chain: true, loot: true, sink: true, cinema: true } }   // every extra on, laid out like owner-shot 15
};
