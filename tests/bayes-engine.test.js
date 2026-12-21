const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const BAYES_JS = fs.readFileSync(path.join(ROOT, 'docs/assess/js/bayes.js'), 'utf8');
const LIKELIHOODS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/assess/data/likelihoods.json'), 'utf8'));

function loadBayes() {
  const context = { window: {}, globalThis: {} };
  vm.runInNewContext(BAYES_JS, context, { filename: 'bayes.js' });
  return context.window.AIPostureBayes || context.globalThis.AIPostureBayes;
}

test('exposureCount handles mixed and empty opener answers', () => {
  const B = loadBayes();

  assert.equal(B.exposureCount(), '0');
  assert.equal(B.exposureCount(['none']), '0');
  assert.equal(B.exposureCount(['dk']), '0');
  assert.equal(B.exposureCount(['us_other']), '1');
  assert.equal(B.exposureCount(['none', 'eu']), '1');
  assert.equal(B.exposureCount(['eu', 'uk']), '2');
});

test('applyTilt remains normalized and respects the configured cap', () => {
  const B = loadBayes();
  const prior = B.BASE_PRIOR.slice();
  const aggressiveTilt = [0.1, 0.2, 0.4, 1.6, 2.4, 3.2];

  const tilted = B.applyTilt(prior, aggressiveTilt);
  const mass = tilted.reduce((sum, value) => sum + value, 0);

  assert.ok(Math.abs(mass - 1) < 1e-12, 'tilted priors should remain normalized');
  assert.ok(B.totalVariation(prior, tilted) <= 0.100000000001, 'tilt should not exceed TILT_CAP');
});

test('updatePosterior produces a normalized posterior distribution', () => {
  const B = loadBayes();
  const posterior = B.updatePosterior(B.BASE_PRIOR, LIKELIHOODS.questions.I1, 0);
  const mass = posterior.reduce((sum, value) => sum + value, 0);

  assert.ok(Math.abs(mass - 1) < 1e-12, 'posterior should sum to one');
  assert.equal(posterior.length, 6, 'posterior should preserve the six-level model');
});

test('buildPriors excludes skipped vectors from aggregate scope', () => {
  const B = loadBayes();
  const built = B.buildPriors({
    O1: { value: 'a', skip: false },
    O2: { value: ['none'], skip: true },
    O3: { value: 'c', skip: true }
  });

  assert.equal(built.inScope.People, true);
  assert.equal(built.inScope.Regulation, false);
  assert.equal(built.inScope.Infrastructure, false);
});

test('SEC-004 all opener combinations keep in-scope probability on levels one through five', () => {
  const B = loadBayes();
  for (const o1 of ['a', 'b', 'c', 'd', 'e']) {
    for (const o2 of [['none'], ['us_other'], ['eu', 'uk']]) {
      for (const o3 of ['a', 'b', 'c', 'd']) {
        const built = B.buildPriors({ O1: { value: o1, skip: o1 === 'd' }, O2: { value: o2, skip: o2[0] === 'none' }, O3: { value: o3, skip: o3 === 'c' } });
        for (const vector of B.VECTORS) {
          const prior = built.priors[vector];
          assert.equal(prior[0], built.inScope[vector] ? 0 : 1);
          assert.ok(Math.abs(prior.reduce((sum, x) => sum + x, 0) - 1) < 1e-12);
          if (!built.inScope[vector]) continue;
          for (const q of Object.values(LIKELIHOODS.questions)) {
            for (let option = 0; option < q.options.length; option++) {
              const posterior = B.updatePosterior(prior, q, option);
              assert.equal(posterior[0], 0);
              assert.ok(B.modeLevel(posterior) >= 1);
              assert.ok(Math.abs(posterior.reduce((sum, x) => sum + x, 0) - 1) < 1e-12);
            }
          }
        }
      }
    }
  }
});

test('aggregateAIPosture ignores skipped vectors', () => {
  const B = loadBayes();

  const aggregate = B.aggregateAIPosture(
    { Infrastructure: 0, Regulation: 4, People: 3 },
    { Infrastructure: false, Regulation: true, People: true }
  );

  assert.equal(aggregate, 3);
});

test('shouldStop only returns true at threshold or when no questions remain', () => {
  const B = loadBayes();

  assert.equal(B.shouldStop([0.1, 0.69, 0.1, 0.05, 0.03, 0.03], ['P4']), false);
  assert.equal(B.shouldStop([0.1, 0.7, 0.1, 0.04, 0.03, 0.03], ['P4']), true);
  assert.equal(B.shouldStop([0.2, 0.2, 0.2, 0.15, 0.15, 0.1], []), true);
});

test('selectNextQuestion returns a candidate from the remaining bank', () => {
  const B = loadBayes();
  const candidateIds = ['I3', 'I4', 'I5'];
  const next = B.selectNextQuestion(B.BASE_PRIOR, candidateIds, LIKELIHOODS);

  assert.ok(candidateIds.includes(next), 'next question should come from the remaining candidates');
});

// Engine 1.2.0 stopping guards ------------------------------------------------

const QUESTIONS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/assess/data/questions.json'), 'utf8'));

function walkVector(B, vector, prior) {
  const bank = QUESTIONS.banks[vector].map(q => q.id);
  const out = [];
  (function visit(posterior, answered) {
    const ids = answered.map(a => a.qid);
    const step = B.nextStep(vector, posterior, answered, bank, LIKELIHOODS);
    if (step.done) { out.push({ posterior, answered: ids, steps: answered, reason: step.reason }); return; }
    assert.ok(bank.includes(step.qid) && !ids.includes(step.qid), 'next question is unasked and from the bank');
    const entry = LIKELIHOODS.questions[step.qid];
    entry.options.forEach((_, optIdx) => {
      visit(B.updatePosterior(posterior, entry, optIdx), answered.concat({ qid: step.qid, optIdx }));
    });
  })(prior, []);
  return out;
}

function everyOpenerPrior(B) {
  const priors = [];
  for (const o1 of ['a', 'b', 'c', 'e']) {
    for (const o2 of [['dk'], ['us_other'], ['eu'], ['eu', 'uk']]) {
      for (const o3 of ['a', 'b', 'd']) {
        priors.push(B.buildPriors({ O1: { value: o1 }, O2: { value: o2 }, O3: { value: o3 } }).priors);
      }
    }
  }
  return priors;
}

test('engine 1.2.0: no in-scope vector closes on fewer than two answers, on any path', () => {
  const B = loadBayes();
  assert.equal(B.MIN_QUESTIONS, 2);
  for (const priors of everyOpenerPrior(B)) {
    for (const vector of B.VECTORS) {
      for (const end of walkVector(B, vector, priors[vector])) {
        assert.ok(end.answered.length >= 2, `${vector} closed after ${end.answered.join(',') || 'no questions'}`);
        assert.ok(end.answered.length <= 5);
      }
    }
  }
});

test('engine 1.2.0: Calibrating and Engineering are never reported without the baseline question', () => {
  const B = loadBayes();
  assert.deepEqual({ ...B.GATE_QUESTIONS }, { Infrastructure: 'I1', Regulation: 'R1', People: 'P1' });
  for (const priors of everyOpenerPrior(B)) {
    for (const vector of B.VECTORS) {
      for (const end of walkVector(B, vector, priors[vector])) {
        if (B.modeLevel(end.posterior) >= B.GATE_LEVEL) {
          assert.ok(end.answered.includes(B.GATE_QUESTIONS[vector]),
            `${vector} reported level ${B.modeLevel(end.posterior)} after ${end.answered.join(',')}`);
        }
      }
    }
  }
});

test('engine 1.2.0: a confident high posterior asks the baseline question, and a "no" pulls the level down', () => {
  const B = loadBayes();
  const bank = QUESTIONS.banks.Infrastructure.map(q => q.id);
  let posterior = B.buildPriors({ O1: { value: 'e' }, O2: { value: ['eu'] }, O3: { value: 'd' } }).priors.Infrastructure;
  posterior = B.updatePosterior(posterior, LIKELIHOODS.questions.I3, 0);
  posterior = B.updatePosterior(posterior, LIKELIHOODS.questions.I5, 0);
  assert.equal(B.modeLevel(posterior), 5);
  assert.ok(B.maxProbability(posterior) >= B.STOP_THRESHOLD);

  const answered = [{ qid: 'I3', optIdx: 0 }, { qid: 'I5', optIdx: 0 }];
  const step = B.nextStep('Infrastructure', posterior, answered, bank, LIKELIHOODS);
  assert.deepEqual({ ...step }, { done: false, qid: 'I1', reason: 'gate' });

  const noScan = LIKELIHOODS.questions.I1.options.indexOf('c');
  const after = B.updatePosterior(posterior, LIKELIHOODS.questions.I1, noScan);
  assert.ok(after[5] < posterior[5], 'denying the baseline scan lowers the Engineering probability');

  // Two strong answers still outweigh the denial in the posterior, so the
  // engine caps the reported level and closes: nothing further can change it.
  const denied = answered.concat({ qid: 'I1', optIdx: noScan });
  assert.equal(B.modeLevel(after), 5);
  assert.ok(B.maxProbability(after) >= B.STOP_THRESHOLD);
  assert.equal(B.gateConflict('Infrastructure', after, denied), true);
  assert.deepEqual({ ...B.nextStep('Infrastructure', after, denied, bank, LIKELIHOODS) }, { done: true, reason: 'baseline' });
  assert.equal(B.gateConflict('Infrastructure', after, answered.concat({ qid: 'I1', optIdx: 0 })), false);

  assert.deepEqual({ ...B.reportedLevel('Infrastructure', after, denied) }, { level: 1, computedLevel: 5, capped: true });
  assert.deepEqual({ ...B.reportedLevel('Infrastructure', posterior, answered) }, { level: 5, computedLevel: 5, capped: false });
});

test('engine 1.2.0: on every path, a reported level above Perceiving has an affirmed baseline', () => {
  const B = loadBayes();
  assert.equal(B.CONFLICT_CAP_LEVEL, 1);
  for (const priors of everyOpenerPrior(B)) {
    for (const vector of B.VECTORS) {
      for (const end of walkVector(B, vector, priors[vector])) {
        const reported = B.reportedLevel(vector, end.posterior, end.steps);
        if (reported.level < B.GATE_LEVEL) continue;
        const gate = end.steps.find(s => s.qid === B.GATE_QUESTIONS[vector]);
        assert.equal(gate.optIdx, 0, `${vector} reported level ${reported.level} on ${end.answered.join(',')}`);
      }
    }
  }
});

test('engine 1.2.0: a denied baseline always reports Perceiving, at every computed level', () => {
  const B = loadBayes();
  assert.equal(B.GATE_LEVEL, 2);
  const cappedFrom = new Set();
  for (const priors of everyOpenerPrior(B)) {
    for (const vector of B.VECTORS) {
      for (const end of walkVector(B, vector, priors[vector])) {
        if (!B.baselineDenied(vector, end.steps)) continue;
        const reported = B.reportedLevel(vector, end.posterior, end.steps);
        assert.equal(reported.level, 1, `${vector} on ${end.answered.join(',')}`);
        assert.equal(reported.capped, reported.computedLevel >= 2);
        if (reported.capped) cappedFrom.add(reported.computedLevel);
      }
    }
  }
  assert.deepEqual([...cappedFrom].sort(), [2, 3, 4, 5], 'the cap is reachable from every level above Perceiving');
});

test('engine 1.2.0: likelihood tables and priors are untouched by the stopping guards', () => {
  const B = loadBayes();
  assert.equal(B.VERSION, '1.2.0');
  assert.equal(B.STOP_THRESHOLD, 0.70);
  assert.equal(LIKELIHOODS.version, '1.0.0');
});
