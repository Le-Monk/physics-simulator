const environments = {
  earth: { label: 'Earth', gravity: 9.81, hint: 'Everyday gravity · 9.81 m/s²' },
  moon: { label: 'Moon', gravity: 1.62, hint: 'Low gravity · 1.62 m/s²' },
  mars: { label: 'Mars', gravity: 3.71, hint: 'Reduced gravity · 3.71 m/s²' },
};

const environment = document.querySelector('#environment');
const customGravity = document.querySelector('#customGravity');
const height = document.querySelector('#height');
const velocity = document.querySelector('#velocity');
const equationDisplay = document.querySelector('#equationDisplay');
const environmentHint = document.querySelector('#environmentHint');
const heightValue = document.querySelector('#heightValue');
const velocityValue = document.querySelector('#velocityValue');
const gravityReadout = document.querySelector('#gravityReadout');
const heightReadout = document.querySelector('#heightReadout');
const velocityReadout = document.querySelector('#velocityReadout');

function formatNumber(value) {
  return Number(value).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

function getGravity() {
  return environment.value === 'custom' ? Number(customGravity.value) || 0 : environments[environment.value].gravity;
}

function updateSimulator() {
  const gravity = getGravity();
  const startHeight = Number(height.value);
  const startVelocity = Number(velocity.value);
  const velocityText = startVelocity === 0 ? '0' : `${startVelocity > 0 ? '+' : ''}${formatNumber(startVelocity)}`;
  equationDisplay.textContent = `h(t) = ${formatNumber(startHeight)} ${startVelocity === 0 ? '+' : startVelocity > 0 ? '+' : '−'} ${Math.abs(startVelocity) ? `${formatNumber(Math.abs(startVelocity))}t` : '0t'} − ½(${formatNumber(gravity)})t²`;
  heightValue.textContent = `${formatNumber(startHeight)} m`;
  velocityValue.textContent = `${velocityText} m/s`;
  gravityReadout.textContent = formatNumber(gravity);
  heightReadout.textContent = formatNumber(startHeight);
  velocityReadout.textContent = velocityText;
  if (environment.value === 'custom') {
    environmentHint.textContent = 'Your experiment · custom gravity';
  } else {
    environmentHint.textContent = environments[environment.value].hint;
  }
}

function updateEnvironmentState() {
  const isCustom = environment.value === 'custom';
  customGravity.disabled = !isCustom;
  if (!isCustom) customGravity.value = environments[environment.value].gravity;
  updateSimulator();
}

[height, velocity, customGravity].forEach((input) => input.addEventListener('input', updateSimulator));
environment.addEventListener('change', updateEnvironmentState);
document.querySelector('#resetButton').addEventListener('click', () => {
  environment.value = 'earth';
  height.value = 20;
  velocity.value = 0;
  customGravity.value = 9.81;
  updateEnvironmentState();
});

updateEnvironmentState();
