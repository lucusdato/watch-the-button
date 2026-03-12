import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

/* ═══════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════ */

const QUIPS = [
  "The button appreciated that. Barely.",
  "Sprint retro: the button feels unheard.",
  "The button has mass-updated its LinkedIn.",
  "You've been added to #compose-button-incidents.",
  "The button left a passive-aggressive comment on your PR.",
  "Jira ticket COMP-4829: Button vibes are off.",
  "The button is in therapy now. Because of you.",
  "Design wants to explore a rounder direction.",
  "Your manager's manager wants to 'align' on the button.",
  "The button just mass-applied to other dashboards.",
  "Someone on Twitter said the button looks 'mid.'",
  "The button has mass-reported you to HR.",
  "Figma comment: 'Can we try it in coral?'",
  "The button is mass-journaling about this.",
  "Product wants to A/B test the button's feelings.",
  "The button is mass-considering a union.",
  "An investor just asked if the button uses AI.",
  "The button wants to be called a 'CTA' now.",
  "DevOps says the button's container is 'unhealthy.'",
  "Legal wants a disclaimer on the button.",
  "The button has mass-started a podcast about its trauma.",
  "You have 47 unread messages about the button.",
  "Congrats, you've mass-survived another round.",
  "The button's therapist called. It's about you.",
];

const ROUND_INFO = [
  null,
  { name: 'Click the Button', instruction: 'Hey, welcome to your first day. Super simple - just click the Compose button. Even Dave could do this and he got fired twice.' },
  { name: 'It Moved', instruction: 'So the button moved. Not ideal. Can you just go click it wherever it ended up? Facilities said it\'s not their problem.' },
  { name: "It's Shy", instruction: 'Button shrunk itself again. Last guy couldn\'t find it and cried in the breakroom. Just click it, it\'s still there.' },
  { name: 'Identity Crisis', instruction: 'The button is having a whole thing right now. New look, new name. Don\'t engage, just click it before it changes its Slack handle too.' },
  { name: 'Flight Risk', instruction: 'Button\'s running. Don\'t chase it head-on, corner it like we practiced in the onboarding video you definitely watched.' },
  { name: 'Duplicates', instruction: 'QA found copies of the button. Most of them are fakes. Click the real one - if you pick wrong it costs us time. Look closely.' },
  { name: 'The Standup', instruction: 'You got pulled into the daily sync. Close it out ASAP and go find the button - it moved while you were in there. Classic.' },
  { name: 'Accessibility Audit', instruction: 'Someone pushed a token change and now the button is basically invisible. It\'s still there, you just gotta find it. Compliance is watching.' },
  { name: 'Scope Creep', instruction: 'Product bolted a bunch of stuff onto the button. Dropdowns, badges, spinners - ignore all of it. Click ONLY the original button or it doesn\'t count.' },
  { name: 'Deployment', instruction: 'Someone pushed to prod on a Friday and the button is glitching out. It\'s flickering in and out - click it when you can see it. I\'m in a meeting so you\'re on your own.' },
  { name: 'The Redesign', instruction: 'Design team shipped a whole new theme without telling us. The button looks completely different now. Find whatever it turned into and click it.' },
  { name: 'Stakeholder Feedback', instruction: 'Leadership is sending notes and the button is panicking. It\'s moving around and shrinking. Click it while dodging their Slack messages.' },
  { name: 'The Outage', instruction: 'Everything crashed. Systems are rebooting. The button will load back in last - be ready to click it the second it appears. Timer\'s still running btw.' },
  { name: 'Exit Interview', instruction: 'The button snapped. It\'s doing everything at once. Close any popups first, then just... good luck. I\'m updating my resume too.' },
];

const SIDEBAR_NORMAL = ['Inbox', 'Starred', 'Sent', 'Drafts', 'More'];
const SIDEBAR_FUNNY = [
  ['Inbox (47 button complaints)', 'Starred (nothing good)', 'Sent (your resignation)', 'Drafts (apology to button)', 'Spam (design feedback)'],
  ['Inbox (SOS)', 'Starred (prayers)', 'Sent (help requests)', 'Drafts (goodbye letters)', 'Spam (all of it)'],
  ['Inbox (overflow)', 'Starred (regrets)', 'Sent (panic emails)', 'Drafts (resume updates)', 'Spam (your career)'],
];

const IDENTITY_TEXTS = ['Decompose', 'Compost', "Don't", 'Per My Last Email', 'Uncompose', 'Recompose', 'Compose?', 'Maybe Later', 'Nope', 'Send Regrets'];
const IDENTITY_COLORS = ['#e91e63', '#9c27b0', '#ff9800', '#4caf50', '#795548', '#607d8b', '#f44336', '#00bcd4'];
const FAKE_TEXTS = ['Cornpose', 'Compose ', 'Comnpose', 'Conpose', 'Comp0se', 'Compose.'];
const SLACK_MESSAGES = [
  'Can we make the button pop more?',
  'What if the button was AI-powered?',
  'My nephew could build this button.',
];

const MAX_HISTORY = 50;
const HISTORY_KEY = 'run-history';

const DUMMY_RUN_HISTORY = [
  { id: 'seed-1', roundsCompleted: 2,  title: 'Intern (Unpaid)',            employeeNumber: 4841, timestamp: Date.now() - 86400000 * 6 },
  { id: 'seed-2', roundsCompleted: 5,  title: 'Junior Button Wrangler',     employeeNumber: 4842, timestamp: Date.now() - 86400000 * 4 },
  { id: 'seed-3', roundsCompleted: 9,  title: 'Senior Compose Architect',   employeeNumber: 4843, timestamp: Date.now() - 86400000 * 3 },
  { id: 'seed-4', roundsCompleted: 1,  title: 'Intern (Unpaid)',            employeeNumber: 4844, timestamp: Date.now() - 86400000 * 2 },
  { id: 'seed-5', roundsCompleted: 7,  title: 'Button Manager II',          employeeNumber: 4845, timestamp: Date.now() - 86400000 },
  { id: 'seed-6', roundsCompleted: 12, title: 'Senior Compose Architect',   employeeNumber: 4846, timestamp: Date.now() - 3600000 * 8 },
];

const REVIEW_QUIPS = {
  low:  [
    'HR is "exploring options." You are the option.',
    'Your manager wrote "shows potential" then deleted it.',
    'Even the intern outperformed you. The unpaid one.',
  ],
  mid:  [
    'Acceptable. In the way elevator music is acceptable.',
    'You meet expectations. We just lowered them first.',
    'Middle management material. That is not a compliment.',
  ],
  high: [
    'Impressive. Legal wants to make sure you didn\'t cheat.',
    'You\'re on the fast track. The track leads to more buttons.',
    'Leadership potential detected. Initiating surveillance.',
  ],
  max:  [
    'You\'ve peaked. It\'s all downhill from here. Congrats.',
    'The board is concerned about how much time you spend here.',
    'We\'d promote you but there\'s nowhere left to go.',
  ],
};

/* ═══════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════ */

function rand(min, max) { return Math.random() * (max - min) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function getTimerSeconds(round) {
  if (round <= 3) return 9;
  if (round <= 6) return 7;
  if (round <= 10) return 5.5;
  if (round <= 14) return 5;
  return 4;
}

function getTitle(rounds) {
  if (rounds <= 3) return 'Intern (Unpaid)';
  if (rounds <= 5) return 'Junior Button Wrangler';
  if (rounds <= 8) return 'Button Manager II';
  if (rounds <= 11) return 'Senior Compose Architect';
  if (rounds <= 13) return 'Principal Button Whisperer';
  if (rounds === 14) return 'VP of Button';
  return 'Chief Button Officer (Acting)';
}

function randomPos(areaW, areaH, btnW = 140, btnH = 48) {
  return {
    x: rand(10, Math.max(20, areaW - btnW - 10)),
    y: rand(10, Math.max(20, areaH - btnH - 10)),
  };
}

function timeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

/* ═══════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════ */

export default function WatchTheButton() {
  // ─── Game Phase ───
  const [phase, setPhase] = useState('inbox'); // inbox | email | playing | between | gameover
  const [round, setRound] = useState(0);
  const [timerFrac, setTimerFrac] = useState(1);
  const [muted, setMuted] = useState(false);
  const [globalCount, setGlobalCount] = useState(4847);
  const [quipText, setQuipText] = useState('');
  const [instruction, setInstruction] = useState('');
  const [roundName, setRoundName] = useState('');
  const [copied, setCopied] = useState(false);
  const [btnInSidebar, setBtnInSidebar] = useState(false);
  const [runHistory, setRunHistory] = useState([]);
  const [hasPlayed, setHasPlayed] = useState(false);

  // ─── Button State ───
  const [btnPos, setBtnPos] = useState({ x: 20, y: 80 });
  const [btnScale, setBtnScale] = useState(1);
  const [btnText, setBtnText] = useState('Compose');
  const [btnColor, setBtnColor] = useState('#1a73e8');
  const [btnVisible, setBtnVisible] = useState(true);
  const [btnOpacity, setBtnOpacity] = useState(1);
  const [btnTransition, setBtnTransition] = useState('all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)');
  const [btnBorderRadius, setBtnBorderRadius] = useState('20px');
  const [btnExtraStyle, setBtnExtraStyle] = useState({});

  // ─── Round-Specific State ───
  const [modalType, setModalType] = useState(null); // null | standup | quit
  const [fakes, setFakes] = useState([]);
  const [slacks, setSlacks] = useState([]);
  const [scopeItems, setScopeItems] = useState([]);
  const [themeMode, setThemeMode] = useState('normal');
  const [accessScore, setAccessScore] = useState('AAA');
  const [outagePhase, setOutagePhase] = useState(null);
  const [outageElements, setOutageElements] = useState([]);
  const [fleeMode, setFleeMode] = useState(false);
  const [, setGlitching] = useState(false);
  const [sidebarMode, setSidebarMode] = useState('normal');
  const [deployProgress, setDeployProgress] = useState(0);
  const [overtimeTypes, setOvertimeTypes] = useState([]);
  const [wobble, setWobble] = useState(false);

  // ─── Refs ───
  const gameAreaRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const durationRef = useRef(null);
  const soundsRef = useRef(null);
  const glitchRef = useRef(null);
  const tickRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const btnPosRef = useRef({ x: 20, y: 80 });
  const phaseRef = useRef('inbox');
  const roundRef = useRef(0);
  const fleeModeRef = useRef(false);
  const mutedRef = useRef(false);
  const scopeAngleRef = useRef(null);
  const outageTimeoutRef = useRef([]);
  const slackTimeoutRef = useRef([]);
  const moveIntervalRef = useRef(null);
  const timerPenaltyRef = useRef(0);

  // Keep refs in sync
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { roundRef.current = round; }, [round]);
  useEffect(() => { fleeModeRef.current = fleeMode; }, [fleeMode]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { btnPosRef.current = btnPos; }, [btnPos]);

  // ─── Sound System ───
  const initSounds = useCallback(async () => {
    if (soundsRef.current) return;
    try {
      await Tone.start();
      const vol = new Tone.Volume(-8).toDestination();
      soundsRef.current = {
        pop: new Tone.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.08 } }).connect(vol),
        ding: new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.25, sustain: 0, release: 0.15 } }).connect(vol),
        tick: new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.02 } }).connect(vol),
        knock: new Tone.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.05 } }).connect(vol),
        bonk: new Tone.Synth({ oscillator: { type: 'sawtooth' }, envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 } }).connect(vol),
        whoosh: new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.02, decay: 0.15, sustain: 0, release: 0.1 } }).connect(vol),
        fail1: new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.2 } }).connect(vol),
      };
    } catch (e) {
      console.warn('Sound init failed:', e);
    }
  }, []);

  const playSound = useCallback((name) => {
    if (mutedRef.current || !soundsRef.current) return;
    const s = soundsRef.current;
    try {
      switch (name) {
        case 'pop': s.pop.triggerAttackRelease('C6', '0.05'); break;
        case 'ding': s.ding.triggerAttackRelease('E5', '0.15'); break;
        case 'tick': s.tick.triggerAttackRelease('A4', '0.02'); break;
        case 'knock': s.knock.triggerAttackRelease('0.05'); break;
        case 'bonk': s.bonk.triggerAttackRelease('E2', '0.1'); break;
        case 'whoosh': s.whoosh.triggerAttackRelease('0.12'); break;
        case 'fail':
          s.fail1.triggerAttackRelease('E4', '0.15', Tone.now());
          s.fail1.triggerAttackRelease('C4', '0.15', Tone.now() + 0.2);
          s.fail1.triggerAttackRelease('A3', '0.25', Tone.now() + 0.4);
          break;
        default: break;
      }
    } catch (e) { /* swallow */ }
  }, []);

  // ─── Timer System ───
  const clearTimerLoop = useCallback(() => {
    if (timerRef.current) { cancelAnimationFrame(timerRef.current); timerRef.current = null; }
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const saveRun = useCallback((completedRounds, employeeNum) => {
    const entry = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      roundsCompleted: completedRounds,
      title: getTitle(completedRounds),
      employeeNumber: employeeNum,
      timestamp: Date.now(),
    };
    setRunHistory(prev => {
      const updated = [entry, ...prev].slice(0, MAX_HISTORY);
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); } catch (e) { /* ignore */ }
      return updated;
    });
  }, []);

  const handleFailure = useCallback(() => {
    clearTimerLoop();
    if (glitchRef.current) { clearInterval(glitchRef.current); glitchRef.current = null; }
    if (moveIntervalRef.current) { clearInterval(moveIntervalRef.current); moveIntervalRef.current = null; }
    if (scopeAngleRef.current) { cancelAnimationFrame(scopeAngleRef.current); scopeAngleRef.current = null; }
    outageTimeoutRef.current.forEach(clearTimeout);
    slackTimeoutRef.current.forEach(clearTimeout);
    playSound('fail');
    setPhase('gameover');

    // Increment global counter and capture employee number
    let employeeNum;
    try {
      const stored = localStorage.getItem('total-failures');
      const current = stored ? parseInt(stored) : 4846;
      employeeNum = current + 1;
      localStorage.setItem('total-failures', String(employeeNum));
      setGlobalCount(employeeNum);
    } catch (e) {
      employeeNum = Date.now();
      setGlobalCount(prev => prev + 1);
    }

    // Save run to history
    saveRun(Math.max(0, roundRef.current - 1), employeeNum);

    // Mark as played
    setHasPlayed(true);
    try { localStorage.setItem('has-played', 'true'); } catch (e) { /* ignore */ }
  }, [clearTimerLoop, playSound, saveRun]);

  const startTimer = useCallback((seconds) => {
    clearTimerLoop();
    timerPenaltyRef.current = 0;
    const durationMs = seconds * 1000;
    startTimeRef.current = Date.now();
    durationRef.current = durationMs;
    setTimerFrac(1);

    // Tick sound in last 3 seconds
    tickRef.current = setInterval(() => {
      if (phaseRef.current !== 'playing') return;
      const elapsed = Date.now() - startTimeRef.current + timerPenaltyRef.current;
      const remaining = (durationMs - elapsed) / 1000;
      if (remaining <= 3 && remaining > 0) {
        playSound('tick');
      }
    }, 350);

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current + timerPenaltyRef.current;
      const frac = 1 - elapsed / durationMs;
      if (frac <= 0) {
        setTimerFrac(0);
        if (phaseRef.current === 'playing') handleFailure();
        return;
      }
      setTimerFrac(frac);
      timerRef.current = requestAnimationFrame(tick);
    };
    timerRef.current = requestAnimationFrame(tick);
  }, [clearTimerLoop, handleFailure, playSound]);

  const applyTimePenalty = useCallback((seconds) => {
    timerPenaltyRef.current += seconds * 1000;
  }, []);

  // ─── Cleanup ───
  useEffect(() => {
    return () => {
      clearTimerLoop();
      if (glitchRef.current) clearInterval(glitchRef.current);
      if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
      if (scopeAngleRef.current) cancelAnimationFrame(scopeAngleRef.current);
      outageTimeoutRef.current.forEach(clearTimeout);
      slackTimeoutRef.current.forEach(clearTimeout);
    };
  }, [clearTimerLoop]);

  // ─── Load global count on mount ───
  useEffect(() => {
    (() => {
      try {
        const stored = localStorage.getItem('total-failures');
        if (stored) setGlobalCount(parseInt(stored));
      } catch (e) { /* fallback already set */ }
    })();
  }, []);

  // ─── Load run history on mount ───
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        setRunHistory(JSON.parse(stored));
      } else {
        setRunHistory(DUMMY_RUN_HISTORY);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(DUMMY_RUN_HISTORY));
      }
    } catch (e) {
      setRunHistory(DUMMY_RUN_HISTORY);
    }
    try {
      if (localStorage.getItem('has-played') === 'true') {
        setHasPlayed(true);
      }
    } catch (e) { /* ignore */ }
  }, []);

  // ─── Get game area dimensions ───
  const getAreaSize = useCallback(() => {
    if (!gameAreaRef.current) return { w: 600, h: 400 };
    const rect = gameAreaRef.current.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }, []);

  // ─── Reset all round state ───
  const resetRoundState = useCallback(() => {
    setBtnScale(1);
    setBtnText('Compose');
    setBtnColor('#1a73e8');
    setBtnVisible(true);
    setBtnOpacity(1);
    setBtnTransition('all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)');
    setBtnBorderRadius('20px');
    setBtnExtraStyle({});
    setModalType(null);
    setFakes([]);
    setSlacks([]);
    setScopeItems([]);
    setThemeMode('normal');
    setAccessScore('AAA');
    setOutagePhase(null);
    setOutageElements([]);
    setFleeMode(false);
    setGlitching(false);
    setDeployProgress(0);
    setOvertimeTypes([]);
    setWobble(false);
    setBtnInSidebar(false);
    if (glitchRef.current) { clearInterval(glitchRef.current); glitchRef.current = null; }
    if (moveIntervalRef.current) { clearInterval(moveIntervalRef.current); moveIntervalRef.current = null; }
    if (scopeAngleRef.current) { cancelAnimationFrame(scopeAngleRef.current); scopeAngleRef.current = null; }
    outageTimeoutRef.current.forEach(clearTimeout);
    outageTimeoutRef.current = [];
    slackTimeoutRef.current.forEach(clearTimeout);
    slackTimeoutRef.current = [];
  }, []);

  // ─── Apply a single round mechanic ───
  const applyMechanic = useCallback((type, area) => {
    const pos = randomPos(area.w, area.h);
    switch (type) {
      case 2: // It Moved
        setBtnPos(pos);
        break;
      case 3: // It's Shy
        setBtnPos(pos);
        setBtnScale(0.6);
        break;
      case 4: // Identity Crisis
        setBtnPos(pos);
        setBtnText(pick(IDENTITY_TEXTS));
        setBtnColor(pick(IDENTITY_COLORS));
        break;
      case 5: // Flight Risk
        setBtnPos(pos);
        setFleeMode(true);
        setBtnTransition('all 0.35s ease-out');
        break;
      case 6: { // Duplicates
        const realPos = randomPos(area.w, area.h);
        setBtnPos(realPos);
        const fakeBtns = [];
        for (let i = 0; i < 2; i++) {
          fakeBtns.push({
            id: i,
            text: pick(FAKE_TEXTS),
            color: i === 0 ? '#1a6fe0' : '#1b75ea',
            pos: randomPos(area.w, area.h),
            borderRadius: i === 0 ? '18px' : '22px',
          });
        }
        setFakes(fakeBtns);
        break;
      }
      case 7: // The Standup
        setModalType('standup');
        setBtnPos(randomPos(area.w, area.h));
        break;
      case 8: // Accessibility Audit
        setBtnPos(randomPos(area.w, area.h));
        setBtnColor('#e8e4d0');
        setBtnOpacity(0.35);
        setBtnExtraStyle({ color: '#d4d0bc', border: '1px solid #ddd8c4' });
        setAccessScore('AAA');
        // Animate score dropping
        const scores = ['AAA', 'AA', 'A', 'B', 'C', 'D', 'F'];
        scores.forEach((s, i) => {
          const tid = setTimeout(() => setAccessScore(s), i * 400);
          outageTimeoutRef.current.push(tid);
        });
        break;
      case 9: { // Scope Creep
        const bp = randomPos(area.w, area.h, 200, 100);
        setBtnPos(bp);
        const items = [
          { type: 'dropdown', label: '▼' },
          { type: 'badge', label: '99+' },
          { type: 'spinner', label: '' },
          { type: 'tooltip', label: 'Click to compose an email' },
        ];
        setScopeItems(items);
        // Orbit animation
        let angle = 0;
        const orbit = () => {
          angle += 0.03;
          setScopeItems(prev => prev.map((item, i) => ({
            ...item,
            angle: angle + (i * Math.PI / 2),
          })));
          scopeAngleRef.current = requestAnimationFrame(orbit);
        };
        scopeAngleRef.current = requestAnimationFrame(orbit);
        break;
      }
      case 10: { // Deployment
        setBtnPos(randomPos(area.w, area.h));
        setGlitching(true);
        setDeployProgress(0);
        // Animate deploy progress
        let prog = 0;
        const deployInt = setInterval(() => {
          prog += rand(2, 8);
          if (prog >= 100) { prog = 100; clearInterval(deployInt); }
          setDeployProgress(prog);
        }, 200);
        glitchRef.current = deployInt;
        // Glitch effect on button - visible ~70% of the time, mild jitter
        const glitchInt = setInterval(() => {
          if (phaseRef.current !== 'playing') { clearInterval(glitchInt); return; }
          setBtnVisible(Math.random() > 0.3);
          setBtnPos(prev => ({
            x: prev.x + rand(-8, 8),
            y: prev.y + rand(-8, 8),
          }));
        }, 300);
        moveIntervalRef.current = glitchInt;
        break;
      }
      case 11: { // The Redesign
        const themes = ['dark', 'brutalist', 'comic'];
        const theme = pick(themes);
        setThemeMode(theme);
        setBtnPos(randomPos(area.w, area.h));
        if (theme === 'dark') {
          setBtnColor('#bb86fc');
          setBtnBorderRadius('50%');
          setBtnExtraStyle({ width: 64, height: 64, padding: 0, fontSize: 28 });
          setBtnText('+');
        } else if (theme === 'brutalist') {
          setBtnColor('#000');
          setBtnBorderRadius('0px');
          setBtnExtraStyle({ border: '3px solid #000', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 2 });
          setBtnText('COMPOSE');
        } else {
          setBtnColor('#ff69b4');
          setBtnBorderRadius('10px');
          setBtnExtraStyle({ fontFamily: '"Comic Sans MS", cursive', fontSize: 18 });
          setBtnText('Compose!!!');
        }
        break;
      }
      case 12: { // Stakeholder Feedback
        setBtnPos(randomPos(area.w, area.h));
        setBtnScale(0.85);
        // Moving button - slower, doesn't shrink as much
        moveIntervalRef.current = setInterval(() => {
          if (phaseRef.current !== 'playing') return;
          const a = gameAreaRef.current?.getBoundingClientRect();
          if (!a) return;
          setBtnPos(randomPos(a.width, a.height));
          setBtnScale(s => Math.max(0.65, s - 0.03));
        }, 1200);
        // Slack messages sliding in
        SLACK_MESSAGES.forEach((msg, i) => {
          const tid = setTimeout(() => {
            setSlacks(prev => [...prev, { text: msg, id: i }]);
          }, i * 1200);
          slackTimeoutRef.current.push(tid);
        });
        break;
      }
      case 13: { // The Outage
        setOutagePhase('dark');
        setBtnVisible(false);
        const elements = ['sidebar', 'topbar', 'content'];
        const t1 = setTimeout(() => {
          setOutagePhase('loading');
          elements.forEach((el, i) => {
            const t = setTimeout(() => {
              setOutageElements(prev => [...prev, el]);
            }, i * 400);
            outageTimeoutRef.current.push(t);
          });
          // Button loads last
          const tBtn = setTimeout(() => {
            setBtnVisible(true);
            setBtnPos(randomPos(area.w, area.h));
            setOutagePhase('ready');
          }, elements.length * 400 + 300);
          outageTimeoutRef.current.push(tBtn);
        }, 1500);
        outageTimeoutRef.current.push(t1);
        break;
      }
      default: break;
    }
  }, []);

  // ─── Setup Round ───
  const setupRound = useCallback((roundNum) => {
    resetRoundState();
    const area = getAreaSize();

    if (roundNum <= 14) {
      const info = ROUND_INFO[roundNum];
      setRoundName(info.name);
      setInstruction(info.instruction);
      setSidebarMode(roundNum >= 7 ? 'funny' : 'normal');
    }

    // Round 14: Exit Interview - set sidebar to HELP
    if (roundNum === 14) {
      setSidebarMode('help');
    }

    if (roundNum <= 14) {
      if (roundNum === 1) {
        setBtnInSidebar(true);
      } else if (roundNum === 14) {
        // Exit Interview: everything at once
        setBtnPos(randomPos(area.w, area.h));
        setBtnScale(0.5);
        setFleeMode(true);
        setWobble(true);
        // Moving + color/text changing
        moveIntervalRef.current = setInterval(() => {
          if (phaseRef.current !== 'playing') return;
          const a = gameAreaRef.current?.getBoundingClientRect();
          if (!a) return;
          setBtnPos(randomPos(a.width, a.height));
          setBtnText(pick([...IDENTITY_TEXTS, "You can't fire me, I quit"]));
          setBtnColor(pick(IDENTITY_COLORS));
          setBtnScale(rand(0.4, 0.7));
        }, 600);
        // Show quit dialog
        const t1 = setTimeout(() => setModalType('quit'), 300);
        outageTimeoutRef.current.push(t1);
        // Slack messages
        SLACK_MESSAGES.forEach((msg, i) => {
          const tid = setTimeout(() => {
            setSlacks(prev => [...prev, { text: msg, id: i }]);
          }, 800 + i * 600);
          slackTimeoutRef.current.push(tid);
        });
      } else {
        applyMechanic(roundNum, area);
      }
    } else {
      // Overtime: combine two mechanics
      const pool = [2, 3, 4, 5, 8, 10, 12];
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      const types = [shuffled[0], shuffled[1]];
      setOvertimeTypes(types);
      setRoundName('Overtime');
      const r1info = ROUND_INFO[types[0]];
      const r2info = ROUND_INFO[types[1]];
      setInstruction(`Ok it's doing the ${r1info?.name || 'chaos'} thing AND the ${r2info?.name || 'other thing'} at the same time. I don't get paid enough for this. Just handle it.`);
      setSidebarMode('funny');
      types.forEach(t => applyMechanic(t, area));
    }

    setPhase('playing');
    playSound('ding');
    startTimer(getTimerSeconds(roundNum));
  }, [resetRoundState, getAreaSize, applyMechanic, startTimer, playSound]);

  // ─── Round Success ───
  const handleRoundSuccess = useCallback(() => {
    clearTimerLoop();
    if (glitchRef.current) { clearInterval(glitchRef.current); glitchRef.current = null; }
    if (moveIntervalRef.current) { clearInterval(moveIntervalRef.current); moveIntervalRef.current = null; }
    if (scopeAngleRef.current) { cancelAnimationFrame(scopeAngleRef.current); scopeAngleRef.current = null; }
    outageTimeoutRef.current.forEach(clearTimeout);
    slackTimeoutRef.current.forEach(clearTimeout);
    playSound('pop');
    const nextRound = round + 1;
    setPhase('between');
    setQuipText(pick(QUIPS));
    playSound('knock');

    // Animate button back to its "home" in the sidebar
    setBtnInSidebar(false);
    setBtnVisible(true);
    setBtnOpacity(1);
    setBtnScale(1);
    setBtnText('Compose');
    setBtnColor('#1a73e8');
    setBtnBorderRadius('20px');
    setBtnExtraStyle({});
    setBtnTransition('all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)');
    setThemeMode('normal');
    setFakes([]);
    setSlacks([]);
    setScopeItems([]);
    setModalType(null);
    // Return to sidebar position
    setBtnInSidebar(true);

    setTimeout(() => {
      setRound(nextRound);
      setupRound(nextRound);
    }, 1500);
  }, [round, clearTimerLoop, playSound, setupRound]);

  // ─── Compose Button Click ───
  const handleComposeClick = useCallback((e) => {
    e.stopPropagation();
    if (phase !== 'playing') return;

    // If standup modal is showing, ignore button click
    if (modalType === 'standup') return;
    // If quit dialog is showing, ignore button click
    if (modalType === 'quit') return;

    handleRoundSuccess();
  }, [phase, modalType, handleRoundSuccess]);

  // ─── Fake Button Click ───
  const handleFakeClick = useCallback((e) => {
    e.stopPropagation();
    playSound('bonk');
    applyTimePenalty(2);
  }, [playSound, applyTimePenalty]);

  // ─── Close Modal ───
  const handleCloseModal = useCallback(() => {
    if (modalType === 'standup') {
      playSound('whoosh');
      setModalType(null);
    } else if (modalType === 'quit') {
      playSound('whoosh');
      setModalType(null);
    }
  }, [modalType, playSound]);

  // ─── Mouse Move (for flee mechanic) ───
  const handleMouseMove = useCallback((e) => {
    if (!gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    mouseRef.current = { x: mx, y: my };

    if (fleeModeRef.current && phaseRef.current === 'playing') {
      const bp = btnPosRef.current;
      const bx = bp.x + 70;
      const by = bp.y + 24;
      const dx = bx - mx;
      const dy = by - my;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 100) {
        const angle = Math.atan2(dy, dx);
        const force = (100 - dist) / 100;
        let nx = bp.x + Math.cos(angle) * force * 45;
        let ny = bp.y + Math.sin(angle) * force * 45;
        nx = Math.max(5, Math.min(rect.width - 150, nx));
        ny = Math.max(5, Math.min(rect.height - 55, ny));
        setBtnPos({ x: nx, y: ny });
      }
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!gameAreaRef.current || !e.touches[0]) return;
    const touch = e.touches[0];
    const fakeEvent = { clientX: touch.clientX, clientY: touch.clientY };
    handleMouseMove(fakeEvent);
  }, [handleMouseMove]);

  // ─── Start Game ───
  const startGame = useCallback(async () => {
    await initSounds();
    setRound(1);
    setupRound(1);
  }, [initSounds, setupRound]);

  // ─── Restart ───
  const restartGame = useCallback(() => {
    resetRoundState();
    clearTimerLoop();
    setPhase('inbox');
    setRound(0);
    setTimerFrac(1);
    setSidebarMode('normal');
    setCopied(false);
  }, [resetRoundState, clearTimerLoop]);

  const navigateToReviews = useCallback(() => {
    setSidebarMode('normal');
    setPhase('reviews');
  }, []);

  // ─── Share Score ───
  const shareScore = useCallback(() => {
    const best = runHistory.length > 0 ? Math.max(...runHistory.map(r => r.roundsCompleted)) : round - 1;
    const pbText = best > round - 1 ? ` (my record is ${best})` : '';
    const text = `I survived ${round - 1} rounds as a ${getTitle(round - 1)} at ComposeCorp${pbText}. I am employee #${globalCount}. Can you beat my score?`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }, [round, globalCount, runHistory]);

  // ─── Theme Styles ───
  const themeStyles = {
    normal: { bg: '#ffffff', sidebarBg: '#f6f8fc', text: '#5f6368', topBg: '#ffffff' },
    dark: { bg: '#1e1e2e', sidebarBg: '#181825', text: '#cdd6f4', topBg: '#1e1e2e' },
    brutalist: { bg: '#ffffff', sidebarBg: '#ffffff', text: '#000000', topBg: '#ffffff' },
    comic: { bg: '#fff0f5', sidebarBg: '#ffe4e1', text: '#333', topBg: '#fff0f5' },
  };
  const ts = themeStyles[themeMode] || themeStyles.normal;

  // Outage overlay
  const isOutageDark = outagePhase === 'dark';
  const isOutageLoading = outagePhase === 'loading';

  const timerColor = timerFrac > 0.5 ? '#34a853' : timerFrac > 0.25 ? '#fbbc04' : '#d93025';

  const roundsCompleted = Math.max(0, round - 1);

  // ─── PB Comparison (for gameover phase) ───
  const previousBest = runHistory.length > 1
    ? Math.max(...runHistory.slice(1).map(r => r.roundsCompleted))
    : -1;
  const isNewPB = previousBest >= 0 && roundsCompleted > previousBest;
  const isBelowPB = previousBest >= 0 && roundsCompleted <= previousBest;

  // ─── Sidebar Labels ───
  const getSidebarLabels = () => {
    if (sidebarMode === 'help') return ['HELP', 'HELP', 'HELP', 'HELP', 'HELP'];
    if (sidebarMode === 'funny') return pick(SIDEBAR_FUNNY);
    return SIDEBAR_NORMAL;
  };

  // ─── RENDER ───
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'Google Sans', 'Roboto', 'Segoe UI', sans-serif",
      fontSize: 14,
      color: ts.text,
      backgroundColor: ts.bg,
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* ─── CSS Animations ─── */}
      <style>{`
        @keyframes wobble {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-3deg); }
          75% { transform: rotate(3deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bootLine {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes timerPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>

      {/* ─── Outage Dark Overlay ─── */}
      {isOutageDark && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          backgroundColor: '#000', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color: '#0f0', fontFamily: 'monospace', fontSize: 14,
        }}>
          <div>
            <div>SYSTEM FAILURE DETECTED</div>
            <div style={{ marginTop: 8, opacity: 0.7 }}>Attempting recovery...</div>
          </div>
        </div>
      )}

      {isOutageLoading && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          backgroundColor: '#111', color: '#0f0',
          fontFamily: 'monospace', fontSize: 13, padding: 24,
        }}>
          {outageElements.map((el, i) => (
            <div key={el} style={{ animation: 'bootLine 0.3s ease', marginBottom: 4 }}>
              [{'>'.repeat(i + 1)}] Loading {el}... OK
            </div>
          ))}
          {!outageElements.includes('button') && outageElements.length >= 3 && (
            <div style={{ opacity: 0.5, marginTop: 4 }}>Loading compose button...</div>
          )}
        </div>
      )}

      {/* ─── Top Bar ─── */}
      <div style={{
        display: 'flex', alignItems: 'center', height: 64,
        padding: '0 16px', borderBottom: '1px solid #e0e0e0',
        backgroundColor: ts.topBg,
        ...(themeMode === 'brutalist' ? { borderBottom: '3px solid #000' } : {}),
        ...(themeMode === 'comic' ? { fontFamily: '"Comic Sans MS", cursive' } : {}),
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 4,
            background: 'linear-gradient(135deg, #4285f4, #ea4335, #fbbc04, #34a853)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 16,
          }}>C</div>
          <span style={{ fontSize: 20, fontWeight: 500, color: ts.text === '#5f6368' ? '#202124' : ts.text }}>
            ComposeCorp Mail
          </span>
        </div>

        {/* Search bar */}
        <div style={{
          flex: 1, maxWidth: 720, margin: '0 auto',
          padding: '10px 16px', borderRadius: 8,
          backgroundColor: themeMode === 'dark' ? '#313244' : '#f1f3f4',
          color: themeMode === 'dark' ? '#6c7086' : '#5f6368',
          fontSize: 14,
          ...(themeMode === 'brutalist' ? { border: '2px solid #000', borderRadius: 0 } : {}),
        }}>
          Search for meaning
        </div>

        {/* Mute + Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 16 }}>
          {phase !== 'playing' && phase !== 'between' && (
            <div
              onClick={navigateToReviews}
              style={{
                backgroundColor: '#f1f3f4',
                color: '#5f6368',
                fontSize: 12,
                padding: '4px 12px',
                borderRadius: 12,
                cursor: 'pointer',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                transition: 'background-color 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e8eaed'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f1f3f4'}
            >
              Best: {runHistory.length > 0 ? Math.max(...runHistory.map(r => r.roundsCompleted)) : 0}
            </div>
          )}
          <button
            onClick={() => setMuted(m => !m)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 18, padding: 8, borderRadius: '50%', color: ts.text,
            }}
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            backgroundColor: '#1a73e8', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 500,
          }}>B</div>
        </div>
      </div>

      {/* ─── Timer Bar ─── */}
      {phase === 'playing' && (
        <div style={{
          height: 3, width: '100%',
          backgroundColor: themeMode === 'dark' ? '#313244' : '#e0e0e0',
        }}>
          <div style={{
            height: '100%',
            width: `${timerFrac * 100}%`,
            backgroundColor: timerColor,
            transition: 'background-color 0.3s',
            ...(timerFrac < 0.25 ? { animation: 'timerPulse 0.5s infinite' } : {}),
          }} />
        </div>
      )}

      {/* ─── Body: Sidebar + Main ─── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ─── Sidebar ─── */}
        <div style={{
          width: 256, padding: '8px 12px',
          backgroundColor: ts.sidebarBg,
          borderRight: themeMode === 'brutalist' ? '3px solid #000' : 'none',
          display: 'flex', flexDirection: 'column', gap: 2,
          ...(themeMode === 'comic' ? { fontFamily: '"Comic Sans MS", cursive' } : {}),
        }}>
          {/* Compose button in sidebar (during inbox/email phase or round 1) */}
          {(phase === 'inbox' || phase === 'email' || phase === 'reviews' || btnInSidebar) && (
            <button
              onClick={btnInSidebar ? handleComposeClick : undefined}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '14px 24px', borderRadius: 20,
                backgroundColor: '#1a73e8', color: '#fff',
                border: 'none', cursor: 'pointer', fontSize: 14,
                fontWeight: 500, marginBottom: 16, marginTop: 8,
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                fontFamily: 'inherit',
              }}>
              <span style={{ fontSize: 20, lineHeight: 1 }}>+</span>
              Compose
            </button>
          )}

          {/* Nav labels */}
          {getSidebarLabels().map((label, i) => (
            <div key={i} style={{
              padding: '6px 24px', borderRadius: 20,
              fontSize: 13, cursor: 'pointer',
              color: ts.text,
              ...(i === 0 && sidebarMode === 'normal' ? {
                backgroundColor: themeMode === 'dark' ? '#45475a' : '#d3e3fd',
                fontWeight: 600,
                color: themeMode === 'dark' ? '#cdd6f4' : '#001d35',
              } : {}),
              ...(themeMode === 'comic' ? { fontFamily: '"Comic Sans MS", cursive' } : {}),
            }}>
              {label}
            </div>
          ))}

          {/* Reviews sidebar link */}
          {phase !== 'playing' && phase !== 'between' && (
            <>
              <div style={{
                borderTop: '1px solid #dadce0',
                margin: '8px 12px',
              }} />
              <div
                onClick={navigateToReviews}
                style={{
                  padding: '6px 24px',
                  borderRadius: 20,
                  fontSize: 13,
                  cursor: 'pointer',
                  color: '#5f6368',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'background-color 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e8eaed'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <span style={{ color: '#fbbc04', fontSize: 14 }}>&#9733;</span>
                Reviews
              </div>
            </>
          )}
        </div>

        {/* ─── Main Content Area ─── */}
        <div
          ref={gameAreaRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          style={{
            flex: 1, position: 'relative', overflow: 'hidden',
            backgroundColor: ts.bg,
            ...(themeMode === 'comic' ? { fontFamily: '"Comic Sans MS", cursive' } : {}),
          }}
        >
          {/* ─── INBOX PHASE ─── */}
          {phase === 'inbox' && (
            <div style={{ padding: '0' }}>
              {/* Tabs */}
              <div style={{
                display: 'flex', borderBottom: '1px solid #e0e0e0',
              }}>
                {['Primary', 'Promotions', 'Social'].map((tab, i) => (
                  <div key={tab} style={{
                    padding: '12px 20px', fontSize: 13, fontWeight: i === 0 ? 600 : 400,
                    color: i === 0 ? '#1a73e8' : '#5f6368',
                    borderBottom: i === 0 ? '3px solid #1a73e8' : 'none',
                    cursor: 'pointer',
                  }}>
                    {tab}
                  </div>
                ))}
              </div>

              {/* Email row */}
              <div
                onClick={() => setPhase('email')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '12px 24px', cursor: 'pointer',
                  backgroundColor: '#fff', fontWeight: 700,
                  borderBottom: '1px solid #f0f0f0',
                  transition: 'background-color 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f2f6fc'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  backgroundColor: '#ea4335', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 500, flexShrink: 0,
                }}>M</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                    <span style={{ fontSize: 14 }}>your-manager@composecorp.io</span>
                    <span style={{ fontSize: 12, color: '#5f6368', fontWeight: 400, marginLeft: 'auto', flexShrink: 0 }}>Just now</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>Welcome to the Button Team!</div>
                  <div style={{ fontSize: 13, color: '#5f6368', fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Hi there, Welcome aboard! You're our 7th Button Manager this quarter...
                  </div>
                </div>
              </div>

              {/* Performance Review email row */}
              <div
                onClick={() => setPhase('reviews')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '12px 24px', cursor: 'pointer',
                  backgroundColor: '#fff', fontWeight: hasPlayed ? 700 : 400,
                  borderBottom: '1px solid #f0f0f0',
                  transition: 'background-color 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f2f6fc'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  backgroundColor: '#fbbc04', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 600, flexShrink: 0,
                }}>PR</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                    <span style={{ fontSize: 14 }}>performance-review@composecorp.io</span>
                    <span style={{ fontSize: 12, color: '#5f6368', fontWeight: 400, marginLeft: 'auto', flexShrink: 0 }}>Recent</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: hasPlayed ? 700 : 400 }}>Your Performance History</div>
                  <div style={{ fontSize: 13, color: '#5f6368', fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    View your complete employment record at ComposeCorp...
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── EMAIL PHASE ─── */}
          {phase === 'email' && (
            <div style={{
              padding: 32, maxWidth: 700, animation: 'fadeIn 0.3s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <button
                  onClick={() => setPhase('inbox')}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 20, color: '#5f6368', padding: 4,
                  }}
                >
                  ←
                </button>
                <h2 style={{ fontSize: 22, fontWeight: 400, color: '#202124', margin: 0 }}>
                  Welcome to the Button Team!
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  backgroundColor: '#ea4335', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 500,
                }}>M</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>your-manager@composecorp.io</div>
                  <div style={{ fontSize: 12, color: '#5f6368' }}>to you@composecorp.io</div>
                </div>
                <div style={{ marginLeft: 'auto', fontSize: 12, color: '#5f6368' }}>Just now</div>
              </div>

              <div style={{
                fontSize: 14, lineHeight: 1.7, color: '#202124',
              }}>
                <p>Hi there,</p>
                <p>
                  Welcome aboard! You're our 7th Button Manager this quarter. The previous six
                  didn't work out (don't ask).
                </p>
                <p>
                  Your only responsibility is the Compose button. Keep it happy. Keep it
                  functional. Keep it where it belongs.
                </p>
                <p>How hard could it be?</p>
                <p>
                  Best,<br />
                  Management
                </p>
                <p style={{ color: '#5f6368', fontSize: 13, marginTop: 24 }}>
                  P.S. - The button has a bit of a personality. Don't take it personally.<br />
                  P.P.S. - HR says we legally have to tell you: the button has bitten before.
                </p>
              </div>

              <button
                onClick={startGame}
                style={{
                  marginTop: 32, padding: '14px 32px',
                  backgroundColor: '#1a73e8', color: '#fff',
                  border: 'none', borderRadius: 8, cursor: 'pointer',
                  fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
                  boxShadow: '0 2px 8px rgba(26,115,232,0.3)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#1557b0'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#1a73e8'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                Start Shift
              </button>
            </div>
          )}

          {/* ─── PLAYING PHASE ─── */}
          {(phase === 'playing' || phase === 'between') && (
            <>
              {/* Round indicator */}
              <div style={{
                position: 'absolute', top: 12, left: 16, zIndex: 10,
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <span style={{
                  fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: 1, color: ts.text, opacity: 0.7,
                }}>
                  Round {round}: {roundName}
                </span>
              </div>

              {/* Instruction - Slack DM from boss */}
              {phase === 'playing' && instruction && (
                <div style={{
                  position: 'absolute', top: 40, left: 16, zIndex: 10,
                  maxWidth: 380, backgroundColor: '#fff',
                  borderRadius: 8, padding: '10px 14px',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
                  borderLeft: '4px solid #611f69',
                  animation: 'slideInLeft 0.35s ease',
                  fontSize: 13, lineHeight: 1.5, color: '#1d1c1d',
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6,
                  }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: 4,
                      backgroundColor: '#e8912d', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                    }}>JK</div>
                    <span style={{ fontWeight: 700, fontSize: 13, color: '#1d1c1d' }}>
                      Janet Kowalski
                    </span>
                    <span style={{ fontSize: 11, color: '#616061' }}>
                      just now
                    </span>
                  </div>
                  <div style={{ color: '#1d1c1d' }}>{instruction}</div>
                </div>
              )}

              {/* Accessibility Score */}
              {(round === 8 || overtimeTypes.includes(8)) && phase === 'playing' && (
                <div style={{
                  position: 'absolute', top: 12, right: 16, zIndex: 10,
                  padding: '6px 16px', borderRadius: 8,
                  backgroundColor: accessScore === 'F' ? '#fecaca' : accessScore === 'AAA' ? '#bbf7d0' : '#fef9c3',
                  color: accessScore === 'F' ? '#991b1b' : '#333',
                  fontWeight: 700, fontSize: 16,
                }}>
                  a11y: {accessScore}
                </div>
              )}

              {/* Deploy Progress Bar */}
              {(round === 10 || overtimeTypes.includes(10)) && phase === 'playing' && (
                <div style={{
                  position: 'absolute', top: 60, left: 16, right: 16, zIndex: 10,
                }}>
                  <div style={{ fontSize: 11, color: ts.text, marginBottom: 4, fontFamily: 'monospace' }}>
                    Deploying to production... {Math.round(deployProgress)}%
                  </div>
                  <div style={{
                    height: 6, borderRadius: 3,
                    backgroundColor: themeMode === 'dark' ? '#313244' : '#e0e0e0',
                  }}>
                    <div style={{
                      height: '100%', borderRadius: 3,
                      backgroundColor: '#fbbc04',
                      width: `${deployProgress}%`,
                      transition: 'width 0.2s',
                    }} />
                  </div>
                </div>
              )}

              {/* Fake Buttons (Round 6) */}
              {fakes.map((fake) => (
                <button
                  key={fake.id}
                  onClick={handleFakeClick}
                  style={{
                    position: 'absolute',
                    left: fake.pos.x,
                    top: fake.pos.y,
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 20px',
                    borderRadius: fake.borderRadius,
                    backgroundColor: fake.color,
                    color: '#fff', border: 'none', cursor: 'pointer',
                    fontSize: 14, fontWeight: 500, fontFamily: 'inherit',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    zIndex: 5,
                    transition: 'all 0.2s',
                  }}
                >
                  <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>
                  {fake.text}
                </button>
              ))}

              {/* Scope Creep Items (Round 9) */}
              {scopeItems.length > 0 && phase === 'playing' && (
                <>
                  {scopeItems.map((item, i) => {
                    const angle = item.angle || 0;
                    const radius = 60 + i * 10;
                    const ix = btnPos.x + 70 + Math.cos(angle) * radius - 20;
                    const iy = btnPos.y + 24 + Math.sin(angle) * radius - 12;
                    return (
                      <div key={i} style={{
                        position: 'absolute', left: ix, top: iy, zIndex: 6,
                        pointerEvents: 'none',
                      }}>
                        {item.type === 'dropdown' && (
                          <div style={{
                            padding: '4px 8px', backgroundColor: '#e8eaed',
                            borderRadius: 4, fontSize: 12, color: '#5f6368',
                          }}>▼</div>
                        )}
                        {item.type === 'badge' && (
                          <div style={{
                            padding: '2px 6px', backgroundColor: '#d93025',
                            borderRadius: 10, fontSize: 10, color: '#fff', fontWeight: 700,
                          }}>99+</div>
                        )}
                        {item.type === 'spinner' && (
                          <div style={{
                            width: 18, height: 18, border: '2px solid #1a73e8',
                            borderTopColor: 'transparent', borderRadius: '50%',
                            animation: 'spin 0.8s linear infinite',
                          }} />
                        )}
                        {item.type === 'tooltip' && (
                          <div style={{
                            padding: '4px 8px', backgroundColor: '#333',
                            color: '#fff', borderRadius: 4, fontSize: 10,
                            whiteSpace: 'nowrap',
                          }}>Click to compose an email</div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {/* Slack Messages (Round 13, 15) */}
              {slacks.map((msg, i) => (
                <div key={msg.id} style={{
                  position: 'absolute',
                  right: 0,
                  top: 80 + i * 80,
                  width: 280,
                  padding: '12px 16px',
                  backgroundColor: '#fff',
                  borderLeft: '4px solid #611f69',
                  boxShadow: '-2px 2px 8px rgba(0,0,0,0.15)',
                  borderRadius: '4px 0 0 4px',
                  zIndex: 15,
                  animation: 'slideInRight 0.4s ease',
                  fontSize: 13,
                }}>
                  <div style={{ fontWeight: 700, fontSize: 11, color: '#611f69', marginBottom: 4 }}>
                    #compose-button-feedback
                  </div>
                  {msg.text}
                </div>
              ))}

              {/* ─── THE COMPOSE BUTTON ─── */}
              {btnVisible && (phase === 'playing' || phase === 'between') && !btnInSidebar && (
                <button
                  onClick={handleComposeClick}
                  style={{
                    position: 'absolute',
                    left: btnPos.x,
                    top: btnPos.y,
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 20px',
                    borderRadius: btnBorderRadius,
                    backgroundColor: btnColor,
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    zIndex: 10,
                    transform: `scale(${btnScale})`,
                    opacity: btnOpacity,
                    transition: btnTransition,
                    ...(wobble ? { animation: 'wobble 0.3s infinite' } : {}),
                    ...btnExtraStyle,
                  }}
                  onMouseEnter={e => {
                    if (!fleeMode) {
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.25)';
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.2)';
                  }}
                >
                  {!(btnExtraStyle.width) && <span style={{ fontSize: 18, lineHeight: 1 }}>+</span>}
                  {btnText}
                </button>
              )}

              {/* ─── Modals ─── */}
              {/* Standup Modal */}
              {modalType === 'standup' && (
                <div style={{
                  position: 'absolute', inset: 0, zIndex: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: 'rgba(0,0,0,0.4)',
                  animation: 'fadeIn 0.3s ease',
                }}>
                  <div style={{
                    width: '60%', maxWidth: 500, backgroundColor: '#fff',
                    borderRadius: 12, padding: 32, position: 'relative',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                  }}>
                    <button
                      onClick={handleCloseModal}
                      style={{
                        position: 'absolute', top: 12, right: 16,
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: 22, color: '#5f6368', lineHeight: 1,
                      }}
                    >x</button>
                    <div style={{ fontSize: 13, color: '#1a73e8', fontWeight: 600, marginBottom: 4 }}>
                      DAILY SYNC
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 600, color: '#202124', margin: '0 0 20px' }}>
                      Daily Compose Button Sync
                    </h3>
                    <div style={{ fontSize: 14, color: '#5f6368', lineHeight: 1.8 }}>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontWeight: 600, color: '#202124', marginBottom: 4 }}>
                          What did the button do yesterday?
                        </div>
                        <div style={{
                          padding: '8px 12px', backgroundColor: '#f6f8fc',
                          borderRadius: 6, color: '#5f6368', fontStyle: 'italic',
                        }}>
                          The button existed. That's about it.
                        </div>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontWeight: 600, color: '#202124', marginBottom: 4 }}>
                          What will the button do today?
                        </div>
                        <div style={{
                          padding: '8px 12px', backgroundColor: '#f6f8fc',
                          borderRadius: 6, color: '#5f6368', fontStyle: 'italic',
                        }}>
                          Unclear. The button has not committed to a plan.
                        </div>
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#202124', marginBottom: 4 }}>
                          Any blockers?
                        </div>
                        <div style={{
                          padding: '8px 12px', backgroundColor: '#f6f8fc',
                          borderRadius: 6, color: '#5f6368', fontStyle: 'italic',
                        }}>
                          The button IS the blocker.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}



              {/* Quit Dialog (Round 15) */}
              {modalType === 'quit' && (
                <div style={{
                  position: 'absolute', inset: 0, zIndex: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  animation: 'fadeIn 0.3s ease',
                }}>
                  <div style={{
                    width: 380, backgroundColor: '#fff',
                    borderRadius: 12, padding: 28,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                    textAlign: 'center',
                  }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600, color: '#202124', margin: '0 0 12px' }}>
                      Are you sure you want to quit?
                    </h3>
                    <p style={{ fontSize: 13, color: '#5f6368', marginBottom: 20 }}>
                      The button will remember this.
                    </p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                      <button
                        onClick={handleCloseModal}
                        style={{
                          padding: '8px 24px', backgroundColor: '#1a73e8',
                          color: '#fff', border: 'none', borderRadius: 6,
                          cursor: 'pointer', fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                        }}
                      >
                        No, I'll stay
                      </button>
                      <button
                        onClick={handleCloseModal}
                        style={{
                          padding: '8px 24px', backgroundColor: '#f1f3f4',
                          color: '#5f6368', border: 'none', borderRadius: 6,
                          cursor: 'pointer', fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
                        }}
                      >
                        Also no
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ─── GAME OVER PHASE ─── */}
          {phase === 'gameover' && (
            <div style={{
              padding: 32, maxWidth: 700,
              animation: 'fadeIn 0.5s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  backgroundColor: '#d93025', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 500,
                }}>HR</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>hr@composecorp.io</div>
                  <div style={{ fontSize: 12, color: '#5f6368' }}>to you@composecorp.io</div>
                </div>
              </div>

              <h2 style={{ fontSize: 22, fontWeight: 400, color: '#202124', margin: '0 0 24px' }}>
                RE: Your Position on the Button Team
              </h2>

              <div style={{ fontSize: 14, lineHeight: 1.8, color: '#202124' }}>
                <p>Hi,</p>
                <p>
                  We regret to inform you that your tenure as Button Manager has come to an end.
                </p>
                <p>
                  You survived <strong>{roundsCompleted} round{roundsCompleted !== 1 ? 's' : ''}</strong>, earning the title of{' '}
                  <strong style={{ color: '#1a73e8' }}>{getTitle(roundsCompleted)}</strong>.
                </p>
                <p>
                  You are employee <strong>#{globalCount}</strong> to hold this position.
                </p>
                {isNewPB && (
                  <p style={{
                    borderLeft: '3px solid #fbbc04',
                    paddingLeft: 12,
                    backgroundColor: '#fef7e0',
                    padding: '8px 12px',
                    borderRadius: '0 4px 4px 0',
                    margin: '16px 0',
                  }}>
                    Despite your termination, we note this is your best performance to date. Congratulations, we suppose.
                  </p>
                )}
                {isBelowPB && (
                  <p style={{
                    color: '#5f6368',
                    fontStyle: 'italic',
                    margin: '16px 0',
                  }}>
                    Your personal best is {previousBest} round{previousBest !== 1 ? 's' : ''}. This was... not that.
                  </p>
                )}
                <p>We wish you the best in your future non-button endeavors.</p>
                <p style={{ color: '#5f6368' }}>- ComposeCorp HR</p>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
                <button
                  onClick={restartGame}
                  style={{
                    padding: '12px 28px', backgroundColor: '#1a73e8',
                    color: '#fff', border: 'none', borderRadius: 8,
                    cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
                    boxShadow: '0 2px 8px rgba(26,115,232,0.3)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#1557b0'; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#1a73e8'; }}
                >
                  Try Again
                </button>
                <button
                  onClick={shareScore}
                  style={{
                    padding: '12px 28px', backgroundColor: copied ? '#34a853' : '#f1f3f4',
                    color: copied ? '#fff' : '#5f6368',
                    border: 'none', borderRadius: 8,
                    cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: 'inherit',
                    transition: 'all 0.2s',
                  }}
                >
                  {copied ? 'Copied!' : 'Share Score'}
                </button>
                <button
                  onClick={navigateToReviews}
                  style={{
                    padding: '12px 28px',
                    backgroundColor: '#f1f3f4',
                    color: '#5f6368',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e8eaed'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                >
                  View Record
                </button>
              </div>
            </div>
          )}

          {/* ─── REVIEWS PHASE ─── */}
          {phase === 'reviews' && (() => {
            const bestRun = runHistory.length > 0
              ? runHistory.reduce((best, r) => r.roundsCompleted > best.roundsCompleted ? r : best, runHistory[0])
              : null;

            const getQuipKey = (score) => {
              if (score <= 3) return 'low';
              if (score <= 8) return 'mid';
              if (score <= 13) return 'high';
              return 'max';
            };

            return (
              <div style={{
                padding: 32, maxWidth: 700, animation: 'fadeIn 0.3s ease',
              }}>
                {/* Back button + subject line */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                  <button
                    onClick={() => setPhase('inbox')}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 20, color: '#5f6368', padding: 4,
                    }}
                  >
                    &#8592;
                  </button>
                  <h2 style={{ fontSize: 22, fontWeight: 400, color: '#202124', margin: 0 }}>
                    Your Performance Record
                  </h2>
                </div>

                {/* From line */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    backgroundColor: '#fbbc04', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 600,
                  }}>PR</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>performance-review@composecorp.io</div>
                    <div style={{ fontSize: 12, color: '#5f6368' }}>to you@composecorp.io</div>
                  </div>
                  <div style={{ marginLeft: 'auto', fontSize: 12, color: '#5f6368' }}>Ongoing</div>
                </div>

                {/* Personal Best card */}
                <div style={{
                  border: '1px solid #fbbc04',
                  borderRadius: 8,
                  padding: 20,
                  marginBottom: 28,
                  backgroundColor: '#fffdf5',
                }}>
                  {bestRun ? (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <span style={{ color: '#fbbc04', fontSize: 20 }}>&#9733;</span>
                        <span style={{ fontSize: 16, fontWeight: 600, color: '#202124' }}>
                          Personal Best
                        </span>
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 700, color: '#202124', marginBottom: 4 }}>
                        {bestRun.roundsCompleted} round{bestRun.roundsCompleted !== 1 ? 's' : ''}
                      </div>
                      <div style={{ fontSize: 14, color: '#1a73e8', fontWeight: 500, marginBottom: 12 }}>
                        {bestRun.title}
                      </div>
                      <div style={{ fontSize: 13, color: '#5f6368', fontStyle: 'italic', lineHeight: 1.5 }}>
                        {pick(REVIEW_QUIPS[getQuipKey(bestRun.roundsCompleted)])}
                      </div>
                    </>
                  ) : (
                    <div style={{ fontSize: 14, color: '#5f6368', textAlign: 'center', padding: 12 }}>
                      No performance data yet. Complete a shift to begin your record.
                    </div>
                  )}
                </div>

                {/* History table */}
                {runHistory.length > 0 && (
                  <div style={{ marginBottom: 28 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#202124', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Employment History
                    </div>
                    <div style={{
                      border: '1px solid #e0e0e0',
                      borderRadius: 8,
                      overflow: 'hidden',
                    }}>
                      {/* Table header */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '32px 60px 1fr 100px 80px',
                        padding: '10px 16px',
                        backgroundColor: '#f6f8fc',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#5f6368',
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        borderBottom: '1px solid #e0e0e0',
                      }}>
                        <div></div>
                        <div>Rounds</div>
                        <div>Title</div>
                        <div>Employee #</div>
                        <div>Date</div>
                      </div>
                      {/* Table rows */}
                      {runHistory.map((run, i) => (
                        <div key={run.id} style={{
                          display: 'grid',
                          gridTemplateColumns: '32px 60px 1fr 100px 80px',
                          padding: '10px 16px',
                          backgroundColor: i % 2 === 0 ? '#fff' : '#f6f8fc',
                          fontSize: 13,
                          color: '#202124',
                          alignItems: 'center',
                          borderBottom: i < runHistory.length - 1 ? '1px solid #f0f0f0' : 'none',
                        }}>
                          <div style={{ color: '#fbbc04', fontSize: 16 }}>
                            {bestRun && run.id === bestRun.id ? '\u2605' : ''}
                          </div>
                          <div style={{ fontWeight: 600 }}>{run.roundsCompleted}</div>
                          <div style={{ color: '#5f6368' }}>{run.title}</div>
                          <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#5f6368' }}>#{run.employeeNumber}</div>
                          <div style={{ fontSize: 12, color: '#9aa0a6' }}>{timeAgo(run.timestamp)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 12 }}>
                  <button
                    onClick={restartGame}
                    style={{
                      padding: '12px 28px', backgroundColor: '#1a73e8',
                      color: '#fff', border: 'none', borderRadius: 8,
                      cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
                      boxShadow: '0 2px 8px rgba(26,115,232,0.3)',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#1557b0'; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#1a73e8'; }}
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => {
                      try {
                        localStorage.setItem(HISTORY_KEY, JSON.stringify(DUMMY_RUN_HISTORY));
                      } catch (e) { /* ignore */ }
                      setRunHistory(DUMMY_RUN_HISTORY);
                    }}
                    style={{
                      padding: '12px 28px', backgroundColor: '#f1f3f4',
                      color: '#5f6368', border: 'none', borderRadius: 8,
                      cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: 'inherit',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e8eaed'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                  >
                    Clear History
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* ─── Toast Notification (Between Rounds) ─── */}
      {phase === 'between' && quipText && (
        <div style={{
          position: 'fixed', bottom: 24, left: 24, zIndex: 50,
          maxWidth: 380, padding: '12px 20px',
          backgroundColor: '#323232', color: '#fff',
          borderRadius: 8, fontSize: 13, lineHeight: 1.4,
          boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
          animation: 'slideInUp 0.3s ease',
        }}>
          {quipText}
        </div>
      )}

      {/* ─── Footer ─── */}
      <div style={{
        padding: '6px 16px', fontSize: 11, color: '#9aa0a6',
        textAlign: 'center', borderTop: '1px solid #e0e0e0',
        backgroundColor: ts.sidebarBg,
      }}>
        ComposeCorp - {globalCount} employees and counting
      </div>
    </div>
  );
}
