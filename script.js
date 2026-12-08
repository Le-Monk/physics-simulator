const environments = {
  earth: { label: 'Earth', gravity: 9.81, hint: 'Everyday gravity · 9.81 m/s²' },
  moon: { label: 'Moon', gravity: 1.62, hint: 'Low gravity · 1.62 m/s²' },
  mars: { label: 'Mars', gravity: 3.71, hint: 'Reduced gravity · 3.71 m/s²' },
};

const environment = document.querySelector('#environment');
const customGravity = document.querySelector('#customGravity');
const force = document.querySelector('#force');
const mass = document.querySelector('#mass');
const height = document.querySelector('#height');
const velocity = document.querySelector('#velocity');
const equationDisplay = document.querySelector('#equationDisplay');
const environmentHint = document.querySelector('#environmentHint');
const model = document.querySelector('#model');
const modelHint = document.querySelector('#modelHint');
const launchAngle = document.querySelector('#launchAngle');
const launchAngleGroup = document.querySelector('#launchAngleGroup');
const launchAngleValue = document.querySelector('#launchAngleValue');
const equationTag = document.querySelector('#equationTag');
const heightValue = document.querySelector('#heightValue');
const velocityValue = document.querySelector('#velocityValue');
const gravityReadout = document.querySelector('#gravityReadout');
const heightReadout = document.querySelector('#heightReadout');
const velocityReadout = document.querySelector('#velocityReadout');
const forceReadout = document.querySelector('#forceReadout');
const accelerationReadout = document.querySelector('#accelerationReadout');

function formatNumber(value) {
  return Number(value).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

function getGravity() {
  return environment.value === 'custom' ? Number(customGravity.value) || 0 : environments[environment.value].gravity;
}

function getForce() {
  return Number(force.value) || 0;
}

function getMass() {
  return Math.max(Number(mass.value) || 1, 0.1);
}

function getAcceleration() {
  return getForce() / getMass() - getGravity();
}

function getLandingTime(verticalVelocity, startHeight) {
  const acceleration = getAcceleration();
  if (Math.abs(acceleration) < 0.0001) return verticalVelocity < 0 ? -startHeight / verticalVelocity : Infinity;
  const discriminant = verticalVelocity ** 2 - 2 * acceleration * startHeight;
  if (discriminant < 0) return Infinity;
  const root = Math.sqrt(discriminant);
  const roots = [(-verticalVelocity + root) / acceleration, (-verticalVelocity - root) / acceleration].filter((time) => time > 0);
  return roots.length ? Math.min(...roots) : Infinity;
}

function updateSimulator() {
  const gravity = getGravity();
  const acceleration = getAcceleration();
  const startHeight = Number(height.value);
  const startVelocity = Number(velocity.value);
  const velocityText = startVelocity === 0 ? '0' : `${startVelocity > 0 ? '+' : ''}${formatNumber(startVelocity)}`;
  if (model.value === 'slope') {
    equationDisplay.textContent = `x(t) = ${formatNumber(startVelocity)}t + ½(${formatNumber(acceleration)} · sin θ)t²`;
    equationTag.textContent = 'Slope slide';
    modelHint.textContent = 'Slide down a gentle slope using gravity.';
  } else if (model.value === 'projectile') {
    equationDisplay.textContent = `x(t) = v cos θ · t  |  y(t) = ${formatNumber(startHeight)} + v sin θ · t + ½(${formatNumber(acceleration)})t²`;
    equationTag.textContent = 'Projectile launch';
    modelHint.textContent = 'Launch an object and follow its curved path.';
  } else {
    equationDisplay.textContent = `h(t) = ${formatNumber(startHeight)} ${startVelocity === 0 ? '+' : startVelocity > 0 ? '+' : '−'} ${Math.abs(startVelocity) ? `${formatNumber(Math.abs(startVelocity))}t` : '0t'} + ½(${formatNumber(acceleration)})t²`;
    equationTag.textContent = 'Free fall';
    modelHint.textContent = 'Drop an object straight down.';
  }
  heightValue.textContent = `${formatNumber(startHeight)} m`;
  velocityValue.textContent = `${velocityText} m/s`;
  gravityReadout.textContent = formatNumber(gravity);
  heightReadout.textContent = formatNumber(startHeight);
  velocityReadout.textContent = velocityText;
  forceReadout.textContent = formatNumber(getForce());
  accelerationReadout.textContent = formatNumber(acceleration);
  launchAngleValue.textContent = `${formatNumber(launchAngle.value)}°`;
  launchAngleGroup.hidden = model.value !== 'projectile';
  if (environment.value === 'custom') {
    environmentHint.textContent = 'Your experiment · custom gravity';
  } else {
    environmentHint.textContent = environments[environment.value].hint;
  }
  updateVisualTheme();
}

function updateEnvironmentState() {
  if (environment.value !== 'custom') customGravity.value = environments[environment.value].gravity;
  updateSimulator();
}

[height, velocity, force, mass, launchAngle].forEach((input) => input.addEventListener('input', updateSimulator));
customGravity.addEventListener('input', () => {
  environment.value = 'custom';
  updateSimulator();
  resetVisual();
});
environment.addEventListener('change', updateEnvironmentState);
document.querySelector('#resetButton').addEventListener('click', () => {
  environment.value = 'earth';
  height.value = 20;
  velocity.value = 0;
  customGravity.value = 9.81;
  force.value = 0;
  mass.value = 1;
  launchAngle.value = 45;
  updateEnvironmentState();
});

// Visual motion for Build First feature 2: the same equation, shown as a falling object.
const simObject = document.querySelector('#simObject');
const simulationStage = document.querySelector('#simulationStage');
const playButton = document.querySelector('#playButton');
const playIcon = document.querySelector('#playIcon');
const playLabel = document.querySelector('#playLabel');
const motionResetButton = document.querySelector('#motionResetButton');
const motionStatus = document.querySelector('#motionStatus');
const timeReadout = document.querySelector('#timeReadout');
const trajectoryPath = document.querySelector('#trajectoryPath');
let visualTime = 0;
let visualFrame;
let visualLastFrame;
let visualRunning = false;

function renderVisual() {
  const gravity = getGravity();
  const acceleration = getAcceleration();
  const startHeight = Number(height.value);
  const startVelocity = Number(velocity.value);
  const angle = Number(launchAngle.value) * Math.PI / 180;
  const travel = Math.max(0, simulationStage.clientHeight - 65);
  const groundY = simulationStage.clientHeight - 39;
  const startX = simulationStage.clientWidth * 0.15;
  const flightTime = getLandingTime(startVelocity * Math.sin(angle), startHeight);
  const position = startHeight + startVelocity * visualTime + 0.5 * acceleration * visualTime * visualTime;
  const progress = Math.min(1, Math.max(0, (startHeight - position) / Math.max(startHeight, 1)));
  trajectoryPath.setAttribute('d', '');
  if (model.value === 'projectile') {
    const horizontalDistance = Math.max(1, startVelocity * Math.cos(angle) * flightTime);
    const peakHeight = acceleration < 0 ? Math.max(startHeight, startHeight - (startVelocity * Math.sin(angle)) ** 2 / (2 * acceleration)) : Math.max(startHeight, startHeight + startVelocity * Math.sin(angle) * Math.min(flightTime, 5));
    const pathDuration = Number.isFinite(flightTime) ? flightTime : 5;
    const horizontalScale = (simulationStage.clientWidth * 0.7) / horizontalDistance;
    const verticalScale = travel / Math.max(peakHeight, 1);
    const toScreen = (time) => {
      const x = startX + startVelocity * Math.cos(angle) * time * horizontalScale;
      const y = groundY - Math.max(0, startHeight + startVelocity * Math.sin(angle) * time + 0.5 * acceleration * time * time) * verticalScale;
      return [x, y];
    };
    const points = [];
    for (let index = 0; index <= 40; index += 1) {
      const [x, y] = toScreen(pathDuration * index / 40);
      points.push(`${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    trajectoryPath.setAttribute('d', points.join(' '));
    const [objectX, objectY] = toScreen(Math.min(visualTime, pathDuration));
    simObject.style.left = `${objectX - 15}px`;
    simObject.style.top = `${objectY - 15}px`;
  } else if (model.value === 'slope') {
    const stageWidth = simulationStage.clientWidth;
    const stageHeight = simulationStage.clientHeight;
    const rampStartX = stageWidth * 0.15;
    const rampEndX = stageWidth * 0.88;
    const rampBaseY = stageHeight - 39;
    const rampAngle = 12 * Math.PI / 180;
    const ballCenterX = rampEndX - progress * (rampEndX - rampStartX);
    const ballCenterY = rampBaseY - Math.sin(rampAngle) * (ballCenterX - rampStartX);
    simObject.style.left = `${ballCenterX - 15}px`;
    simObject.style.top = `${ballCenterY - 15}px`;
  } else {
    simObject.style.left = 'calc(50% - 15px)';
    simObject.style.top = `${28 + progress * travel}px`;
  }
  timeReadout.textContent = `t = ${visualTime.toFixed(2)} s`;
  if ((model.value === 'projectile' && visualTime >= flightTime && visualTime > 0) || (model.value !== 'projectile' && position <= 0 && visualTime > 0)) motionStatus.textContent = 'Landed';
  else if (visualRunning) motionStatus.textContent = 'In motion';
  else motionStatus.textContent = visualTime > 0 ? 'Paused' : 'Ready to drop';
}

function animateVisual(timestamp) {
  if (!visualLastFrame) visualLastFrame = timestamp;
  visualTime += Math.min((timestamp - visualLastFrame) / 1000, 0.05);
  visualLastFrame = timestamp;
  renderVisual();
  const angle = Number(launchAngle.value) * Math.PI / 180;
  const projectileFlightTime = getLandingTime(Number(velocity.value) * Math.sin(angle), Number(height.value));
  const position = Number(height.value) + Number(velocity.value) * visualTime + 0.5 * getAcceleration() * visualTime * visualTime;
  const finished = model.value === 'projectile' ? visualTime >= projectileFlightTime : position <= 0;
  if (finished) {
    visualRunning = false;
    playIcon.textContent = '▶';
    playLabel.textContent = 'Play again';
    renderVisual();
    return;
  }
  visualFrame = requestAnimationFrame(animateVisual);
}

function resetVisual() {
  visualRunning = false;
  cancelAnimationFrame(visualFrame);
  visualTime = 0;
  visualLastFrame = 0;
  playIcon.textContent = '▶';
  playLabel.textContent = 'Play';
  renderVisual();
}

function updateVisualTheme() {
  const environmentClass = `planet-${environment.value}`;
  simulationStage.classList.remove('planet-earth', 'planet-moon', 'planet-mars', 'planet-custom', 'model-freefall', 'model-slope', 'model-projectile');
  simulationStage.classList.add(environmentClass, `model-${model.value}`);
  const gravity = getGravity();
  document.querySelector('#planetLabel').textContent = `${environment.value.toUpperCase()} · ${formatNumber(gravity)} m/s²`;
}

playButton.addEventListener('click', () => {
  if (visualRunning) {
    visualRunning = false;
    cancelAnimationFrame(visualFrame);
    playIcon.textContent = '▶';
    playLabel.textContent = 'Play';
    renderVisual();
    return;
  }
  const angle = Number(launchAngle.value) * Math.PI / 180;
  const projectileFlightTime = getLandingTime(Number(velocity.value) * Math.sin(angle), Number(height.value));
  const currentPosition = Number(height.value) + Number(velocity.value) * visualTime + 0.5 * getAcceleration() * visualTime * visualTime;
  if (visualTime > 0 && (model.value === 'projectile' ? visualTime >= projectileFlightTime : currentPosition <= 0)) resetVisual();
  visualRunning = true;
  visualLastFrame = 0;
  playIcon.textContent = 'Ⅱ';
  playLabel.textContent = 'Pause';
  visualFrame = requestAnimationFrame(animateVisual);
});

motionResetButton.addEventListener('click', resetVisual);
[height, velocity, force, mass, environment, model, launchAngle].forEach((input) => input.addEventListener('input', resetVisual));
environment.addEventListener('change', resetVisual);
model.addEventListener('change', () => {
  updateSimulator();
  resetVisual();
});
window.addEventListener('resize', renderVisual);
renderVisual();
updateEnvironmentState();
