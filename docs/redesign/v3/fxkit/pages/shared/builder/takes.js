/* the takes of the face-and-still test (sheets.html?s=takes). Take 1 is the ONE base hero that was picked. */
var SH = { aF: [-25, 165], aB: [30, 100], w: 333.43, lean: 4 };
window.TAKES = [
  { name: '1 PICKED: the base hero', rc: {}, pose: {} },
  { name: '2 sword on shoulder', rc: {}, pose: SH },
  { name: '3 cool eyes, crop', rc: { hair: ['crop', 'hcopper'], face: { e: 'calm', m: 'line' } }, pose: {} },
  { name: '4 tail hair, jersey', rc: { hair: ['tail', 'hcopper'], coat: { k: 'shirt', c: 'sailwhite', c2: 'indigo', st: 'ts_jersey', sash: 'rope', sl: 1, legs: { c: 'indigo', len: 1 } } }, pose: SH },
  { name: '5 curls, wide eyes', rc: { hair: ['mop', 'hcopper'], face: { e: 'wide', m: 'smile' } }, pose: {} },
  { name: '6 round one build', rc: { layered: 0, hd: null, hair: ['spiky', 'hcopper'], face: { e: 'keen', m: 'smirk' }, coat: { k: 'shirt', c: 'sailwhite', sl: 1, belt: 'vermilion', legs: { c: 'indigo', len: 1 } } }, pose: SH }
];
