'use strict';
const $ = id => document.getElementById(id);
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const SAMPLE = { amount:1200000, rate:10.5, tenure:7, moratorium:24, salary:60000, prepayment:5000 };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Three.js repayment mountain ---------- */
let renderer, scene, camera, bars = [], targets = [], raf = null, visible = true;
function initScene() {
  const canvas = $('scene');
  if (!window.THREE) { canvas.replaceWith(Object.assign(document.createElement('p'), { textContent: '3D load nahi hua — table neeche sab dikhata hai.' })); return; }
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 5.4, 11.5); camera.lookAt(0, 1.5, 0);
  scene.add(new THREE.AmbientLight(0xfff2d8, 0.85));
  const key = new THREE.DirectionalLight(0xffc44d, 1.6); key.position.set(5, 9, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0x8f8aff, 0.7); fill.position.set(-6, 4, 4); scene.add(fill);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 5),
    new THREE.MeshStandardMaterial({ color: 0x2c2870, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : (visible && start()));
}
function resize() {
  if (!renderer) return;
  const canvas = renderer.domElement;               // buffer from the canvas itself
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  draw();
}
function setBars(yearly, capitalised) {
  if (!scene) return;
  bars.forEach(b => { scene.remove(b); b.geometry.dispose(); b.material.dispose(); });
  bars = []; targets = [];
  const series = [{ balance: capitalised }, ...yearly];
  const max = Math.max(capitalised, 1), n = series.length;
  const width = Math.min(0.72, 9.6 / n), gap = 10.4 / n;
  series.forEach((row, i) => {
    const h = Math.max(0.06, row.balance / max * 4.6);
    const isFirst = i === 0, isLast = i === n - 1;
    const mat = new THREE.MeshStandardMaterial({
      color: isFirst ? 0xf2a900 : isLast ? 0x4ade80 : 0x4a45a8,
      roughness: 0.38, metalness: 0.12, emissive: isFirst ? 0x5a3800 : 0x0d0b33 });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 1, width * 1.5), mat);
    bar.position.x = (i - (n - 1) / 2) * gap;
    bar.scale.y = reduced ? h : 0.06; bar.position.y = bar.scale.y / 2;
    scene.add(bar); bars.push(bar); targets.push(h);
  });
  draw(); start();
}
function draw() { if (renderer) renderer.render(scene, camera); }
function start() {
  if (reduced || raf || !renderer) { // settle heights, one static frame
    bars.forEach((b, i) => { b.scale.y = targets[i]; b.position.y = targets[i] / 2; }); draw(); return;
  }
  let t = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick); t += 0.012;
    let settled = true;
    bars.forEach((b, i) => {
      b.scale.y += (targets[i] - b.scale.y) * 0.09;
      b.position.y = b.scale.y / 2;
      if (Math.abs(targets[i] - b.scale.y) > 0.01) settled = false;
    });
    scene.rotation.y = Math.sin(t) * 0.14;
    draw();
    if (settled && Math.abs(Math.sin(t)) < 0.02) stop();
  };
  tick();
}
function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

/* ---------- Calculator wiring ---------- */
function read() {
  return { amount:+$('amount').value, rate:+$('rate').value, tenureYears:+$('tenure').value,
    moratoriumMonths:+$('moratorium').value, salary:+$('salary').value, prepayment:+$('prepayment').value };
}
function render() {
  const r = LoanSaathiLogic.calculate(read());
  $('emi').textContent = inr(r.emi) + ' / mahina';
  $('emiSub').textContent = `${r.monthsUsed} mahine me loan khatm` +
    (r.inputs.prepayment ? ` (EMI + ${inr(r.inputs.prepayment)} extra)` : '');
  $('totalInterest').textContent = inr(r.totalInterest);
  $('trueCost').textContent = inr(r.trueTotalCost);
  $('moratoriumInterest').textContent = inr(r.moratoriumInterest);
  $('capitalisedSub').textContent = `EMI shuru hote waqt loan: ${inr(r.capitalised)}`;
  $('prepaySaving').textContent = r.inputs.prepayment ? inr(r.prepaymentSaving) : '₹0';
  $('prepaySub').textContent = r.inputs.prepayment
    ? `${r.monthsSaved} mahine pehle khatm` : 'extra daalo, bachat dekho';
  const v = r.verdict;
  $('verdict').dataset.level = v.level;
  $('verdictLabel').textContent = v.label;
  $('verdictRatio').textContent = v.ratioPct == null ? '' : `salary ka ${v.ratioPct.toFixed(1)}%`;
  $('verdictReasons').innerHTML = v.reasons.map(x => `<li>${x}</li>`).join('');
  const maxBal = Math.max(r.capitalised, 1);
  $('tbody').innerHTML = r.yearly.map(y => `<tr><td>Saal ${y.year}</td>
    <td>${inr(y.principalPaid)}</td><td>${inr(y.interestPaid)}</td><td>${inr(y.paid)}</td>
    <td>${inr(y.balance)}</td>
    <td class="bar-cell"><div class="bar" style="width:${Math.max(1, y.balance / maxBal * 100)}%"></div></td></tr>`).join('');
  $('mountainFoot').textContent =
    `Pehla bar (sunehra) ${inr(r.capitalised)} → aakhri bar ${inr(r.yearly.at(-1)?.balance ?? 0)}`;
  setBars(r.yearly, r.capitalised);
}
function sync(from, to) { $(to).value = $(from).value; }
['amount','rate','tenure','moratorium','salary','prepayment'].forEach(id =>
  $(id).addEventListener('input', () => {
    if (id === 'amount') sync('amount', 'amountRange');
    if (id === 'prepayment') sync('prepayment', 'prepayRange');
    render();
  }));
$('amountRange').addEventListener('input', () => { sync('amountRange', 'amount'); render(); });
$('prepayRange').addEventListener('input', () => { sync('prepayRange', 'prepayment'); render(); });
$('reset').addEventListener('click', () => {
  Object.entries(SAMPLE).forEach(([k, val]) => $(k).value = val);
  sync('amount', 'amountRange'); sync('prepayment', 'prepayRange'); render();
});
$('form').addEventListener('submit', e => e.preventDefault());
initScene(); render();
