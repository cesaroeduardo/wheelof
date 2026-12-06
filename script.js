const SPIN_DURATION = 10000;
const DRAG_CLICK_THRESHOLD = 0.05;
const DRAG_MIN_VELOCITY = 0.0004;
const DRAG_ROTATION_GAIN = 1.12;
const DRAG_VELOCITY_BOOST = 1.4;
const DRAG_FRICTION = 0.0025;
const DRAG_STOP_VELOCITY = 0.00006;
const DRAG_VELOCITY_SAMPLE_WINDOW = 120;
const DEFAULT_SEGMENT_COLOR = { r: 72, g: 58, b: 42 };
const POINTER_ANGLE = 0;
const BLOOD_DELAY = 30;
const BLOOD_RANDOM_RANGE = 30;
const BLOOD_VERTICAL_OFFSET = -20;
const GUNSHOT_DELAY = 850;
const SHAKE_DURATION = 200;
const TICK_POOL_SIZE = 6;
const ELIMINATION_MODE_ENABLED = true;
const PLACEHOLDER_ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='8' fill='%23161a22'/%3E%3Cpath d='M20 44 L32 18 L44 44 Z' fill='%23c69c4a'/%3E%3C/svg%3E";
const SACANAGEM_IMAGE = "images/sacanagem-dog.png";

const STAGE = {
  CHARACTER: "character",
  ASCENDANCY: "ascendancy",
  WEAPON_CLASS: "weapon_class",
  UNIQUE: "unique",
};

const ROUTE = {
  CHARACTER: "character",
  WEAPON: "weapon",
  FULL: "full",
};

const LEGACY_ROUTE_ALIASES = {
  unique: ROUTE.WEAPON,
  weapon_class: ROUTE.WEAPON,
  ascendancy: ROUTE.CHARACTER,
};

const ROUTE_PARAM_ALIASES = {
  full: ROUTE.FULL,
  character: ROUTE.CHARACTER,
  class: ROUTE.CHARACTER,
  character_class: ROUTE.CHARACTER,
  ascendancy: ROUTE.CHARACTER,
  ascensions: ROUTE.CHARACTER,
  ascension: ROUTE.CHARACTER,
  weapon: ROUTE.WEAPON,
  weaponclass: ROUTE.WEAPON,
  weapon_class: ROUTE.WEAPON,
  weapons: ROUTE.WEAPON,
  unique: ROUTE.WEAPON,
};

const STAGE_PARAM_ALIASES = {
  character: STAGE.CHARACTER,
  class: STAGE.CHARACTER,
  character_class: STAGE.CHARACTER,
  ascendancy: STAGE.ASCENDANCY,
  weapon_class: STAGE.WEAPON_CLASS,
  weaponclass: STAGE.WEAPON_CLASS,
  weapon: STAGE.WEAPON_CLASS,
  unique: STAGE.UNIQUE,
};

function normalizeUrlParam(value) {
  return value.trim().toLowerCase().replace(/-/g, "_");
}

function resolveRouteParam(value) {
  const normalized = normalizeUrlParam(value);
  return ROUTE_PARAM_ALIASES[normalized] || normalized;
}

function resolveStageParam(value) {
  const normalized = normalizeUrlParam(value);
  return STAGE_PARAM_ALIASES[normalized] || normalized;
}

function findBaseClassByIdOrName(value) {
  if (!value || !characterData?.baseClasses?.length) {
    return null;
  }

  const normalized = normalizeUrlParam(value);
  return (
    characterData.baseClasses.find(
      (baseClass) =>
        normalizeUrlParam(baseClass.id) === normalized ||
        normalizeUrlParam(baseClass.name) === normalized
    ) || null
  );
}

function findWeaponClassByIdOrName(value) {
  if (!value || !dataset?.weaponClasses?.length) {
    return null;
  }

  const normalized = normalizeUrlParam(value);
  return (
    dataset.weaponClasses.find(
      (weaponClass) =>
        normalizeUrlParam(weaponClass.id) === normalized ||
        normalizeUrlParam(weaponClass.name) === normalized
    ) || null
  );
}

function inferStageFromSelectionParams(route, baseClass, weaponClass) {
  if (weaponClass && (route === ROUTE.WEAPON || route === ROUTE.FULL)) {
    return STAGE.UNIQUE;
  }

  if (baseClass && (route === ROUTE.CHARACTER || route === ROUTE.FULL)) {
    return STAGE.ASCENDANCY;
  }

  return null;
}

function isAllAscendanciesFlow() {
  return routeMode === ROUTE.CHARACTER;
}

function getStartStageForRoute(route) {
  if (route === ROUTE.CHARACTER) {
    return STAGE.ASCENDANCY;
  }

  return {
    [ROUTE.FULL]: STAGE.CHARACTER,
    [ROUTE.WEAPON]: STAGE.WEAPON_CLASS,
  }[route];
}

function isAllAscendanciesStageLabel(stage) {
  return stage === STAGE.ASCENDANCY && !selectedBaseClass && isAllAscendanciesFlow();
}

function resolveEffectiveStage(route, stage, baseClass, weaponClass) {
  if (stage && isStageValidForRoute(route, stage)) {
    return stage;
  }

  const inferredStage = inferStageFromSelectionParams(route, baseClass, weaponClass);
  if (inferredStage && isStageValidForRoute(route, inferredStage)) {
    return inferredStage;
  }

  return getStartStageForRoute(route);
}

function getUrlStageConfig() {
  const params = new URLSearchParams(window.location.search);

  if (!params.toString()) {
    return null;
  }

  const routeParam = params.get("route") || params.get("etapa");
  const stageParam = params.get("stage");
  const baseClass = params.get("class");
  const weaponClass = params.get("weapon");
  const normalizedRoute = routeParam ? normalizeRoute(resolveRouteParam(routeParam)) : null;

  if (normalizedRoute) {
    const resolvedStage = stageParam ? resolveStageParam(stageParam) : null;

    return {
      route: normalizedRoute,
      stage: resolvedStage,
      legacy: null,
      baseClass,
      weaponClass,
    };
  }

  const legacyParam = stageParam || routeParam || params.get("route") || params.get("etapa");
  if (!legacyParam) {
    return null;
  }

  return {
    route: null,
    stage: null,
    legacy: resolveStageParam(legacyParam),
    baseClass,
    weaponClass,
  };
}

function normalizeRoute(value) {
  if (!value) {
    return null;
  }

  if (Object.values(ROUTE).includes(value)) {
    return value;
  }

  return LEGACY_ROUTE_ALIASES[value] || null;
}

function isStageValue(value) {
  return Object.values(STAGE).includes(value);
}

function isStageValidForRoute(route, stage) {
  if (route === ROUTE.CHARACTER) {
    return stage === STAGE.CHARACTER || stage === STAGE.ASCENDANCY;
  }

  if (route === ROUTE.WEAPON) {
    return stage === STAGE.WEAPON_CLASS || stage === STAGE.UNIQUE;
  }

  if (route === ROUTE.FULL) {
    return isStageValue(stage);
  }

  return false;
}

function getPlayModeFromUrlParams(params = new URLSearchParams(window.location.search)) {
  const playParam = normalizeUrlParam(params.get("play") || params.get("playmode") || "");
  const legacyMulti = params.get("multi");
  let players = params.getAll("player");

  if (players.length === 0 && params.get("players")) {
    players = params.get("players").split("|");
  }

  const isMulti =
    playParam === "multi" ||
    playParam === "multiple" ||
    legacyMulti === "1" ||
    legacyMulti === "true";

  return {
    isMulti,
    players: parseParticipantNames(players.join("\n")),
  };
}

function applyPlayModeFromUrlParams(params = new URLSearchParams(window.location.search)) {
  const { isMulti, players } = getPlayModeFromUrlParams(params);

  if (isMulti) {
    setPlayMode(PLAY_MODE.MULTI);

    if (multiParticipantsInput && players.length > 0) {
      multiParticipantsInput.value = players.join("\n");
    }
  } else {
    setPlayMode(PLAY_MODE.SINGLE);
  }

  return { isMulti, players };
}

function appendMultiPlayParams(params) {
  if (!isMultiPlayModeSelected()) {
    return;
  }

  params.set("play", "multi");

  const names = isMultiWheelMode
    ? miniWheelParticipants.map((participant) => participant.name)
    : getMultiParticipantNames();

  names.slice(0, MAX_MULTI_PARTICIPANTS).forEach((name) => {
    params.append("player", name);
  });
}

function buildAppUrlSearchParams() {
  const params = new URLSearchParams();

  if (!routeMode) {
    appendMultiPlayParams(params);
    return params;
  }

  params.set("route", routeMode);
  params.set("stage", currentStage);

  if (currentStage === STAGE.ASCENDANCY && selectedBaseClass?.id) {
    params.set("class", selectedBaseClass.id);
  }

  if (currentStage === STAGE.UNIQUE && selectedWeaponClass?.id) {
    params.set("weapon", selectedWeaponClass.id);
  }

  appendMultiPlayParams(params);

  return params;
}

function syncAppUrl(options = {}) {
  if (!window.history) {
    return;
  }

  const replace = options.replace ?? isHydratingFromUrl;
  const params = buildAppUrlSearchParams();
  const search = params.toString();
  const nextUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
  const currentUrl = `${window.location.pathname}${window.location.search}`;

  if (nextUrl === currentUrl) {
    return;
  }

  if (replace) {
    history.replaceState({ app: true }, "", nextUrl);
  } else {
    history.pushState({ app: true }, "", nextUrl);
  }
}

async function hydrateRouteFromUrl(route) {
  hideModal();
  stopBrSpinSound();
  isSpinning = false;
  spinSkipContext = null;
  hideSkipSpinButton();
  pendingElimination = null;
  isSelectorLocked = false;
  isFinished = false;
  preFinishSelectedSegmentKeys = null;
  routeMode = route;
  selectedBaseClass = null;
  selectedAscendancy = null;
  selectedWeaponClass = null;
  selectedUniqueWeapon = null;
  hideRoutePicker();
}

async function applyStageFromUrlConfig(route, stage, baseClass, weaponClass) {
  const effectiveStage = resolveEffectiveStage(route, stage, baseClass, weaponClass);

  if (!effectiveStage || !isStageValidForRoute(route, effectiveStage)) {
    return;
  }

  if (effectiveStage === STAGE.ASCENDANCY) {
    const resolvedBaseClass = baseClass ? findBaseClassByIdOrName(baseClass) : null;

    if (resolvedBaseClass) {
      selectedBaseClass = resolvedBaseClass;
      selectedAscendancy = null;
      await setStage(STAGE.ASCENDANCY);
    } else {
      if (baseClass) {
        console.warn(`Unknown class URL parameter: "${baseClass}"`);
      }
      selectedBaseClass = null;
      selectedAscendancy = null;
      await setStage(STAGE.ASCENDANCY);
    }

    return;
  }

  if (effectiveStage === STAGE.UNIQUE) {
    const resolvedWeaponClass = weaponClass ? findWeaponClassByIdOrName(weaponClass) : null;

    if (resolvedWeaponClass) {
      await enterUniqueStage(resolvedWeaponClass);
    } else {
      if (weaponClass) {
        console.warn(`Unknown weapon URL parameter: "${weaponClass}"`);
      }
      await setStage(STAGE.UNIQUE);
    }

    return;
  }

  await setStage(effectiveStage);
}

async function applyInitialRouteFromUrl() {
  isHydratingFromUrl = true;

  try {
    applyPlayModeFromUrlParams();

    const config = getUrlStageConfig();

    if (!config) {
      showRoutePicker();
      syncAppUrl({ replace: true });
      return;
    }

    const { route, stage, legacy, baseClass, weaponClass } = config;
    const normalizedRoute = normalizeRoute(route || legacy);

    if (normalizedRoute && Object.values(ROUTE).includes(normalizedRoute)) {
      await hydrateRouteFromUrl(normalizedRoute);
      initMultiWheelFromPlayModeState();
      await applyStageFromUrlConfig(normalizedRoute, stage, baseClass, weaponClass);
      syncAppUrl({ replace: true });
      return;
    }

    if (legacy && isStageValue(legacy)) {
      const routeForStage = {
        [STAGE.CHARACTER]: ROUTE.FULL,
        [STAGE.ASCENDANCY]: ROUTE.CHARACTER,
        [STAGE.WEAPON_CLASS]: ROUTE.WEAPON,
        [STAGE.UNIQUE]: ROUTE.WEAPON,
      };

      const resolvedRoute = routeForStage[legacy] || ROUTE.FULL;
      await hydrateRouteFromUrl(resolvedRoute);
      initMultiWheelFromPlayModeState();
      await applyStageFromUrlConfig(resolvedRoute, legacy, baseClass, weaponClass);
      syncAppUrl({ replace: true });
      return;
    }

    console.warn(`Unknown route URL parameter: "${route || legacy}"`);
    showRoutePicker();
    syncAppUrl({ replace: true });
  } finally {
    isHydratingFromUrl = false;
  }
}

const wheelCanvas = document.getElementById("classWheel");
const wheelContext = wheelCanvas.getContext("2d");
const wheelCacheCanvas = document.createElement("canvas");
const wheelCacheContext = wheelCacheCanvas.getContext("2d");
const wheelPointer = document.querySelector("#singleWheelContainer .wheel-pointer");
const singleWheelContainer = document.getElementById("singleWheelContainer");
const multiWheelGrid = document.getElementById("multiWheelGrid");
const spinAllButton = document.getElementById("spinAllButton");
const playModeSingle = document.getElementById("playModeSingle");
const playModeMulti = document.getElementById("playModeMulti");
const multiParticipantsPanel = document.getElementById("multiParticipantsPanel");
const multiParticipantsInput = document.getElementById("multiParticipantsInput");
const multiParticipantsError = document.getElementById("multiParticipantsError");
const selectorPanel = document.getElementById("classSelectorPanel");
const selectorList = document.getElementById("classSelectorList");
const selectorToggle = document.getElementById("classSelectorToggle");
const selectorTitle = document.getElementById("selectorTitle");
const skipHint = document.getElementById("skipHint");
const selectionHistoryPanel = document.getElementById("selectionHistoryPanel");
const selectionHistoryList = document.getElementById("selectionHistoryList");
const selectionHistoryBack = document.getElementById("selectionHistoryBack");
const stageIndicator = document.getElementById("stageIndicator");
const leagueLabel = document.getElementById("leagueLabel");
const routePicker = document.getElementById("routePicker");
const wheelGame = document.getElementById("wheelGame");
const skipSpinButton = document.getElementById("skipSpinButton");
const wheelHeading = document.getElementById("wheelHeading");
const appRoot = document.querySelector(".app");
const routeFullButton = document.getElementById("routeFullButton");
const routeAscensionsButton = document.getElementById("routeAscensionsButton");
const routeWeaponButton = document.getElementById("routeWeaponButton");
const ninjaLinkLabel = document.getElementById("ninjaLinkLabel");
const modeControls = document.getElementById("modeControls");
const modeToggleSwitch = document.getElementById("modeToggleSwitch");
const modeToggleImage = document.getElementById("modeToggleImage");
const modeLabels = [...document.querySelectorAll(".mode-label")];
const restartButton = document.getElementById("restartButton");
const logoHomeButton = document.getElementById("logoHomeButton");
const loader = document.getElementById("loader");
const modalOverlay = document.getElementById("modalOverlay");
const modalContent = document.getElementById("modalContent");
const modalPortrait = document.getElementById("modalPortrait");
const modalClassPortrait = document.getElementById("modalClassPortrait");
const modalText = document.getElementById("modalText");
const modalReminder = document.getElementById("modalReminder");
const modalWeaponDetails = document.getElementById("modalWeaponDetails");
const modalOk = document.getElementById("modalOk");
const modalOkLabel = modalOk?.querySelector("[data-i18n]");
const modalUniqueWheel = document.getElementById("modalUniqueWheel");
const modalUniqueWheelLabel = document.getElementById("modalUniqueWheelLabel");
const modalDownloadPng = document.getElementById("modalDownloadPng");
const namePromptOverlay = document.getElementById("namePromptOverlay");
const namePromptInput = document.getElementById("namePromptInput");
const namePromptConfirm = document.getElementById("namePromptConfirm");
const namePromptCancel = document.getElementById("namePromptCancel");
const modalSacanagemActions = document.getElementById("modalSacanagemActions");
const modalSacanagemSorry = document.getElementById("modalSacanagemSorry");
const ninjaLink = document.getElementById("ninjaLink");
const bloodSplatter = document.getElementById("bloodSplatter");
const soundToggleButton = document.getElementById("soundToggle");

const POE_ALERTS_DIR = "sounds/poe-alerts";
const SOUND_MUTED_STORAGE_KEY = "wheelof-sound-muted";
const ELIMINATION_MODE_STORAGE_KEY = "wheelof-elimination-mode";
const RESULT_SOUND_SRC = `${POE_ALERTS_DIR}/AlertSound6.mp3`;
const PHASE_ADVANCE_SOUND_SRC = `${POE_ALERTS_DIR}/AlertSound3.mp3`;
const SACANAGEM_SOUND_SRC = "sounds/luigi-hmm.mp3";
const BUTTON_SOUND_POOL_SIZE = 2;
const BUTTON_SOUND_VOLUME = 0.275;

const BUTTON_SOUNDS = {
  routeFull: `${POE_ALERTS_DIR}/AlertSound1.mp3`,
  routeCharacter: `${POE_ALERTS_DIR}/AlertSound2.mp3`,
  routeWeapon: `${POE_ALERTS_DIR}/AlertSound3.mp3`,
  langEn: `${POE_ALERTS_DIR}/AlertSound4.mp3`,
  langPt: `${POE_ALERTS_DIR}/AlertSound5.mp3`,
  langFr: `${POE_ALERTS_DIR}/AlertSound6.mp3`,
  langEs: `${POE_ALERTS_DIR}/AlertSound7.mp3`,
  langJa: `${POE_ALERTS_DIR}/AlertSound8.mp3`,
  restart: `${POE_ALERTS_DIR}/AlertSound9.mp3`,
  modeToggle: `${POE_ALERTS_DIR}/AlertSound1.mp3`,
  selectorToggle: `${POE_ALERTS_DIR}/AlertSound2.mp3`,
  modalOk: `${POE_ALERTS_DIR}/AlertSound4.mp3`,
};

const LANG_SOUND_BY_LOCALE = {
  "en-US": BUTTON_SOUNDS.langEn,
  "pt-BR": BUTTON_SOUNDS.langPt,
  "fr-FR": BUTTON_SOUNDS.langFr,
  "es-ES": BUTTON_SOUNDS.langEs,
  "ja-JP": BUTTON_SOUNDS.langJa,
};

const finalSound = new Audio(RESULT_SOUND_SRC);
const phaseAdvanceSound = new Audio(PHASE_ADVANCE_SOUND_SRC);
const sacanagemSound = new Audio(SACANAGEM_SOUND_SRC);
const cheersSound = new Audio("sounds/cheers.mp3");
const reloadSound = new Audio("sounds/reload.mp3");
const gunshotSound = new Audio("sounds/gunshot.mp3");
const brSpinSound = new Audio("sounds/piao-da-casa-propria.mp3");
const tickSounds = [];
const buttonSoundCache = new Map();

finalSound.loop = false;
finalSound.volume = 0.75;
sacanagemSound.loop = false;
sacanagemSound.volume = 0.75;
phaseAdvanceSound.loop = false;
phaseAdvanceSound.volume = 0.7;
cheersSound.loop = false;
cheersSound.volume = 0.75;
gunshotSound.volume = 0.6;
reloadSound.volume = 0.7;
brSpinSound.volume = 0.09;
brSpinSound.loop = false;

for (let index = 0; index < TICK_POOL_SIZE; index += 1) {
  const sound = new Audio("sounds/tick.mp3");
  sound.preload = "auto";
  tickSounds.push(sound);
}

let dataset = null;
let characterData = null;
let currentStage = STAGE.CHARACTER;
let routeMode = null;
let isHydratingFromUrl = false;
let selectedBaseClass = null;
let selectedAscendancy = null;
let selectedWeaponClass = null;
let selectedUniqueWeapon = null;
let segmentEntries = [];
let selectedSegmentKeys = [];
let segmentImages = new Map();
let segmentColors = new Map();
let blurredImageCache = new Map();
const imageUrlCache = new Map();
const imageColorCache = new Map();
let colorExtractionFrame = null;
let stageLoadToken = 0;
let wheelRotation = 0;
let isSpinning = false;
function loadStoredClassicMode() {
  if (!ELIMINATION_MODE_ENABLED) {
    return true;
  }

  const stored = localStorage.getItem(ELIMINATION_MODE_STORAGE_KEY);
  if (stored === null) {
    return true;
  }

  return stored !== "1";
}

function saveEliminationModePreference() {
  if (!ELIMINATION_MODE_ENABLED) {
    return;
  }

  localStorage.setItem(ELIMINATION_MODE_STORAGE_KEY, isClassicMode ? "0" : "1");
}

let isClassicMode = loadStoredClassicMode();
let isSelectorLocked = false;
let isFinished = false;
let pendingElimination = null;
let eliminationRoundNumber = 0;
let eliminationTotalCount = 0;
let eliminationEffectTimeouts = [];
let previousSegmentIndex = null;
let spinAnimationFrame = null;
let spinSkipContext = null;
let wheelDragState = {
  isDragging: false,
  hasMoved: false,
  pointerId: null,
  lastPointerAngle: 0,
  lastMoveTime: 0,
  totalDragRotation: 0,
  velocitySamples: [],
};
let isWheelCacheDirty = true;
let tickIndex = 0;
let audioUnlocked = false;
let isSoundMuted = localStorage.getItem(SOUND_MUTED_STORAGE_KEY) === "1";
let isSacanagemModalActive = false;
let isWeaponClassPickModalActive = false;
let pendingWeaponClassEntry = null;
let namePromptResolver = null;
let preFinishSelectedSegmentKeys = null;

const MINI_WHEEL_SIZE = 480;
const MAX_MULTI_PARTICIPANTS = 4;
const PLAY_MODE = {
  SINGLE: "single",
  MULTI: "multi",
};
let playMode = PLAY_MODE.SINGLE;
let isMultiWheelMode = false;
let miniWheelParticipants = [];
let isMultiResultsModalActive = false;
let pendingMultiStageAdvance = null;
let multiSpinCompletionCallback = null;
let multiEliminationStarted = false;

function getSegmentKey(entry) {
  return entry.key;
}

function getSegmentLabel(entry) {
  return entry.label;
}

function easeOutCubic(progress) {
  return 1 - (1 - progress) ** 3;
}

function normalizeAngle(angle) {
  return ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
}

function normalizeAngleDelta(delta) {
  return ((delta + Math.PI) % (Math.PI * 2)) - Math.PI;
}

function cancelSpinAnimation() {
  if (spinAnimationFrame !== null) {
    cancelAnimationFrame(spinAnimationFrame);
    spinAnimationFrame = null;
  }
}

function showSkipSpinButton() {
  skipSpinButton?.classList.remove("hidden");
}

function hideSkipSpinButton() {
  skipSpinButton?.classList.add("hidden");
}

function finishSpinAnimation(entry, finalRotation = null) {
  cancelSpinAnimation();
  stopBrSpinSound();

  if (finalRotation !== null) {
    wheelRotation = finalRotation;
    drawWheel();
  }

  isSpinning = false;
  previousSegmentIndex = null;
  spinSkipContext = null;
  hideSkipSpinButton();
  handleSpinComplete(entry);
}

function skipSpinAnimation() {
  if (!isSpinning) {
    return;
  }

  playButtonSound("modalOk");

  if (isMultiWheelMode) {
    skipAllMiniWheelAnimations();
    return;
  }

  if (!spinSkipContext) {
    return;
  }

  if (spinSkipContext.type === "target") {
    finishSpinAnimation(spinSkipContext.entry, spinSkipContext.endRotation);
    return;
  }

  const entry = getEntryAtPointer();

  if (!entry) {
    cancelSpinAnimation();
    stopBrSpinSound();
    isSpinning = false;
    previousSegmentIndex = null;
    spinSkipContext = null;
    hideSkipSpinButton();
    unlockSelector();
    return;
  }

  pendingElimination = {
    index: getSegmentAtPointer(),
    entry,
  };
  finishSpinAnimation(entry);
}

function getPointerAngleFromEvent(event) {
  const rect = wheelCanvas.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  return Math.atan2(event.clientY - centerY, event.clientX - centerX);
}

function getEntryAtPointer() {
  const activeEntries = getActiveEntries();

  if (activeEntries.length === 0) {
    return null;
  }

  const index = getSegmentAtPointer();

  return activeEntries[Math.min(index, activeEntries.length - 1)];
}

function trackDragVelocity(deltaAngle, timestamp) {
  if (wheelDragState.lastMoveTime === 0) {
    wheelDragState.lastMoveTime = timestamp;
    return;
  }

  const deltaTime = timestamp - wheelDragState.lastMoveTime;
  wheelDragState.lastMoveTime = timestamp;

  if (deltaTime <= 0) {
    return;
  }

  const samples = wheelDragState.velocitySamples;
  samples.push({
    velocity: deltaAngle / deltaTime,
    time: timestamp,
  });

  wheelDragState.velocitySamples = samples.filter(
    (sample) => timestamp - sample.time <= DRAG_VELOCITY_SAMPLE_WINDOW
  );
}

function getDragReleaseVelocity() {
  const samples = wheelDragState.velocitySamples;

  if (samples.length === 0) {
    return 0;
  }

  let weightedSum = 0;
  let totalWeight = 0;
  const latestTime = samples[samples.length - 1].time;

  samples.forEach((sample) => {
    const age = latestTime - sample.time;
    const weight = 1 - age / DRAG_VELOCITY_SAMPLE_WINDOW;

    if (weight <= 0) {
      return;
    }

    weightedSum += sample.velocity * weight;
    totalWeight += weight;
  });

  if (totalWeight === 0) {
    return 0;
  }

  return (weightedSum / totalWeight) * DRAG_VELOCITY_BOOST;
}

function updateWheelSegmentFeedback() {
  const currentSegmentIndex = getSegmentAtPointer();

  if (currentSegmentIndex !== previousSegmentIndex) {
    playTickSound();
    pushPointer();
    previousSegmentIndex = currentSegmentIndex;
  }
}

function canPlaySound() {
  return !isSoundMuted;
}

function pauseAudio(audio) {
  audio.pause();
  audio.currentTime = 0;
}

function stopAllSounds() {
  [
    finalSound,
    phaseAdvanceSound,
    sacanagemSound,
    cheersSound,
    reloadSound,
    gunshotSound,
    brSpinSound,
    ...tickSounds,
  ].forEach(pauseAudio);

  buttonSoundCache.forEach((entry) => {
    entry.pool.forEach(pauseAudio);
  });
}

function updateSoundToggleVisuals() {
  if (!soundToggleButton) {
    return;
  }

  const labelKey = isSoundMuted ? "soundOff" : "soundOn";
  const labelText = t(labelKey);
  soundToggleButton.classList.toggle("is-muted", isSoundMuted);
  soundToggleButton.setAttribute("aria-pressed", String(isSoundMuted));
  soundToggleButton.setAttribute("aria-label", labelText);
  soundToggleButton.setAttribute("title", labelText);

  const labelElement = soundToggleButton.querySelector(".sound-toggle-label");
  if (labelElement) {
    labelElement.textContent = labelText;
  }
}

function setSoundMuted(muted) {
  isSoundMuted = muted;
  localStorage.setItem(SOUND_MUTED_STORAGE_KEY, muted ? "1" : "0");

  if (muted) {
    stopAllSounds();
  }

  updateSoundToggleVisuals();
}

function toggleSoundMuted() {
  setSoundMuted(!isSoundMuted);
}

function unlockAudio() {
  if (audioUnlocked) {
    return;
  }

  const testAudio = new Audio("sounds/tick.mp3");
  testAudio.volume = 0;
  testAudio.play().catch(() => {});
  audioUnlocked = true;
}

function playTickSound() {
  if (!canPlaySound()) {
    return;
  }

  const sound = tickSounds[tickIndex];
  sound.currentTime = 0;
  sound.play().catch(() => {});
  tickIndex = (tickIndex + 1) % TICK_POOL_SIZE;
}

function playFinalSound() {
  if (!canPlaySound()) {
    return;
  }

  finalSound.currentTime = 0;
  finalSound.play().catch(() => {});
}

function playCheersSound() {
  if (!canPlaySound()) {
    return;
  }

  cheersSound.currentTime = 0;
  cheersSound.play().catch(() => {});
}

function playMultiResultsSound() {
  if (isEliminationStage()) {
    playFinalSound();
    return;
  }

  playCheersSound();
}

function playSacanagemSound() {
  if (!canPlaySound()) {
    return;
  }

  unlockAudio();
  sacanagemSound.currentTime = 0;
  sacanagemSound.play().catch(() => {});
}

function playPhaseAdvanceSound() {
  if (!canPlaySound()) {
    return;
  }

  unlockAudio();
  phaseAdvanceSound.currentTime = 0;
  phaseAdvanceSound.play().catch(() => {});
}

function getButtonSoundPool(src) {
  if (!buttonSoundCache.has(src)) {
    const pool = Array.from({ length: BUTTON_SOUND_POOL_SIZE }, () => {
      const audio = new Audio(src);
      audio.preload = "auto";
      audio.volume = BUTTON_SOUND_VOLUME;
      return audio;
    });
    buttonSoundCache.set(src, { pool, index: 0 });
  }

  return buttonSoundCache.get(src);
}

function playButtonSound(soundKey) {
  if (!canPlaySound()) {
    return;
  }

  const src = BUTTON_SOUNDS[soundKey];
  if (!src) {
    return;
  }

  unlockAudio();

  const entry = getButtonSoundPool(src);
  const sound = entry.pool[entry.index];
  sound.currentTime = 0;
  sound.play().catch(() => {});
  entry.index = (entry.index + 1) % BUTTON_SOUND_POOL_SIZE;
}

function playLangButtonSound(locale) {
  if (!canPlaySound()) {
    return;
  }

  const src = LANG_SOUND_BY_LOCALE[locale];
  if (!src) {
    return;
  }

  unlockAudio();

  const entry = getButtonSoundPool(src);
  const sound = entry.pool[entry.index];
  sound.currentTime = 0;
  sound.play().catch(() => {});
  entry.index = (entry.index + 1) % BUTTON_SOUND_POOL_SIZE;
}

function playBrSpinSound() {
  if (!canPlaySound() || getLocale() !== "pt-BR") {
    return;
  }

  brSpinSound.currentTime = 0;
  brSpinSound.play().catch(() => {});
}

function stopBrSpinSound() {
  brSpinSound.pause();
  brSpinSound.currentTime = 0;
}

function markWheelCacheDirty() {
  isWheelCacheDirty = true;

  if (isMultiWheelMode) {
    miniWheelParticipants.forEach((participant) => {
      participant.cacheDirty = true;
    });
  }
}

function syncWheelCacheSize() {
  if (
    wheelCacheCanvas.width === wheelCanvas.width &&
    wheelCacheCanvas.height === wheelCanvas.height
  ) {
    return;
  }

  wheelCacheCanvas.width = wheelCanvas.width;
  wheelCacheCanvas.height = wheelCanvas.height;
  markWheelCacheDirty();
}

function getEntryImage(entry) {
  return entry.wheelImage || entry.icon || PLACEHOLDER_ICON;
}

function getFinalArtwork(entry) {
  return entry.finalArtwork || entry.wheelImage || entry.icon || PLACEHOLDER_ICON;
}

function getBuildUrl(ascendancyName, uniqueItemName = null) {
  const encodedClass = encodeURIComponent(ascendancyName);
  let items = "!Headhunter,!Mageblood";
  if (uniqueItemName) {
    items += `,${uniqueItemName}`;
  }
  const encodedItems = encodeURIComponent(items);
  return `https://poe.ninja/poe2/builds/runesofaldur?class=${encodedClass}&items=${encodedItems}&min-level=90&min-ehp=15000&min-dps=75000`;
}

function getCharacterEntries() {
  return characterData.baseClasses.map((baseClass) => ({
    key: baseClass.id,
    label: baseClass.name,
    icon: baseClass.icon,
    wheelImage: baseClass.wheelImage,
    finalArtwork: baseClass.finalArtwork,
    meta: t("meta.ascendancies", { count: baseClass.ascendancies.length }),
    baseClass,
  }));
}

function getAscendancyEntries() {
  const sourceClasses = selectedBaseClass
    ? [selectedBaseClass]
    : characterData.baseClasses;

  return sourceClasses.flatMap((baseClass) =>
    baseClass.ascendancies.map((ascendancy) => ({
      key: ascendancy.id,
      label: ascendancy.name,
      icon: ascendancy.icon,
      wheelImage: ascendancy.wheelImage,
      meta: baseClass.name,
      baseClass,
      ascendancy,
      finalArtwork: ascendancy.finalArtwork,
    }))
  );
}

function getWeaponClassEntries() {
  return dataset.weaponClasses.map((weaponClass) => ({
    key: weaponClass.id,
    label: weaponClass.name,
    icon: weaponClass.wheelImage || weaponClass.weapons[0]?.icon || PLACEHOLDER_ICON,
    wheelImage: weaponClass.wheelImage || weaponClass.weapons[0]?.icon || PLACEHOLDER_ICON,
    meta: t("meta.uniques", { count: weaponClass.weapons.length }),
    weaponClass,
  }));
}

function getUniqueEntries(weaponClass) {
  return weaponClass.weapons.map((weapon) => ({
    key: weapon.detailsId,
    label: weapon.name,
    icon: weapon.icon || PLACEHOLDER_ICON,
    wheelImage: weapon.icon || PLACEHOLDER_ICON,
    meta: weapon.baseType,
    weapon,
  }));
}

function isFullFlow() {
  return routeMode === ROUTE.FULL;
}

function isCharacterFlow() {
  return routeMode === ROUTE.CHARACTER;
}

function isRouteSelected() {
  return routeMode !== null;
}

function shouldShowModeControls(stage = currentStage) {
  if (!isRouteSelected()) {
    return false;
  }

  if (stage === STAGE.UNIQUE && selectedWeaponClass) {
    return true;
  }

  if (stage === STAGE.CHARACTER && (isFullFlow() || isCharacterFlow())) {
    return true;
  }

  if (stage === STAGE.ASCENDANCY && (isFullFlow() || isCharacterFlow())) {
    return true;
  }

  if (stage === STAGE.WEAPON_CLASS && (isFullFlow() || routeMode === ROUTE.WEAPON)) {
    return true;
  }

  return false;
}

function supportsEliminationStage(stage = currentStage) {
  return shouldShowModeControls(stage);
}

function isEliminationStage(stage = currentStage) {
  return ELIMINATION_MODE_ENABLED && !isClassicMode && supportsEliminationStage(stage);
}

function shouldShowResultDownload(isFinal) {
  if (!isFinal) {
    return false;
  }

  if (isEliminationStage()) {
    return isFinished;
  }

  return true;
}

function showRoutePicker() {
  routeMode = null;
  currentStage = STAGE.CHARACTER;
  selectedBaseClass = null;
  selectedAscendancy = null;
  selectedWeaponClass = null;
  selectedUniqueWeapon = null;
  hideModal();
  clearMiniWheelMode();
  appRoot?.classList.add("is-route-picker");
  routePicker?.classList.remove("is-hidden");
  wheelGame?.classList.add("is-hidden");
  wheelHeading?.classList.add("is-hidden");
  selectorPanel?.classList.add("is-hidden");
  selectionHistoryPanel?.classList.add("is-hidden");
  modeControls?.classList.add("hidden");
  syncAppUrl();
}

function hideRoutePicker() {
  appRoot?.classList.remove("is-route-picker");
  routePicker?.classList.add("is-hidden");
  wheelGame?.classList.remove("is-hidden");
  wheelHeading?.classList.remove("is-hidden");
  selectorPanel?.classList.remove("is-hidden");
  syncMultiWheelLayoutClass();
}

function getStageLabel(stage) {
  if (isCharacterFlow()) {
    switch (stage) {
      case STAGE.CHARACTER:
        return t("stage.baseClass");
      case STAGE.ASCENDANCY:
        if (isAllAscendanciesStageLabel(stage)) {
          return t("stage.ascendancyAllCharacter");
        }

        return selectedBaseClass
          ? t("stage.ascendancyWithName", { name: selectedBaseClass.name })
          : t("stage.ascendancy");
      default:
        return "";
    }
  }

  if (!isFullFlow()) {
    switch (stage) {
      case STAGE.CHARACTER:
        return t("stage.characterClass");
      case STAGE.ASCENDANCY:
        if (isAllAscendanciesStageLabel(stage)) {
          return t("stage.ascendancyAllPlain");
        }

        return selectedBaseClass
          ? t("stage.ascendancyWithNamePlain", { name: selectedBaseClass.name })
          : t("stage.ascendancyPlain");
      case STAGE.WEAPON_CLASS:
        return t("stage.weaponClassPlain");
      case STAGE.UNIQUE:
        return selectedWeaponClass
          ? t("stage.uniqueWithNamePlain", { name: selectedWeaponClass.name })
          : t("stage.uniquePlain");
      default:
        return "";
    }
  }

  switch (stage) {
    case STAGE.CHARACTER:
      return t("stage.baseClassFull");
    case STAGE.ASCENDANCY:
      if (isAllAscendanciesStageLabel(stage)) {
        return t("stage.ascendancyAll");
      }

      return selectedBaseClass
        ? t("stage.ascendancyWithName", { name: selectedBaseClass.name })
        : t("stage.ascendancy");
    case STAGE.WEAPON_CLASS:
      return t("stage.weaponClass");
    case STAGE.UNIQUE:
      return selectedWeaponClass
        ? t("stage.uniqueWithName", { name: selectedWeaponClass.name })
        : t("stage.unique");
    default:
      return "";
  }
}

function canSkipFromPanel() {
  return isFullFlow();
}

function getPanelEntries() {
  if (currentStage === STAGE.CHARACTER) {
    return getCharacterEntries();
  }

  if (currentStage === STAGE.ASCENDANCY) {
    if (selectedBaseClass || isFullFlow() || isCharacterFlow()) {
      return getAscendancyEntries();
    }

    return getCharacterEntries();
  }

  if (currentStage === STAGE.WEAPON_CLASS) {
    return getWeaponClassEntries();
  }

  if (currentStage === STAGE.UNIQUE) {
    return selectedWeaponClass
      ? getUniqueEntries(selectedWeaponClass)
      : getWeaponClassEntries();
  }

  return segmentEntries;
}

function shouldShowSelectionToggles() {
  if (!isRouteSelected()) {
    return false;
  }

  if (isMultiWheelMode && !participantsShareSegmentPool()) {
    return false;
  }

  if (currentStage === STAGE.UNIQUE && !selectedWeaponClass) {
    return false;
  }

  return true;
}

function buildSegmentEntriesForStage(stage) {
  switch (stage) {
    case STAGE.CHARACTER:
      return getCharacterEntries();
    case STAGE.ASCENDANCY:
      return getAscendancyEntries();
    case STAGE.WEAPON_CLASS:
      return getWeaponClassEntries();
    case STAGE.UNIQUE:
      return selectedWeaponClass ? getUniqueEntries(selectedWeaponClass) : [];
    default:
      return [];
  }
}

function updateStageChrome(stage) {
  stageIndicator.textContent = getStageLabel(stage);
  modeControls?.classList.toggle("hidden", !shouldShowModeControls(stage));
  selectorToggle.classList.toggle("hidden", !shouldShowSelectionToggles());

  if (stage === STAGE.CHARACTER) {
    selectorTitle.textContent = t("selector.characterTitle");
    skipHint.textContent = t("selector.characterHint");
    skipHint.classList.remove("hidden");
  } else if (stage === STAGE.ASCENDANCY) {
    if (isAllAscendanciesStageLabel(stage)) {
      selectorTitle.textContent = t("selector.ascendancyAllTitle");
      skipHint.textContent = t("selector.ascendancyAllHint");
    } else {
      selectorTitle.textContent = selectedBaseClass
        ? t("selector.ascendancyTitle", { name: selectedBaseClass.name })
        : t("selector.characterTitle");
      skipHint.textContent = selectedBaseClass
        ? t("selector.ascendancyHint")
        : t("selector.ascendancyNoClassHint");
    }

    skipHint.classList.remove("hidden");
  } else if (stage === STAGE.WEAPON_CLASS) {
    selectorTitle.textContent = t("selector.weaponClassTitle");
    skipHint.textContent = t("selector.weaponClassHint");
    skipHint.classList.remove("hidden");
  } else {
    selectorTitle.textContent = selectedWeaponClass
      ? t("selector.uniqueTitle", { name: selectedWeaponClass.name })
      : t("selector.weaponClassTitle");
    skipHint.textContent = selectedWeaponClass
      ? t("selector.uniqueHint")
      : t("selector.uniqueNoClassHint");
    skipHint.classList.toggle("hidden", Boolean(selectedWeaponClass));
  }
}

async function setStage(stage) {
  currentStage = stage;
  isFinished = false;
  pendingElimination = null;
  preFinishSelectedSegmentKeys = null;
  eliminationRoundNumber = 0;
  eliminationTotalCount = 0;
  multiEliminationStarted = false;
  wheelRotation = 0;
  previousSegmentIndex = null;

  segmentEntries = buildSegmentEntriesForStage(stage);
  selectedSegmentKeys = segmentEntries.map(getSegmentKey);
  updateStageChrome(stage);

  unlockSelector();
  renderSelector();
  updateSelectorToggleText();
  updateModeToggleVisuals();

  wheelGame?.classList.add("is-loading-segments");

  const loadToken = ++stageLoadToken;

  try {
    await preloadSegmentImages();
  } catch {
    // Keep the wheel usable even if some images fail to load.
  }

  if (loadToken !== stageLoadToken) {
    return;
  }

  markWheelCacheDirty();
  drawWheel();
  wheelGame?.classList.remove("is-loading-segments");

  if (isMultiWheelMode) {
    renderMiniWheelGrid();
    resetMiniWheelStageState();
    const everyParticipantStoppedAtWeaponClass = settleParticipantsWithoutUniques();
    await ensureSegmentImages(
      miniWheelParticipants.flatMap((participant) => getActiveEntriesForParticipant(participant))
    );
    miniWheelParticipants.forEach((participant) => {
      participant.cacheDirty = true;
    });
    drawAllMiniWheels();

    if (everyParticipantStoppedAtWeaponClass) {
      showMultiResultsModal({ isFinal: true, nextStage: null });
    }
  }

  syncAppUrl();
  renderSelectionHistory();
  updateMultiFinishedNavigationState();
}

function getHistoryStageLabel(stage) {
  switch (stage) {
    case STAGE.CHARACTER:
      return t("selectionHistory.stageCharacter");
    case STAGE.ASCENDANCY:
      return t("selectionHistory.stageAscendancy");
    case STAGE.WEAPON_CLASS:
      return t("selectionHistory.stageWeaponClass");
    case STAGE.UNIQUE:
      return t("selectionHistory.stageUnique");
    default:
      return "";
  }
}

function includesCharacterHistory() {
  return routeMode === ROUTE.FULL || routeMode === ROUTE.CHARACTER;
}

function includesWeaponHistory() {
  return routeMode === ROUTE.FULL || routeMode === ROUTE.WEAPON;
}

function getSelectionHistoryItems() {
  if (!isRouteSelected()) {
    return [];
  }

  const items = [];

  if (
    includesCharacterHistory() &&
    selectedBaseClass &&
    !isAllAscendanciesFlow() &&
    currentStage !== STAGE.CHARACTER
  ) {
    items.push({
      stage: STAGE.CHARACTER,
      label: selectedBaseClass.name,
      image:
        selectedBaseClass.finalArtwork ||
        selectedBaseClass.wheelImage ||
        selectedBaseClass.icon,
      isIcon: false,
    });
  }

  if (
    includesCharacterHistory() &&
    selectedAscendancy &&
    (currentStage !== STAGE.ASCENDANCY || isFinished)
  ) {
    items.push({
      stage: STAGE.ASCENDANCY,
      label: selectedAscendancy.name,
      image:
        selectedAscendancy.finalArtwork ||
        selectedAscendancy.wheelImage ||
        selectedAscendancy.icon,
      isIcon: false,
    });
  }

  if (
    includesWeaponHistory() &&
    selectedWeaponClass &&
    (currentStage !== STAGE.WEAPON_CLASS || isFinished)
  ) {
    items.push({
      stage: STAGE.WEAPON_CLASS,
      label: selectedWeaponClass.name,
      image: selectedWeaponClass.wheelImage || selectedWeaponClass.weapons?.[0]?.icon || PLACEHOLDER_ICON,
      isIcon: true,
    });
  }

  if (includesWeaponHistory() && selectedUniqueWeapon) {
    items.push({
      stage: STAGE.UNIQUE,
      label: selectedUniqueWeapon.name,
      image: selectedUniqueWeapon.icon || PLACEHOLDER_ICON,
      isIcon: true,
    });
  }

  return items;
}

function canGoBackToStage() {
  if (isMultiWheelMode && isFinished) {
    return false;
  }

  return !isSpinning && !isSelectorLocked;
}

function updateMultiFinishedNavigationState() {
  const lockNavigation = isMultiWheelMode && isFinished;

  restartButton?.toggleAttribute("disabled", lockNavigation);
  logoHomeButton?.toggleAttribute("disabled", lockNavigation);
}

function goBackToStage(targetStage) {
  if (isMultiWheelMode && isFinished) {
    return;
  }

  if (!canGoBackToStage()) {
    return;
  }

  hideModal();
  isFinished = false;
  pendingElimination = null;
  pendingWeaponClassEntry = null;
  isWeaponClassPickModalActive = false;

  if (targetStage === STAGE.CHARACTER) {
    selectedBaseClass = null;
    selectedAscendancy = null;
    selectedWeaponClass = null;
    selectedUniqueWeapon = null;
    setStage(STAGE.CHARACTER);
    return;
  }

  if (targetStage === STAGE.ASCENDANCY) {
    selectedAscendancy = null;
    selectedWeaponClass = null;
    selectedUniqueWeapon = null;

    if (isAllAscendanciesFlow()) {
      selectedBaseClass = null;
    }

    setStage(STAGE.ASCENDANCY);
    return;
  }

  if (targetStage === STAGE.WEAPON_CLASS) {
    selectedWeaponClass = null;
    selectedUniqueWeapon = null;
    setStage(STAGE.WEAPON_CLASS);
    return;
  }

  if (targetStage === STAGE.UNIQUE) {
    selectedUniqueWeapon = null;
    setStage(STAGE.UNIQUE);
  }
}

function getPreviousHistoryStage(items) {
  if (!items.length) {
    return null;
  }

  return items[items.length - 1].stage;
}

function updateSelectionHistoryBackButton(items) {
  if (!selectionHistoryBack) {
    return;
  }

  const shouldShow = isRouteSelected() && items.length > 0;
  const targetStage = getPreviousHistoryStage(items);

  selectionHistoryBack.classList.toggle("hidden", !shouldShow);
  selectionHistoryBack.disabled = !shouldShow || !canGoBackToStage() || targetStage === null;
  selectionHistoryBack.textContent = t("selectionHistory.back");

  if (targetStage === null) {
    selectionHistoryBack.removeAttribute("aria-label");
    return;
  }

  selectionHistoryBack.setAttribute(
    "aria-label",
    t("selectionHistory.backAria", { stage: getHistoryStageLabel(targetStage) })
  );
}

function renderSelectionHistory() {
  if (!selectionHistoryPanel || !selectionHistoryList) {
    return;
  }

  const items = getSelectionHistoryItems();
  const shouldShow = isRouteSelected() && items.length > 0;

  selectionHistoryPanel.classList.toggle("is-hidden", !shouldShow);
  selectionHistoryPanel.classList.toggle("is-locked", !canGoBackToStage());

  if (!shouldShow) {
    selectionHistoryList.innerHTML = "";
    updateSelectionHistoryBackButton([]);
    return;
  }

  selectionHistoryList.innerHTML = "";

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "selection-history-item";

    const image = document.createElement("img");
    image.className = "selection-history-image";
    image.classList.toggle("is-item-icon", item.isIcon);
    image.src = item.image || PLACEHOLDER_ICON;
    image.alt = item.label;

    const text = document.createElement("div");
    text.className = "selection-history-text";

    const stageLabel = document.createElement("span");
    stageLabel.className = "selection-history-stage";
    stageLabel.textContent = getHistoryStageLabel(item.stage);

    const label = document.createElement("span");
    label.className = "selection-history-label";
    label.textContent = item.label;

    text.append(stageLabel, label);
    row.append(image, text);
    selectionHistoryList.append(row);
  });

  updateSelectionHistoryBackButton(items);
  updateMultiFinishedNavigationState();
}

function applyRoute(route) {
  if (isSpinning) {
    return;
  }

  hideModal();
  routeMode = route;
  isFinished = false;
  pendingElimination = null;
  isSelectorLocked = false;
  selectedBaseClass = null;
  selectedAscendancy = null;
  selectedWeaponClass = null;
  selectedUniqueWeapon = null;

  if (isMultiPlayModeSelected()) {
    const validation = validateMultiParticipants();

    if (!validation.valid) {
      showMultiParticipantsError(validation.errorKey);
      return;
    }

    initMiniWheelParticipants(validation.names);
  } else {
    clearMiniWheelMode();
  }

  const startStage = getStartStageForRoute(route);

  hideRoutePicker();
  void setStage(startStage);
  updateMultiFinishedNavigationState();
}

function goHome() {
  if (isMultiWheelMode && isFinished) {
    return;
  }

  playButtonSound("restart");
  window.location.replace(window.location.pathname);
}

function restartMultiWheelSession() {
  if (!routeMode) {
    window.location.replace(window.location.pathname);
    return;
  }

  const names = getActiveMultiWheelParticipantNames();

  if (names.length < 2) {
    restartCurrentRoute();
    return;
  }

  syncMultiParticipantsInput(names);

  pendingWeaponClassEntry = null;
  isWeaponClassPickModalActive = false;
  isMultiResultsModalActive = false;
  pendingMultiStageAdvance = null;
  stopBrSpinSound();
  isSpinning = false;
  spinSkipContext = null;
  hideSkipSpinButton();
  hideModal();

  selectedBaseClass = null;
  selectedAscendancy = null;
  selectedWeaponClass = null;
  selectedUniqueWeapon = null;
  pendingElimination = null;
  isSelectorLocked = false;
  isFinished = false;
  multiEliminationStarted = false;

  initMiniWheelParticipants(names);
  void setStage(getStartStageForRoute(routeMode));
  updateMultiFinishedNavigationState();
}

function restartCurrentRoute() {
  if (!routeMode) {
    window.location.replace(window.location.pathname);
    return;
  }

  pendingWeaponClassEntry = null;
  isWeaponClassPickModalActive = false;
  stopBrSpinSound();
  isSpinning = false;
  spinSkipContext = null;
  hideSkipSpinButton();

  applyRoute(routeMode);
}

function enterAscendancyStage(baseClass) {
  selectedBaseClass = baseClass;
  selectedAscendancy = null;
  setStage(STAGE.ASCENDANCY);
}

function enterWeaponClassStageFromAscendancy(ascendancyEntry) {
  selectedBaseClass = ascendancyEntry.baseClass;
  selectedAscendancy = ascendancyEntry.ascendancy;
  selectedWeaponClass = null;
  setStage(STAGE.WEAPON_CLASS);
}

function weaponClassHasUniques(weaponClass) {
  return (weaponClass?.weapons?.length || 0) > 0;
}

function anyParticipantWeaponClassHasUniques() {
  return miniWheelParticipants.some((participant) =>
    weaponClassHasUniques(participant.picks.weaponClass)
  );
}

function settleParticipantsWithoutUniques() {
  if (!isMultiWheelMode || currentStage !== STAGE.UNIQUE) {
    return false;
  }

  let settledWithoutUniques = 0;

  miniWheelParticipants.forEach((participant) => {
    const weaponClass = participant.picks.weaponClass || selectedWeaponClass;

    if (weaponClassHasUniques(weaponClass)) {
      return;
    }

    const entry = getWeaponClassEntries().find((item) => item.key === weaponClass?.id);
    participant.isStageFinished = true;
    participant.cardEl?.classList.add("is-finished");

    if (entry) {
      participant.lastSpinEntry = entry;
    }

    if (participant.resultEl) {
      participant.resultEl.textContent = entry ? getSegmentLabel(entry) : weaponClass?.name || "";
    }

    settledWithoutUniques += 1;
  });

  return miniWheelParticipants.length > 0 && settledWithoutUniques === miniWheelParticipants.length;
}

async function enterUniqueStage(weaponClass) {
  if (!weaponClassHasUniques(weaponClass)) {
    const entry = getWeaponClassEntries().find((item) => item.key === weaponClass?.id);

    if (entry) {
      if (currentStage !== STAGE.WEAPON_CLASS) {
        await setStage(STAGE.WEAPON_CLASS);
      }

      showWeaponClassPickResult(entry);
    }

    return;
  }

  selectedWeaponClass = weaponClass;
  await setStage(STAGE.UNIQUE);

  if (!isMultiWheelMode && weaponClass?.weapons?.length === 1) {
    showFinalResult(getUniqueEntries(weaponClass)[0]);
    lockSelector();
  }
}

function syncSelectedOrder() {
  selectedSegmentKeys = segmentEntries
    .map(getSegmentKey)
    .filter((key) => selectedSegmentKeys.includes(key));
}

function setSelectorToggle(toggle, isSelected) {
  toggle.dataset.selected = String(isSelected);
  toggle.src = isSelected ? "images/check.png" : "images/uncheck.png";
  toggle.alt = isSelected ? t("selector.selected") : t("selector.notSelected");
}

function getWeaponClassPreviewIcons(weaponClass, maxIcons = 6) {
  const weapons = weaponClass?.weapons || [];

  if (weapons.length === 0) {
    return [PLACEHOLDER_ICON];
  }

  if (weapons.length <= maxIcons) {
    return weapons.map((weapon) => weapon.icon || PLACEHOLDER_ICON);
  }

  const icons = [];

  for (let index = 0; index < maxIcons; index += 1) {
    const weaponIndex = Math.floor((index * weapons.length) / maxIcons);
    icons.push(weapons[weaponIndex].icon || PLACEHOLDER_ICON);
  }

  return icons;
}

function getSelectorPreviewImage(entry) {
  if (entry.finalArtwork || entry.baseClass || entry.ascendancy) {
    return getFinalArtwork(entry);
  }

  return getEntryImage(entry);
}

let selectorPreviewFloat = null;
let selectorPreviewImages = null;
let selectorPreviewDetails = null;
let selectorPreviewName = null;
let selectorPreviewBase = null;
let selectorPreviewRequirements = null;
let selectorPreviewMods = null;
let selectorPreviewFlavour = null;
let selectorPreviewPointer = { x: 0, y: 0 };

function fillUniqueWeaponModList(listElement, weapon) {
  listElement.replaceChildren();

  const implicitCount = weapon.implicitMods?.length || 0;
  const mods = [...(weapon.implicitMods || []), ...(weapon.explicitMods || [])];

  mods.forEach((mod, index) => {
    const item = document.createElement("li");
    item.textContent = mod;
    if (index < implicitCount) {
      item.classList.add("is-implicit");
    }
    listElement.append(item);
  });
}

function renderUniqueWeaponDetails(weapon, elements) {
  if (!weapon) {
    return false;
  }

  if (elements.name) {
    elements.name.textContent = weapon.name;
  }

  elements.base.textContent = weapon.baseType;

  const requirementsText = weapon.requirements?.length
    ? weapon.requirements.join(" · ")
    : "";
  elements.requirements.textContent = requirementsText;
  elements.requirements.classList.toggle("hidden", !requirementsText);

  fillUniqueWeaponModList(elements.mods, weapon);
  elements.mods.classList.toggle("hidden", !elements.mods.childElementCount);

  const flavourText = weapon.flavourText?.trim() || "";
  elements.flavour.textContent = flavourText;
  elements.flavour.classList.toggle("hidden", !flavourText);

  return true;
}

function ensureSelectorPreviewFloat() {
  if (selectorPreviewFloat) {
    return;
  }

  selectorPreviewFloat = document.createElement("div");
  selectorPreviewFloat.id = "selectorPreviewFloat";
  selectorPreviewFloat.className = "selector-preview-float hidden";
  selectorPreviewFloat.setAttribute("aria-hidden", "true");

  const body = document.createElement("div");
  body.className = "selector-preview-body";

  selectorPreviewImages = document.createElement("div");
  selectorPreviewImages.className = "selector-preview-images";

  selectorPreviewDetails = document.createElement("div");
  selectorPreviewDetails.className = "selector-preview-details hidden";

  selectorPreviewName = document.createElement("strong");
  selectorPreviewName.className = "selector-preview-name";

  selectorPreviewBase = document.createElement("span");
  selectorPreviewBase.className = "selector-preview-base";

  selectorPreviewRequirements = document.createElement("span");
  selectorPreviewRequirements.className = "selector-preview-requirements hidden";

  selectorPreviewMods = document.createElement("ul");
  selectorPreviewMods.className = "selector-preview-mods";

  selectorPreviewFlavour = document.createElement("p");
  selectorPreviewFlavour.className = "selector-preview-flavour hidden";

  selectorPreviewDetails.append(
    selectorPreviewName,
    selectorPreviewBase,
    selectorPreviewRequirements,
    selectorPreviewMods,
    selectorPreviewFlavour
  );
  body.append(selectorPreviewImages, selectorPreviewDetails);
  selectorPreviewFloat.append(body);
  document.body.append(selectorPreviewFloat);

  selectorList?.addEventListener("scroll", hideSelectorPreviewFloat, { passive: true });
  window.addEventListener("resize", hideSelectorPreviewFloat, { passive: true });
}

function positionSelectorPreviewFloat(clientX, clientY) {
  if (!selectorPreviewFloat) {
    return;
  }

  selectorPreviewPointer = { x: clientX, y: clientY };

  const gap = 14;
  const maxX = window.innerWidth - 8;
  const maxY = window.innerHeight - 8;
  const rect = selectorPreviewFloat.getBoundingClientRect();
  const width = rect.width || selectorPreviewFloat.offsetWidth;
  const height = rect.height || selectorPreviewFloat.offsetHeight;

  let left = clientX + gap;
  let top = clientY + gap;

  if (left + width > maxX) {
    left = clientX - width - gap;
  }

  if (top + height > maxY) {
    top = clientY - height - gap;
  }

  selectorPreviewFloat.style.left = `${Math.max(8, Math.min(left, maxX - width))}px`;
  selectorPreviewFloat.style.top = `${Math.max(8, Math.min(top, maxY - height))}px`;
}

function renderSelectorPreviewDetails(entry) {
  if (entry.weaponClass) {
    selectorPreviewName.textContent = getSegmentLabel(entry);
    selectorPreviewBase.textContent = entry.meta || "";
    selectorPreviewRequirements.classList.add("hidden");
    selectorPreviewMods.replaceChildren();
    selectorPreviewMods.classList.add("hidden");
    selectorPreviewFlavour.classList.add("hidden");
    selectorPreviewDetails.classList.remove("hidden");
    selectorPreviewFloat.classList.add("has-details");
    return;
  }

  const hasDetails = renderUniqueWeaponDetails(entry.weapon, {
    name: selectorPreviewName,
    base: selectorPreviewBase,
    requirements: selectorPreviewRequirements,
    mods: selectorPreviewMods,
    flavour: selectorPreviewFlavour,
  });

  if (!hasDetails) {
    selectorPreviewDetails.classList.add("hidden");
    selectorPreviewFloat.classList.remove("has-details");
    return;
  }

  selectorPreviewDetails.classList.remove("hidden");
  selectorPreviewFloat.classList.add("has-details");
}

function renderModalWeaponDetails(weapon) {
  if (!modalWeaponDetails) {
    return;
  }

  if (!weapon) {
    modalWeaponDetails.classList.add("hidden");
    modalWeaponDetails.replaceChildren();
    return;
  }

  const base = document.createElement("span");
  base.className = "unique-weapon-details-base";

  const requirements = document.createElement("span");
  requirements.className = "unique-weapon-details-requirements hidden";

  const mods = document.createElement("ul");
  mods.className = "unique-weapon-details-mods";

  const flavour = document.createElement("p");
  flavour.className = "unique-weapon-details-flavour hidden";

  modalWeaponDetails.replaceChildren(base, requirements, mods, flavour);
  renderUniqueWeaponDetails(weapon, {
    base,
    requirements,
    mods,
    flavour,
  });
  modalWeaponDetails.classList.remove("hidden");
}

function renderSelectorPreviewImages(entry, onReady) {
  selectorPreviewImages.replaceChildren();

  const images = entry.weaponClass
    ? getWeaponClassPreviewIcons(entry.weaponClass).map((src) => {
        const image = document.createElement("img");
        image.src = src;
        image.alt = "";
        return image;
      })
    : [
        (() => {
          const image = document.createElement("img");
          image.src = getSelectorPreviewImage(entry);
          image.alt = getSegmentLabel(entry);
          return image;
        })(),
      ];

  images.forEach((image) => {
    selectorPreviewImages.append(image);
  });

  let pending = images.filter((image) => !image.complete).length;

  if (pending === 0) {
    onReady?.();
    return;
  }

  const finishLoading = () => {
    pending -= 1;
    if (pending <= 0) {
      onReady?.();
    }
  };

  images.forEach((image) => {
    if (image.complete) {
      return;
    }

    image.onload = finishLoading;
    image.onerror = finishLoading;
  });
}

function showSelectorItemPreview(item, entry, clientX, clientY) {
  if (isSelectorLocked) {
    return;
  }

  ensureSelectorPreviewFloat();

  const isWeaponClassPreview = Boolean(entry.weaponClass);
  const isItemIcon = Boolean(entry.weapon);
  const pointerX = clientX ?? selectorPreviewPointer.x;
  const pointerY = clientY ?? selectorPreviewPointer.y;

  selectorPreviewFloat.classList.toggle("is-weapon-class-preview", isWeaponClassPreview);
  selectorPreviewFloat.classList.toggle("is-item-icon", isItemIcon);
  selectorPreviewFloat.classList.toggle("is-class-art", !isWeaponClassPreview && !isItemIcon);
  renderSelectorPreviewDetails(entry);
  renderSelectorPreviewImages(entry, () => {
    positionSelectorPreviewFloat(selectorPreviewPointer.x, selectorPreviewPointer.y);
  });
  selectorPreviewFloat.classList.remove("hidden");
  positionSelectorPreviewFloat(pointerX, pointerY);
}

function hideSelectorPreviewFloat() {
  selectorPreviewImages?.querySelectorAll("img").forEach((image) => {
    image.onload = null;
    image.onerror = null;
  });

  selectorPreviewFloat?.classList.add("hidden");
}

function bindSelectorItemPreview(item, entry) {
  item.addEventListener("mouseenter", (event) => {
    showSelectorItemPreview(item, entry, event.clientX, event.clientY);
  });

  item.addEventListener("mousemove", (event) => {
    if (selectorPreviewFloat?.classList.contains("hidden")) {
      return;
    }

    positionSelectorPreviewFloat(event.clientX, event.clientY);
  });

  item.addEventListener("mouseleave", hideSelectorPreviewFloat);

  item.addEventListener("focus", () => {
    const rect = item.getBoundingClientRect();
    showSelectorItemPreview(item, entry, rect.right, rect.top + rect.height / 2);
  });

  item.addEventListener("blur", hideSelectorPreviewFloat);
}

function renderSelector() {
  hideSelectorPreviewFloat();
  selectorList.innerHTML = "";

  const panelEntries = getPanelEntries();
  const sortedEntries = [...panelEntries].sort((left, right) =>
    getSegmentLabel(left).localeCompare(getSegmentLabel(right))
  );
  const showToggles = shouldShowSelectionToggles();

  sortedEntries.forEach((entry) => {
    const item = document.createElement("button");
    const text = document.createElement("span");
    const isSelected = selectedSegmentKeys.includes(getSegmentKey(entry));

    item.type = "button";
    item.className = "class-selector-item";
    item.disabled = isSelectorLocked;
    text.textContent = getSegmentLabel(entry);

    if (entry.weapon?.baseType) {
      const subtitle = document.createElement("small");
      subtitle.className = "class-selector-subtitle";
      subtitle.textContent = entry.weapon.baseType;
      text.append(document.createElement("br"), subtitle);
    }

    const toggle = showToggles ? document.createElement("img") : null;

    if (showToggles) {
      toggle.className = "class-selector-check";
      toggle.dataset.className = getSegmentKey(entry);
      toggle.setAttribute("aria-hidden", "true");
      setSelectorToggle(toggle, isSelected);
      item.append(toggle, text);
    } else {
      item.append(text);
    }

    bindSelectorItemPreview(item, entry);

    item.addEventListener("click", () => {
      if (isSelectorLocked || isSpinning) {
        return;
      }

      if (
        currentStage === STAGE.UNIQUE &&
        routeMode === ROUTE.WEAPON &&
        !selectedWeaponClass &&
        entry.weaponClass
      ) {
        enterUniqueStage(entry.weaponClass);
        return;
      }

      if (!showToggles) {
        return;
      }

      const shouldSelect = toggle.dataset.selected !== "true";

      if (!shouldSelect && selectedSegmentKeys.length === 1) {
        return;
      }

      setSelectorToggle(toggle, shouldSelect);

      if (shouldSelect) {
        selectedSegmentKeys.push(getSegmentKey(entry));
      } else {
        selectedSegmentKeys = selectedSegmentKeys.filter((key) => key !== getSegmentKey(entry));
      }

      syncSelectedOrder();
      updateSelectorToggleText();
      syncMultiWheelSegmentSelection();
      markWheelCacheDirty();
      drawWheel();
    });

    selectorList.append(item);
  });
}

function updateSelectorToggleText() {
  if (!shouldShowSelectionToggles()) {
    return;
  }

  selectorToggle.textContent =
    selectedSegmentKeys.length === segmentEntries.length
      ? t("selector.deselectAll")
      : t("selector.selectAll");
}

function toggleAllSegments() {
  if (!shouldShowSelectionToggles() || isSelectorLocked || isSpinning) {
    return;
  }

  playButtonSound("selectorToggle");

  const shouldSelectAll = selectedSegmentKeys.length !== segmentEntries.length;
  const toggles = [...selectorList.querySelectorAll(".class-selector-check")];

  toggles.forEach((toggle) => {
    setSelectorToggle(toggle, shouldSelectAll);
  });

  if (!shouldSelectAll) {
    setSelectorToggle(toggles[0], true);
  }

  selectedSegmentKeys = shouldSelectAll
    ? segmentEntries.map(getSegmentKey)
    : [getSegmentKey(segmentEntries[0])];

  syncSelectedOrder();
  renderSelector();
  updateSelectorToggleText();
  syncMultiWheelSegmentSelection();
  markWheelCacheDirty();
  drawWheel();
}

function syncMultiWheelSegmentSelection() {
  if (!isMultiWheelMode || !participantsShareSegmentPool()) {
    return;
  }

  miniWheelParticipants.forEach((participant) => {
    const validKeys = new Set(participant.segmentEntries.map(getSegmentKey));
    participant.selectedSegmentKeys = selectedSegmentKeys.filter((key) => validKeys.has(key));

    if (participant.selectedSegmentKeys.length === 0 && participant.segmentEntries.length > 0) {
      participant.selectedSegmentKeys = participant.segmentEntries.map(getSegmentKey);
    }

    participant.cacheDirty = true;
  });
}

function unlockSelector() {
  if (isMultiWheelMode && isEliminationStage() && multiEliminationStarted) {
    lockSelector();
    return;
  }

  isSelectorLocked = false;
  selectorPanel.classList.remove("is-locked");
  selectorToggle.disabled = false;
  selectorList.querySelectorAll(".class-selector-item").forEach((item) => {
    item.disabled = false;
  });
  renderSelectionHistory();
}

function lockSelector() {
  hideSelectorPreviewFloat();

  if (
    isEliminationStage() &&
    !preFinishSelectedSegmentKeys &&
    selectedSegmentKeys.length > 1
  ) {
    preFinishSelectedSegmentKeys = [...selectedSegmentKeys];
  }

  isSelectorLocked = true;
  selectorPanel.classList.add("is-locked");
  selectorToggle.disabled = true;
  selectorList.querySelectorAll(".class-selector-item").forEach((item) => {
    item.disabled = true;
  });
  renderSelectionHistory();
}

function restorePreFinishSelection() {
  if (!preFinishSelectedSegmentKeys?.length) {
    return false;
  }

  const validKeys = new Set(segmentEntries.map(getSegmentKey));
  selectedSegmentKeys = preFinishSelectedSegmentKeys.filter((key) => validKeys.has(key));
  preFinishSelectedSegmentKeys = null;
  syncSelectedOrder();
  return true;
}

function getActiveEntries() {
  return segmentEntries.filter((entry) => selectedSegmentKeys.includes(getSegmentKey(entry)));
}

function hideLoader() {
  document.body.classList.remove("loading");
  if (loader) {
    loader.classList.add("hidden");
    loader.setAttribute("aria-hidden", "true");
  }
}

function showLoaderError(error) {
  document.body.classList.remove("loading");

  const message =
    error?.message || t("errors.loadUniques");

  if (loader) {
    loader.classList.remove("hidden");
    loader.innerHTML = `<p class="loader-error">${message}</p>`;
  }
}

function isRemoteImageSrc(src) {
  return /^https?:\/\//.test(src || "");
}

function loadImage(src, timeoutMs = 4000) {
  const url = src || PLACEHOLDER_ICON;
  const cached = imageUrlCache.get(url);

  if (cached instanceof HTMLImageElement) {
    if (cached.complete && cached.naturalWidth > 0) {
      return Promise.resolve(cached);
    }

    if (cached.dataset.failed === "1") {
      return Promise.resolve(null);
    }
  }

  if (cached instanceof Promise) {
    return cached;
  }

  const effectiveTimeout = isRemoteImageSrc(url)
    ? timeoutMs
    : Math.min(timeoutMs, 1500);

  const promise = new Promise((resolve) => {
    const image = new Image();
    let settled = false;

    const finish = (result) => {
      if (settled) {
        return;
      }

      settled = true;
      window.clearTimeout(timer);

      if (result instanceof HTMLImageElement) {
        imageUrlCache.set(url, result);
      } else {
        image.dataset.failed = "1";
        imageUrlCache.set(url, image);
      }

      resolve(result);
    };

    const timer = window.setTimeout(() => finish(null), effectiveTimeout);

    image.onload = () => finish(image);
    image.onerror = () => finish(null);
    image.src = url;
  });

  imageUrlCache.set(url, promise);
  return promise;
}

function scheduleSegmentColorExtraction() {
  if (colorExtractionFrame !== null) {
    window.cancelIdleCallback(colorExtractionFrame);
    colorExtractionFrame = null;
  }

  const entries = [...segmentImages.entries()];
  let index = 0;

  const processBatch = (deadline) => {
    while (index < entries.length) {
      if (deadline && deadline.timeRemaining() <= 0) {
        colorExtractionFrame = window.requestIdleCallback(processBatch);
        return;
      }

      const [key, image] = entries[index];
      index += 1;

      const cachedColor = imageColorCache.get(image.src);
      if (cachedColor) {
        segmentColors.set(key, cachedColor);
        continue;
      }

      const color = safeExtractDominantColor(image);
      imageColorCache.set(image.src, color);
      segmentColors.set(key, color);
    }

    colorExtractionFrame = null;
    markWheelCacheDirty();
    drawWheel();
  };

  if ("requestIdleCallback" in window) {
    colorExtractionFrame = window.requestIdleCallback(processBatch);
    return;
  }

  window.setTimeout(() => processBatch(null), 0);
}

function preloadSegmentImages() {
  segmentImages = new Map();
  segmentColors = new Map();

  const promises = getActiveEntries().map(async (entry) => {
    const key = getSegmentKey(entry);
    const preferred = getEntryImage(entry);
    const iconFallback =
      entry.icon && entry.icon !== preferred ? entry.icon : null;
    const loadedImage =
      (await loadImage(preferred)) ||
      (iconFallback ? await loadImage(iconFallback) : null) ||
      (await loadImage(PLACEHOLDER_ICON, 1000));

    if (!loadedImage) {
      return;
    }

    segmentImages.set(key, loadedImage);
    segmentColors.set(
      key,
      imageColorCache.get(loadedImage.src) || { ...DEFAULT_SEGMENT_COLOR }
    );
  });

  return Promise.all(promises).then(() => {
    scheduleSegmentColorExtraction();
  });
}

async function ensureSegmentImages(entries) {
  const missing = entries.filter((entry) => entry && !segmentImages.has(getSegmentKey(entry)));

  await Promise.all(
    missing.map(async (entry) => {
      const key = getSegmentKey(entry);
      const preferred = getEntryImage(entry);
      const iconFallback = entry.icon && entry.icon !== preferred ? entry.icon : null;
      const loadedImage =
        (await loadImage(preferred)) ||
        (iconFallback ? await loadImage(iconFallback) : null) ||
        (await loadImage(PLACEHOLDER_ICON, 1000));

      if (!loadedImage) {
        return;
      }

      segmentImages.set(key, loadedImage);
      segmentColors.set(
        key,
        imageColorCache.get(loadedImage.src) || { ...DEFAULT_SEGMENT_COLOR }
      );
    })
  );
}

function prefetchCommonWheelImages() {
  const urls = new Set();

  characterData?.baseClasses?.forEach((baseClass) => {
    [baseClass.wheelImage, baseClass.icon, baseClass.finalArtwork]
      .filter(Boolean)
      .forEach((src) => urls.add(src));

    baseClass.ascendancies?.forEach((ascendancy) => {
      [ascendancy.wheelImage, ascendancy.icon, ascendancy.finalArtwork]
        .filter(Boolean)
        .forEach((src) => urls.add(src));
    });
  });

  dataset?.weaponClasses?.forEach((weaponClass) => {
    [weaponClass.wheelImage, weaponClass.weapons?.[0]?.icon]
      .filter(Boolean)
      .forEach((src) => urls.add(src));
  });

  urls.forEach((src) => {
    loadImage(src).catch(() => {});
  });
}

function safeExtractDominantColor(image) {
  try {
    return extractDominantColor(image);
  } catch {
    return { ...DEFAULT_SEGMENT_COLOR };
  }
}

function getBlurredImageCache(image, key) {
  const isUniqueWheel = isUniqueWeaponWheelStage();
  const cacheKey = isUniqueWheel ? `${image.src}:unique` : `${image.src}:normal`;

  if (blurredImageCache.has(cacheKey)) {
    return blurredImageCache.get(cacheKey);
  }

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (isUniqueWheel) {
      const size = 36;
      const pass1 = document.createElement("canvas");
      pass1.width = size;
      pass1.height = size;

      const pass1Context = pass1.getContext("2d");
      pass1Context.filter = "blur(9px) saturate(4.2) brightness(1.35) contrast(1.3)";
      const firstPassDimensions = fitImageDimensions(image, size);
      pass1Context.drawImage(
        image,
        (size - firstPassDimensions.drawWidth) / 2,
        (size - firstPassDimensions.drawHeight) / 2,
        firstPassDimensions.drawWidth,
        firstPassDimensions.drawHeight
      );

      canvas.width = size;
      canvas.height = size;

      context.filter = "blur(16px) saturate(3.6) brightness(1.2)";
      context.drawImage(pass1, 0, 0);
      context.filter = "none";
    } else {
      const size = 72;
      canvas.width = size;
      canvas.height = size;

      context.filter = "blur(18px) saturate(1.35) brightness(0.92)";
      const { drawWidth, drawHeight } = fitImageDimensions(image, size);
      context.drawImage(
        image,
        (size - drawWidth) / 2,
        (size - drawHeight) / 2,
        drawWidth,
        drawHeight
      );
      context.filter = "none";
    }

    blurredImageCache.set(cacheKey, canvas);
    return canvas;
  } catch {
    return null;
  }
}

function extractDominantColor(image) {
  if (!image.width || !image.height) {
    return { ...DEFAULT_SEGMENT_COLOR };
  }

  const sampleSize = 48;
  const canvas = document.createElement("canvas");
  canvas.width = sampleSize;
  canvas.height = sampleSize;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, sampleSize, sampleSize);

  let imageData;

  try {
    imageData = context.getImageData(0, 0, sampleSize, sampleSize);
  } catch {
    return { ...DEFAULT_SEGMENT_COLOR };
  }

  const { data } = imageData;
  let redSum = 0;
  let greenSum = 0;
  let blueSum = 0;
  let weightSum = 0;

  for (let index = 0; index < data.length; index += 4) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const alpha = data[index + 3];

    if (alpha < 48) {
      continue;
    }

    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const brightness = (red + green + blue) / 3;
    const saturation = max === 0 ? 0 : (max - min) / max;

    if (brightness < 28 || brightness > 245) {
      continue;
    }

    if (saturation < 0.08 && brightness < 85) {
      continue;
    }

    const weight = saturation * 2.4 + (brightness / 255) * 0.45;
    redSum += red * weight;
    greenSum += green * weight;
    blueSum += blue * weight;
    weightSum += weight;
  }

  if (weightSum === 0) {
    return { ...DEFAULT_SEGMENT_COLOR };
  }

  return {
    r: Math.round(redSum / weightSum),
    g: Math.round(greenSum / weightSum),
    b: Math.round(blueSum / weightSum),
  };
}

function rgbaColor(color, alpha = 1) {
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
}

function shadeColor(color, amount) {
  const adjust = (channel) => Math.max(0, Math.min(255, Math.round(channel + amount * 255)));

  return {
    r: adjust(color.r),
    g: adjust(color.g),
    b: adjust(color.b),
  };
}

function boostSegmentColor(color, saturationBoost = 1.85) {
  const average = (color.r + color.g + color.b) / 3;
  const boost = (channel) => {
    const delta = channel - average;
    return Math.max(0, Math.min(255, Math.round(average + delta * saturationBoost)));
  };

  return {
    r: boost(color.r),
    g: boost(color.g),
    b: boost(color.b),
  };
}

function getRadialImageRotation(midAngle) {
  return midAngle - Math.PI / 2;
}

function isCharacterWheelStage() {
  return currentStage === STAGE.CHARACTER || currentStage === STAGE.ASCENDANCY;
}

function isUniqueWeaponWheelStage() {
  return currentStage === STAGE.UNIQUE && Boolean(selectedWeaponClass);
}

function isWeaponClassWheelStage() {
  return currentStage === STAGE.WEAPON_CLASS;
}

function isWeaponItemWheelStage() {
  return isWeaponClassWheelStage() || isUniqueWeaponWheelStage();
}

const UNIQUE_WHEEL_CENTER_LIFT = 0.2;
const WEAPON_ITEM_WHEEL_IMAGE_SCALE = 0.7;

function getSegmentAnchorPoint(midAngle, radius, radialFactor, lift = 0) {
  const distance = radius * radialFactor * (1 + lift);

  return {
    x: Math.cos(midAngle) * distance,
    y: Math.sin(midAngle) * distance,
  };
}

function fillSegmentBackground(context, entry, radius, segmentAngle, total = 1) {
  const color = segmentColors.get(getSegmentKey(entry)) || DEFAULT_SEGMENT_COLOR;
  const image = segmentImages.get(getSegmentKey(entry));
  const midAngle = segmentAngle / 2;
  const isSingleSegment = total === 1;
  const isUniqueWheel = isUniqueWeaponWheelStage();
  const centerLift = isUniqueWheel && !isSingleSegment ? UNIQUE_WHEEL_CENTER_LIFT : 0;
  const { x: centerX, y: centerY } = isSingleSegment
    ? { x: 0, y: 0 }
    : getSegmentAnchorPoint(midAngle, radius, 0.48, centerLift);

  const gradient = context.createRadialGradient(
    centerX,
    centerY,
    radius * 0.06,
    centerX,
    centerY,
    radius * 1.02
  );

  if (isUniqueWheel) {
    const vibrantColor = boostSegmentColor(color);

    gradient.addColorStop(0, rgbaColor(shadeColor(vibrantColor, 0.12), 0.18));
    gradient.addColorStop(0.34, rgbaColor(vibrantColor, 0.14));
    gradient.addColorStop(0.72, rgbaColor(shadeColor(vibrantColor, -0.04), 0.12));
    gradient.addColorStop(1, rgbaColor(shadeColor(vibrantColor, -0.28), 0.32));
  } else {
    gradient.addColorStop(0, rgbaColor(shadeColor(color, -0.5), 0.96));
    gradient.addColorStop(0.28, rgbaColor(color, 0.9));
    gradient.addColorStop(0.62, rgbaColor(shadeColor(color, -0.12), 0.78));
    gradient.addColorStop(1, rgbaColor(shadeColor(color, -0.55), 0.94));
  }

  context.fillStyle = gradient;
  context.fill();

  if (!image) {
    return;
  }

  try {
    const key = getSegmentKey(entry);
    const blurredImage = getBlurredImageCache(image, key);

    if (blurredImage) {
      context.save();
      context.globalAlpha = isUniqueWheel ? 1 : 0.72;
      context.globalCompositeOperation = isUniqueWheel ? "screen" : "source-over";
      context.translate(centerX, centerY);
      context.rotate(
        isSingleSegment
          ? 0
          : isCharacterWheelStage()
            ? getRadialImageRotation(midAngle)
            : midAngle + Math.PI / 2
      );

      const backgroundScale = isSingleSegment
        ? 1
        : isWeaponItemWheelStage()
          ? WEAPON_ITEM_WHEEL_IMAGE_SCALE
          : 1;
      const backgroundSize = isSingleSegment
        ? radius * 2.15
        : radius * (isUniqueWheel ? 2.45 : 1.55) * backgroundScale;
      context.drawImage(
        blurredImage,
        -backgroundSize / 2,
        -backgroundSize / 2,
        backgroundSize,
        backgroundSize
      );

      if (isUniqueWheel) {
        context.globalCompositeOperation = "color";
        context.globalAlpha = 0.72;
        context.drawImage(
          blurredImage,
          -backgroundSize / 2,
          -backgroundSize / 2,
          backgroundSize,
          backgroundSize
        );
      }

      context.restore();
    }

    if (!isUniqueWheel && !isSingleSegment) {
      context.save();
      context.globalAlpha = 0.18;
      context.translate(centerX, centerY);
      context.rotate(
        isCharacterWheelStage()
          ? getRadialImageRotation(midAngle)
          : midAngle + Math.PI / 2
      );

      const glowScale = isWeaponClassWheelStage() ? WEAPON_ITEM_WHEEL_IMAGE_SCALE : 1;
      const glowSize = radius * 0.9 * glowScale;
      const glowDimensions = fitImageDimensions(image, glowSize);
      context.drawImage(
        image,
        -glowDimensions.drawWidth / 2,
        -glowDimensions.drawHeight / 2,
        glowDimensions.drawWidth,
        glowDimensions.drawHeight
      );
      context.restore();
    }
  } catch {
    // Keep gradient-only background if image compositing fails.
  }
}

function fitImageDimensions(image, maxSize) {
  const ratio = image.width / image.height;
  let drawWidth = maxSize;
  let drawHeight = maxSize;

  if (ratio >= 1) {
    drawHeight = maxSize / ratio;
  } else {
    drawWidth = maxSize * ratio;
  }

  return { drawWidth, drawHeight };
}

function drawSegmentContent(context, entry, radius, segmentAngle, total) {
  const image = segmentImages.get(getSegmentKey(entry));
  const compact = total > 12;
  const midAngle = segmentAngle / 2;
  const isSingleSegment = total === 1;
  const isUniqueWheel = isUniqueWeaponWheelStage();
  const centerLift = isUniqueWheel && !isSingleSegment ? UNIQUE_WHEEL_CENTER_LIFT : 0;
  const imageCenterDistance = isSingleSegment ? 0 : radius * 0.55 * (1 + centerLift);
  const radialStage = isCharacterWheelStage();

  context.save();
  context.translate(
    Math.cos(midAngle) * imageCenterDistance,
    Math.sin(midAngle) * imageCenterDistance
  );
  context.rotate(
    isSingleSegment
      ? 0
      : radialStage
        ? getRadialImageRotation(midAngle)
        : midAngle + Math.PI / 2
  );

  if (radialStage && !isSingleSegment) {
    context.translate(0, radius * 0.28);
  }

  if (image) {
    const itemWheelScale =
      isSingleSegment ? 1 : isWeaponItemWheelStage() ? WEAPON_ITEM_WHEEL_IMAGE_SCALE : 1;
    const maxSize = isSingleSegment
      ? radius * 1.88
      : (radialStage
          ? compact
            ? radius * 1.05
            : radius * 1.65
          : compact
            ? radius * 0.5
            : radius * 0.88) * itemWheelScale;
    const { drawWidth, drawHeight } = fitImageDimensions(image, maxSize);

    context.shadowColor = "rgba(0, 0, 0, 0.55)";
    context.shadowBlur = compact ? 8 : 12;
    context.drawImage(
      image,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
  }

  context.restore();
}

function updateWheelCache() {
  const activeEntries = getActiveEntries();

  if (activeEntries.length === 0) {
    isWheelCacheDirty = false;
    return;
  }

  syncWheelCacheSize();
  renderWheelSegmentsToCache(wheelCacheContext, wheelCacheCanvas, activeEntries);
  isWheelCacheDirty = false;
}

function renderWheelSegmentsToCache(cacheContext, cacheCanvas, activeEntries) {
  if (activeEntries.length === 0) {
    return;
  }

  try {
    const centerX = cacheCanvas.width / 2;
    const centerY = cacheCanvas.height / 2;
    const radius = Math.min(centerX, centerY) - 8;
    const segmentAngle = (Math.PI * 2) / activeEntries.length;

    cacheContext.clearRect(0, 0, cacheCanvas.width, cacheCanvas.height);

    activeEntries.forEach((entry, index) => {
      const startAngle = index * segmentAngle;

      cacheContext.save();
      cacheContext.translate(centerX, centerY);
      cacheContext.rotate(startAngle);
      cacheContext.beginPath();
      cacheContext.moveTo(0, 0);
      cacheContext.arc(0, 0, radius, 0, segmentAngle);
      cacheContext.closePath();
      cacheContext.save();
      cacheContext.clip();
      fillSegmentBackground(
        cacheContext,
        entry,
        radius,
        segmentAngle,
        activeEntries.length
      );
      drawSegmentContent(cacheContext, entry, radius, segmentAngle, activeEntries.length);
      cacheContext.restore();
      cacheContext.strokeStyle = "#111318";
      cacheContext.lineWidth = 1.5;
      cacheContext.stroke();
      cacheContext.restore();
    });

    if (activeEntries.length > 1) {
      activeEntries.forEach((_, index) => {
        const markerAngle = index * segmentAngle;
        const pegX = centerX + Math.cos(markerAngle) * (radius - 5);
        const pegY = centerY + Math.sin(markerAngle) * (radius - 5);
        const pegGradient = cacheContext.createRadialGradient(
          pegX - 4,
          pegY - 4,
          2,
          pegX,
          pegY,
          10
        );

        pegGradient.addColorStop(0, "#fff1a8");
        pegGradient.addColorStop(0.45, "#d6a63f");
        pegGradient.addColorStop(1, "#7a5018");

        cacheContext.beginPath();
        cacheContext.arc(pegX, pegY, 10, 0, Math.PI * 2);
        cacheContext.fillStyle = pegGradient;
        cacheContext.fill();
        cacheContext.strokeStyle = "rgba(255, 255, 255, 0.45)";
        cacheContext.lineWidth = 2;
        cacheContext.stroke();
      });
    }
  } catch (error) {
    console.error("Failed to render wheel:", error);
  }
}

function drawWheel() {
  if (isMultiWheelMode) {
    drawAllMiniWheels();
    return;
  }

  syncWheelCacheSize();

  if (isWheelCacheDirty) {
    updateWheelCache();
  }

  const centerX = wheelCanvas.width / 2;
  const centerY = wheelCanvas.height / 2;

  wheelContext.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);

  if (getActiveEntries().length === 0) {
    wheelContext.fillStyle = "#9a9488";
    wheelContext.font = '600 16px "Fontin", serif';
    wheelContext.textAlign = "center";
    wheelContext.fillText(t("wheel.selectAtLeastOne"), centerX, centerY);
    return;
  }

  wheelContext.save();
  wheelContext.translate(centerX, centerY);
  wheelContext.rotate(wheelRotation);
  wheelContext.drawImage(wheelCacheCanvas, -centerX, -centerY);
  wheelContext.restore();
}

function getSegmentAtPointer() {
  const activeEntries = getActiveEntries();
  const segmentAngle = (Math.PI * 2) / activeEntries.length;
  const angleUnderPointer = normalizeAngle(POINTER_ANGLE - wheelRotation);

  return Math.floor(angleUnderPointer / segmentAngle);
}

function pushPointer() {
  wheelPointer.classList.remove("is-pushed");
  void wheelPointer.offsetWidth;
  wheelPointer.classList.add("is-pushed");
}

function getRandomEntry(entries) {
  const randomIndex = Math.floor(Math.random() * entries.length);
  return {
    index: randomIndex,
    entry: entries[randomIndex],
  };
}

function spinWheelToEntry(selected) {
  cancelSpinAnimation();

  const activeEntries = getActiveEntries();
  const segmentAngle = (Math.PI * 2) / activeEntries.length;
  const selectedSegmentStart = selected.index * segmentAngle;
  const randomPointInSegment = selectedSegmentStart + Math.random() * segmentAngle;
  const targetAngle = POINTER_ANGLE - randomPointInSegment;
  const extraSpins = 3 + Math.floor(Math.random() * 3);
  const startRotation = wheelRotation;
  const rotationChange =
    ((targetAngle - startRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  const endRotation = startRotation + extraSpins * Math.PI * 2 + rotationChange;
  const startTime = performance.now();

  isSpinning = true;
  previousSegmentIndex = getSegmentAtPointer();
  playBrSpinSound();
  spinSkipContext = {
    type: "target",
    endRotation,
    entry: selected.entry,
  };
  showSkipSpinButton();

  function animateSpin(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / SPIN_DURATION, 1);
    const easedProgress = easeOutCubic(progress);

    wheelRotation = startRotation + (endRotation - startRotation) * easedProgress;
    drawWheel();
    updateWheelSegmentFeedback();

    if (progress < 1) {
      spinAnimationFrame = requestAnimationFrame(animateSpin);
      return;
    }

    finishSpinAnimation(selected.entry, endRotation);
  }

  spinAnimationFrame = requestAnimationFrame(animateSpin);
}

function spinWheelWithMomentum(initialVelocity) {
  cancelSpinAnimation();

  let angularVelocity = initialVelocity;
  let lastTime = performance.now();

  isSpinning = true;
  previousSegmentIndex = getSegmentAtPointer();
  playBrSpinSound();
  spinSkipContext = { type: "momentum" };
  showSkipSpinButton();

  function animateMomentum(currentTime) {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    if (deltaTime <= 0) {
      spinAnimationFrame = requestAnimationFrame(animateMomentum);
      return;
    }

    wheelRotation += angularVelocity * deltaTime;
    angularVelocity *= Math.exp(-DRAG_FRICTION * deltaTime);
    drawWheel();
    updateWheelSegmentFeedback();

    if (Math.abs(angularVelocity) > DRAG_STOP_VELOCITY) {
      spinAnimationFrame = requestAnimationFrame(animateMomentum);
      return;
    }

    const entry = getEntryAtPointer();

    if (!entry) {
      cancelSpinAnimation();
      stopBrSpinSound();
      isSpinning = false;
      previousSegmentIndex = null;
      spinSkipContext = null;
      hideSkipSpinButton();
      unlockSelector();
      return;
    }

    pendingElimination = {
      index: getSegmentAtPointer(),
      entry,
    };
    finishSpinAnimation(entry);
  }

  spinAnimationFrame = requestAnimationFrame(animateMomentum);
}

function handleSpinComplete(entry) {
  if (isEliminationStage()) {
    showEliminatedResult(entry);
    return;
  }

  if (currentStage === STAGE.UNIQUE) {
    selectedSegmentKeys = [getSegmentKey(entry)];
    markWheelCacheDirty();
    drawWheel();
    showFinalResult(entry);
    return;
  }

  if (isFullFlow()) {
    if (currentStage === STAGE.CHARACTER) {
      playPhaseAdvanceSound();
      enterAscendancyStage(entry.baseClass);
      return;
    }

    if (currentStage === STAGE.ASCENDANCY) {
      playPhaseAdvanceSound();
      enterWeaponClassStageFromAscendancy(entry);
      return;
    }

    if (currentStage === STAGE.WEAPON_CLASS) {
      showWeaponClassPickResult(entry);
      return;
    }
  }

  if (isCharacterFlow()) {
    if (currentStage === STAGE.CHARACTER) {
      playPhaseAdvanceSound();
      enterAscendancyStage(entry.baseClass);
      return;
    }

    if (currentStage === STAGE.ASCENDANCY) {
      showStagePickResult(entry);
      return;
    }
  }

  if (routeMode === ROUTE.WEAPON && currentStage === STAGE.WEAPON_CLASS) {
    showWeaponClassPickResult(entry);
    return;
  }

  showStagePickResult(entry);
}

function showStagePickResult(entry) {
  let message = "";
  let portrait = getEntryImage(entry);
  let link = null;
  let linkLabel = t("modal.viewNinja");

  if (currentStage === STAGE.CHARACTER) {
    message = t("congrats.play", { label: entry.label.toUpperCase() });
    portrait = getFinalArtwork(entry);
  } else if (currentStage === STAGE.ASCENDANCY) {
    selectedBaseClass = entry.baseClass;
    selectedAscendancy = entry.ascendancy;
    message = t("congrats.play", { label: entry.label.toUpperCase() });
    portrait = getFinalArtwork(entry);
    link = getBuildUrl(entry.label);
    linkLabel = t("modal.findBuilds");
  } else if (currentStage === STAGE.WEAPON_CLASS) {
    message = t("congrats.useWeapons", { label: entry.label.toUpperCase() });
  }

  isFinished = isCharacterFlow() || !isFullFlow();
  playFinalSound();
  showModal(message, portrait, true, link, linkLabel, null, entry.icon || null);
  renderSelectionHistory();
}

function showWeaponClassPickResult(entry) {
  pendingWeaponClassEntry = entry;
  selectedWeaponClass = entry.weaponClass;
  selectedSegmentKeys = [getSegmentKey(entry)];
  markWheelCacheDirty();
  drawWheel();

  isWeaponClassPickModalActive = true;
  isFinished = false;
  playFinalSound();

  let message = t("congrats.useWeapons", { label: entry.label.toUpperCase() });
  let classPortrait = null;

  if (isFullFlow() && selectedAscendancy) {
    message = t("congrats.fullWeaponClass", {
      baseClass: selectedBaseClass?.name?.toUpperCase() || "",
      ascendancy: selectedAscendancy.name.toUpperCase(),
      weaponClass: entry.label.toUpperCase(),
    });
    classPortrait = getFinalArtwork(selectedAscendancy);
  }

  showModal(
    message,
    getEntryImage(entry),
    true,
    null,
    null,
    classPortrait,
    entry.icon || null,
    selectedAscendancy?.icon || null
  );

  updateModalOkLabel(true);

  if (modalUniqueWheelLabel) {
    modalUniqueWheelLabel.dataset.i18n = "modal.continueToUnique";
    modalUniqueWheelLabel.textContent = t("modal.continueToUnique");
  }

  modalUniqueWheel?.classList.toggle("hidden", !weaponClassHasUniques(entry.weaponClass));
  modalContent.classList.add("is-weapon-class-pick-popup");
  renderSelectionHistory();
}

function showFinalResult(entry) {
  isFinished = true;
  selectedUniqueWeapon = entry.weapon || null;
  playFinalSound();

  let message = t("congrats.buildWith", { label: getSegmentLabel(entry).toUpperCase() });
  let portrait = getEntryImage(entry);
  let link = entry.weapon?.ninjaUrl || null;
  let linkLabel = t("modal.viewNinja");

  let classPortrait = null;

  if (routeMode === ROUTE.FULL && selectedAscendancy) {
    message = t("congrats.fullBuild", {
      ascendancy: selectedAscendancy.name.toUpperCase(),
      unique: getSegmentLabel(entry).toUpperCase(),
    });
    classPortrait = getFinalArtwork(selectedAscendancy);
    link = getBuildUrl(selectedAscendancy.name, entry.weapon?.name || getSegmentLabel(entry));
    linkLabel = t("modal.findBuilds");
  }

  renderModalWeaponDetails(entry.weapon || null);

  showModal(
    message,
    portrait,
    true,
    link,
    linkLabel,
    classPortrait,
    entry.icon || null,
    selectedAscendancy?.icon || null
  );
  renderSelectionHistory();
}

function renderEliminationModalContent(entry, roundNumber, totalRounds, remainingCount) {
  modalText.replaceChildren();

  const roundEl = document.createElement("div");
  roundEl.className = "elimination-round";
  roundEl.textContent = t("modal.eliminationRound", {
    current: roundNumber,
    total: totalRounds,
  });

  const nameEl = document.createElement("div");
  nameEl.className = "elimination-name";

  const nameTextEl = document.createElement("span");
  nameTextEl.className = "elimination-name-text";
  nameTextEl.textContent = getSegmentLabel(entry);
  nameEl.append(nameTextEl);

  const eliminatedEl = document.createElement("div");
  eliminatedEl.className = "eliminated-text";
  eliminatedEl.textContent = t("modal.eliminated");

  const remainingEl = document.createElement("div");
  remainingEl.className = "elimination-remaining";
  remainingEl.textContent = t("modal.eliminationRemaining", {
    count: remainingCount,
  });

  modalText.append(roundEl, nameEl, eliminatedEl, remainingEl);
}

function updateModalOkLabel(useRestartLabel) {
  if (!modalOkLabel) {
    return;
  }

  modalOkLabel.dataset.i18n = useRestartLabel ? "modal.restart" : "modal.ok";
  modalOkLabel.textContent = t(modalOkLabel.dataset.i18n);
}

function showModal(
  message,
  portraitSrc,
  isFinal = false,
  ninjaUrl = null,
  linkLabel = t("modal.viewNinja"),
  classPortraitSrc = null,
  portraitFallbackSrc = null,
  classPortraitFallbackSrc = null,
  portraitAlt = null
) {
  clearEliminationEffects();
  const altText =
    portraitAlt ||
    (typeof message === "string" ? message.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : getSegmentLabel(message));
  const showDualPortrait = isFinal && classPortraitSrc;
  const isEliminationPopup = message === null && !isFinal;

  modalPortrait.onerror = () => {
    if (isSacanagemModalActive) {
      return;
    }

    modalPortrait.onerror = null;
    modalPortrait.src =
      portraitFallbackSrc || PLACEHOLDER_ICON;
  };
  modalPortrait.src = portraitSrc || PLACEHOLDER_ICON;
  modalPortrait.alt = altText;
  modalPortrait.className = isFinal ? "popup-portrait final-popup-image" : "popup-portrait";

  if (modalClassPortrait) {
    const hideClassPortrait = () => {
      modalClassPortrait.onload = null;
      modalClassPortrait.onerror = null;
      modalClassPortrait.classList.add("hidden");
      modalContent.classList.remove("is-dual-portrait");
    };

    const revealClassPortrait = () => {
      if (isSacanagemModalActive || isEliminationPopup) {
        return false;
      }

      if (!modalClassPortrait.complete || modalClassPortrait.naturalWidth === 0) {
        return false;
      }

      modalClassPortrait.onload = null;
      modalClassPortrait.onerror = null;
      modalClassPortrait.classList.remove("hidden");
      modalContent.classList.add("is-dual-portrait");
      return true;
    };

    modalClassPortrait.alt = altText;

    if (isEliminationPopup) {
      hideClassPortrait();
      modalClassPortrait.src = "";
    } else {
      hideClassPortrait();

      if (showDualPortrait) {
        modalClassPortrait.onload = () => {
          if (isSacanagemModalActive || isEliminationPopup) {
            return;
          }

          revealClassPortrait();
        };
        modalClassPortrait.onerror = () => {
          if (isSacanagemModalActive || isEliminationPopup) {
            return;
          }

          if (classPortraitFallbackSrc && modalClassPortrait.src !== classPortraitFallbackSrc) {
            modalClassPortrait.src = classPortraitFallbackSrc;
            return;
          }
          hideClassPortrait();
        };
        modalClassPortrait.src = "";
        modalClassPortrait.src = classPortraitSrc;
        revealClassPortrait();
      } else {
        modalClassPortrait.src = "";
      }
    }
  }

  modalContent.classList.toggle("is-final-popup", isFinal);
  modalContent.classList.remove("is-sacanagem-popup");
  modalContent.classList.toggle("is-elimination-popup", message === null && !isFinal);
  isSacanagemModalActive = false;
  modalOk.classList.remove("hidden");

  if (!isMultiResultsModalActive) {
    updateModalOkLabel(isFinal && isFinished && !isWeaponClassPickModalActive);
  }

  modalUniqueWheel?.classList.add("hidden");
  modalDownloadPng?.classList.toggle("hidden", !shouldShowResultDownload(isFinal));
  modalSacanagemActions?.classList.add("hidden");
  modalContent.classList.remove("is-weapon-class-pick-popup");
  modalReminder.classList.toggle("hidden", !isFinal);

  if (!isFinal) {
    renderModalWeaponDetails(null);
  }
  ninjaLink.classList.toggle("hidden", !ninjaUrl);
  ninjaLink.href = ninjaUrl || "#";
  if (ninjaLinkLabel) {
    ninjaLinkLabel.textContent = linkLabel;
  }

  if (message !== null) {
    if (!isFinal) {
      modalText.innerHTML = message;
    } else {
      modalText.textContent = message;
    }
  }

  document.body.classList.add("popup-active");
  modalOverlay.classList.remove("hidden");

  if (message === null && !isFinal && !isMultiResultsModalActive) {
    playEliminationEffects();
  }
}

function clearEliminationEffects() {
  eliminationEffectTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  eliminationEffectTimeouts = [];
  bloodSplatter.classList.remove("show");
  modalContent.classList.remove("shake");
}

function scheduleEliminationEffect(callback, delay) {
  const timeoutId = window.setTimeout(callback, delay);
  eliminationEffectTimeouts.push(timeoutId);
  return timeoutId;
}

function playEliminationEffects() {
  clearEliminationEffects();

  if (!canPlaySound()) {
    return;
  }

  reloadSound.currentTime = 0;
  reloadSound.play().catch(() => {});

  scheduleEliminationEffect(() => {
    if (!canPlaySound()) {
      return;
    }

    gunshotSound.currentTime = 0;
    gunshotSound.play().catch(() => {});

    modalContent.classList.add("shake");
    scheduleEliminationEffect(() => {
      modalContent.classList.remove("shake");
    }, SHAKE_DURATION);

    scheduleEliminationEffect(() => {
      if (modalContent.classList.contains("is-final-popup")) {
        return;
      }

      const randomX = (Math.random() - 0.5) * BLOOD_RANDOM_RANGE;
      const randomY = (Math.random() - 0.5) * BLOOD_RANDOM_RANGE;

      bloodSplatter.style.transform =
        `translate(calc(-50% + ${randomX}px), calc(-50% + ${randomY + BLOOD_VERTICAL_OFFSET}px)) scale(0.9)`;
      bloodSplatter.classList.add("show");
    }, BLOOD_DELAY);
  }, GUNSHOT_DELAY);
}

function hideModal() {
  clearEliminationEffects();
  modalOverlay.classList.add("hidden");
  document.body.classList.remove("popup-active");
  modalContent.classList.remove(
    "is-sacanagem-popup",
    "is-elimination-popup",
    "is-weapon-class-pick-popup",
    "is-multi-results-popup"
  );
  isSacanagemModalActive = false;
  isWeaponClassPickModalActive = false;
  isMultiResultsModalActive = false;
  pendingMultiStageAdvance = null;
  pendingWeaponClassEntry = null;
  modalOk.classList.remove("hidden");
  updateModalOkLabel(false);
  modalUniqueWheel?.classList.add("hidden");
  modalDownloadPng?.classList.add("hidden");
  modalSacanagemActions?.classList.add("hidden");
  renderModalWeaponDetails(null);
}

function waitForExportImages(root) {
  const images = [...root.querySelectorAll("img")].filter((image) => image.getAttribute("src")?.trim());

  return Promise.all(
    images.map(
      (image) =>
        new Promise((resolve) => {
          if (image.complete && image.naturalWidth > 0) {
            resolve();
            return;
          }

          image.onload = () => resolve();
          image.onerror = () => resolve();
        })
    )
  );
}

function cleanupExportImages(root) {
  root.querySelectorAll("img").forEach((image) => {
    const src = image.getAttribute("src")?.trim();

    if (!src || image.classList.contains("hidden")) {
      image.remove();
    }
  });
}

function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildResultExportClone(userName) {
  const clone = modalContent.cloneNode(true);
  const isDualPortrait = modalContent.classList.contains("is-dual-portrait");
  const exportDateTime = formatExportDateTime();

  clone.removeAttribute("id");
  clone.classList.remove(
    "is-elimination-popup",
    "is-sacanagem-popup",
    "is-weapon-class-pick-popup",
    "shake",
    "hidden"
  );
  clone.classList.add("is-final-popup", "is-export-capture");
  clone.classList.toggle("is-dual-portrait", isDualPortrait);

  const clonePortrait = clone.querySelector("#modalPortrait");
  const cloneClassPortrait = clone.querySelector("#modalClassPortrait");

  if (clonePortrait && modalPortrait?.src) {
    clonePortrait.src = modalPortrait.src;
    clonePortrait.alt = modalPortrait.alt;
    clonePortrait.className = "popup-portrait final-popup-image";
  } else {
    clonePortrait?.remove();
  }

  if (cloneClassPortrait) {
    if (modalClassPortrait && !modalClassPortrait.classList.contains("hidden") && modalClassPortrait.src) {
      cloneClassPortrait.src = modalClassPortrait.src;
      cloneClassPortrait.alt = modalClassPortrait.alt;
      cloneClassPortrait.className = "popup-portrait final-popup-image";
      clone.classList.add("is-dual-portrait");
    } else {
      cloneClassPortrait.remove();
      clone.classList.remove("is-dual-portrait");
    }
  }

  const cloneWeaponDetails = clone.querySelector("#modalWeaponDetails");
  if (cloneWeaponDetails && modalWeaponDetails) {
    cloneWeaponDetails.replaceChildren(...modalWeaponDetails.cloneNode(true).childNodes);
    cloneWeaponDetails.className = modalWeaponDetails.className;
  }

  const cloneText = clone.querySelector("#modalText");
  if (cloneText && modalText) {
    cloneText.textContent = modalText.textContent;
  }

  clone.querySelector(".popup-actions")?.remove();
  clone.querySelector(".popup-download-action")?.remove();
  clone.querySelector(".blood-splatter")?.remove();
  clone.querySelector(".popup-portrait-frame")?.remove();
  cleanupExportImages(clone);

  const cloneReminder = clone.querySelector("#modalReminder");
  if (cloneReminder) {
    cloneReminder.classList.remove("hidden");
    cloneReminder.textContent = modalReminder?.textContent || t("modal.reminder");
  }

  const pactElement = document.createElement("p");
  pactElement.className = "popup-export-pact";
  pactElement.textContent = t("modal.exportPact", {
    name: userName,
    datetime: exportDateTime,
  });

  if (cloneReminder) {
    cloneReminder.insertAdjacentElement("afterend", pactElement);
  } else {
    clone.appendChild(pactElement);
  }

  return clone;
}

function formatExportDateTime(date = new Date()) {
  return new Intl.DateTimeFormat(getLocale(), {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function sanitizeExportFileName(userName) {
  return userName
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 30);
}

function promptUserName() {
  if (!namePromptOverlay || !namePromptInput) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    namePromptResolver = resolve;
    namePromptInput.value = "";
    namePromptOverlay.classList.remove("hidden");
    window.requestAnimationFrame(() => {
      namePromptInput.focus();
    });
  });
}

function closeNamePrompt(userName = null) {
  namePromptOverlay?.classList.add("hidden");

  if (namePromptResolver) {
    namePromptResolver(userName);
    namePromptResolver = null;
  }
}

function confirmNamePrompt() {
  const userName = namePromptInput?.value.trim();

  if (!userName) {
    namePromptInput?.classList.add("is-invalid");
    namePromptInput?.focus();
    return;
  }

  namePromptInput?.classList.remove("is-invalid");
  closeNamePrompt(userName);
}

function cancelNamePrompt() {
  closeNamePrompt(null);
}

async function downloadResultPng(userName) {
  if (!modalContent || typeof htmlToImage === "undefined" || !userName) {
    return;
  }

  playButtonSound("modalOk");

  const exportRoot = document.createElement("div");
  exportRoot.className = "result-export-container";
  exportRoot.setAttribute("aria-hidden", "true");

  const clone = buildResultExportClone(userName);
  exportRoot.appendChild(clone);
  document.body.appendChild(exportRoot);

  try {
    await document.fonts.ready;
    await waitForExportImages(clone);

    const blob = await htmlToImage.toBlob(clone, {
      pixelRatio: 2,
      cacheBust: true,
      skipFonts: true,
      backgroundColor: "transparent",
    });

    if (!blob) {
      throw new Error("PNG export returned empty blob");
    }

    const safeName = sanitizeExportFileName(userName) || "result";
    triggerBlobDownload(blob, `wheelof-${safeName}-${Date.now()}.png`);
  } catch (error) {
    console.error("Failed to export result PNG", error);
  } finally {
    exportRoot.remove();
  }
}

async function handleModalDownloadPngClick() {
  const userName = await promptUserName();

  if (!userName) {
    return;
  }

  await downloadResultPng(userName);
}

function clearFinalModalPresentation() {
  if (modalClassPortrait) {
    modalClassPortrait.onload = null;
    modalClassPortrait.onerror = null;
    modalClassPortrait.src = "";
    modalClassPortrait.classList.add("hidden");
  }

  modalPortrait.onload = null;
  modalPortrait.onerror = null;
  modalReminder?.classList.add("hidden");
  ninjaLink?.classList.add("hidden");
  renderModalWeaponDetails(null);
}

function showSacanagemModal() {
  isSacanagemModalActive = true;
  clearEliminationEffects();
  clearFinalModalPresentation();

  modalPortrait.src = SACANAGEM_IMAGE;
  modalPortrait.alt = t("modal.sacanagem");
  modalPortrait.className = "popup-portrait sacanagem-image";

  modalContent.classList.remove("is-final-popup", "is-dual-portrait");
  modalContent.classList.add("is-sacanagem-popup");
  modalOk.classList.add("hidden");
  modalDownloadPng?.classList.add("hidden");
  modalSacanagemActions?.classList.remove("hidden");
  modalText.replaceChildren();
  modalText.textContent = t("modal.sacanagem");
  playSacanagemSound();

  document.body.classList.add("popup-active");
  modalOverlay.classList.remove("hidden");
}

function handleSacanagemSorry() {
  playButtonSound("modalOk");
  hideModal();
}

function showEliminatedResult(entry) {
  if (eliminationRoundNumber === 0) {
    eliminationTotalCount = Math.max(selectedSegmentKeys.length - 1, 1);
  }

  eliminationRoundNumber += 1;
  const remainingCount = Math.max(selectedSegmentKeys.length - 1, 0);

  renderEliminationModalContent(
    entry,
    eliminationRoundNumber,
    eliminationTotalCount,
    remainingCount
  );

  showModal(
    null,
    getEntryImage(entry),
    false,
    null,
    t("modal.viewNinja"),
    null,
    entry.icon || null,
    null,
    getSegmentLabel(entry)
  );
}

function handleEliminationWinner(entry) {
  if (currentStage === STAGE.UNIQUE) {
    selectedSegmentKeys = [getSegmentKey(entry)];
    markWheelCacheDirty();
    drawWheel();
    showFinalResult(entry);
    return;
  }

  if (currentStage === STAGE.CHARACTER) {
    playPhaseAdvanceSound();
    enterAscendancyStage(entry.baseClass);
    return;
  }

  if (currentStage === STAGE.ASCENDANCY) {
    if (isFullFlow()) {
      playPhaseAdvanceSound();
      enterWeaponClassStageFromAscendancy(entry);
      return;
    }

    showStagePickResult(entry);
    return;
  }

  if (currentStage === STAGE.WEAPON_CLASS) {
    showWeaponClassPickResult(entry);
    return;
  }
}

function handleModalUniqueWheelClick() {
  if (handleMultiModalUniqueWheelClick()) {
    return;
  }

  if (!isWeaponClassPickModalActive || !pendingWeaponClassEntry) {
    return;
  }

  playButtonSound("modalOk");

  const entry = pendingWeaponClassEntry;
  hideModal();
  playPhaseAdvanceSound();
  enterUniqueStage(entry.weaponClass);
}

function handleModalOkClick() {
  if (isSacanagemModalActive) {
    return;
  }

  if (handleMultiModalOkClick()) {
    return;
  }

  playButtonSound("modalOk");

  if (isWeaponClassPickModalActive) {
    playButtonSound("restart");
    restartCurrentRoute();
    return;
  }

  if (isFinished) {
    playButtonSound("restart");

    if (isMultiWheelMode) {
      restartMultiWheelSession();
    } else {
      restartCurrentRoute();
    }

    return;
  }

  hideModal();

  const eliminatedKey = pendingElimination ? getSegmentKey(pendingElimination.entry) : null;

  if (eliminatedKey) {
    selectedSegmentKeys = selectedSegmentKeys.filter((key) => key !== eliminatedKey);
    pendingElimination = null;
    syncSelectedOrder();
    unlockSelector();
    renderSelector();
    updateSelectorToggleText();
    markWheelCacheDirty();
    drawWheel();

    if (selectedSegmentKeys.length === 1) {
      handleEliminationWinner(getActiveEntries()[0]);
    }
  }
}

function canInteractWithWheel() {
  if (!isRouteSelected() || isSpinning || isFinished) {
    return false;
  }

  const activeEntries = getActiveEntries();

  return activeEntries.length > 1;
}

function handleWheelClick() {
  unlockAudio();

  if (wheelDragState.hasMoved) {
    wheelDragState.hasMoved = false;
    return;
  }

  if (!canInteractWithWheel()) {
    const activeEntries = getActiveEntries();

    if (isRouteSelected() && !isSpinning && activeEntries.length === 1) {
      showSacanagemModal();
    }

    return;
  }

  lockSelector();
  pendingElimination = getRandomEntry(getActiveEntries());
  spinWheelToEntry(pendingElimination);
}

function handleWheelPointerDown(event) {
  if (event.button !== undefined && event.button !== 0) {
    return;
  }

  unlockAudio();

  if (!canInteractWithWheel()) {
    return;
  }

  wheelDragState.isDragging = true;
  wheelDragState.hasMoved = false;
  wheelDragState.pointerId = event.pointerId;
  wheelDragState.lastPointerAngle = getPointerAngleFromEvent(event);
  wheelDragState.lastMoveTime = 0;
  wheelDragState.totalDragRotation = 0;
  wheelDragState.velocitySamples = [];
  previousSegmentIndex = getSegmentAtPointer();

  wheelCanvas.setPointerCapture(event.pointerId);
  wheelCanvas.classList.add("is-dragging");
}

function handleWheelPointerMove(event) {
  if (!wheelDragState.isDragging || event.pointerId !== wheelDragState.pointerId) {
    return;
  }

  const pointerAngle = getPointerAngleFromEvent(event);
  const deltaAngle =
    normalizeAngleDelta(pointerAngle - wheelDragState.lastPointerAngle) * DRAG_ROTATION_GAIN;
  const timestamp = performance.now();

  wheelDragState.lastPointerAngle = pointerAngle;
  wheelDragState.totalDragRotation += Math.abs(deltaAngle);

  if (wheelDragState.totalDragRotation >= DRAG_CLICK_THRESHOLD) {
    wheelDragState.hasMoved = true;
  }

  if (deltaAngle === 0) {
    return;
  }

  trackDragVelocity(deltaAngle, timestamp);
  wheelRotation += deltaAngle;
  drawWheel();
  updateWheelSegmentFeedback();
}

function finishWheelDrag(event) {
  if (!wheelDragState.isDragging || event.pointerId !== wheelDragState.pointerId) {
    return;
  }

  wheelDragState.isDragging = false;
  wheelDragState.pointerId = null;
  wheelCanvas.classList.remove("is-dragging");

  if (wheelCanvas.hasPointerCapture(event.pointerId)) {
    wheelCanvas.releasePointerCapture(event.pointerId);
  }

  if (!wheelDragState.hasMoved) {
    previousSegmentIndex = null;
    return;
  }

  const releaseVelocity = getDragReleaseVelocity();

  wheelDragState.velocitySamples = [];

  if (Math.abs(releaseVelocity) < DRAG_MIN_VELOCITY) {
    previousSegmentIndex = null;
    return;
  }

  lockSelector();
  spinWheelWithMomentum(releaseVelocity);
}

function handleWheelPointerUp(event) {
  finishWheelDrag(event);
}

function handleWheelPointerCancel(event) {
  finishWheelDrag(event);
}

function updateModeToggleVisuals() {
  if (!ELIMINATION_MODE_ENABLED) {
    isClassicMode = true;
  }

  modeControls?.classList.toggle("is-elimination-disabled", !ELIMINATION_MODE_ENABLED);
  modeToggleSwitch?.classList.toggle("is-disabled", !ELIMINATION_MODE_ENABLED);
  modeToggleSwitch?.toggleAttribute("disabled", !ELIMINATION_MODE_ENABLED);
  modeToggleSwitch?.setAttribute(
    "title",
    ELIMINATION_MODE_ENABLED ? t("mode.switchAria") : t("mode.unavailable")
  );
  modeToggleImage.src = isClassicMode ? "images/classic.png" : "images/elimination.png";

  modeLabels.forEach((label) => {
    const isElimination = label.dataset.mode === "elimination";
    const isActive =
      (label.dataset.mode === "classic" && isClassicMode) ||
      (isElimination && !isClassicMode);

    label.classList.toggle("active", isActive);
    label.classList.toggle("inactive", !isActive);
    label.classList.toggle("is-disabled", isElimination && !ELIMINATION_MODE_ENABLED);
  });
}

function handleModeToggleClick() {
  if (!ELIMINATION_MODE_ENABLED) {
    return;
  }

  if (!supportsEliminationStage() || isSpinning || isSelectorLocked) {
    return;
  }

  playButtonSound("modeToggle");
  isClassicMode = !isClassicMode;
  eliminationRoundNumber = 0;
  eliminationTotalCount = 0;
  multiEliminationStarted = false;
  saveEliminationModePreference();
  updateModeToggleVisuals();

  if (isMultiWheelMode) {
    resetMiniWheelStageState();
    drawAllMiniWheels();
  }
}

function isMultiPlayModeSelected() {
  return playMode === PLAY_MODE.MULTI;
}

function setPlayMode(mode) {
  playMode = mode === PLAY_MODE.MULTI ? PLAY_MODE.MULTI : PLAY_MODE.SINGLE;
  playModeSingle?.classList.toggle("is-active", playMode === PLAY_MODE.SINGLE);
  playModeMulti?.classList.toggle("is-active", playMode === PLAY_MODE.MULTI);
  playModeSingle?.setAttribute("aria-pressed", String(playMode === PLAY_MODE.SINGLE));
  playModeMulti?.setAttribute("aria-pressed", String(playMode === PLAY_MODE.MULTI));
  multiParticipantsPanel?.classList.toggle("is-hidden", playMode !== PLAY_MODE.MULTI);
  multiParticipantsError?.classList.add("is-hidden");
  multiParticipantsInput?.classList.remove("is-invalid");

  if (!isHydratingFromUrl) {
    syncAppUrl({ replace: true });
  }
}

function initMultiWheelFromPlayModeState() {
  if (!isMultiPlayModeSelected()) {
    clearMiniWheelMode();
    return;
  }

  const validation = validateMultiParticipants();

  if (!validation.valid) {
    clearMiniWheelMode();
    return;
  }

  initMiniWheelParticipants(validation.names);
}

function parseParticipantNames(text) {
  const seen = new Set();

  return (text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) {
        return false;
      }

      const key = line.toLowerCase();

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
}

function getMultiParticipantNames() {
  return parseParticipantNames(multiParticipantsInput?.value || "");
}

function getActiveMultiWheelParticipantNames() {
  if (isMultiWheelMode && miniWheelParticipants.length > 0) {
    return miniWheelParticipants.map((participant) => participant.name);
  }

  return getMultiParticipantNames();
}

function syncMultiParticipantsInput(names) {
  if (multiParticipantsInput) {
    multiParticipantsInput.value = names.join("\n");
  }
}

function validateMultiParticipants() {
  const names = getMultiParticipantNames();

  if (names.length < 2) {
    return { valid: false, errorKey: "participantsError", names };
  }

  if (names.length > MAX_MULTI_PARTICIPANTS) {
    return { valid: false, errorKey: "participantsErrorMax", names };
  }

  return { valid: true, errorKey: null, names };
}

function showMultiParticipantsError(errorKey = "participantsError") {
  if (multiParticipantsError) {
    multiParticipantsError.dataset.i18n = `playMode.${errorKey}`;
    multiParticipantsError.textContent = t(`playMode.${errorKey}`, {
      max: MAX_MULTI_PARTICIPANTS,
    });
    multiParticipantsError.classList.remove("is-hidden");
  }

  multiParticipantsInput?.classList.add("is-invalid");
  multiParticipantsInput?.focus();
}

function validateMultiParticipantsBeforeRoute() {
  if (!isMultiPlayModeSelected()) {
    return true;
  }

  const validation = validateMultiParticipants();

  if (!validation.valid) {
    showMultiParticipantsError(validation.errorKey);
    return false;
  }

  multiParticipantsError?.classList.add("is-hidden");
  multiParticipantsInput?.classList.remove("is-invalid");
  return true;
}

function createMiniWheelParticipant(name, index) {
  const cacheCanvas = document.createElement("canvas");
  cacheCanvas.width = MINI_WHEEL_SIZE;
  cacheCanvas.height = MINI_WHEEL_SIZE;

  return {
    id: `participant-${index}-${Date.now()}`,
    name,
    picks: {
      baseClass: null,
      ascendancy: null,
      weaponClass: null,
      unique: null,
    },
    segmentEntries: [],
    selectedSegmentKeys: [],
    rotation: 0,
    isSpinning: false,
    isStageFinished: false,
    isSessionFinished: false,
    spinAnimationFrame: null,
    spinSkipContext: null,
    cacheCanvas,
    cacheContext: cacheCanvas.getContext("2d"),
    cacheDirty: true,
    previousSegmentIndex: null,
    dragState: {
      isDragging: false,
      hasMoved: false,
      pointerId: null,
      lastPointerAngle: 0,
      lastMoveTime: 0,
      totalDragRotation: 0,
      velocitySamples: [],
    },
    cardEl: null,
    canvas: null,
    context: null,
    pointerEl: null,
    resultEl: null,
    lastSpinEntry: null,
    eliminationEffectTimeouts: [],
  };
}

function syncMultiWheelLayoutClass() {
  appRoot?.classList.toggle(
    "is-multi-wheel-layout",
    isMultiWheelMode && isRouteSelected() && !appRoot?.classList.contains("is-route-picker")
  );
}

function initMiniWheelParticipants(names) {
  isMultiWheelMode = true;
  miniWheelParticipants = names.map(createMiniWheelParticipant);
  wheelGame?.classList.add("is-multi-mode");
  multiWheelGrid?.classList.remove("is-hidden");
  spinAllButton?.classList.remove("hidden");
  syncMultiWheelLayoutClass();
}

function clearMiniWheelMode() {
  isMultiWheelMode = false;
  miniWheelParticipants = [];
  isMultiResultsModalActive = false;
  pendingMultiStageAdvance = null;
  multiSpinCompletionCallback = null;
  multiEliminationStarted = false;
  wheelGame?.classList.remove("is-multi-mode");
  multiWheelGrid?.classList.add("is-hidden");
  syncMultiWheelLayoutClass();

  if (multiWheelGrid) {
    multiWheelGrid.innerHTML = "";
  }

  spinAllButton?.classList.add("hidden");
}

function getAscendancyEntriesForParticipant(participant) {
  const baseClass = participant.picks.baseClass || selectedBaseClass;

  if (baseClass) {
    return baseClass.ascendancies.map((ascendancy) => ({
      key: ascendancy.id,
      label: ascendancy.name,
      icon: ascendancy.icon,
      wheelImage: ascendancy.wheelImage,
      meta: baseClass.name,
      baseClass,
      ascendancy,
      finalArtwork: ascendancy.finalArtwork,
    }));
  }

  return getAscendancyEntries();
}

function buildSegmentEntriesForParticipant(participant, stage = currentStage) {
  switch (stage) {
    case STAGE.CHARACTER:
      return getCharacterEntries();
    case STAGE.ASCENDANCY:
      return getAscendancyEntriesForParticipant(participant);
    case STAGE.WEAPON_CLASS:
      return getWeaponClassEntries();
    case STAGE.UNIQUE: {
      const weaponClass = participant.picks.weaponClass || selectedWeaponClass;

      if (!weaponClass) {
        return [];
      }

      const uniques = getUniqueEntries(weaponClass);

      if (uniques.length > 0) {
        return uniques;
      }

      const weaponClassEntry = getWeaponClassEntries().find((item) => item.key === weaponClass.id);
      return weaponClassEntry ? [weaponClassEntry] : [];
    }
    default:
      return [];
  }
}

function participantsShareSegmentPool() {
  if (!isMultiWheelMode) {
    return true;
  }

  if (currentStage === STAGE.ASCENDANCY && isFullFlow()) {
    const baseClassIds = new Set(
      miniWheelParticipants
        .map((participant) => participant.picks.baseClass?.id)
        .filter(Boolean)
    );
    return baseClassIds.size <= 1;
  }

  if (currentStage === STAGE.UNIQUE) {
    const weaponClassIds = new Set(
      miniWheelParticipants
        .map((participant) => participant.picks.weaponClass?.id)
        .filter(Boolean)
    );
    return weaponClassIds.size <= 1;
  }

  return true;
}

function syncParticipantSegments(participant) {
  participant.segmentEntries = buildSegmentEntriesForParticipant(participant);
  const validKeys = new Set(participant.segmentEntries.map(getSegmentKey));

  if (participantsShareSegmentPool()) {
    participant.selectedSegmentKeys = selectedSegmentKeys.filter((key) => validKeys.has(key));
  } else {
    participant.selectedSegmentKeys = participant.segmentEntries.map(getSegmentKey);
  }

  if (participant.selectedSegmentKeys.length === 0 && participant.segmentEntries.length > 0) {
    participant.selectedSegmentKeys = participant.segmentEntries.map(getSegmentKey);
  }

  participant.cacheDirty = true;
  participant.rotation = 0;
  participant.isStageFinished = false;
  participant.isSpinning = false;
  participant.lastSpinEntry = null;
  participant.spinSkipContext = null;
  participant.previousSegmentIndex = null;
}

function getActiveEntriesForParticipant(participant) {
  return participant.segmentEntries.filter((entry) =>
    participant.selectedSegmentKeys.includes(getSegmentKey(entry))
  );
}

function resetMiniWheelStageState() {
  miniWheelParticipants.forEach((participant) => {
    clearMiniWheelEliminationEffects(participant);
    syncParticipantSegments(participant);

    if (participant.resultEl) {
      participant.resultEl.classList.remove("is-eliminated-result");
      participant.resultEl.textContent = "";
    }

    participant.cardEl?.classList.remove("is-finished");
  });
}

function renderMiniWheelGrid() {
  if (!multiWheelGrid) {
    return;
  }

  multiWheelGrid.innerHTML = "";
  multiWheelGrid.dataset.participantCount = String(miniWheelParticipants.length);

  miniWheelParticipants.forEach((participant) => {
    const card = document.createElement("article");
    card.className = "mini-wheel-card";
    card.dataset.participantId = participant.id;

    const nameEl = document.createElement("p");
    nameEl.className = "mini-wheel-name";
    nameEl.textContent = participant.name;
    nameEl.title = participant.name;

    const container = document.createElement("div");
    container.className = "mini-wheel-container";

    const ring = document.createElement("img");
    ring.src = "images/ring.png";
    ring.alt = "";
    ring.className = "wheel-ring";
    ring.setAttribute("aria-hidden", "true");

    const canvas = document.createElement("canvas");
    canvas.width = MINI_WHEEL_SIZE;
    canvas.height = MINI_WHEEL_SIZE;
    canvas.dataset.participantId = participant.id;
    canvas.setAttribute("aria-label", `${participant.name} — ${t("wheelAriaLabel")}`);

    const pointer = document.createElement("img");
    pointer.src = "images/arrow.png";
    pointer.alt = "";
    pointer.className = "wheel-pointer";
    pointer.setAttribute("aria-hidden", "true");

    container.append(ring, canvas, pointer);

    const resultEl = document.createElement("p");
    resultEl.className = "mini-wheel-result";
    resultEl.setAttribute("aria-live", "polite");

    card.append(nameEl, container, resultEl);
    multiWheelGrid.appendChild(card);

    participant.cardEl = card;
    participant.canvas = canvas;
    participant.context = canvas.getContext("2d");
    participant.pointerEl = pointer;
    participant.resultEl = resultEl;

    canvas.addEventListener("click", (event) => handleMiniWheelClick(participant, event));
    canvas.addEventListener("pointerdown", (event) => handleMiniWheelPointerDown(participant, event));
    canvas.addEventListener("pointermove", (event) => handleMiniWheelPointerMove(participant, event));
    canvas.addEventListener("pointerup", (event) => handleMiniWheelPointerUp(participant, event));
    canvas.addEventListener("pointercancel", (event) => handleMiniWheelPointerUp(participant, event));
  });
}

function updateMiniWheelCache(participant) {
  if (!participant.cacheDirty) {
    return;
  }

  const activeEntries = getActiveEntriesForParticipant(participant);

  if (activeEntries.length === 0) {
    participant.cacheDirty = false;
    return;
  }

  renderWheelSegmentsToCache(participant.cacheContext, participant.cacheCanvas, activeEntries);
  participant.cacheDirty = false;
}

function drawMiniWheel(participant) {
  if (!participant.context || !participant.canvas) {
    return;
  }

  updateMiniWheelCache(participant);

  const centerX = participant.canvas.width / 2;
  const centerY = participant.canvas.height / 2;
  const activeEntries = getActiveEntriesForParticipant(participant);

  participant.context.clearRect(0, 0, participant.canvas.width, participant.canvas.height);

  if (activeEntries.length === 0) {
    participant.context.fillStyle = "#9a9488";
    participant.context.font = '600 12px "Fontin", serif';
    participant.context.textAlign = "center";
    participant.context.fillText(t("wheel.selectAtLeastOne"), centerX, centerY);
    return;
  }

  participant.context.save();
  participant.context.translate(centerX, centerY);
  participant.context.rotate(participant.rotation);
  participant.context.drawImage(participant.cacheCanvas, -centerX, -centerY);
  participant.context.restore();
}

function drawAllMiniWheels() {
  miniWheelParticipants.forEach(drawMiniWheel);
}

function getMiniWheelSegmentAtPointer(participant) {
  const activeEntries = getActiveEntriesForParticipant(participant);
  const segmentAngle = (Math.PI * 2) / activeEntries.length;
  const angleUnderPointer = normalizeAngle(POINTER_ANGLE - participant.rotation);

  return Math.floor(angleUnderPointer / segmentAngle);
}

function getMiniWheelEntryAtPointer(participant) {
  const activeEntries = getActiveEntriesForParticipant(participant);

  if (activeEntries.length === 0) {
    return null;
  }

  const index = getMiniWheelSegmentAtPointer(participant);
  return activeEntries[Math.min(index, activeEntries.length - 1)];
}

function pushMiniWheelPointer(participant) {
  participant.pointerEl?.classList.remove("is-pushed");
  void participant.pointerEl?.offsetWidth;
  participant.pointerEl?.classList.add("is-pushed");
}

function updateMiniWheelSegmentFeedback(participant) {
  const currentSegmentIndex = getMiniWheelSegmentAtPointer(participant);

  if (currentSegmentIndex !== participant.previousSegmentIndex) {
    playTickSound();
    pushMiniWheelPointer(participant);
    participant.previousSegmentIndex = currentSegmentIndex;
  }
}

function cancelMiniWheelSpinAnimation(participant) {
  if (participant.spinAnimationFrame !== null) {
    cancelAnimationFrame(participant.spinAnimationFrame);
    participant.spinAnimationFrame = null;
  }
}

function canSpinMiniWheel(participant) {
  if (!isRouteSelected() || participant.isSpinning || participant.isStageFinished || isFinished) {
    return false;
  }

  return getActiveEntriesForParticipant(participant).length > 1;
}

function isAnyMiniWheelSpinning() {
  return miniWheelParticipants.some((participant) => participant.isSpinning);
}

function checkMultiSpinBatchComplete() {
  if (!isMultiWheelMode || isAnyMiniWheelSpinning()) {
    return;
  }

  isSpinning = false;
  hideSkipSpinButton();
  multiSpinCompletionCallback?.();
  multiSpinCompletionCallback = null;
}

function finishMiniWheelSpin(participant, entry, finalRotation = null) {
  cancelMiniWheelSpinAnimation(participant);

  if (finalRotation !== null) {
    participant.rotation = finalRotation;
    drawMiniWheel(participant);
  }

  participant.isSpinning = false;
  participant.previousSegmentIndex = null;
  participant.spinSkipContext = null;
  participant.lastSpinEntry = entry;
  handleMiniWheelSpinComplete(participant, entry);
  checkMultiSpinBatchComplete();
}

function spinMiniWheelToEntry(participant, selected) {
  cancelMiniWheelSpinAnimation(participant);

  const activeEntries = getActiveEntriesForParticipant(participant);
  const segmentAngle = (Math.PI * 2) / activeEntries.length;
  const selectedSegmentStart = selected.index * segmentAngle;
  const randomPointInSegment = selectedSegmentStart + Math.random() * segmentAngle;
  const targetAngle = POINTER_ANGLE - randomPointInSegment;
  const extraSpins = 3 + Math.floor(Math.random() * 3);
  const startRotation = participant.rotation;
  const rotationChange =
    ((targetAngle - startRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  const endRotation = startRotation + extraSpins * Math.PI * 2 + rotationChange;
  const startTime = performance.now();

  participant.isSpinning = true;
  participant.previousSegmentIndex = getMiniWheelSegmentAtPointer(participant);
  participant.spinSkipContext = {
    type: "target",
    endRotation,
    entry: selected.entry,
  };

  function animateSpin(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / SPIN_DURATION, 1);
    const easedProgress = easeOutCubic(progress);

    participant.rotation = startRotation + (endRotation - startRotation) * easedProgress;
    drawMiniWheel(participant);
    updateMiniWheelSegmentFeedback(participant);

    if (progress < 1) {
      participant.spinAnimationFrame = requestAnimationFrame(animateSpin);
      return;
    }

    finishMiniWheelSpin(participant, selected.entry, endRotation);
  }

  participant.spinAnimationFrame = requestAnimationFrame(animateSpin);
}

function recordParticipantPick(participant, entry) {
  if (currentStage === STAGE.CHARACTER) {
    participant.picks.baseClass = entry.baseClass;
    return;
  }

  if (currentStage === STAGE.ASCENDANCY) {
    participant.picks.baseClass = entry.baseClass;
    participant.picks.ascendancy = entry.ascendancy;
    return;
  }

  if (currentStage === STAGE.WEAPON_CLASS) {
    participant.picks.weaponClass = entry.weaponClass;
    return;
  }

  if (currentStage === STAGE.UNIQUE) {
    participant.picks.unique = entry.weapon || null;
  }
}

function clearMiniWheelEliminationEffects(participant) {
  participant.eliminationEffectTimeouts?.forEach((timeoutId) => window.clearTimeout(timeoutId));
  participant.eliminationEffectTimeouts = [];
  participant.cardEl?.classList.remove("is-elimination-shake");
}

function renderMiniWheelEliminatedResult(participant, entry) {
  if (!participant.resultEl) {
    return;
  }

  participant.resultEl.replaceChildren();
  participant.resultEl.classList.add("is-eliminated-result");

  const nameSpan = document.createElement("span");
  nameSpan.className = "elimination-name-text";
  nameSpan.textContent = getSegmentLabel(entry);
  participant.resultEl.append(nameSpan);
}

function playMiniWheelEliminationEffects(participant) {
  clearMiniWheelEliminationEffects(participant);

  if (canPlaySound()) {
    reloadSound.currentTime = 0;
    reloadSound.play().catch(() => {});
  }

  const gunshotTimeout = window.setTimeout(() => {
    if (canPlaySound()) {
      gunshotSound.currentTime = 0;
      gunshotSound.play().catch(() => {});
    }

    participant.cardEl?.classList.add("is-elimination-shake");

    const shakeTimeout = window.setTimeout(() => {
      participant.cardEl?.classList.remove("is-elimination-shake");
    }, SHAKE_DURATION);

    participant.eliminationEffectTimeouts.push(shakeTimeout);
  }, GUNSHOT_DELAY);

  participant.eliminationEffectTimeouts.push(gunshotTimeout);
}

function applyMiniWheelElimination(participant, entry) {
  const eliminatedKey = getSegmentKey(entry);
  participant.selectedSegmentKeys = participant.selectedSegmentKeys.filter(
    (key) => key !== eliminatedKey
  );
  participant.cacheDirty = true;
  drawMiniWheel(participant);
  renderMiniWheelEliminatedResult(participant, entry);
  playMiniWheelEliminationEffects(participant);

  if (participant.selectedSegmentKeys.length <= 1) {
    participant.isStageFinished = true;
    participant.cardEl?.classList.add("is-finished");

    const winner = getActiveEntriesForParticipant(participant)[0];

    if (winner) {
      participant.lastSpinEntry = winner;
      recordParticipantPick(participant, winner);

      window.setTimeout(() => {
        if (!participant.resultEl) {
          return;
        }

        clearMiniWheelEliminationEffects(participant);
        participant.resultEl.classList.remove("is-eliminated-result");
        participant.resultEl.textContent = getSegmentLabel(winner);
      }, 1700);
    }
  }
}

function areAllMiniWheelsStageFinished() {
  return (
    miniWheelParticipants.length > 0 &&
    miniWheelParticipants.every((participant) => participant.isStageFinished)
  );
}

function getNextStageAfterMultiStage() {
  if (currentStage === STAGE.CHARACTER) {
    return STAGE.ASCENDANCY;
  }

  if (currentStage === STAGE.ASCENDANCY) {
    return isFullFlow() ? STAGE.WEAPON_CLASS : null;
  }

  if (currentStage === STAGE.WEAPON_CLASS) {
    if (!(isFullFlow() || routeMode === ROUTE.WEAPON)) {
      return null;
    }

    return anyParticipantWeaponClassHasUniques() ? STAGE.UNIQUE : null;
  }

  return null;
}

function isMultiStageFinal() {
  if (currentStage === STAGE.UNIQUE) {
    return true;
  }

  if (isCharacterFlow() && currentStage === STAGE.ASCENDANCY) {
    return true;
  }

  if ((isFullFlow() || routeMode === ROUTE.WEAPON) && currentStage === STAGE.WEAPON_CLASS) {
    return !anyParticipantWeaponClassHasUniques();
  }

  if (!isFullFlow() && currentStage === STAGE.WEAPON_CLASS && routeMode !== ROUTE.WEAPON) {
    return true;
  }

  return false;
}

function shouldShowMultiWeaponClassContinue() {
  return isFullFlow() && currentStage === STAGE.WEAPON_CLASS;
}

function buildMultiResultsItems() {
  return miniWheelParticipants.map((participant) => {
    const entry = participant.lastSpinEntry;
    return {
      name: participant.name,
      label: entry ? getSegmentLabel(entry) : "",
      image: entry ? getEntryImage(entry) : PLACEHOLDER_ICON,
    };
  });
}

function renderMultiResultsModalContent(items) {
  modalText.replaceChildren();

  const titleEl = document.createElement("div");
  titleEl.className = "popup-title";
  titleEl.textContent = t("playMode.resultsTitle");

  const listEl = document.createElement("div");
  listEl.className = "multi-results-list";

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "multi-results-item";

    const nameEl = document.createElement("span");
    nameEl.className = "multi-results-item-name";
    nameEl.textContent = item.name;

    const labelEl = document.createElement("span");
    labelEl.className = "multi-results-item-label";
    labelEl.textContent = item.label;

    const imageEl = document.createElement("img");
    imageEl.src = item.image;
    imageEl.alt = item.label;

    row.append(nameEl, labelEl, imageEl);
    listEl.appendChild(row);
  });

  modalText.append(titleEl, listEl);
}

function showMultiResultsModal(options = {}) {
  const items = buildMultiResultsItems();
  const isFinal = options.isFinal ?? isMultiStageFinal();
  isMultiResultsModalActive = true;
  pendingMultiStageAdvance = options.nextStage ?? getNextStageAfterMultiStage();

  if (isFinal) {
    isFinished = true;
    miniWheelParticipants.forEach((participant) => {
      participant.isSessionFinished = true;
    });
    updateMultiFinishedNavigationState();
  }

  renderMultiResultsModalContent(items);
  playMultiResultsSound();

  showModal(
    null,
    items[0]?.image || PLACEHOLDER_ICON,
    isFinal,
    null,
    t("modal.viewNinja"),
    null,
    items[0]?.image || null,
    null,
    t("playMode.resultsTitle")
  );

  modalPortrait.classList.add("hidden");
  modalClassPortrait?.classList.add("hidden");
  modalContent.classList.add("is-multi-results-popup");

  updateModalOkLabel(isFinal);

  if (shouldShowMultiWeaponClassContinue() && pendingMultiStageAdvance === STAGE.UNIQUE) {
    if (modalUniqueWheelLabel) {
      modalUniqueWheelLabel.dataset.i18n = "modal.continueToUnique";
      modalUniqueWheelLabel.textContent = t("modal.continueToUnique");
    }

    modalUniqueWheel?.classList.remove("hidden");
    isWeaponClassPickModalActive = true;
  } else {
    modalUniqueWheel?.classList.add("hidden");
    isWeaponClassPickModalActive = false;
  }
}

function advanceMultiStage(nextStage) {
  if (!nextStage) {
    isFinished = true;
    return;
  }

  if (nextStage === STAGE.ASCENDANCY) {
    const hasSharedBaseClass =
      new Set(
        miniWheelParticipants.map((participant) => participant.picks.baseClass?.id).filter(Boolean)
      ).size === 1;

    if (hasSharedBaseClass) {
      selectedBaseClass = miniWheelParticipants[0].picks.baseClass;
    } else {
      selectedBaseClass = null;
    }

    selectedAscendancy = null;
    void setStage(STAGE.ASCENDANCY);
    return;
  }

  if (nextStage === STAGE.WEAPON_CLASS) {
    const firstAscendancy = miniWheelParticipants.find(
      (participant) => participant.picks.ascendancy
    )?.picks.ascendancy;

    if (firstAscendancy) {
      selectedBaseClass = miniWheelParticipants.find(
        (participant) => participant.picks.baseClass
      )?.picks.baseClass;
      selectedAscendancy = firstAscendancy;
    }

    selectedWeaponClass = null;
    void setStage(STAGE.WEAPON_CLASS);
    return;
  }

  if (nextStage === STAGE.UNIQUE) {
    const firstWeaponClassWithUniques = miniWheelParticipants.find((participant) =>
      weaponClassHasUniques(participant.picks.weaponClass)
    )?.picks.weaponClass;
    const firstWeaponClass = miniWheelParticipants.find(
      (participant) => participant.picks.weaponClass
    )?.picks.weaponClass;

    selectedWeaponClass = firstWeaponClassWithUniques || firstWeaponClass || selectedWeaponClass;
    void setStage(STAGE.UNIQUE);
  }
}

function handleMiniWheelSpinComplete(participant, entry) {
  if (isEliminationStage()) {
    multiEliminationStarted = true;
    applyMiniWheelElimination(participant, entry);

    if (areAllMiniWheelsStageFinished()) {
      lockSelector();
      window.setTimeout(() => {
        showMultiResultsModal({ isFinal: isMultiStageFinal() });
      }, 1800);
    } else {
      lockSelector();
    }

    return;
  }

  if (participant.resultEl) {
    participant.resultEl.textContent = getSegmentLabel(entry);
  }

  participant.isStageFinished = true;
  participant.cardEl?.classList.add("is-finished");
  recordParticipantPick(participant, entry);

  if (areAllMiniWheelsStageFinished()) {
    unlockSelector();

    if (currentStage === STAGE.UNIQUE) {
      showMultiResultsModal({ isFinal: true });
      return;
    }

    if (isCharacterFlow() && currentStage === STAGE.ASCENDANCY) {
      showMultiResultsModal({ isFinal: true });
      return;
    }

    if (routeMode === ROUTE.WEAPON && currentStage === STAGE.WEAPON_CLASS) {
      showMultiResultsModal({
        isFinal: isMultiStageFinal(),
        nextStage: getNextStageAfterMultiStage(),
      });
      return;
    }

    showMultiResultsModal({
      isFinal: isMultiStageFinal(),
      nextStage: getNextStageAfterMultiStage(),
    });
  }
}

function handleAllMiniWheelsSpinComplete() {
  if (!areAllMiniWheelsStageFinished()) {
    unlockSelector();
  }
}

function spinMiniWheels(participantsToSpin = null) {
  unlockAudio();

  const targets =
    participantsToSpin ||
    miniWheelParticipants.filter((participant) => canSpinMiniWheel(participant));

  if (targets.length === 0) {
    return;
  }

  lockSelector();
  isSpinning = true;
  showSkipSpinButton();

  if (targets.length === miniWheelParticipants.filter((participant) => canSpinMiniWheel(participant)).length) {
    playBrSpinSound();
  }

  let startedCount = 0;

  targets.forEach((participant) => {
    if (!canSpinMiniWheel(participant)) {
      return;
    }

    startedCount += 1;
    const selected = getRandomEntry(getActiveEntriesForParticipant(participant));
    spinMiniWheelToEntry(participant, selected);
  });

  if (startedCount === 0) {
    isSpinning = false;
    hideSkipSpinButton();
    unlockSelector();
    return;
  }

  multiSpinCompletionCallback = handleAllMiniWheelsSpinComplete;
}

function handleSpinAllClick() {
  spinMiniWheels();
}

function getMiniWheelPointerAngleFromEvent(participant, event) {
  const rect = participant.canvas.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  return Math.atan2(event.clientY - centerY, event.clientX - centerX);
}

function trackMiniWheelDragVelocity(participant, deltaAngle, timestamp) {
  if (participant.dragState.lastMoveTime === 0) {
    participant.dragState.lastMoveTime = timestamp;
    return;
  }

  const deltaTime = timestamp - participant.dragState.lastMoveTime;
  participant.dragState.lastMoveTime = timestamp;

  if (deltaTime <= 0) {
    return;
  }

  const samples = participant.dragState.velocitySamples;
  samples.push({
    velocity: deltaAngle / deltaTime,
    time: timestamp,
  });

  participant.dragState.velocitySamples = samples.filter(
    (sample) => timestamp - sample.time <= DRAG_VELOCITY_SAMPLE_WINDOW
  );
}

function getMiniWheelDragReleaseVelocity(participant) {
  const samples = participant.dragState.velocitySamples;

  if (samples.length === 0) {
    return 0;
  }

  let weightedSum = 0;
  let totalWeight = 0;
  const latestTime = samples[samples.length - 1].time;

  samples.forEach((sample) => {
    const age = latestTime - sample.time;
    const weight = 1 - age / DRAG_VELOCITY_SAMPLE_WINDOW;

    if (weight <= 0) {
      return;
    }

    weightedSum += sample.velocity * weight;
    totalWeight += weight;
  });

  if (totalWeight === 0) {
    return 0;
  }

  return (weightedSum / totalWeight) * DRAG_VELOCITY_BOOST;
}

function spinMiniWheelWithMomentum(participant, initialVelocity) {
  cancelMiniWheelSpinAnimation(participant);

  let angularVelocity = initialVelocity;
  let lastTime = performance.now();

  participant.isSpinning = true;
  participant.previousSegmentIndex = getMiniWheelSegmentAtPointer(participant);
  participant.spinSkipContext = { type: "momentum" };

  function animateMomentum(currentTime) {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    if (deltaTime <= 0) {
      participant.spinAnimationFrame = requestAnimationFrame(animateMomentum);
      return;
    }

    participant.rotation += angularVelocity * deltaTime;
    angularVelocity *= Math.exp(-DRAG_FRICTION * deltaTime);
    drawMiniWheel(participant);
    updateMiniWheelSegmentFeedback(participant);

    if (Math.abs(angularVelocity) > DRAG_STOP_VELOCITY) {
      participant.spinAnimationFrame = requestAnimationFrame(animateMomentum);
      return;
    }

    const entry = getMiniWheelEntryAtPointer(participant);

    if (!entry) {
      cancelMiniWheelSpinAnimation(participant);
      participant.isSpinning = false;
      participant.previousSegmentIndex = null;
      participant.spinSkipContext = null;
      checkMultiSpinBatchComplete();
      return;
    }

    finishMiniWheelSpin(participant, entry);
  }

  participant.spinAnimationFrame = requestAnimationFrame(animateMomentum);
}

function handleMiniWheelClick(participant, event) {
  if (participant.dragState.hasMoved) {
    participant.dragState.hasMoved = false;
    return;
  }

  if (!canSpinMiniWheel(participant)) {
    return;
  }

  spinMiniWheels([participant]);
}

function handleMiniWheelPointerDown(participant, event) {
  if (event.button !== undefined && event.button !== 0) {
    return;
  }

  unlockAudio();

  if (!canSpinMiniWheel(participant)) {
    return;
  }

  participant.dragState.isDragging = true;
  participant.dragState.hasMoved = false;
  participant.dragState.pointerId = event.pointerId;
  participant.dragState.lastPointerAngle = getMiniWheelPointerAngleFromEvent(participant, event);
  participant.dragState.lastMoveTime = 0;
  participant.dragState.totalDragRotation = 0;
  participant.dragState.velocitySamples = [];
  participant.previousSegmentIndex = getMiniWheelSegmentAtPointer(participant);

  participant.canvas.setPointerCapture(event.pointerId);
  participant.canvas.classList.add("is-dragging");
}

function handleMiniWheelPointerMove(participant, event) {
  if (
    !participant.dragState.isDragging ||
    event.pointerId !== participant.dragState.pointerId
  ) {
    return;
  }

  const pointerAngle = getMiniWheelPointerAngleFromEvent(participant, event);
  const deltaAngle =
    normalizeAngleDelta(pointerAngle - participant.dragState.lastPointerAngle) * DRAG_ROTATION_GAIN;
  const timestamp = performance.now();

  participant.dragState.lastPointerAngle = pointerAngle;
  participant.dragState.totalDragRotation += Math.abs(deltaAngle);

  if (participant.dragState.totalDragRotation >= DRAG_CLICK_THRESHOLD) {
    participant.dragState.hasMoved = true;
  }

  if (deltaAngle === 0) {
    return;
  }

  trackMiniWheelDragVelocity(participant, deltaAngle, timestamp);
  participant.rotation += deltaAngle;
  drawMiniWheel(participant);
  updateMiniWheelSegmentFeedback(participant);
}

function finishMiniWheelDrag(participant, event) {
  if (!participant.dragState.isDragging || event.pointerId !== participant.dragState.pointerId) {
    return;
  }

  participant.dragState.isDragging = false;
  participant.dragState.pointerId = null;
  participant.canvas.classList.remove("is-dragging");

  if (participant.canvas.hasPointerCapture(event.pointerId)) {
    participant.canvas.releasePointerCapture(event.pointerId);
  }

  if (!participant.dragState.hasMoved) {
    participant.previousSegmentIndex = null;
    return;
  }

  const releaseVelocity = getMiniWheelDragReleaseVelocity(participant);
  participant.dragState.velocitySamples = [];

  if (Math.abs(releaseVelocity) < DRAG_MIN_VELOCITY) {
    participant.previousSegmentIndex = null;
    return;
  }

  lockSelector();
  isSpinning = true;
  showSkipSpinButton();
  multiSpinCompletionCallback = handleAllMiniWheelsSpinComplete;
  spinMiniWheelWithMomentum(participant, releaseVelocity);
}

function handleMiniWheelPointerUp(participant, event) {
  finishMiniWheelDrag(participant, event);
}

function skipAllMiniWheelAnimations() {
  miniWheelParticipants.forEach((participant) => {
    if (!participant.isSpinning || !participant.spinSkipContext) {
      return;
    }

    if (participant.spinSkipContext.type === "target") {
      finishMiniWheelSpin(
        participant,
        participant.spinSkipContext.entry,
        participant.spinSkipContext.endRotation
      );
      return;
    }

    const entry = getMiniWheelEntryAtPointer(participant);

    if (entry) {
      finishMiniWheelSpin(participant, entry);
    } else {
      cancelMiniWheelSpinAnimation(participant);
      participant.isSpinning = false;
      participant.spinSkipContext = null;
    }
  });

  stopBrSpinSound();
  checkMultiSpinBatchComplete();
}

function handleMultiModalOkClick() {
  if (!isMultiResultsModalActive) {
    return false;
  }

  if (isFinished || !pendingMultiStageAdvance) {
    playButtonSound("restart");
    restartMultiWheelSession();
    return true;
  }

  hideModal();
  isMultiResultsModalActive = false;
  isWeaponClassPickModalActive = false;
  modalContent.classList.remove("is-multi-results-popup");
  modalPortrait.classList.remove("hidden");

  const nextStage = pendingMultiStageAdvance;
  pendingMultiStageAdvance = null;
  advanceMultiStage(nextStage);
  return true;
}

function handleMultiModalUniqueWheelClick() {
  if (!isMultiWheelMode || !isWeaponClassPickModalActive) {
    return false;
  }

  playButtonSound("modalOk");
  hideModal();
  isMultiResultsModalActive = false;
  isWeaponClassPickModalActive = false;
  modalContent.classList.remove("is-multi-results-popup");
  modalPortrait.classList.remove("hidden");
  pendingMultiStageAdvance = null;
  playPhaseAdvanceSound();
  advanceMultiStage(STAGE.UNIQUE);
  return true;
}

function bindEvents() {
  if (!wheelCanvas || !selectorPanel || !loader) {
    throw new Error(t("errors.initFailed"));
  }

  document.addEventListener("click", unlockAudio);
  wheelCanvas.addEventListener("click", handleWheelClick);
  wheelCanvas.addEventListener("pointerdown", handleWheelPointerDown);
  wheelCanvas.addEventListener("pointermove", handleWheelPointerMove);
  wheelCanvas.addEventListener("pointerup", handleWheelPointerUp);
  wheelCanvas.addEventListener("pointercancel", handleWheelPointerCancel);
  modalOk.addEventListener("click", handleModalOkClick);
  modalUniqueWheel?.addEventListener("click", handleModalUniqueWheelClick);
  modalDownloadPng?.addEventListener("click", handleModalDownloadPngClick);
  namePromptConfirm?.addEventListener("click", confirmNamePrompt);
  namePromptCancel?.addEventListener("click", cancelNamePrompt);
  namePromptInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      confirmNamePrompt();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      cancelNamePrompt();
    }
  });
  namePromptInput?.addEventListener("input", () => {
    namePromptInput.classList.remove("is-invalid");
  });
  modalSacanagemSorry?.addEventListener("click", handleSacanagemSorry);
  modeToggleSwitch?.addEventListener("click", handleModeToggleClick);
  playModeSingle?.addEventListener("click", () => {
    setPlayMode(PLAY_MODE.SINGLE);
  });
  playModeMulti?.addEventListener("click", () => {
    setPlayMode(PLAY_MODE.MULTI);
  });
  multiParticipantsInput?.addEventListener("input", () => {
    const validation = validateMultiParticipants();

    if (!validation.valid && validation.errorKey === "participantsErrorMax") {
      showMultiParticipantsError(validation.errorKey);
    } else {
      multiParticipantsInput.classList.remove("is-invalid");
      multiParticipantsError?.classList.add("is-hidden");
    }

    if (!isHydratingFromUrl) {
      syncAppUrl({ replace: true });
    }
  });
  spinAllButton?.addEventListener("click", handleSpinAllClick);
  selectorToggle.addEventListener("click", toggleAllSegments);
  selectionHistoryBack?.addEventListener("click", () => {
    const targetStage = getPreviousHistoryStage(getSelectionHistoryItems());
    if (targetStage !== null) {
      goBackToStage(targetStage);
    }
  });
  restartButton.addEventListener("click", goHome);
  logoHomeButton?.addEventListener("click", goHome);
  routeFullButton?.addEventListener("click", () => {
    if (!validateMultiParticipantsBeforeRoute()) {
      return;
    }

    playButtonSound("routeFull");
    applyRoute(ROUTE.FULL);
  });
  routeAscensionsButton?.addEventListener("click", () => {
    if (!validateMultiParticipantsBeforeRoute()) {
      return;
    }

    playButtonSound("routeCharacter");
    applyRoute(ROUTE.CHARACTER);
  });
  routeWeaponButton?.addEventListener("click", () => {
    if (!validateMultiParticipantsBeforeRoute()) {
      return;
    }

    playButtonSound("routeWeapon");
    applyRoute(ROUTE.WEAPON);
  });
  document.querySelectorAll(".lang-flag").forEach((button) => {
    button.addEventListener("click", () => {
      const locale = button.dataset.locale;
      if (locale && locale !== getLocale()) {
        playLangButtonSound(locale);
      }
    });
  });
  soundToggleButton?.addEventListener("click", toggleSoundMuted);
  skipSpinButton?.addEventListener("click", skipSpinAnimation);
  window.addEventListener("popstate", () => {
    if (isSpinning) {
      return;
    }

    if (isMultiWheelMode && isFinished) {
      syncAppUrl({ replace: true });
      return;
    }

    void applyInitialRouteFromUrl();
  });
  window.addEventListener("resize", () => {
    if (isMultiWheelMode) {
      drawAllMiniWheels();
      return;
    }

    drawWheel();
  });
  window.addEventListener("localechange", handleLocaleChange);
}

function handleLocaleChange() {
  if (isRouteSelected()) {
    updateStageChrome(currentStage);
    updateSelectorToggleText();
    renderSelector();
    renderSelectionHistory();

    if (isMultiWheelMode) {
      drawAllMiniWheels();
    } else {
      drawWheel();
    }
  }

  if (dataset?.league) {
    leagueLabel.textContent = t("league", { name: dataset.league });
  }

  if (isSacanagemModalActive) {
    modalText.textContent = t("modal.sacanagem");
    modalPortrait.alt = t("modal.sacanagem");
  }

  updateModeToggleVisuals();
  updateSoundToggleVisuals();
}

async function loadCharacterData() {
  const paths = ["./data/character-classes.json", "data/character-classes.json"];
  let lastError = null;

  for (const path of paths) {
    try {
      const response = await fetch(path);

      if (!response.ok) {
        throw new Error(`Could not load character class data (${response.status}).`);
      }

      characterData = await response.json();

      if (!characterData?.baseClasses?.length) {
        throw new Error(t("errors.classesEmpty"));
      }

      return;
    } catch (error) {
      lastError = error;
    }
  }

  if (window.location.protocol === "file:") {
    throw new Error(t("errors.fileProtocol"));
  }

  throw lastError || new Error(t("errors.loadClasses"));
}

async function loadDataset() {
  const paths = ["./data/unique-weapons.json", "data/unique-weapons.json"];
  let lastError = null;

  for (const path of paths) {
    try {
      const response = await fetch(path);

      if (!response.ok) {
        throw new Error(`Could not load unique weapon data (${response.status}).`);
      }

      dataset = await response.json();

      if (!dataset?.weaponClasses?.length) {
        throw new Error(t("errors.uniquesEmpty"));
      }

      leagueLabel.textContent = t("league", { name: dataset.league });
      return;
    } catch (error) {
      lastError = error;
    }
  }

  if (window.location.protocol === "file:") {
    throw new Error(t("errors.fileProtocol"));
  }

  throw lastError || new Error(t("errors.loadUniques"));
}

async function init() {
  try {
    bindEvents();
    updateSoundToggleVisuals();
    await Promise.all([loadDataset(), loadCharacterData()]);
    prefetchCommonWheelImages();
    hideLoader();
    await applyInitialRouteFromUrl();
  } catch (error) {
    console.error(error);
    showLoaderError(error);
  }
}

window.addEventListener("error", (event) => {
  if (document.body.classList.contains("loading")) {
    showLoaderError(event.error || new Error(event.message));
  }
});

init();
