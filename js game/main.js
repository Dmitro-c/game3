const $logs = document.querySelector('#logs');
const $clicksLeft = document.querySelector('#clicks-left');

const character = {
  name: 'Pikachu',
  defaultHP: 100,
  damageHP: 100,
  elHP: document.getElementById('health-character'),
  elProgressbar: document.getElementById('progressbar-character'),
  renderHP,
  changeHP,
};

const enemy = {
  name: 'Charmander',
  defaultHP: 100,
  damageHP: 100,
  elHP: document.getElementById('health-enemy'),
  elProgressbar: document.getElementById('progressbar-enemy'),
  renderHP,
  changeHP,
};

const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function renderHP() {
  const { damageHP, defaultHP, elHP, elProgressbar } = this;
  const percent = (damageHP / defaultHP) * 100;

  elHP.innerText = `${damageHP} / ${defaultHP}`;
  elProgressbar.style.width = `${percent}%`;

  elProgressbar.classList.remove('low', 'critical');
  if (percent < 20) {
    elProgressbar.classList.add('critical');
  } else if (percent < 60) {
    elProgressbar.classList.add('low');
  }
}

function generateLog(firstPerson, secondPerson, damage) {
  const { name: firstName, damageHP, defaultHP } = firstPerson;
  const { name: secondName } = secondPerson;

  const template = logs[random(0, logs.length - 1)] || logs[0];
  const actionText = template
    .replace('[ПЕРСОНАЖ №1]', firstName)
    .replace('[ПЕРСОНАЖ №2]', secondName);

  return `${actionText} -${damage} [${damageHP}/${defaultHP}]`;
}

const addLogToDOM = (text) => {
  if (!$logs) return;

  const $p = document.createElement('p');
  $p.innerText = text;
  $logs.insertBefore($p, $logs.children[0]);
};

const disableButtons = () => {
  document.querySelectorAll('.control .button').forEach((btn) => {
    btn.disabled = true;
  });
};

function changeHP(count) {
  const attacker = this === character ? enemy : character;
  const actualDamage = Math.min(count, this.damageHP);

  this.damageHP -= actualDamage;

  if (this.damageHP <= 0) {
    this.damageHP = 0;
    this.renderHP();
    addLogToDOM(generateLog(this, attacker, actualDamage));
    alert(`Бедный ${this.name} проиграл бой!`);
    disableButtons();
    return;
  }

  this.renderHP();
  addLogToDOM(generateLog(this, attacker, actualDamage));
}

const makeKick = ({ enemyMin, enemyMax, charMin = 5, charMax = 20 }) => {
  enemy.changeHP(random(enemyMin, enemyMax));

  if (enemy.damageHP > 0) {
    character.changeHP(random(charMin, charMax));
  }
};

const createClickCounter = (maxClicks = 4) => {
  let clicks = 0;

  return {
    getRemaining: () => Math.max(maxClicks - clicks, 0),
    useClick: (buttonLabel) => {
      if (clicks >= maxClicks) {
        return { allowed: false, remaining: 0 };
      }

      clicks += 1;
      const remaining = maxClicks - clicks;
      console.log(`[${buttonLabel}] Натискань: ${clicks}/${maxClicks}. Залишилось кліків: ${remaining}`);
      return { allowed: true, remaining };
    },
  };
};

const playerClicks = createClickCounter(4);

const updateClicksUI = (remaining) => {
  if ($clicksLeft) {
    $clicksLeft.innerText = `Осталось кликов: ${remaining}`;
  }
};

character.renderHP();
enemy.renderHP();
updateClicksUI(playerClicks.getRemaining());

const handleAttackClick = (buttonLabel, attackConfig) => {
  const { allowed, remaining } = playerClicks.useClick(buttonLabel);
  if (!allowed) return;

  updateClicksUI(remaining);
  attackConfig();

  if (remaining === 0 && enemy.damageHP > 0) {
    addLogToDOM(`У ${character.name} закончились клики! ${character.name} проиграл бой.`);
    alert(`У ${character.name} закончились клики! ${character.name} проиграл бой!`);
    disableButtons();
  }
};

const buttonsConfig = [
  { selector: '#btn-kick', action: () => makeKick({ enemyMin: 10, enemyMax: 25 }) },
  { selector: '#btn-special', action: () => makeKick({ enemyMin: 20, enemyMax: 40, charMin: 10, charMax: 25 }) },
];

buttonsConfig.forEach(({ selector, action }) => {
  const $btn = document.querySelector(selector);
  if (!$btn) return;

  const label = $btn.innerText.trim() || selector;
  $btn.addEventListener('click', () => handleAttackClick(label, action));
});