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
  // The one input is the optional scope label: plain text, kept in the browser.
  const inputs = nodes.filter(node => node.tagName === 'input');
  assert.deepEqual(inputs.map(node => [node.attributes.type, node.attributes.id]), [['text', 'scope-label']]);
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
  for (const vector of ['Infrastructure', 'Regulation', 'People']) {
    assert.equal(asked.find(a => a.vector === vector).reason, 'gate', vector + ' opens with its baseline question');
  }
  assert.equal(hooks.buildJsonArtifact().aggregate.level, 5);
});

test('engine 1.2.0: an opener that used to settle People alone now asks its baseline question', () => {
  const { hooks } = loadRuntime();
  const asked = runFlow(hooks, [
    { type: 'opener', id: 'O1', value: 'c', skip: false },
    { type: 'opener', id: 'O2', value: ['eu'], skip: false },
    { type: 'opener', id: 'O3', value: 'a', skip: false }
  ], question => question.options.findIndex(opt => /^No\b/.test(opt.label)));
  assert.deepEqual(asked.filter(a => a.vector === 'People').map(a => a.qid), ['P1']);
  const artifact = hooks.buildJsonArtifact();
  for (const vector of Object.values(artifact.vectors)) assert.equal(vector.questions_asked, 1);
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

test('engine 1.2.0: a denied baseline closes the vector at Perceiving after one question', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks, root } = loadRuntime();
  const gates = ['I1', 'R1', 'P1'];
  const asked = runFlow(hooks, UNKNOWN_OPENERS, question =>
    gates.includes(question.id) ? question.options.findIndex(opt => opt.label === 'No.') : 0);
  hooks.renderResult();
  const artifact = hooks.buildJsonArtifact();

  assert.deepEqual(asked.map(a => a.qid), ['I1', 'R1', 'P1'], 'no answer is spent after a denial');
  for (const [name, vector] of Object.entries(artifact.vectors)) {
    assert.equal(vector.level, 1, name);
    assert.equal(vector.level_basis, 'baseline_rule', name);
    assert.equal(vector.confidence, null, 'a level set by rule carries no probability');
    assert.equal(vector.low_confidence, false, 'and is not an uncertain estimate');
    assert.equal(vector.questions_asked, 1);
    assert.equal(vector.next_level.level, 2);
  }
  assert.equal(artifact.aggregate.level, 1);
  assert.equal(root.textContent.includes('AI Posture: Perceiving'), true);
  assert.equal(root.textContent.includes('Baseline not confirmed: Infrastructure, Regulation, People.'), true);
  assert.match(root.textContent, /Set by the baseline answer after 1 question\./);
  assert.equal(root.textContent.includes('Low confidence'), false);
  assert.equal(isValidPayload(artifact), true);

  const forged = JSON.parse(JSON.stringify(artifact));
  forged.vectors.People.level_basis = 'estimate';
  forged.vectors.People.confidence = 0.9;
  forged.vectors.People.level_basis = 'baseline_rule';
  assert.equal(isValidPayload(forged), false, 'a rule-set level cannot carry a probability');
});

test('engine 1.2.0: a draft from engine 1.1.0 with answers before the baseline is capped', async () => {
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
  assert.equal(root.textContent.includes('The other answers pointed at Integrating'), true);
  assert.match(root.textContent, /baseline not confirmed, capped from Integrating/);
  assert.equal(regulation.level_basis, 'baseline_rule');
  assert.equal(regulation.confidence, null);
  assert.equal(regulation.low_confidence, false);

  const forged = hooks.buildJsonArtifact();
  forged.vectors.Regulation.capped_from = null;
  assert.equal(isValidPayload(forged), false, 'a conflict without capped_from is rejected');
  assert.equal(isValidPayload(hooks.buildJsonArtifact()), true);
});

test('engine 1.2.0: every bank question explains its terms, and the question screen shows it', () => {
  for (const [vector, bank] of Object.entries(QUESTIONS.banks)) {
    for (const question of bank) {
      assert.ok(typeof question.help === 'string' && question.help.length >= 60, `${vector} ${question.id} needs help text`);
      assert.doesNotMatch(question.help, /\u2014|must|shall|certif/i, `${question.id} help stays plain and non-normative`);
    }
  }
  const { hooks, root } = loadRuntime();
  hooks.setState({ version: '1.0.0', steps: UNKNOWN_OPENERS });
  hooks.render();
  const first = QUESTIONS.banks.Infrastructure.find(q => q.id === 'I1');
  assert.equal(root.textContent.includes(first.text), true, 'the baseline question comes first');
  assert.equal(root.textContent.includes('What this means: ' + first.help), true);
});

test('engine 1.2.0: scope and date appear on the result, in the summary and in the JSON', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks, root } = loadRuntime();
  hooks.setState(completedState());
  hooks.renderResult();
  const today = new Date();
  const stamp = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  assert.equal(root.textContent.includes('Estimated on ' + stamp), true);
  assert.equal(root.textContent.includes('  Date: ' + stamp), true);
  assert.equal(root.textContent.includes('Scope:'), false, 'no scope line until one is typed');
  assert.equal(hooks.buildJsonArtifact().scope.label, null);

  const nodes = [];
  (function visit(node) { nodes.push(node); node.children.forEach(visit); })(root);
  const input = nodes.find(node => node.tagName === 'input');
  assert.equal(input.attributes.maxlength, '120');
  input.listeners.input({ target: { value: '  EMEA   retail\nbanking ' + 'x'.repeat(200) } });

  const label = hooks.buildJsonArtifact().scope.label;
  assert.equal(label.length <= 120, true);
  assert.equal(label.startsWith('EMEA retail banking x'), true, 'whitespace is collapsed');
  assert.equal(root.textContent.includes('Scope: EMEA retail banking'), true, 'header updates as the user types');
  assert.equal(root.textContent.includes('  Scope: EMEA retail banking'), true, 'summary updates as the user types');
  assert.equal(hooks.getState().scopeLabel, label);
  assert.equal(isValidPayload(hooks.buildJsonArtifact()), true);
});

test('engine 1.2.0: the answers given are listed on the result and exported, never tracked', async () => {
  const { isValidPayload } = await import('../worker/src/deliver.js');
  const { hooks, root, captured } = loadRuntime();
  hooks.setState(completedState());
  hooks.render();
  const artifact = JSON.parse(JSON.stringify(hooks.buildJsonArtifact()));

  assert.deepEqual(artifact.answers.map(a => a.id),
    ['O1', 'O2', 'O3', 'I1', 'I2', 'I3', 'I4', 'R1', 'R2', 'R3', 'R4', 'P1', 'P2', 'P3', 'P5']);
  assert.deepEqual(JSON.parse(JSON.stringify(artifact.answers[1])), {
    id: 'O2', vector: 'Regulation', question: QUESTIONS.openers[1].text,
    answer_keys: ['eu'], answers: ['European Union'], out_of_scope: false
  });
  assert.deepEqual(artifact.answers[6].answers, ['Informal review, no declared cadence.']);
  assert.equal(root.textContent.includes('Your answers (15)'), true);
  assert.equal(root.textContent.includes('Informal review, no declared cadence.'), true);
  assert.match(root.textContent, /Answers: O1=a O2=eu O3=a I1=a I2=a I3=a I4=b /);
  assert.equal(root.textContent.includes('The JSON file includes your answers'), true);
  assert.equal(isValidPayload(artifact), true);

  const sent = JSON.stringify(captured);
  assert.equal(/answer_keys|European Union|scope_label|scopeLabel|"scope"/i.test(sent), false, 'analytics carries no answers or scope');

  const { hooks: na } = loadRuntime();
  na.setState(allNaState());
  const naArtifact = JSON.parse(JSON.stringify(na.buildJsonArtifact()));
  assert.deepEqual(naArtifact.answers.map(a => a.out_of_scope), [true, true, true]);
  assert.equal(isValidPayload(naArtifact), true);
});

test('engine 1.2.0: the top option of every bank question names evidence that could be shown', () => {
  for (const [vector, bank] of Object.entries(QUESTIONS.banks)) {
    for (const question of bank) {
      assert.match(question.options[0].label, /could show|on file|on record|documented/, `${vector} ${question.id}: ${question.options[0].label}`);
      assert.equal(question.options[0].key, 'a');
      assert.equal(question.options.length, LIKELIHOODS.questions[question.id].options.length);
    }
  }
  assert.equal(QUESTIONS.version, '1.1.0');
});

test('engine 1.2.0: result explains the levels and the minimum rule, and prints its panels open', () => {
  const { hooks, root } = loadRuntime();
  hooks.setState(completedState());
  hooks.renderResult();
  const text = root.textContent;
  const artifact = hooks.buildJsonArtifact();

  assert.equal(text.includes('AI Posture is the lowest in-scope vector, not an average.'), true);
  assert.equal(text.includes('What the five levels mean'), true);
  assert.equal(text.split('(estimated here)').length - 1, 3, 'one marker per in-scope vector');
  for (const [name, vector] of Object.entries(artifact.vectors)) {
    const rows = RUBRIC.vectors[name];
    for (let level = 1; level <= 5; level++) {
      assert.equal(text.includes(rows.find(r => r.level === level).assertion), true, `${name} level ${level} meaning comes from the rubric`);
    }
    const here = rows.find(r => r.level === vector.level).assertion;
    assert.equal(text.includes(here + ' (estimated here)'), true);
    assert.equal(text.includes('\u201C' + here + '\u201D'), true, 'the row states what its level means');
  }
  assert.equal(text.includes(RUBRIC.vectors.People.find(r => r.level === 0).assertion), false, 'level zero is not on the ladder');

  const panels = [];
  (function visit(node) { if (node.tagName === 'details') panels.push(node); node.children.forEach(visit); })(root);
  const printed = panels.filter(node => /ladder-panel|dist-panel|answers-panel/.test(node.className));
  assert.equal(printed.length, 3);
  assert.equal(printed.some(node => 'open' in node.attributes), false, 'closed on screen by default');
  hooks.openPanelsForPrint();
  assert.equal(printed.every(node => 'open' in node.attributes), true, 'opened for print');

  const { hooks: na, root: naRoot } = loadRuntime();
  na.setState(allNaState());
  na.renderResult();
  assert.equal(naRoot.textContent.includes('What the five levels mean'), false);
  assert.equal(naRoot.textContent.includes('not an average'), false);
});
