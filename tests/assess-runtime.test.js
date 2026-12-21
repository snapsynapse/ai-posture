const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const APP_JS = fs.readFileSync(path.join(ROOT, 'docs/assess/js/app.js'), 'utf8');
const BAYES_JS = fs.readFileSync(path.join(ROOT, 'docs/assess/js/bayes.js'), 'utf8');
const QUESTIONS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/assess/data/questions.json'), 'utf8'));
const LIKELIHOODS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/assess/data/likelihoods.json'), 'utf8'));
const RUBRIC = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/assess/data/rubric.json'), 'utf8'));

class FakeNode {
  constructor(tagName, ownerDocument, textValue) {
    this.tagName = tagName;
    this.ownerDocument = ownerDocument;
    this.textValue = textValue || '';
    this.children = [];
    this.attributes = {};
    this.style = {};
    this.className = '';
    this.listeners = {};
    this.parentNode = null;
    this._innerHTML = '';
  }

  appendChild(child) {
    this.children.push(child);
    child.parentNode = this;
    return child;
  }

  setAttribute(name, value) {
    const next = String(value);
    this.attributes[name] = next;
    if (name === 'id') this.ownerDocument.nodesById[next] = this;
    if (name === 'class') this.className = next;
  }

  addEventListener(type, handler) {
    this.listeners[type] = handler;
  }

  get textContent() {
    if (this.tagName === '#text') return this.textValue;
    return this.children.map(child => child.textContent).join('');
  }

  set textContent(value) {
    if (this.tagName === '#text') {
      this.textValue = String(value);
      return;
    }
    this.children = [new FakeNode('#text', this.ownerDocument, String(value))];
  }

  set innerHTML(value) {
    this._innerHTML = String(value);
    this.children = [];
  }

  get innerHTML() {
    return this._innerHTML;
  }
}

class FakeDocument {
  constructor() {
    this.readyState = 'loading';
    this.nodesById = {};
  }

  createElement(tagName) {
    return new FakeNode(tagName, this);
  }

  createTextNode(text) {
    return new FakeNode('#text', this, String(text));
  }

  getElementById(id) {
    return this.nodesById[id] || null;
  }

  addEventListener() {}
}

function loadRuntime(options = {}) {
  const document = new FakeDocument();
  const root = document.createElement('div');
  root.setAttribute('id', 'assessment-root');
  const bar = document.createElement('span');
  bar.setAttribute('id', 'bar');
  const progressLabel = document.createElement('div');
  progressLabel.setAttribute('id', 'progress-label');

  const captured = [];
  const window = {
    __AIPostureTestMode: true,
    posthog: options.noAnalytics ? undefined : {
      capture(event, props) {
        captured.push({ event, props });
      }
    }
  };

  const context = {
    window,
    document,
    sessionStorage: {
      getItem() { return options.sessionValue || null; },
      setItem() {},
      removeItem() {}
    },
    fetch: options.fetchImpl || function () {
      throw new Error('fetch should not be called in tests');
    },
    alert() {},
    confirm() { return true; },
    console,
    setTimeout,
    clearTimeout
  };

  vm.runInNewContext(BAYES_JS, context, { filename: 'bayes.js' });
  vm.runInNewContext(APP_JS, context, { filename: 'app.js' });

  const hooks = window.__AIPostureTestHooks;
  hooks.setData({
    questions: QUESTIONS,
    likelihoods: LIKELIHOODS,
    rubric: RUBRIC
  });
  hooks.setRoot(root);

  return { hooks, root, bar, progressLabel, captured };
}

function completedState() {
  return {
    version: '1.0.0',
    scopeLabel: '',
    stage: 'result',
    steps: [
      { type: 'opener', id: 'O1', value: 'a', skip: false },
      { type: 'opener', id: 'O2', value: ['eu'], skip: false },
      { type: 'opener', id: 'O3', value: 'a', skip: false },
      { type: 'bank', vector: 'Infrastructure', qid: 'I1', optIdx: 0 },
      { type: 'bank', vector: 'Infrastructure', qid: 'I2', optIdx: 0 },
      { type: 'bank', vector: 'Infrastructure', qid: 'I3', optIdx: 0 },
      { type: 'bank', vector: 'Infrastructure', qid: 'I4', optIdx: 1 },
      { type: 'bank', vector: 'Regulation', qid: 'R1', optIdx: 0 },
      { type: 'bank', vector: 'Regulation', qid: 'R2', optIdx: 0 },
      { type: 'bank', vector: 'Regulation', qid: 'R3', optIdx: 0 },
      { type: 'bank', vector: 'Regulation', qid: 'R4', optIdx: 1 },
      { type: 'bank', vector: 'People', qid: 'P1', optIdx: 0 },
      { type: 'bank', vector: 'People', qid: 'P2', optIdx: 0 },
      { type: 'bank', vector: 'People', qid: 'P3', optIdx: 0 },
      { type: 'bank', vector: 'People', qid: 'P5', optIdx: 1 }
    ]
  };
}

function allNaState() {
  return {
    version: '1.0.0',
    scopeLabel: '',
    stage: 'result',
    steps: [
      { type: 'opener', id: 'O1', value: 'd', skip: true },
      { type: 'probe', id: 'O1', choice: 'confirm' },
      { type: 'opener', id: 'O2', value: ['none'], skip: true },
      { type: 'probe', id: 'O2', choice: 'confirm' },
      { type: 'opener', id: 'O3', value: 'c', skip: true },
      { type: 'probe', id: 'O3', choice: 'confirm' }
    ]
  };
}

test('N/A vectors do not render Ignoring evidence blocks', () => {
  const { hooks, root } = loadRuntime();
  hooks.setState({
    version: '1.0.0',
    scopeLabel: '',
    stage: 'result',
    steps: [
      { type: 'opener', id: 'O1', value: 'a', skip: false },
      { type: 'opener', id: 'O2', value: ['eu'], skip: false },
      { type: 'opener', id: 'O3', value: 'c', skip: true },
      { type: 'probe', id: 'O3', choice: 'confirm' }
    ]
  });

  hooks.renderResult();

  assert.equal(
    root.textContent.includes('Infrastructure — Ignoring (N/A)'),
    false,
    'N/A vectors should not be rendered as Ignoring'
  );
  assert.equal(
    root.textContent.includes('AI agents do not interact with our systems.'),
    false,
    'N/A vectors should not reuse the level-0 Ignoring assertion'
  );
});

test('completed adaptive flows report full progress', () => {
  const { hooks, bar, progressLabel } = loadRuntime();
  const state = completedState();

  hooks.setState(state);
  assert.equal(hooks.deriveStage().kind, 'result');

  hooks.renderProgress(hooks.deriveStage());

  assert.equal(bar.style.width, '100%', 'finished assessments should show a full progress bar');
  assert.equal(progressLabel.textContent, 'Assessment complete');
});

test('restoring a completed assessment does not emit another completion event', () => {
  const { hooks, captured } = loadRuntime();
  const state = completedState();
  state.analytics = { startedTracked: true, completedTracked: true };

  hooks.setState(state);
  hooks.render();

  assert.deepEqual(
    captured.filter(entry => entry.event === 'assessment_completed'),
    [],
    'rendering an already-complete draft should not record another completion'
  );
});

test('R1 start and completion analytics identify the engine while preserving the draft format', () => {
  const { hooks, root, captured } = loadRuntime();
  hooks.setState({ version: '1.0.0', steps: [] });
  hooks.render();
  root.querySelectorAll = () => [{ checked: true, value: 'a' }];
  const openerForm = root.children.find(node => node.className === 'q-form');
  openerForm.listeners.submit({ preventDefault() {} });
  hooks.setState(completedState());
  hooks.render();
  const artifact = hooks.buildJsonArtifact();
  assert.equal(artifact.version, '1.2.0');
  assert.equal(captured.find(e => e.event === 'assessment_started').props.version, artifact.version);
  assert.equal(captured.find(e => e.event === 'assessment_completed').props.version, artifact.version);
  assert.equal(hooks.getState().version, '1.0.0', 'saved answer shape stays compatible');
});

test('R1 a restored old draft emits the current engine version on completion', () => {
  const { hooks, captured } = loadRuntime({ sessionValue: JSON.stringify(completedState()) });
  assert.equal(hooks.loadDraft(), true);
  hooks.render();
  const artifact = hooks.buildJsonArtifact();
  assert.equal(captured.find(e => e.event === 'assessment_completed').props.version, artifact.version);
  assert.equal(artifact.version, '1.2.0');
  assert.equal(hooks.getState().version, '1.0.0');
});

test('start over resets analytics flags for a fresh run', () => {
  const { hooks } = loadRuntime();

  hooks.setState(completedState());
  hooks.setTracked({ started: true, completed: true });
  hooks.startOver();

  assert.equal(hooks.getTracked().started, false, 'startOver should clear the started flag');
  assert.equal(hooks.getTracked().completed, false, 'startOver should clear the completed flag');
});

test('revising O2 after selecting none returns to the opener screen', () => {
  const { hooks } = loadRuntime();
  const o2 = QUESTIONS.openers.find(entry => entry.id === 'O2');

  hooks.setState({
    version: '1.0.0',
    scopeLabel: '',
    stage: 'start',
    steps: [
      { type: 'opener', id: 'O1', value: 'a', skip: false },
      { type: 'opener', id: 'O2', value: ['none'], skip: false }
    ]
  });

  assert.equal(hooks.deriveStage().kind, 'probe');
  assert.equal(hooks.deriveStage().openerId, 'O2');
  hooks.submitProbe(o2, 'revise');
  assert.equal(hooks.deriveStage().kind, 'opener');
  assert.equal(hooks.deriveStage().openerId, 'O2');
  assert.equal(
    hooks.getState().steps.some(step => step.type === 'opener' && step.id === 'O2'),
    false,
    'revising O2 should remove the triggering opener answer and re-ask it'
  );
});

test('back from result reopens the last bank question and clears completion tracking', () => {
  const { hooks } = loadRuntime();
  const state = completedState();
  state.analytics = { startedTracked: true, completedTracked: true };

  hooks.setState(state);
  hooks.goBack();

  assert.equal(hooks.deriveStage().kind, 'bank');
  assert.equal(hooks.deriveStage().vector, 'People');
  assert.equal(hooks.getTracked().completed, false, 'backing out of the result should clear completion tracking');
});

test('all vectors confirmed N/A produce an undefined aggregate with no constraining vector', () => {
  const { hooks, root } = loadRuntime();

  hooks.setState(allNaState());
  hooks.renderResult();

  assert.equal(root.textContent.includes('AI Posture: No In-Scope Vectors'), true);
  assert.equal(root.textContent.includes('Advance the frontier.'), false);
  assert.equal(root.textContent.includes('People - N/A'), true);
  assert.equal(root.textContent.includes('Regulation - N/A'), true);
  assert.equal(root.textContent.includes('Infrastructure - N/A'), true);
});

test('result routes to neutral criteria and evidence pages', () => {
  const { hooks, root } = loadRuntime();
  hooks.setState(completedState());

  hooks.renderResult();

  assert.equal(root.textContent.includes('Criteria and evidence requirements'), true);
  assert.equal(root.textContent.includes('People criteria and evidence - https://aiposture.org/criteria/v1/people/'), true);
  assert.equal(root.textContent.includes('Infrastructure criteria and evidence - https://aiposture.org/criteria/v1/infrastructure/'), true);
  assert.equal(root.textContent.includes('Regulation criteria and evidence - https://aiposture.org/criteria/v1/regulation/'), true);
  assert.equal(root.textContent.includes('All published criteria - https://aiposture.org/criteria/v1/'), true);
  assert.equal(root.textContent.includes('https://paice.work/'), false);
  assert.equal(root.textContent.includes('https://siteline.to/'), false);
  assert.equal(root.textContent.includes('https://everyailaw.com/'), false);
});

test('JSON artifact exposes aggregate, vector posteriors, and estimate notice', () => {
  const { hooks } = loadRuntime();
  hooks.setState(completedState());

  const artifact = hooks.buildJsonArtifact();

  assert.equal(artifact.type, 'AI Posture Pre-Assessment Result');
  assert.equal(artifact.source, 'https://aiposture.org/assess/');
  assert.equal(artifact.estimate_label, 'estimated AI Posture');
  assert.equal(artifact.notice, 'This is an estimate, not a verified assertion.');
  assert.equal(artifact.scope.label, null);
  assert.equal(typeof artifact.aggregate.level_name, 'string');
  assert.deepEqual(Object.keys(artifact.vectors), ['Infrastructure', 'Regulation', 'People']);
  assert.equal(artifact.vectors.Infrastructure.posterior.length, 6);
  assert.equal(
    artifact.vectors.Infrastructure.evidence_checklist.length > 0,
    true
  );
  assert.equal(
    artifact.vectors.Infrastructure.posterior.reduce((sum, value) => sum + value, 0) > 0.999,
    true
  );
});

test('JSON artifact generated by the runtime passes worker delivery validation', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks } = loadRuntime();
  hooks.setState(completedState());

  assert.equal(isValidPayload(hooks.buildJsonArtifact()), true);
});

test('all-N/A JSON artifact uses schema-valid aggregate naming', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks } = loadRuntime();
  hooks.setState(allNaState());

  const artifact = hooks.buildJsonArtifact();

  assert.equal(artifact.aggregate.level, null);
  assert.equal(artifact.aggregate.level_name, 'N/A');
  assert.equal(isValidPayload(artifact), true);
});

test('SEC-004 uncertainty answers never create an in-scope level-zero artifact', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks } = loadRuntime();
  const context = { window: {} };
  vm.runInNewContext(BAYES_JS, context);
  const B = context.window.AIPostureBayes;
  hooks.setState({ version: '1.0.0', steps: [
    { type: 'opener', id: 'O1', value: 'c', skip: false },
    { type: 'opener', id: 'O2', value: ['us_other'], skip: false },
    { type: 'opener', id: 'O3', value: 'b', skip: false }
  ] });
  for (let guard = 0; hooks.deriveStage().kind === 'bank' && guard < 20; guard++) {
    const vector = hooks.deriveStage().vector;
    const state = hooks.getState();
    const asked = state.steps.filter(s => s.vector === vector).map(s => s.qid);
    const remaining = QUESTIONS.banks[vector].map(q => q.id).filter(id => !asked.includes(id));
    const qid = B.selectNextQuestion(hooks.computePosteriors().posteriors[vector], remaining, LIKELIHOODS);
    const question = QUESTIONS.banks[vector].find(q => q.id === qid);
    const optIdx = question.options.findIndex(opt => /Not sure|Don't know/.test(opt.label));
    assert.ok(optIdx >= 0);
    state.steps.push({ type: 'bank', vector, qid, optIdx });
    hooks.setState(state);
  }
  assert.equal(hooks.deriveStage().kind, 'result');
  const artifact = hooks.buildJsonArtifact();
  for (const result of Object.values(artifact.vectors)) {
    assert.ok(result.level >= 1 && result.level <= 5);
    assert.equal(result.posterior[0], 0);
    assert.notEqual(result.level_name, 'Ignoring');
  }
  assert.equal(artifact.version, '1.2.0');
  assert.ok(artifact.aggregate.level >= 1);
  assert.equal(isValidPayload(artifact), true);
});

test('retired delivery: the result screen offers no email form and makes no network request', () => {
  const { hooks, root, captured } = loadRuntime();
  hooks.setState(completedState());
  hooks.renderResult();
  const nodes = [];
  function visit(node) { nodes.push(node); node.children.forEach(visit); }
  visit(root);
  assert.equal(nodes.some(node => node.tagName === 'form'), false);
  assert.equal(nodes.some(node => node.tagName === 'input'), false);
  assert.equal(nodes.some(node => /delivery/.test(String(node.className || ''))), false);
  assert.match(root.textContent, /Download JSON/);
  assert.match(root.textContent, /Copy summary/);
  assert.match(root.textContent, /Print or save PDF/);
  assert.match(root.textContent, /Email delivery was retired/);
  assert.equal(captured.some(entry => entry.event === 'delivery_requested' || entry.event === 'email_captured'), false);
});

test('assessment result renders and exports when analytics is unavailable', () => {
  const { hooks, root } = loadRuntime({ noAnalytics: true });
  hooks.setState(completedState());
  hooks.renderResult();
  assert.match(root.textContent, /Download JSON/);
  assert.equal(hooks.buildJsonArtifact().type, 'AI Posture Pre-Assessment Result');
});

test('normalizeState drops malformed stored steps', () => {
  const malformed = {
    version: '1.0.0',
    steps: [
      { type: 'opener', id: 'O1', value: 'a', skip: false },
      { type: 'bank', vector: 'Nope', qid: 'I1', optIdx: 0 },
      { type: 'probe', id: 'O2', choice: 'maybe' },
      null
    ]
  };
  const { hooks } = loadRuntime({ sessionValue: JSON.stringify(malformed) });

  assert.equal(hooks.loadDraft(), true);
  assert.equal(JSON.stringify(hooks.getState().steps), JSON.stringify([
    { type: 'opener', id: 'O1', value: 'a', skip: false }
  ]));
});

test('loadAllData surfaces failed fetch responses clearly', async () => {
  const { hooks } = loadRuntime({
    fetchImpl(url) {
      return Promise.resolve({
        ok: false,
        status: 503,
        json() {
          throw new Error('should not parse');
        }
      });
    }
  });

  await assert.rejects(
    hooks.loadAllData(),
    /Failed to load \.\/data\/questions\.json \(503\)/
  );
});

// Engine 1.2.0: confidence, baseline check and next-level guidance ------------

function loadEngine() {
  const context = { window: {} };
  vm.runInNewContext(BAYES_JS, context);
  return context.window.AIPostureBayes;
}

// Drive the live runtime, answering each bank question with `pick(question)`.
function runFlow(hooks, openers, pick) {
  hooks.setState({ version: '1.0.0', steps: openers });
  const asked = [];
  for (let guard = 0; hooks.deriveStage().kind === 'bank' && guard < 20; guard++) {
    const stage = hooks.deriveStage();
    const question = QUESTIONS.banks[stage.vector].find(q => q.id === stage.qid);
    const state = hooks.getState();
    state.steps.push({ type: 'bank', vector: stage.vector, qid: stage.qid, optIdx: pick(question) });
    asked.push({ vector: stage.vector, qid: stage.qid, reason: stage.reason });
    hooks.setState(state);
  }
  assert.equal(hooks.deriveStage().kind, 'result');
  return asked;
}

const UNKNOWN_OPENERS = [
  { type: 'opener', id: 'O1', value: 'e', skip: false },
  { type: 'opener', id: 'O2', value: ['eu'], skip: false },
  { type: 'opener', id: 'O3', value: 'd', skip: false }
];

test('engine 1.2.0: top answers reach Engineering only through the baseline check', () => {
  const { hooks } = loadRuntime();
  const asked = runFlow(hooks, UNKNOWN_OPENERS, () => 0);
  for (const vector of ['Infrastructure', 'Regulation', 'People']) {
    const ids = asked.filter(a => a.vector === vector).map(a => a.qid);
    assert.ok(ids.includes({ Infrastructure: 'I1', Regulation: 'R1', People: 'P1' }[vector]), `${vector}: ${ids.join(',')}`);
    assert.ok(ids.length >= 3, `${vector} needs more than two clicks for Engineering`);
  }
  assert.ok(asked.some(a => a.reason === 'gate'), 'the baseline check is asked as a gate');
  assert.equal(hooks.buildJsonArtifact().aggregate.level, 5);
});

test('engine 1.2.0: an opener that used to settle People alone now asks its bank', () => {
  const { hooks } = loadRuntime();
  const asked = runFlow(hooks, [
    { type: 'opener', id: 'O1', value: 'c', skip: false },
    { type: 'opener', id: 'O2', value: ['eu'], skip: false },
    { type: 'opener', id: 'O3', value: 'a', skip: false }
  ], question => question.options.findIndex(opt => /^No\b/.test(opt.label)));
  assert.ok(asked.filter(a => a.vector === 'People').length >= 2);
  const artifact = hooks.buildJsonArtifact();
  for (const vector of Object.values(artifact.vectors)) assert.ok(vector.questions_asked >= 2);
});

test('engine 1.2.0: result shows probability, question count and next-level evidence', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks, root } = loadRuntime();
  hooks.setState(completedState());
  hooks.renderResult();
  const text = root.textContent;
  const artifact = hooks.buildJsonArtifact();

  assert.match(text, /\d+% likely after 4 questions/);
  assert.equal(text.includes('Probability of each level'), true);
  assert.equal(text.includes('never calibrated against verified outcomes'), true);
  assert.equal(text.includes('What the next level asks for'), true);

  assert.equal(typeof artifact.calibration_notice, 'string');
  for (const name of artifact.constraining_vectors) {
    const vector = artifact.vectors[name];
    assert.equal(vector.next_level.level, vector.level + 1);
    assert.equal(text.includes(name + ' - to reach ' + vector.next_level.level_name), true);
    for (const item of vector.next_level.evidence_checklist) assert.equal(text.includes(item), true);
  }
  for (const vector of Object.values(artifact.vectors)) {
    assert.equal(vector.confidence, vector.posterior[vector.level]);
    assert.equal(vector.low_confidence, vector.confidence < 0.7);
    assert.equal(vector.questions_asked, 4);
  }
  assert.equal(isValidPayload(artifact), true);

  const nodes = [];
  (function visit(node) { nodes.push(node); node.children.forEach(visit); })(root);
  assert.equal(nodes.some(node => 'title' in node.attributes), false, 'no result detail is hover-only');
});

test('engine 1.2.0: an exhausted bank under threshold is labelled low confidence everywhere', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const B = loadEngine();
  const bank = QUESTIONS.banks.Infrastructure.map(q => q.id);
  const prior = B.buildPriors({ O1: { value: 'e' }, O2: { value: ['eu'] }, O3: { value: 'd' } }).priors.Infrastructure;
  let found = null;
  (function visit(posterior, steps) {
    if (found) return;
    const step = B.nextStep('Infrastructure', posterior, steps, bank, LIKELIHOODS);
    if (step.done) {
      if (step.reason === 'exhausted' && B.maxProbability(posterior) < B.STOP_THRESHOLD && !B.gateConflict('Infrastructure', posterior, steps)) found = steps;
      return;
    }
    const entry = LIKELIHOODS.questions[step.qid];
    entry.options.forEach((_, optIdx) => {
      visit(B.updatePosterior(posterior, entry, optIdx), steps.concat({ type: 'bank', vector: 'Infrastructure', qid: step.qid, optIdx }));
    });
  })(prior, []);
  assert.ok(found, 'a low-confidence path exists');

  const { hooks, root } = loadRuntime();
  hooks.setState({ version: '1.0.0', steps: [
    { type: 'opener', id: 'O1', value: 'd', skip: true }, { type: 'probe', id: 'O1', choice: 'confirm' },
    { type: 'opener', id: 'O2', value: ['none'], skip: true }, { type: 'probe', id: 'O2', choice: 'confirm' },
    { type: 'opener', id: 'O3', value: 'd', skip: false }
  ].concat(found) });
  assert.equal(hooks.deriveStage().kind, 'result');
  hooks.renderResult();
  const artifact = hooks.buildJsonArtifact();

  assert.equal(artifact.vectors.Infrastructure.low_confidence, true);
  assert.equal(artifact.vectors.Infrastructure.answers_conflict, false);
  assert.equal(artifact.vectors.Infrastructure.questions_asked, 5);
  assert.equal(artifact.vectors.People.confidence, null);
  assert.equal(artifact.vectors.People.next_level, null);
  assert.equal(root.textContent.includes('Low confidence: Infrastructure.'), true);
  assert.match(root.textContent, /Infrastructure:.*low confidence/);
  assert.equal(isValidPayload(artifact), true);
});

test('engine 1.2.0: artifacts from engine 1.1.0 remain valid without the new fields', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks } = loadRuntime();
  hooks.setState(completedState());
  const artifact = hooks.buildJsonArtifact();
  delete artifact.calibration_notice;
  for (const vector of Object.values(artifact.vectors)) {
    for (const key of ['confidence', 'low_confidence', 'answers_conflict', 'capped_from', 'questions_asked', 'next_level']) delete vector[key];
  }
  artifact.version = '1.1.0';
  assert.equal(isValidPayload(artifact), true);
  artifact.vectors.People.questions_asked = 9;
  assert.equal(isValidPayload(artifact), false);
});

test('engine 1.2.0: top answers with the baseline denied are capped at Perceiving', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks, root } = loadRuntime();
  const gates = ['I1', 'R1', 'P1'];
  const asked = runFlow(hooks, UNKNOWN_OPENERS, question =>
    gates.includes(question.id) ? question.options.findIndex(opt => opt.label === 'No.') : 0);
  hooks.renderResult();
  const artifact = hooks.buildJsonArtifact();

  let capped = 0;
  for (const [name, vector] of Object.entries(artifact.vectors)) {
    assert.equal(vector.level, 1, name + ' reports Perceiving with the baseline denied');
    if (!vector.answers_conflict) { assert.equal(vector.capped_from, null); continue; }
    capped++;
    assert.equal(vector.level, 1, name);
    assert.equal(vector.level_name, 'Perceiving', name);
    assert.ok(vector.capped_from.level >= 2, name);
    assert.equal(vector.posterior[vector.capped_from.level], Math.max(...vector.posterior), 'posterior is kept as computed');
    assert.equal(vector.confidence, null, 'a capped level carries no probability');
    assert.equal(vector.low_confidence, true, name);
    assert.ok(vector.questions_asked < 5, name + ' closes once the baseline is denied');
    assert.equal(vector.next_level.level, 2);
    assert.equal(root.textContent.includes(name + ' - Perceiving'), true, 'checklist follows the capped level');
  }
  assert.ok(capped > 0, 'the conflict is reachable');
  assert.equal(artifact.aggregate.level, 1, 'the cap flows into the minimum-vector aggregate');
  assert.ok(artifact.constraining_vectors.some(name => artifact.vectors[name].answers_conflict));
  assert.ok(artifact.constraining_vectors.every(name => artifact.vectors[name].level === 1));
  assert.ok(asked.some(a => a.reason === 'gate'));
  assert.equal(root.textContent.includes('AI Posture: Perceiving'), true);
  assert.equal(root.textContent.includes('Baseline not confirmed: '), true);
  assert.match(root.textContent, /capped at Perceiving until that baseline exists/);
  assert.match(root.textContent, /capped from (Assessing|Integrating|Calibrating|Engineering), baseline not confirmed/);
  assert.equal(isValidPayload(artifact), true);

  const forged = JSON.parse(JSON.stringify(artifact));
  const name = Object.keys(forged.vectors).find(key => forged.vectors[key].answers_conflict);
  forged.vectors[name].capped_from = null;
  assert.equal(isValidPayload(forged), false, 'a conflict without capped_from is rejected');
});

test('engine 1.2.0: a mid-level estimate with the baseline in progress is capped too', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks, root } = loadRuntime();
  hooks.setState({ version: '1.0.0', steps: UNKNOWN_OPENERS.concat([
    { type: 'opener', id: 'O1', value: 'd', skip: true }, { type: 'probe', id: 'O1', choice: 'confirm' },
    { type: 'opener', id: 'O3', value: 'c', skip: true }, { type: 'probe', id: 'O3', choice: 'confirm' },
    { type: 'bank', vector: 'Regulation', qid: 'R2', optIdx: 0 },
    { type: 'bank', vector: 'Regulation', qid: 'R3', optIdx: 2 },
    { type: 'bank', vector: 'Regulation', qid: 'R1', optIdx: 1 }
  ]) });
  assert.equal(hooks.deriveStage().kind, 'result', 'nothing further is asked once the baseline is not confirmed');
  hooks.renderResult();
  const regulation = hooks.buildJsonArtifact().vectors.Regulation;

  assert.equal(regulation.level, 1);
  assert.equal(regulation.answers_conflict, true);
  assert.equal(regulation.capped_from.level_name, 'Integrating');
  assert.equal(root.textContent.includes('The answers pointed at Integrating'), true);
  assert.equal(isValidPayload(hooks.buildJsonArtifact()), true);
});
