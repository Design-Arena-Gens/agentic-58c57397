'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const spells = [
  {
    id: 'expelliarmus',
    name: 'Expelliarmus',
    description: 'A disarming charm that disrupts enemy focus.',
    mana: 20,
    damage: 18,
    type: 'control'
  },
  {
    id: 'stupefy',
    name: 'Stupefy',
    description: 'Stunning spell that deals heavy damage but risks backlash.',
    mana: 35,
    damage: 30,
    type: 'strike'
  },
  {
    id: 'protego',
    name: 'Protego',
    description: 'Shields you and reflects a portion of incoming damage.',
    mana: 25,
    damage: 0,
    shield: 18,
    type: 'shield'
  },
  {
    id: 'lumos-surge',
    name: 'Lumos Surge',
    description: 'Radiant burst that heals you while searing foes.',
    mana: 28,
    damage: 14,
    heal: 16,
    type: 'radiance'
  },
  {
    id: 'sectumsempra',
    name: 'Sectumsempra',
    description: 'Forbidden curse that causes grievous wounds but drains vitality.',
    mana: 45,
    damage: 45,
    selfDamage: 12,
    type: 'forbidden'
  }
];

const adversaries = [
  {
    id: 'draco',
    name: 'Draco Malfoy',
    house: 'Slytherin',
    portrait:
      'https://images.unsplash.com/photo-1604079628040-94301bb21b11?auto=format&fit=crop&w=400&q=80',
    intro: 'The Slytherin prodigy sneers, wand poised to strike.',
    difficulty: 1,
    behavior: 'aggressive'
  },
  {
    id: 'bellatrix',
    name: 'Bellatrix Lestrange',
    house: 'Death Eater',
    portrait:
      'https://images.unsplash.com/photo-1542345812-d98b5cd6cf98?auto=format&fit=crop&w=400&q=80',
    intro: 'Madness glints in her eyes as she twirls her wand.',
    difficulty: 2,
    behavior: 'chaotic'
  },
  {
    id: 'voldemort',
    name: 'Lord Voldemort',
    house: 'Dark Lord',
    portrait:
      'https://images.unsplash.com/photo-1504208434309-cb69f4fe52b0?auto=format&fit=crop&w=400&q=80',
    intro: 'The Dark Lord himself has risen to test your courage.',
    difficulty: 3,
    behavior: 'calculated'
  }
];

const behaviorProfiles = {
  aggressive: [
    { spell: 'Crucio', damage: 22, mana: 18, effect: 'pain' },
    { spell: 'Serpensortia', damage: 16, mana: 12, effect: 'poison' },
    { spell: 'Petrificus Totalus', damage: 12, mana: 10, effect: 'stun' }
  ],
  chaotic: [
    { spell: 'Bombarda', damage: 28, mana: 20, effect: 'aoe' },
    { spell: 'Morsmordre', damage: 20, mana: 16, effect: 'fear' },
    { spell: 'Imperio', damage: 15, mana: 22, effect: 'control' }
  ],
  calculated: [
    { spell: 'Avada Echo', damage: 35, mana: 28, effect: 'lethal' },
    { spell: 'Legilimens', damage: 18, mana: 14, effect: 'drain' },
    { spell: 'Fiendfyre Crest', damage: 26, mana: 24, effect: 'burn' }
  ]
};

const houseColors = {
  Gryffindor: '#ae0001',
  Slytherin: '#1a472a',
  Ravenclaw: '#0e1a40',
  Hufflepuff: '#ecb939',
  'Death Eater': '#222222',
  'Dark Lord': '#451f55'
};

const initialPlayer = {
  name: 'You',
  house: 'Gryffindor',
  health: 120,
  mana: 100,
  shield: 0,
  combo: 0
};

const initialEnemyState = adversaries[0];

const duelLogLimit = 8;

export default function Page() {
  const [player, setPlayer] = useState(initialPlayer);
  const [enemyIndex, setEnemyIndex] = useState(0);
  const [enemyHealth, setEnemyHealth] = useState(90);
  const [enemyMana, setEnemyMana] = useState(80);
  const [duelLog, setDuelLog] = useState([
    'Professor McGonagall: Welcome to the Hogwarts Arcane Trials, champion.'
  ]);
  const [status, setStatus] = useState('await');
  const [round, setRound] = useState(1);
  const [ghostEcho, setGhostEcho] = useState(null);
  const [spellLock, setSpellLock] = useState(false);
  const [comboReady, setComboReady] = useState(false);

  const enemy = useMemo(() => adversaries[enemyIndex], [enemyIndex]);

  const pushLog = useCallback((entry) => {
    setDuelLog((prev) => {
      const next = [entry, ...prev];
      return next.slice(0, duelLogLimit);
    });
  }, []);

  const resetBattle = useCallback(
    (nextEnemyIndex = 0) => {
      setPlayer(initialPlayer);
      setEnemyIndex(nextEnemyIndex);
      setEnemyHealth(90 + nextEnemyIndex * 20);
      setEnemyMana(80 + nextEnemyIndex * 15);
      setSpellLock(false);
      setStatus('await');
      setRound(1);
      setComboReady(false);
      pushLog('Professor Snape: Compose yourself, the duel begins anew.');
    },
    [pushLog]
  );

  const computeEnemyMove = useCallback(() => {
    const profile = behaviorProfiles[enemy.behavior];
    const momentum = Math.max(1, Math.floor(round / 2));
    const move = profile[Math.floor(Math.random() * profile.length)];

    const damage = move.damage + Math.floor(Math.random() * 6) + momentum * 2;
    const manaCost = Math.min(enemyMana, move.mana + momentum);

    return {
      ...move,
      damage,
      manaCost
    };
  }, [enemy, round, enemyMana]);

  const evaluateCombo = useCallback((spell) => {
    setPlayer((prev) => {
      const nextCombo = spell.type === 'strike' || spell.type === 'forbidden' ? prev.combo + 1 : 0;
      const ready = nextCombo >= 3;
      if (ready) {
        setComboReady(true);
      }
      return {
        ...prev,
        combo: nextCombo
      };
    });
  }, []);

  const applyDamage = useCallback(
    (spell) => {
      setPlayer((prev) => ({
        ...prev,
        mana: Math.max(0, prev.mana - spell.mana)
      }));

      if (spell.type === 'shield') {
        setPlayer((prev) => ({
          ...prev,
          shield: Math.min(45, prev.shield + (spell.shield || 10))
        }));
        pushLog(`✨ ${player.name} conjures a shining barrier with ${spell.name}!`);
        return;
      }

      if (spell.heal) {
        setPlayer((prev) => ({
          ...prev,
          health: Math.min(140, prev.health + spell.heal)
        }));
        pushLog(`🌟 ${spell.name} restores ${spell.heal} vitality!`);
      }

      if (spell.selfDamage) {
        setPlayer((prev) => ({
          ...prev,
          health: Math.max(0, prev.health - spell.selfDamage)
        }));
        pushLog(`⚠️ The forbidden power lashes back for ${spell.selfDamage} damage!`);
      }

      const comboBonus = comboReady ? 12 : 0;
      const totalDamage = spell.damage + Math.floor(Math.random() * 6) + comboBonus;

      if (comboBonus) {
        pushLog('🔥 Arcane Resonance! Your combo unleashes amplified power.');
        setComboReady(false);
        setPlayer((prev) => ({
          ...prev,
          combo: 0
        }));
      }

      setEnemyHealth((prev) => Math.max(0, prev - totalDamage));
      pushLog(`🪄 ${spell.name} strikes for ${totalDamage} damage!`);
    },
    [player.name, comboReady, pushLog]
  );

  const enemyRetaliate = useCallback(() => {
    const move = computeEnemyMove();
    const mitigated = Math.max(0, move.damage - player.shield);

    setEnemyMana((prev) => Math.max(0, prev - move.manaCost));

    if (player.shield) {
      pushLog('🛡️ Your shield absorbs part of the incoming spell.');
    }

    setPlayer((prev) => ({
      ...prev,
      shield: Math.max(0, prev.shield - move.damage),
      health: Math.max(0, prev.health - mitigated)
    }));

    pushLog(`⚡ ${enemy.name} casts ${move.spell} dealing ${mitigated} damage!`);
  }, [computeEnemyMove, enemy.name, player.shield, pushLog]);

  const checkVictory = useCallback(() => {
    if (enemyHealth <= 0) {
      pushLog(`🏆 ${enemy.name} collapses. You are victorious!`);
      const nextEnemy = enemyIndex + 1;
      if (nextEnemy < adversaries.length) {
        setTimeout(() => {
          pushLog(
            `Professor McGonagall: Prepare yourself, ${adversaries[nextEnemy].name} approaches.`
          );
          resetBattle(nextEnemy);
        }, 2000);
      } else {
        setStatus('victory');
        pushLog('🎉 You have conquered the Arcane Trials and earned the Order of Merlin!');
      }
    }

    if (player.health <= 0) {
      pushLog('💀 Darkness floods your vision as you collapse.');
      setStatus('defeat');
    }
  }, [enemyHealth, enemyIndex, enemy.name, player.health, pushLog, resetBattle]);

  const castSpell = useCallback(
    (spell) => {
      if (status === 'defeat' || status === 'victory' || spellLock) {
        return;
      }

      if (player.mana < spell.mana) {
        pushLog('🪙 Your mana reserves fizzle. You cannot conjure that spell.');
        return;
      }

      setSpellLock(true);
      setStatus('casting');
      setGhostEcho({ caster: 'player', spell });
      evaluateCombo(spell);
      pushLog(`You channel ${spell.name}...`);

      setTimeout(() => {
        applyDamage(spell);
        setRound((prev) => prev + 1);
        setGhostEcho(null);
      }, 450);

      setTimeout(() => {
        if (enemyHealth > 0) {
          setGhostEcho({ caster: 'enemy', spell: computeEnemyMove() });
          enemyRetaliate();
        }
      }, 1150);

      setTimeout(() => {
        setGhostEcho(null);
        setSpellLock(false);
        setStatus('await');
      }, 1700);
    },
    [applyDamage, computeEnemyMove, enemyHealth, enemyRetaliate, evaluateCombo, player.mana, pushLog, spellLock, status]
  );

  useEffect(() => {
    checkVictory();
  }, [enemyHealth, player.health, checkVictory]);

  useEffect(() => {
    pushLog(enemy.intro);
  }, [enemy, pushLog]);

  const progress = useMemo(() => ((player.health / 140) * 100).toFixed(0), [player.health]);
  const enemyProgress = useMemo(() => ((enemyHealth / (90 + enemyIndex * 20)) * 100).toFixed(0), [
    enemyHealth,
    enemyIndex
  ]);

  return (
    <main className="arena">
      <div className="veil" />
      <section className="scoreboard">
        <article className="champion-card" style={{ borderColor: houseColors[player.house] }}>
          <header>
            <h1>Hogwarts Arcane Trials</h1>
            <p>Round {round} · House {player.house}</p>
          </header>
          <div className="bars">
            <label>
              Health
              <div className="bar">
                <span style={{ width: `${progress}%` }} />
              </div>
              <small>{player.health} / 140</small>
            </label>
            <label>
              Mana
              <div className="bar mana">
                <span style={{ width: `${(player.mana / 100) * 100}%` }} />
              </div>
              <small>{player.mana} / 100</small>
            </label>
            <label>
              Shield
              <div className="bar shield">
                <span style={{ width: `${(player.shield / 45) * 100}%` }} />
              </div>
              <small>{player.shield} / 45</small>
            </label>
          </div>
        </article>

        <article className="foe-card" style={{ borderColor: houseColors[enemy.house] }}>
          <header>
            <h2>{enemy.name}</h2>
            <p>{enemy.house} · Difficulty {enemy.difficulty}</p>
          </header>
          <div className="foe-stats">
            <div className="portrait">
              <img src={enemy.portrait} alt={enemy.name} />
            </div>
            <div className="bars">
              <label>
                Vitality
                <div className="bar enemy">
                  <span style={{ width: `${enemyProgress}%` }} />
                </div>
                <small>{enemyHealth}</small>
              </label>
              <label>
                Mana Flux
                <div className="bar mana">
                  <span style={{ width: `${(enemyMana / (80 + enemyIndex * 15)) * 100}%` }} />
                </div>
                <small>{enemyMana}</small>
              </label>
            </div>
          </div>
        </article>
      </section>

      <section className="spell-grid">
        {spells.map((spell) => {
          const disabled = spellLock || player.mana < spell.mana || status !== 'await';
          return (
            <motion.button
              key={spell.id}
              className={`spell ${disabled ? 'disabled' : ''}`}
              onClick={() => castSpell(spell)}
              whileHover={{ scale: disabled ? 1 : 1.05 }}
              whileTap={{ scale: disabled ? 1 : 0.97 }}
              disabled={disabled}
            >
              <strong>{spell.name}</strong>
              <span>{spell.description}</span>
              <small>{spell.mana} mana</small>
            </motion.button>
          );
        })}
      </section>

      <section className="arcane-feed">
        <AnimatePresence>
          {ghostEcho && (
            <motion.div
              className={`ghost-echo ${ghostEcho.caster}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <p>
                {ghostEcho.caster === 'player' ? 'You unleash' : `${enemy.name} conjures`} {''}
                <span>{ghostEcho.spell.name || ghostEcho.spell.spell}</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="log">
          {duelLog.map((entry, index) => (
            <motion.p
              key={entry.slice(0, 24) + index}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {entry}
            </motion.p>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {status === 'victory' && (
          <motion.div
            className="ending victory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2>Order of Merlin, First Class</h2>
            <p>
              The phoenix song rises triumphant. Hogwarts hails its new champion and the Dark
              forces recoil into legend.
            </p>
            <button onClick={() => resetBattle(0)}>Begin New Trial</button>
          </motion.div>
        )}
        {status === 'defeat' && (
          <motion.div
            className="ending defeat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2>Fallen Champion</h2>
            <p>
              Your wand clatters to the stone floor. The duel is lost, but the phoenix embers urge
              you to rise again.
            </p>
            <button onClick={() => resetBattle(enemyIndex)}>Retry Duel</button>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
