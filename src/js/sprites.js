const ANI_SPR = {
  sqA: ['.TT.....', 'TTTT..K.', 'TT...BEB', 'TT.BBBBb', '.TBBBBb.', '..b...b.'],
  sqB: ['.TT.....', 'TTTT..K.', 'TT...BEB', 'TT.BBBBb', '.TBBBBb.', '....bb..'],
  upA: ['..Bb..', '.KEBbb', '..BBB.', '...BB.', '.T.BB.', 'TT..Bb', 'TTTTT.', '.TTT..'],
  upB: ['..Bb..', '.KEBb.', '..BBBb', '...BBb', '.T.BB.', 'TT..B.', 'TTTTT.', '.TTT..'],
  haA: ['....kk...', '.....hh..', '......GEG', 'WGGGGGGGl', '.GGGGGGl.', 'lG....l..', 'l........'],
  haB: ['....kk...', '.....hh..', '......GEG', '.WGGGGGGl', '..GGGGGl.', '..GlGl...', '...l.l...'],
  haS: ['....k.k.', '....h.h.', '....GGG.', '....GEG.', '...GGGl.', '..GGGl..', '.GGGGl..', 'WGGGll..', '.ll.l...'],
  hmA: ['....k..', '....GEG', '.WGGGGl', '.GGGG..', 'l...l..'],
  hmB: ['....k..', '....GEG', '..WGGGl', '..GGG..', '..ll...'],
};
const BIRD_SPR = {
  sit: ['..HH.', '.SCEk', 'TSbb.', '..l..'],
  peck: ['.....', '.SSH.', 'TSbbC', '..l.k'],
  flyA: ['..ww..', '..HHH.', 'TSHCEk', '.Sbbb.', '......'],
  flyB: ['......', '..HHH.', 'TSHCEk', '.Swbb.', '..ww..'],
  fold: ['......', '..HHH.', 'TSHCEk', '.Sbbb.', '......'],
  magA: ['.....FF...', '....fFf...', '...ffff...', '...gggghh.', 'ttgguuuhhk', '..guuuu...', '..........', '..........', '..........'],
  magB: ['..........', '..........', '..........', '...gggghh.', 'ttgguuuhhk', '..gffffu..', '...ffff...', '....fFf...', '.....FF...'],
  magG: ['..........', '..........', '...fffff..', '...ffffhh.', 'ttgguuuhhk', '..guuuu...', '..........', '..........', '..........'],
  magS: ['..hh.', '..hhk', '.ggg.', 'gguu.', 'gguu.', 'ffuu.', 'tf...', 't.l.l'],
  crowA: ['.....FF...', '....fFf...', '...ffff...', '...gggghh.', 'ttgguuuhhk', '..guuuu...', '..........', '..........', '..........'],
  crowB: ['..........', '..........', '..........', '...gggghh.', 'ttgguuuhhk', '..gffffu..', '...ffff...', '....fFf...', '.....FF...'],
  crowG: ['..........', '..........', '...fffff..', '...ffffhh.', 'ttgguuuhhk', '..guuuu...', '..........', '..........', '..........'],
  crowS: ['..hh.', '..hhk', '.ggg.', 'gguu.', 'gguu.', 'ffuu.', 'tf...', 't.l.l'],
  jA: ['.....f..', '....ff..', '...fff..', '...sss..', 'ttsssssk', '...sss..', '........', '........', '........'],
  jG: ['........', '........', '........', '...fff..', 'ttsssssk', '...sss..', '........', '........', '........'],
  jB: ['........', '........', '........', '...sss..', 'ttsssssk', '...fff..', '....ff..', '.....f..', '........'],
  jS: ['.ss.', '.ssk', 'sss.', 'sss.', 'ts..', 'l.l.'],
  // woodpecker: flying (wpA, wpB, wpF), clinging to a trunk on its right (wpS — head back, wpP — peck)
  wpA: ['...Wk...', '...kWkk.', 'kkkWkWEb', '.RRWWW..', '........'],
  wpB: ['........', '....kkk.', 'kkkkkWEb', '.RRkWkW.', '...Wk...'],
  wpF: ['........', '....kkk.', 'kkWkWWEb', '.RRWWW..', '........'],
  wpS: ['kk..', 'REb.', 'kW..', 'kWW.', 'kkWl', 'kkR.', '.kkl', '..k.'],
  wpP: ['.kk.', '.REb', 'kW..', 'kWW.', 'kkWl', 'kkR.', '.kkl', '..k.'],
  // owl: flying (owA, owG, owB); sitting = a head (to the viewer or sideways) on top of the body
  owA: ['..dd.......', '..ddd......', '...ddg.....', 'ddggdggggg.', '.dgggggggfg', '..ggggggfEf', '..wwwwwggfb', '...........'],
  owG: ['...........', '...........', '.ddd.......', 'ddddddgggg.', '.dgggggggfg', '..ggggggfEf', '..wwwwwggfb', '...........'],
  owB: ['...........', '...........', '...........', 'ddgggggggg.', '.dddgggggfg', '..ddggggfEf', '..wddgwggfb', '...dd......'],
  owFront: ['..ggg..', '.gfffg.', '.gEfEg.', '.gfbfg.'],
  owSide: ['..ggg..', '.gggfg.', '.ggfEf.', '..ggfb.'],
  owBody: ['.ggggg.', 'gdggwg.', 'gdgwgw.', 'ggdgwg.', '.dgggg.', '.dd.l.l', 'd......'],
};
const BIRD_PAL = {
  sparrow:  { H: '#7d6a58', C: '#a8a29a', S: '#7a5232', w: '#4e3220', b: '#d8ccb8', T: '#5a3a22', k: '#3a3028', E: '#111111', l: '#4a3a30' },
  tit:      { H: '#16181c', C: '#ffffff', S: '#4a5058', w: '#5c6670', b: '#f0cc2e', T: '#3a4048', k: '#202020', E: '#111111', l: '#4a4a50' },
  bullfinch:{ H: '#16181c', C: '#d8443a', S: '#7c8088', w: '#16181c', b: '#d8443a', T: '#16181c', k: '#202020', E: '#111111', l: '#4a4a50' },
  crow:     { t: '#18181c', g: '#8d9096', u: '#8d9096', f: '#1c1c22', F: '#1c1c22', h: '#18181c', k: '#6a6a72', l: '#18181c' },
  magpie:   { t: '#14161c', g: '#14161c', u: '#f2f2f2', f: '#14161c', F: '#eef0f4', h: '#14161c', k: '#6a6a72', l: '#18181c' },
  jackdaw:  { t: '#141418', s: '#2a2a32', f: '#0e0e12', k: '#6a6a72', l: '#18181c' },
  woodpecker: { k: '#16161a', W: '#f2f0e8', R: '#d8352c', E: '#111111', b: '#8a8a92', l: '#4a4a50' },
  owl:      { g: '#b4a28c', d: '#7c6a56', w: '#ece3d2', f: '#f8f3e8', E: '#14100c', b: '#d9a63a', l: '#d9a63a' },
};
// Moose (seen far away): the two top rows are the antlers, the game cuts them off for cows and for late autumn and winter. Fox: a trot (g1, g2 — standing, g3),
// for mousing the arc at the top of the jump and the dive nose-first. Hedgehog: a smooth teardrop body with a line of spines on top, no legs. All face right;
// the bottom row is the ground line, the middle column is the animal's x.
const MOOSE_SPR = {
  stand: ['........AA..A.A', '.........AAAAA.', '..BBBB....BBB..', '.BBBBBBBBBBBEB.', '.BBBBBBBBBBBBBB', '.BBBBBBBBBB.BBB', '.BBBBBBBBB.....', '..BB...BB......', '..BB...BB......', '..bb...bb......', '..bb...bb......', '..bb...bb......'],
  walkA: ['........AA..A.A', '.........AAAAA.', '..BBBB....BBB..', '.BBBBBBBBBBBEB.', '.BBBBBBBBBBBBBB', '.BBBBBBBBBB.BBB', '.BBBBBBBBB.....', '.B.B...B.B.....', '.B.B...B.B.....', '.b.b...b.b.....', '.b.b...b.b.....', '.b.b...b.b.....'],
  walkB: ['........AA..A.A', '.........AAAAA.', '..BBBB....BBB..', '.BBBBBBBBBBBEB.', '.BBBBBBBBBBBBBB', '.BBBBBBBBBB.BBB', '.BBBBBBBBB.....', '..B.B.B.B......', '..B.B.B.B......', '..b.b.b.b......', '..b.b.b.b......', '..b.b.b.b......'],
};
const FOX_SPR = {
  g1: ['.........k.k.', '..TTT....FFF.', 'WTTTTFFFFFFE.', 'WWTTTFFFFFFWk', '....k.k.k.k..', '...k..k..k.k.'],
  g2: ['.........k.k.', '..TTT....FFF.', 'WTTTTFFFFFFE.', 'WWTTTFFFFFFWk', '.....kk.kk...', '.....kk.kk...'],
  g3: ['.........k.k.', '..TTT....FFF.', 'WTTTTFFFFFFE.', 'WWTTTFFFFFFWk', '....k.k.k.k..', '.....k.k.k.k.'],
  arc: ['.....FF.....', '....FFFF....', '..TFFFFFF...', '.TTFF..FFF..', 'TT.kk..kFFF.', 'WW.kk..k.WEk', '.........k..'],
  dive: ['WW.......', 'TTT......', '.TFFF....', '..FFFF...', '..kFFFF..', '..k.FFF..', '....kFFF.', '....kFEk.'],
};
const HEDGE_SPR = {
  a: ['.ssss..', 'ssSSSS.', 'sSSSSsk'],
};
