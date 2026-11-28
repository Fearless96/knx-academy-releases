/* =====================================================================
   KNX Academy – Theory tab
   - numbered theory tests (6–8 multiple-choice questions each, picked at random from the whole question bank,
     questions seen recently come last)
   - practice per topic, score per topic
   ===================================================================== */
'use strict';

const THEORY = {
  TESTS: 50,
  TOPICS: {
    basics: ['Bus, cable and power supply', 'cable'], addressing: ['Individual addresses', 'topology'], topology: ['Topology and couplers', 'couplers'],
    ga: ['Group addresses', 'ga'], dpt: ['Datapoint types', 'dpt'], flags: ['Objects and flags', 'objects'], params: ['Parameter options', 'objects'],
    functions: ['Functions in the building', 'design'], program: ['Commissioning', 'program'], telegram: ['Telegrams and diagnostics', 'telegram'],
    modern: ['Modern devices', 'modern'], install: ['Installation and safety', 'install'],
  },
  size: n => n <= 15 ? 6 : n <= 35 ? 7 : 8,   // 6–8 questions per test
  /* pick n different questions; topics are chosen in proportion to their size, so every question is equally likely */
  pick(n, topic, seed) {
    const r = U.rng((Date.now() ^ (seed * 7919)) >>> 0), qs = [];
    const tps = topic ? [topic] : QUIZ.topics, w = tps.map(t => QUIZ.count(t)), sum = w.reduce((a, b) => a + b, 0);
    for (let g = 0; qs.length < n && g < 400; g++) {
      let x = r() * sum, i = 0; while (x >= w[i] && i < w.length - 1) x -= w[i++];
      const q = QUIZ.question(tps[i], r);
      if (qs.some(y => y.key === q.key || y.q === q.q)) continue;
      qs.push(q); QUIZ.recent.push(q.key);
    }
    if (QUIZ.recent.length > 400) QUIZ.recent.splice(0, QUIZ.recent.length - 400);
    return qs;
  },
  start(kind, arg) {
    const n = +arg, qs = kind === 'test' ? THEORY.pick(THEORY.size(n), null, n) : THEORY.pick(8, arg, 77);
    const title = kind === 'test' ? `Theory test ${n}` : `Practice: ${THEORY.TOPICS[arg] ? THEORY.TOPICS[arg][0] : arg}`;
    A.homeTab = 'theory'; A.level = null; A.lvData = null; A.mistakes = 0; A.modal = null;
    A.quiz = { lv: { title }, theory: { kind, n, topic: kind === 'topic' ? arg : null }, qs, i: 0, state: {}, first: [], wrong: 0, solved: false, feedback: '' };
    A.screen = 'quiz'; persist(); render();
  },
  finish() {
    const Q = A.quiz, t = Q.theory, ok = Q.first.filter(Boolean).length, stars = Q.wrong === 0 ? 3 : Q.wrong <= 2 ? 2 : 1;
    SAVE.theoryStats = SAVE.theoryStats || {};
    Q.qs.forEach((q, i) => { const tp = q.key.split(':')[0], s = SAVE.theoryStats[tp] = SAVE.theoryStats[tp] || { a: 0, ok: 0 }; s.a++; if (Q.first[i]) s.ok++; });
    if (t.kind === 'test') { SAVE.theory = SAVE.theory || {}; SAVE.theory[t.n] = Math.max(SAVE.theory[t.n] || 0, stars); }
    persist();
    const next = t.kind === 'test' && t.n < THEORY.TESTS ? t.n + 1 : null;
    A.screen = 'home'; A.homeTab = 'theory'; A.quiz = null;
    modal(t.kind === 'test' ? `Theory test ${t.n} completed` : 'Practice completed',
      `<div style="font-size:30px;color:#f0a800;text-align:center">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p style="text-align:center"><b>${ok} of ${Q.qs.length}</b> answered correctly at the first try.</p>`,
      [{ label: 'Back to Theory', act: 'closeModal' }, ...(next ? [{ label: `Next: test ${next} →`, act: 'theoryTest', arg: String(next), pri: true }] : t.kind === 'topic' ? [{ label: 'Practice again', act: 'theoryTopic', arg: t.topic, pri: true }] : [])]);
  },
  score(tp) { const s = (SAVE.theoryStats || {})[tp]; return s && s.a ? Math.round(s.ok / s.a * 100) : null; },
};

function theoryHTML() {
  const done = SAVE.theory || {}, total = QUIZ.count(), per = THEORY.size(THEORY.TESTS);
  let next = 1; while (next < THEORY.TESTS && done[next]) next++;
  const grid = []; for (let n = 1; n <= THEORY.TESTS; n++) {
    const s = done[n] || 0;
    grid.push(`<div class="lv ${s ? 'done' : ''} ${n === next ? 'cur' : ''}" data-act="theoryTest" data-arg="${n}" title="Theory test ${n}: ${THEORY.size(n)} questions"><span>${n}</span><span class="stars">${s ? '★'.repeat(s) + '☆'.repeat(3 - s) : ''}</span><span class="lt">${THEORY.size(n)} q.</span></div>`);
  }
  const topics = Object.keys(THEORY.TOPICS).filter(t => QUIZ.count(t)).map(t => {
    const sc = THEORY.score(t);
    return `<div class="tcard" data-act="theoryTopic" data-arg="${t}"><b>${E(THEORY.TOPICS[t][0])}</b><span class="sub">${QUIZ.count(t)} questions${sc === null ? '' : ` · your score <b style="color:${sc >= 80 ? '#2f7d1a' : sc >= 50 ? '#b07800' : '#c62828'}">${sc} %</b>`}</span><div class="tbar"><i style="width:${sc || 0}%"></i></div></div>`;
  }).join('');
  const testsDone = Object.keys(done).length, stars = Object.values(done).reduce((a, b) => a + b, 0);
  return `<h1>Theory</h1><p class="lead">Learn the KNX theory with multiple-choice questions. Every test asks 6–8 questions picked at random from <b>${total}</b> questions – a question has about a <b>1 in ${Math.round(total / per)}</b> chance to appear in a test, and the ones you answered recently come last. Wrong answers are explained.</p>
  <div class="card" style="display:flex;align-items:center;flex-wrap:wrap"><div style="margin-right:18px"><b>${testsDone} / ${THEORY.TESTS}</b> tests · ${stars} ★</div><button class="btn pri" data-act="theoryTest" data-arg="${next}">▶ ${testsDone ? 'Continue with' : 'Start'} test ${next}</button></div>
  <h3 style="margin:14px 0 8px">Theory tests</h3><div class="lvgrid">${grid.join('')}</div>
  <h3 style="margin:18px 0 8px">Practice a topic <span class="sub" style="font-weight:400">(8 questions from one topic)</span></h3><div class="tgrid">${topics}</div>`;
}

Object.assign(ACT, {
  theoryTest: a => THEORY.start('test', a),
  theoryTopic: a => THEORY.start('topic', a),
});
/* the quiz screen is shared with the story levels: route the end of a theory quiz here */
(() => {
  const nextQ = ACT.nextQ;
  ACT.nextQ = (a, el, e) => { const Q = A.quiz; if (Q && Q.theory && Q.i + 1 >= Q.qs.length) return THEORY.finish(); return nextQ(a, el, e); };
  const quit = ACT.quitLevel;
  ACT.quitLevel = (a, el, e) => { if (A.quiz && A.quiz.theory) { A.quiz = null; A.screen = 'home'; A.homeTab = 'theory'; A.modal = null; return render(); } return quit(a, el, e); };
})();
