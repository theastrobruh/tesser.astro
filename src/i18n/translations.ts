import { AchievementId, Language, PresetCubeThemeId } from '../types/game';

export interface GuideStepCopy {
  title: string;
  goal: string;
  explanation: string;
  algorithmLabel?: string;
  tip: string;
}

export interface TranslationPack {
  htmlTitle: string;
  header: {
    menu: string;
    menuTooltip: string;
    viewMode: string;
    viewModeTooltip: string;
    guide: string;
    guideTooltip: string;
    scramble: string;
    scrambleTooltip: string;
    profile: string;
    saved: string;
  };
  welcome: {
    changeBg: string;
    lofi: string;
    lofiPlay: string;
    lofiPause: string;
    rain: string;
    rainToggle: string;
    withLofi: string;
    silent: string;
    customize: string;
    scramblePlay: string;
    freePractice: string;
    learnCube: string;
    learnTitle: string;
    customizeTitle: string;
    practiceStepByStep: string;
    tryInStudio: string;
    undoTurn: string;
    cleanCube: string;
    createProfile: string;
    levelShort: string;
    aboutBtn: string;
    tuneStationBtn: string;
    ambientNoiseBtn: string;
    ambientNone: string;
    ambientActiveSuffix: string;
    autoPlayOnEnter: string;
    stationVolume: string;
    muteAllAmbient: string;
    overview: {
      badge: string;
      headline: string;
      description: string;
      enterStudio: string;
      dontShowAgain: string;
      cards: {
        playTitle: string;
        playDesc: string;
        learnTitle: string;
        learnDesc: string;
        audioTitle: string;
        audioDesc: string;
        progressTitle: string;
        progressDesc: string;
      };
    };
  };
  rails: {
    expandLeft: string;
    collapseLeft: string;
    expandRight: string;
    collapseRight: string;
    hideHud: string;
    showHud: string;
    hudShort: string;
    cubeAndActions: string;
    freeMode: string;
    timedMode: string;
    undo: string;
    hint: string;
    solve: string;
    reset: string;
    saveCube: string;
    backgrounds: string;
    createBg: string;
    colorsAndFinishes: string;
    solveGuide: string;
    savedCubes: string;
    sfxLabel: string;
    yes: string;
    no: string;
    cubeLabel: string;
    movesShort: string;
    bestLabel: string;
    lofiRadio: string;
    play: string;
    pause: string;
    liveRadio: string;
    connecting: string;
    softSynth: string;
    offlineFallback: string;
    liveBadge: string;
    studioBadge: string;
    readyToListen: string;
    pausedRadio: string;
    nature: string;
    rain: string;
    forest: string;
    hearth: string;
    ocean: string;
    autoOrbit: string;
    savePng: string;
    customBgNamePlaceholder: string;
    gradient: string;
    customImage: string;
    top: string;
    center: string;
    bottom: string;
    angle: string;
    changeImage: string;
    uploadImage: string;
    blur: string;
    dim: string;
    saveAndApply: string;
    imageTooBig: string;
    particleOptions: {
      dust: string;
      rain: string;
      fireflies: string;
      stars: string;
      none: string;
    };
    lightTones: {
      warm: string;
      cool: string;
      neutral: string;
    };
    drawerTitles: {
      materials: string;
      createBg: string;
      guide: string;
      saved: string;
    };
    mobileAudioTitle: string;
    mobileBgTitle: string;
    cubeColorsShort: string;
    createBgShort: string;
    cameraLabels: {
      iso: string;
      front: string;
      back: string;
      top: string;
      bottom: string;
      left: string;
      right: string;
    };
  };
  customizer: {
    palettes: string;
    activeCustom: string;
    customizeYourWay: string;
    random: string;
    resetClassic: string;
    bodyColor: string;
    clearcoat: string;
    tileMatte: string;
    bodyMatte: string;
    starlight: string;
    translucency: string;
    faces: {
      front: string;
      back: string;
      up: string;
      down: string;
      right: string;
      left: string;
    };
  };
  guide: {
    tabs: {
      basics: string;
      steps: string;
      notation: string;
    };
    basicsIntro: string;
    pieces: {
      centersTitle: string;
      centersDesc: string;
      edgesTitle: string;
      edgesDesc: string;
      cornersTitle: string;
      cornersDesc: string;
    };
    howToTitle: string;
    howToDragPiece: string;
    howToDragBg: string;
    howToSizes: string;
    demoBtn: string;
    goStep1: string;
    stepLabel: string;
    tryBtn: string;
    tipPrefix: string;
    prev: string;
    cleanCube: string;
    next: string;
    notationDesc: string;
    quickPracticeTitle: string;
    quickPracticeDesc: string;
    runPractice: string;
    notationMoves: Record<string, string>;
    steps: GuideStepCopy[];
  };
  saved: {
    title: string;
    saveCurrentTitle: string;
    namePlaceholder: string;
    saveBtn: string;
    savedListTitle: string;
    emptyState: string;
    resume: string;
    deleteBtn: string;
    moves: string;
    scrambledTag: string;
    freeTag: string;
    defaultSlotPrefix: string;
  };
  profile: {
    title: string;
    createTitle: string;
    editBtn: string;
    saveProfile: string;
    cancel: string;
    namePlaceholder: string;
    avatarLabel: string;
    accentLabel: string;
    levelPrefix: string;
    xpToNext: string;
    stats: {
      solves: string;
      streak: string;
      turns: string;
      saved: string;
    };
    daysUnit: string;
    bestTimesTitle: string;
    achievementsTitle: string;
    unlockedCount: string;
    achievementToastTitle: string;
    ranks: string[];
    achievements: Record<AchievementId, { name: string; desc: string }>;
  };
  victory: {
    title: string;
    subtitle: string;
    time: string;
    moves: string;
    newRecord: string;
    fewestMoves: string;
    scrambleAnother: string;
    keepHere: string;
    mainMenu: string;
    earnedXp: string;
  };
  themeNames: Record<PresetCubeThemeId, string>;
  bgNames: Record<string, string>;
}

const EN: TranslationPack = {
  htmlTitle: 'tesser.astro — Cozy 3D Rubik Studio',
  header: {
    menu: 'Menu',
    menuTooltip: 'Back to main menu',
    viewMode: 'View Mode',
    viewModeTooltip: 'Camera orbit only (lock cube turns)',
    guide: 'Guide',
    guideTooltip: 'Beginner solve guide',
    scramble: 'Scramble',
    scrambleTooltip: 'Scramble the cube',
    profile: 'Profile',
    saved: 'Saved',
  },
  welcome: {
    changeBg: 'Switch atmosphere',
    lofi: 'Lo-Fi',
    lofiPlay: 'Play Lo-Fi radio',
    lofiPause: 'Pause Lo-Fi radio',
    rain: 'Rain',
    rainToggle: 'Toggle gentle rain',
    withLofi: 'With Lo-Fi',
    silent: 'Silent',
    customize: 'Customize',
    scramblePlay: 'Scramble & Play',
    freePractice: 'Free Practice',
    learnCube: 'Learn the Cube',
    learnTitle: 'Learn the Cube',
    customizeTitle: 'Customize Cube',
    practiceStepByStep: 'Practice step by step',
    tryInStudio: 'Open in studio',
    undoTurn: 'Undo turn',
    cleanCube: 'Reset solved cube',
    createProfile: 'Profile',
    levelShort: 'Lv.',
    aboutBtn: 'Overview',
    tuneStationBtn: 'Tune station',
    ambientNoiseBtn: 'Ambient noise',
    ambientNone: 'Quiet',
    ambientActiveSuffix: 'active',
    autoPlayOnEnter: 'Auto-play when entering studio',
    stationVolume: 'Station volume',
    muteAllAmbient: 'Mute all',
    overview: {
      badge: 'Cozy 3D Rubik Studio',
      headline: 'A quiet space to turn, learn, and unwind with 3D cubes.',
      description:
        'Orbit freely around 2×2, 3×3, and 4×4 cubes, follow interactive beginner steps, tune free Lo-Fi radio with layered nature audio, and save cubes with live 3D thumbnails.',
      enterStudio: 'Enter cube stage',
      dontShowAgain: 'Skip intro screen on startup',
      cards: {
        playTitle: 'Tactile 3D Cubes',
        playDesc: 'Twist layers on 2×2, 3×3, or 4×4 cubes with smooth magnetic snapping and 360° camera orbit.',
        learnTitle: 'Interactive Guide',
        learnDesc: 'Learn piece anatomy, live notation moves, and a visual 7-step beginner method right on the cube.',
        audioTitle: 'Lo-Fi Radio & Nature',
        audioDesc: 'Tune 6 free chill radio stations and blend rain, forest, hearth fire, or ocean waves before you play.',
        progressTitle: 'Save, Themes & Ranks',
        progressDesc: 'Customize cube finishes and studio backgrounds, save snapshots with 3D thumbnails, and earn XP.',
      },
    },
  },
  rails: {
    expandLeft: 'Expand left rail',
    collapseLeft: 'Collapse rail',
    expandRight: 'Expand right rail',
    collapseRight: 'Collapse rail',
    hideHud: 'Hide HUD (Key H)',
    showHud: 'Show HUD (H)',
    hudShort: 'HUD',
    cubeAndActions: 'Cube & Actions',
    freeMode: 'Zen',
    timedMode: 'Timed',
    undo: 'Undo',
    hint: 'Hint',
    solve: 'Solve',
    reset: 'Reset',
    saveCube: 'Save cube',
    backgrounds: 'Backgrounds',
    createBg: 'Create background',
    colorsAndFinishes: 'Colors & finishes',
    solveGuide: 'Solve guide',
    savedCubes: 'Saved cubes',
    sfxLabel: 'Turn SFX',
    yes: 'On',
    no: 'Off',
    cubeLabel: 'Cube',
    movesShort: 'moves',
    bestLabel: 'Best',
    lofiRadio: 'Lo-Fi Radio',
    play: 'Play',
    pause: 'Pause',
    liveRadio: 'Live radio',
    connecting: 'Connecting...',
    softSynth: 'Built-in studio',
    offlineFallback: 'Offline synth (stream unreachable)',
    liveBadge: 'LIVE',
    studioBadge: 'STUDIO',
    readyToListen: 'Ready to play',
    pausedRadio: 'Radio paused',
    nature: 'Nature',
    rain: 'Rain',
    forest: 'Forest',
    hearth: 'Hearth',
    ocean: 'Ocean',
    autoOrbit: 'Auto-orbit',
    savePng: 'Save PNG',
    customBgNamePlaceholder: 'Background name',
    gradient: 'Gradient',
    customImage: 'Own image',
    top: 'Top',
    center: 'Mid',
    bottom: 'Bottom',
    angle: 'Angle',
    changeImage: 'Change image',
    uploadImage: 'Upload image...',
    blur: 'Blur',
    dim: 'Dim',
    saveAndApply: 'Save & apply',
    imageTooBig: 'Image must be smaller than 4.5 MB.',
    particleOptions: {
      dust: 'Warm dust',
      rain: 'Rain',
      fireflies: 'Fireflies',
      stars: 'Stars',
      none: 'No particles',
    },
    lightTones: {
      warm: 'Warm light',
      cool: 'Cool light',
      neutral: 'Neutral light',
    },
    drawerTitles: {
      materials: 'Colors & finishes',
      createBg: 'Create custom background',
      guide: 'Beginner guide (3×3)',
      saved: 'Saved cubes',
    },
    mobileAudioTitle: 'Lo-Fi Radio & Nature',
    mobileBgTitle: 'Backgrounds & Size',
    cubeColorsShort: 'Cube colors',
    createBgShort: 'Create bg',
    cameraLabels: {
      iso: '3D View',
      front: 'Front',
      back: 'Back',
      top: 'Top',
      bottom: 'Bottom',
      left: 'Left',
      right: 'Right',
    },
  },
  customizer: {
    palettes: 'Color palettes',
    activeCustom: 'Custom setup active',
    customizeYourWay: 'Make it yours',
    random: 'Random',
    resetClassic: 'Reset to Classic',
    bodyColor: 'Body color',
    clearcoat: 'Clearcoat',
    tileMatte: 'Tile matte',
    bodyMatte: 'Body matte',
    starlight: 'Starlight',
    translucency: 'Translucency',
    faces: {
      front: 'Front',
      back: 'Back',
      up: 'Top',
      down: 'Bottom',
      right: 'Right',
      left: 'Left',
    },
  },
  guide: {
    tabs: {
      basics: 'From scratch',
      steps: '7 Steps',
      notation: 'Notation',
    },
    basicsIntro:
      'A Rubik’s Cube is solved layer by layer, never one random face at a time. Knowing its 3 piece types makes everything click:',
    pieces: {
      centersTitle: 'Centers (1 color)',
      centersDesc: 'Fixed to the core. They always decide which color belongs on each face.',
      edgesTitle: 'Edges (2 colors)',
      edgesDesc: 'The 12 cross pieces sitting between corners.',
      cornersTitle: 'Corners (3 colors)',
      cornersDesc: 'The 8 tips. Each corner belongs to one exact slot.',
    },
    howToTitle: 'How to control tesser.astro',
    howToDragPiece: 'Drag any tile to turn its layer with smooth magnetic snap.',
    howToDragBg: 'Drag the background to orbit 360° around the cube.',
    howToSizes: 'Try 2×2 to start light, or 3×3 for the classic puzzle.',
    demoBtn: 'See a live turn',
    goStep1: 'Go to Step 1',
    stepLabel: 'Step',
    tryBtn: 'Try',
    tipPrefix: 'Tip: ',
    prev: 'Prev',
    cleanCube: 'Clean cube',
    next: 'Next',
    notationDesc:
      'Each letter turns a face clockwise. An apostrophe (\') turns it counter-clockwise. Tap any move to watch it in 3D:',
    quickPracticeTitle: 'Quick rhythm',
    quickPracticeDesc: 'Repeat R U R\' U\' 6 times from a solved cube to return cleanly to solved.',
    runPractice: 'Run R U R\' U\'',
    notationMoves: {
      R: 'Right',
      "R'": 'Right inv.',
      U: 'Up',
      "U'": 'Up inv.',
      F: 'Front',
      "F'": 'Front inv.',
      L: 'Left',
      "L'": 'Left inv.',
      D: 'Down',
      "D'": 'Down inv.',
    },
    steps: [
      {
        title: 'The White Cross',
        goal: 'Form a white + on top aligned with every side center.',
        explanation:
          'Find the 4 edges with white and bring them to the top layer while matching each edge’s second color to its side center.',
        tip: 'Centers never change relative position — they define each face’s color.',
      },
      {
        title: 'White Corners',
        goal: 'Finish the entire white face and first side row.',
        explanation:
          'Place a white corner right below its target spot and repeat the 4-move sequence until it drops in aligned.',
        algorithmLabel: 'Insert corner',
        tip: 'Repeat 1 to 5 times — the corner locks in without breaking your cross.',
      },
      {
        title: 'Middle Layer',
        goal: 'Place the 4 middle-layer edges (without yellow).',
        explanation:
          'Put white on the bottom. Align a top edge without yellow with its center, then send it right or left.',
        algorithmLabel: 'Send edge right',
        tip: "To send it left, mirror the move: U' L' U L U F U' F'.",
      },
      {
        title: 'Yellow Cross',
        goal: 'Form a yellow cross on the top face.',
        explanation:
          'Look at the yellow shape on top (dot, L-shape, or line). Hold the L top-left or line horizontally and apply:',
        algorithmLabel: 'Build yellow cross',
        tip: 'Focus only on the yellow cross here; side alignment comes next.',
      },
      {
        title: 'Align the Cross',
        goal: 'Match the yellow cross edges with their side centers.',
        explanation:
          'Turn U until 2 edges match. Hold one in the back and one on the right, then apply:',
        algorithmLabel: 'Cycle top edges',
        tip: 'If 2 opposite sides match, run the formula once from any angle.',
      },
      {
        title: 'Place Corners',
        goal: 'Move every yellow corner into its right home spot.',
        explanation:
          'Find a corner already in its correct spot (even if twisted). Hold it front-right and cycle the rest:',
        algorithmLabel: 'Permute corners',
        tip: 'If no corner is in place yet, run the sequence once to create one.',
      },
      {
        title: 'Orient & Finish',
        goal: 'Twist the final corners to complete the cube.',
        explanation:
          'Hold an unsolved corner front-right and repeat until yellow faces up. Then turn ONLY U to bring the next corner.',
        algorithmLabel: 'Twist final corner',
        tip: 'Do not rotate the whole cube between corners — turn only the top layer U.',
      },
    ],
  },
  saved: {
    title: 'Saved Cubes',
    saveCurrentTitle: 'Save current cube',
    namePlaceholder: 'Name (e.g. Evening 3×3)',
    saveBtn: 'Save snapshot',
    savedListTitle: 'Your collection',
    emptyState: 'Save any cube in progress to resume right where you left off with a live 3D thumbnail.',
    resume: 'Resume',
    deleteBtn: 'Delete',
    moves: 'moves',
    scrambledTag: 'In progress',
    freeTag: 'Practice',
    defaultSlotPrefix: 'Cube',
  },
  profile: {
    title: 'Player Profile',
    createTitle: 'Create your profile',
    editBtn: 'Edit',
    saveProfile: 'Save profile',
    cancel: 'Cancel',
    namePlaceholder: 'Your cuber name',
    avatarLabel: 'Emblem',
    accentLabel: 'Accent',
    levelPrefix: 'Level',
    xpToNext: 'XP to next level',
    stats: {
      solves: 'Solved',
      streak: 'Streak',
      turns: 'Total turns',
      saved: 'Saved',
    },
    daysUnit: 'd',
    bestTimesTitle: 'Personal records',
    achievementsTitle: 'Achievements',
    unlockedCount: 'unlocked',
    achievementToastTitle: 'Achievement unlocked',
    ranks: ['Novice', 'Explorer', 'Layer Builder', 'Tactician', 'Cozy Master', 'Grandmaster'],
    achievements: {
      first_turn: { name: 'First Twist', desc: 'Make your very first turn on any cube.' },
      first_solve: { name: 'Clean Finish', desc: 'Solve a scrambled cube completely.' },
      sub_60: { name: 'Swift Calm', desc: 'Solve a scrambled cube under 60 seconds.' },
      minimal_moves: { name: 'Pure Flow', desc: 'Solve a scrambled cube in 45 moves or fewer.' },
      big_cube: { name: 'Big Thinker', desc: 'Solve a scrambled 4×4 cube.' },
      five_solves: { name: 'Ritual', desc: 'Complete 5 scrambled cubes.' },
      scholar: { name: 'Cube Scholar', desc: 'Practice moves from the interactive guide.' },
      collector: { name: 'Curator', desc: 'Save a cube snapshot to resume later.' },
      customizer: { name: 'Artisan', desc: 'Customize your own cube colors or background.' },
      lofi_soul: { name: 'Lo-Fi Mood', desc: 'Tune into the Lo-Fi radio while cubing.' },
    },
  },
  victory: {
    title: 'Cube Solved',
    subtitle: 'solved with calm and precision.',
    time: 'Time',
    moves: 'Moves',
    newRecord: 'New best',
    fewestMoves: 'Fewest moves',
    scrambleAnother: 'Scramble another',
    keepHere: 'Stay here',
    mainMenu: 'Main menu',
    earnedXp: 'XP earned',
  },
  themeNames: {
    classic: 'Classic Matte',
    pastel: 'Cozy Pastel',
    ceramic: 'Wood & Ceramic',
    nocturne: 'Soft Night',
    matcha: 'Matcha & Clay',
    aurora: 'Arctic Aurora',
    amber: 'Amber Dusk',
    mono: 'Studio Mono',
  },
  bgNames: {
    'noche-estrellada': 'Starry Night',
    'cafe-tarde': 'Evening Café',
    'ventana-lluvia': 'Rainy Window',
    'bosque-atardecer': 'Serene Forest',
    'papel-calido': 'Cream Studio',
  },
};

const ES: TranslationPack = {
  htmlTitle: 'tesser.astro — Estudio Cozy de Cubos Rubik 3D',
  header: {
    menu: 'Menú',
    menuTooltip: 'Volver al menú principal',
    viewMode: 'Modo Vista',
    viewModeTooltip: 'Solo rotar cámara (sin mover piezas)',
    guide: 'Guía',
    guideTooltip: 'Guía básica para resolver el cubo',
    scramble: 'Mezclar',
    scrambleTooltip: 'Mezclar el cubo',
    profile: 'Perfil',
    saved: 'Guardados',
  },
  welcome: {
    changeBg: 'Cambiar ambiente de fondo',
    lofi: 'Lo-Fi',
    lofiPlay: 'Escuchar radio Lo-Fi',
    lofiPause: 'Pausar radio Lo-Fi',
    rain: 'Lluvia',
    rainToggle: 'Alternar lluvia suave',
    withLofi: 'Con Lo-Fi',
    silent: 'Silencio',
    customize: 'Personalizar',
    scramblePlay: 'Mezclar y jugar',
    freePractice: 'Práctica libre',
    learnCube: 'Aprender el cubo',
    learnTitle: 'Aprender el cubo',
    customizeTitle: 'Personalizar cubo',
    practiceStepByStep: 'Practicar paso a paso',
    tryInStudio: 'Abrir en estudio',
    undoTurn: 'Deshacer giro',
    cleanCube: 'Restaurar cubo limpio',
    createProfile: 'Perfil',
    levelShort: 'Niv.',
    aboutBtn: 'Qué es tesser.astro',
    tuneStationBtn: 'Sintonizar estación',
    ambientNoiseBtn: 'Ruido ambiental',
    ambientNone: 'Silencio',
    ambientActiveSuffix: 'activos',
    autoPlayOnEnter: 'Reproducir al entrar al estudio',
    stationVolume: 'Volumen de estación',
    muteAllAmbient: 'Silenciar todo',
    overview: {
      badge: 'Estudio Cozy de Cubos 3D',
      headline: 'Un espacio sereno para girar, aprender y relajarte armando cubos 3D.',
      description:
        'Explora cubos de 2×2, 3×3 y 4×4 con total libertad de cámara, sigue la guía visual paso a paso, sintoniza radios Lo-Fi con sonidos de naturaleza y guarda tus cubos con miniatura 3D.',
      enterStudio: 'Explorar el cubo',
      dontShowAgain: 'No mostrar bienvenida al iniciar',
      cards: {
        playTitle: 'Cubos 3D Táctiles',
        playDesc: 'Gira capas en cubos 2×2, 3×3 o 4×4 con encaje magnético suave y rotación libre 360°.',
        learnTitle: 'Guía Interactiva',
        learnDesc: 'Entiende las piezas desde cero, prueba la notación y practica los 7 pasos sobre el cubo real.',
        audioTitle: 'Radio Lo-Fi y Ambiente',
        audioDesc: 'Sintoniza 6 estaciones gratuitas y mezcla lluvia, bosque, fuego o olas del mar antes de entrar.',
        progressTitle: 'Partidas, Estilo y Logros',
        progressDesc: 'Personaliza acabados y fondos, guarda partidas con miniatura 3D y sube de nivel tu perfil.',
      },
    },
  },
  rails: {
    expandLeft: 'Expandir barra izquierda',
    collapseLeft: 'Colapsar barra',
    expandRight: 'Expandir barra derecha',
    collapseRight: 'Colapsar barra derecha',
    hideHud: 'Ocultar interfaz (Tecla H)',
    showHud: 'Mostrar interfaz (H)',
    hudShort: 'HUD',
    cubeAndActions: 'Cubo y Acciones',
    freeMode: 'Libre',
    timedMode: 'Tiempo',
    undo: 'Atrás',
    hint: 'Pista',
    solve: 'Resolver',
    reset: 'Reset',
    saveCube: 'Guardar cubo',
    backgrounds: 'Fondos',
    createBg: 'Crear tu fondo',
    colorsAndFinishes: 'Colores y acabados',
    solveGuide: 'Guía para resolver',
    savedCubes: 'Cubos guardados',
    sfxLabel: 'Giros',
    yes: 'Sí',
    no: 'No',
    cubeLabel: 'Cubo',
    movesShort: 'movs',
    bestLabel: 'Mejor',
    lofiRadio: 'Radio Lo-Fi',
    play: 'Play',
    pause: 'Pausa',
    liveRadio: 'Radio en vivo',
    connecting: 'Conectando...',
    softSynth: 'Estudio integrado',
    offlineFallback: 'Synth local (sin señal de red)',
    liveBadge: 'VIVO',
    studioBadge: 'ESTUDIO',
    readyToListen: 'Lista para escuchar',
    pausedRadio: 'Radio pausada',
    nature: 'Naturaleza',
    rain: 'Lluvia',
    forest: 'Bosque',
    hearth: 'Fuego',
    ocean: 'Olas',
    autoOrbit: 'Giro orbital',
    savePng: 'Guardar PNG',
    customBgNamePlaceholder: 'Nombre del fondo',
    gradient: 'Degradado',
    customImage: 'Imagen propia',
    top: 'Arriba',
    center: 'Centro',
    bottom: 'Abajo',
    angle: 'Ángulo',
    changeImage: 'Cambiar imagen',
    uploadImage: 'Subir imagen...',
    blur: 'Desenfoque',
    dim: 'Tenue',
    saveAndApply: 'Guardar y aplicar',
    imageTooBig: 'La imagen debe pesar menos de 4.5 MB.',
    particleOptions: {
      dust: 'Polvo cálido',
      rain: 'Lluvia',
      fireflies: 'Luciérnagas',
      stars: 'Estrellas',
      none: 'Sin partículas',
    },
    lightTones: {
      warm: 'Luz cálida',
      cool: 'Luz fría',
      neutral: 'Luz neutra',
    },
    drawerTitles: {
      materials: 'Colores y acabados',
      createBg: 'Crear fondo personalizado',
      guide: 'Guía básica (3×3)',
      saved: 'Cubos guardados',
    },
    mobileAudioTitle: 'Radio Lo-Fi y Naturaleza',
    mobileBgTitle: 'Fondos y Tamaño',
    cubeColorsShort: 'Colores cubo',
    createBgShort: 'Crear fondo',
    cameraLabels: {
      iso: 'Vista 3D',
      front: 'Frente',
      back: 'Atrás',
      top: 'Arriba',
      bottom: 'Abajo',
      left: 'Izquierda',
      right: 'Derecha',
    },
  },
  customizer: {
    palettes: 'Paletas de color',
    activeCustom: 'Personalización activa',
    customizeYourWay: 'Personalizar a tu gusto',
    random: 'Azar',
    resetClassic: 'Volver a Clásico',
    bodyColor: 'Color del cuerpo',
    clearcoat: 'Brillo laca',
    tileMatte: 'Mate fichas',
    bodyMatte: 'Mate cuerpo',
    starlight: 'Estrellas',
    translucency: 'Transparencia',
    faces: {
      front: 'Frente',
      back: 'Atrás',
      up: 'Arriba',
      down: 'Abajo',
      right: 'Derecha',
      left: 'Izquierda',
    },
  },
  guide: {
    tabs: {
      basics: 'Desde cero',
      steps: '7 Pasos',
      notation: 'Notación',
    },
    basicsIntro:
      'Un cubo Rubik se resuelve por capas, nunca cara por cara al azar. Conocer sus 3 tipos de piezas lo vuelve intuitivo:',
    pieces: {
      centersTitle: 'Centros (1 color)',
      centersDesc: 'Están fijos en el núcleo. Siempre indican qué color va en cada cara.',
      edgesTitle: 'Aristas (2 colores)',
      edgesDesc: 'Son las 12 piezas en forma de cruz entre las esquinas.',
      cornersTitle: 'Esquinas (3 colores)',
      cornersDesc: 'Las 8 puntas. Cada esquina pertenece a un único lugar exacto.',
    },
    howToTitle: 'Cómo interactuar en tesser.astro',
    howToDragPiece: 'Arrastra una ficha para girar su capa en tiempo real.',
    howToDragBg: 'Arrastra el fondo para rotar la cámara 360° sin límites.',
    howToSizes: 'Prueba 2×2 para empezar fácil o 3×3 para el clásico.',
    demoBtn: 'Ver giro en el cubo',
    goStep1: 'Ir al Paso 1',
    stepLabel: 'Paso',
    tryBtn: 'Probar',
    tipPrefix: 'Consejo: ',
    prev: 'Anterior',
    cleanCube: 'Cubo limpio',
    next: 'Siguiente',
    notationDesc:
      'Cada letra gira una cara. El apóstrofe (\') gira en sentido antihorario. Pulsa cualquiera para verlo en el cubo 3D:',
    quickPracticeTitle: 'Práctica rápida',
    quickPracticeDesc: 'Haz R U R\' U\' 6 veces desde un cubo resuelto para volver al inicio.',
    runPractice: 'Ejecutar R U R\' U\'',
    notationMoves: {
      R: 'Derecha',
      "R'": 'Derecha inv.',
      U: 'Arriba',
      "U'": 'Arriba inv.',
      F: 'Frente',
      "F'": 'Frente inv.',
      L: 'Izquierda',
      "L'": 'Izquierda inv.',
      D: 'Abajo',
      "D'": 'Abajo inv.',
    },
    steps: [
      {
        title: 'La Cruz Blanca',
        goal: 'Forma un signo + blanco arriba alineado con cada centro lateral.',
        explanation:
          'Busca las 4 aristas con blanco y llévalas a la cara superior haciendo coincidir el segundo color de cada arista con el centro de su lado.',
        tip: 'Los centros nunca cambian de lugar relativo: ellos deciden el color de cada cara.',
      },
      {
        title: 'Esquinas Blancas',
        goal: 'Completa toda la cara blanca y la primera fila lateral.',
        explanation:
          'Sitúa una esquina blanca debajo de su destino y repite la secuencia de 4 pasos hasta que encaje con los colores alineados.',
        algorithmLabel: 'Insertar esquina',
        tip: 'Repítela de 1 a 5 veces: la esquina siempre entra sin desarmar la cruz.',
      },
      {
        title: 'Capa Central',
        goal: 'Coloca las 4 aristas del medio (las que no tienen amarillo).',
        explanation:
          'Pon el blanco hacia abajo. Alinea una arista superior sin amarillo con su centro y envíala a la derecha o izquierda.',
        algorithmLabel: 'Enviar arista a la derecha',
        tip: "Para enviarla a la izquierda usa el espejo: U' L' U L U F U' F'.",
      },
      {
        title: 'Cruz Amarilla',
        goal: 'Crea una cruz amarilla en la cara superior.',
        explanation:
          'Observa las piezas amarillas arriba (punto, L o línea). Aplica la fórmula manteniendo la L arriba-izquierda o la línea horizontal.',
        algorithmLabel: 'Formar cruz amarilla',
        tip: 'Aquí solo importa formar la cruz superior; los bordes laterales se alinean después.',
      },
      {
        title: 'Alinear la Cruz',
        goal: 'Haz coincidir los bordes de la cruz amarilla con sus centros.',
        explanation:
          'Gira U hasta alinear 2 aristas con sus caras. Pon una atrás y otra a la derecha, y aplica:',
        algorithmLabel: 'Rotar aristas superiores',
        tip: 'Si coinciden 2 caras opuestas, aplica la fórmula una vez desde cualquier lado.',
      },
      {
        title: 'Ubicar Esquinas',
        goal: 'Lleva cada esquina amarilla a su posición correcta.',
        explanation:
          'Busca una esquina que ya esté en su sitio (aunque girada). Ponla al frente-derecha y rota las demás:',
        algorithmLabel: 'Permutar esquinas',
        tip: 'Si ninguna esquina está en su lugar, haz la secuencia una vez para que aparezca una.',
      },
      {
        title: 'Orientar y Completar',
        goal: 'Gira las esquinas finales hasta terminar el cubo.',
        explanation:
          'Con la esquina por girar al frente-derecha, repite la secuencia hasta ver el amarillo arriba. Luego gira SOLO U para traer la siguiente esquina.',
        algorithmLabel: 'Girar esquina final',
        tip: 'No rotes todo el cubo entre esquinas; gira únicamente la capa superior U.',
      },
    ],
  },
  saved: {
    title: 'Cubos guardados',
    saveCurrentTitle: 'Guardar cubo actual',
    namePlaceholder: 'Nombre (ej. 3×3 nocturno)',
    saveBtn: 'Guardar partida',
    savedListTitle: 'Tus partidas',
    emptyState: 'Guarda cualquier cubo a medias para retomarlo más adelante con su miniatura 3D exacta.',
    resume: 'Continuar',
    deleteBtn: 'Eliminar',
    moves: 'movs',
    scrambledTag: 'En curso',
    freeTag: 'Práctica',
    defaultSlotPrefix: 'Cubo',
  },
  profile: {
    title: 'Perfil de jugador',
    createTitle: 'Crea tu perfil',
    editBtn: 'Editar',
    saveProfile: 'Guardar perfil',
    cancel: 'Cancelar',
    namePlaceholder: 'Tu nombre de cubero',
    avatarLabel: 'Emblema',
    accentLabel: 'Color',
    levelPrefix: 'Nivel',
    xpToNext: 'XP para subir',
    stats: {
      solves: 'Resueltos',
      streak: 'Racha',
      turns: 'Giros totales',
      saved: 'Guardados',
    },
    daysUnit: 'd',
    bestTimesTitle: 'Marcas personales',
    achievementsTitle: 'Logros',
    unlockedCount: 'desbloqueados',
    achievementToastTitle: 'Logro desbloqueado',
    ranks: ['Aprendiz', 'Explorador', 'Armador', 'Estratega', 'Maestro Cozy', 'Gran Maestro'],
    achievements: {
      first_turn: { name: 'Primer Giro', desc: 'Realiza tu primer movimiento en un cubo.' },
      first_solve: { name: 'Mente Serena', desc: 'Completa un cubo mezclado por primera vez.' },
      sub_60: { name: 'Fluidez Rápida', desc: 'Resuelve un cubo mezclado en menos de 60 segundos.' },
      minimal_moves: { name: 'Precisión Pura', desc: 'Resuelve un cubo mezclado en 45 movs o menos.' },
      big_cube: { name: 'Gran Desafío', desc: 'Completa un cubo mezclado de 4×4.' },
      five_solves: { name: 'Ritual Diario', desc: 'Completa 5 cubos mezclados.' },
      scholar: { name: 'Estudioso', desc: 'Practica secuencias desde la guía interactiva.' },
      collector: { name: 'Coleccionista', desc: 'Guarda una partida para continuarla después.' },
      customizer: { name: 'Artesano', desc: 'Personaliza los colores del cubo o un fondo.' },
      lofi_soul: { name: 'Alma Lo-Fi', desc: 'Enciende la radio Lo-Fi mientras juegas.' },
    },
  },
  victory: {
    title: 'Cubo completado',
    subtitle: 'resuelto con calma y precisión.',
    time: 'Tiempo',
    moves: 'Movimientos',
    newRecord: 'Nuevo récord',
    fewestMoves: 'Menor cantidad',
    scrambleAnother: 'Mezclar otro',
    keepHere: 'Seguir',
    mainMenu: 'Menú principal',
    earnedXp: 'XP ganada',
  },
  themeNames: {
    classic: 'Clásico Mate',
    pastel: 'Pastel Cozy',
    ceramic: 'Madera & Cerámica',
    nocturne: 'Noche Suave',
    matcha: 'Matcha & Arcilla',
    aurora: 'Aurora Ártica',
    amber: 'Atardecer Ámbar',
    mono: 'Monocromo Estudio',
  },
  bgNames: {
    'noche-estrellada': 'Noche Estrellada',
    'cafe-tarde': 'Café de Tarde',
    'ventana-lluvia': 'Ventana con Lluvia',
    'bosque-atardecer': 'Bosque Sereno',
    'papel-calido': 'Estudio Crema',
  },
};

const DE: TranslationPack = {
  htmlTitle: 'tesser.astro — Gemütliches 3D-Zauberwürfel-Studio',
  header: {
    menu: 'Menü',
    menuTooltip: 'Zurück zum Hauptmenü',
    viewMode: 'Ansicht',
    viewModeTooltip: 'Nur Kamera drehen (Ebenen sperren)',
    guide: 'Guide',
    guideTooltip: 'Anfänger-Lösungsguide',
    scramble: 'Mischen',
    scrambleTooltip: 'Würfel mischen',
    profile: 'Profil',
    saved: 'Gespeichert',
  },
  welcome: {
    changeBg: 'Atmosphäre wechseln',
    lofi: 'Lo-Fi',
    lofiPlay: 'Lo-Fi-Radio abspielen',
    lofiPause: 'Lo-Fi-Radio pausieren',
    rain: 'Regen',
    rainToggle: 'Sanften Regen umschalten',
    withLofi: 'Mit Lo-Fi',
    silent: 'Stumm',
    customize: 'Anpassen',
    scramblePlay: 'Mischen & Spielen',
    freePractice: 'Freies Üben',
    learnCube: 'Würfel lernen',
    learnTitle: 'Würfel lernen',
    customizeTitle: 'Würfel anpassen',
    practiceStepByStep: 'Schritt für Schritt üben',
    tryInStudio: 'Im Studio öffnen',
    undoTurn: 'Zug rückgängig',
    cleanCube: 'Würfel zurücksetzen',
    createProfile: 'Profil',
    levelShort: 'St.',
    aboutBtn: 'Über tesser.astro',
    tuneStationBtn: 'Sender wählen',
    ambientNoiseBtn: 'Umgebungsklang',
    ambientNone: 'Leise',
    ambientActiveSuffix: 'aktiv',
    autoPlayOnEnter: 'Beim Start automatisch abspielen',
    stationVolume: 'Sender-Lautstärke',
    muteAllAmbient: 'Alle stumm',
    overview: {
      badge: 'Gemütliches 3D-Würfel-Studio',
      headline: 'Ein ruhiger Raum zum Drehen, Lernen und Entspannen am 3D-Zauberwürfel.',
      description:
        'Drehe frei um 2×2-, 3×3- und 4×4-Würfel, nutze den interaktiven Anfänger-Guide, wähle Lo-Fi-Radio mit Naturklängen und speichere Würfel samt 3D-Vorschau.',
      enterStudio: 'Würfelbühne öffnen',
      dontShowAgain: 'Willkommensbildschirm künftig überspringen',
      cards: {
        playTitle: 'Taktile 3D-Würfel',
        playDesc: 'Drehe Ebenen auf 2×2-, 3×3- oder 4×4-Würfeln mit weichem Einrasten und 360°-Kamera.',
        learnTitle: 'Interaktiver Guide',
        learnDesc: 'Lerne Steine, Notation und die 7-Schritte-Methode direkt am lebendigen 3D-Würfel.',
        audioTitle: 'Lo-Fi-Radio & Natur',
        audioDesc: 'Wähle 6 kostenlose Chill-Sender und mische Regen, Wald, Kaminfeuer oder Meereswellen.',
        progressTitle: 'Speichern, Stil & Ränge',
        progressDesc: 'Gestalte Farben und Hintergründe, sichere Fortschritte mit 3D-Bild und sammle XP.',
      },
    },
  },
  rails: {
    expandLeft: 'Linke Leiste ausklappen',
    collapseLeft: 'Leiste einklappen',
    expandRight: 'Rechte Leiste ausklappen',
    collapseRight: 'Leiste einklappen',
    hideHud: 'Oberfläche ausblenden (H)',
    showHud: 'Oberfläche zeigen (H)',
    hudShort: 'HUD',
    cubeAndActions: 'Würfel & Aktionen',
    freeMode: 'Frei',
    timedMode: 'Zeit',
    undo: 'Zurück',
    hint: 'Tipp',
    solve: 'Lösen',
    reset: 'Reset',
    saveCube: 'Würfel speichern',
    backgrounds: 'Hintergründe',
    createBg: 'Hintergrund erstellen',
    colorsAndFinishes: 'Farben & Finish',
    solveGuide: 'Lösungsguide',
    savedCubes: 'Gespeicherte Würfel',
    sfxLabel: 'Klicks',
    yes: 'An',
    no: 'Aus',
    cubeLabel: 'Würfel',
    movesShort: 'Züge',
    bestLabel: 'Rekord',
    lofiRadio: 'Lo-Fi-Radio',
    play: 'Play',
    pause: 'Pause',
    liveRadio: 'Live-Radio',
    connecting: 'Verbinde...',
    softSynth: 'Integriertes Studio',
    offlineFallback: 'Offline-Synth (Stream nicht erreichbar)',
    liveBadge: 'LIVE',
    studioBadge: 'STUDIO',
    readyToListen: 'Bereit',
    pausedRadio: 'Radio pausiert',
    nature: 'Natur',
    rain: 'Regen',
    forest: 'Wald',
    hearth: 'Kamin',
    ocean: 'Wellen',
    autoOrbit: 'Auto-Drehung',
    savePng: 'PNG speichern',
    customBgNamePlaceholder: 'Name des Hintergrunds',
    gradient: 'Farbverlauf',
    customImage: 'Eigenes Bild',
    top: 'Oben',
    center: 'Mitte',
    bottom: 'Unten',
    angle: 'Winkel',
    changeImage: 'Bild ändern',
    uploadImage: 'Bild hochladen...',
    blur: 'Unschärfe',
    dim: 'Abdunkeln',
    saveAndApply: 'Speichern & anwenden',
    imageTooBig: 'Das Bild muss kleiner als 4,5 MB sein.',
    particleOptions: {
      dust: 'Warmer Staub',
      rain: 'Regen',
      fireflies: 'Glühwürmchen',
      stars: 'Sterne',
      none: 'Keine Partikel',
    },
    lightTones: {
      warm: 'Warmes Licht',
      cool: 'Kühles Licht',
      neutral: 'Neutrales Licht',
    },
    drawerTitles: {
      materials: 'Farben & Finish',
      createBg: 'Eigenen Hintergrund erstellen',
      guide: 'Anfänger-Guide (3×3)',
      saved: 'Gespeicherte Würfel',
    },
    mobileAudioTitle: 'Lo-Fi-Radio & Natur',
    mobileBgTitle: 'Hintergründe & Größe',
    cubeColorsShort: 'Würfelfarben',
    createBgShort: 'Hintergrund',
    cameraLabels: {
      iso: '3D-Ansicht',
      front: 'Vorne',
      back: 'Hinten',
      top: 'Oben',
      bottom: 'Unten',
      left: 'Links',
      right: 'Rechts',
    },
  },
  customizer: {
    palettes: 'Farbpaletten',
    activeCustom: 'Eigenes Design aktiv',
    customizeYourWay: 'Selbst gestalten',
    random: 'Zufall',
    resetClassic: 'Zurück zu Klassisch',
    bodyColor: 'Gehäusefarbe',
    clearcoat: 'Klarlack',
    tileMatte: 'Steine Matt',
    bodyMatte: 'Gehäuse Matt',
    starlight: 'Sternenstaub',
    translucency: 'Transparenz',
    faces: {
      front: 'Vorne',
      back: 'Hinten',
      up: 'Oben',
      down: 'Unten',
      right: 'Rechts',
      left: 'Links',
    },
  },
  guide: {
    tabs: {
      basics: 'Grundlagen',
      steps: '7 Schritte',
      notation: 'Notation',
    },
    basicsIntro:
      'Ein Zauberwürfel wird Schicht für Schicht gelöst. Wenn du die 3 Steintypen kennst, wird alles sofort logisch:',
    pieces: {
      centersTitle: 'Mittelsteine (1 Farbe)',
      centersDesc: 'Fest im Kern verankert. Sie bestimmen immer die Farbe jeder Seite.',
      edgesTitle: 'Kantensteine (2 Farben)',
      edgesDesc: 'Die 12 Kreuzsteine zwischen den Ecken.',
      cornersTitle: 'Ecksteine (3 Farben)',
      cornersDesc: 'Die 8 Spitzen. Jede Ecke gehört an genau eine Position.',
    },
    howToTitle: 'Steuerung in tesser.astro',
    howToDragPiece: 'Ziehe über einen Stein, um seine Ebene weich zu drehen.',
    howToDragBg: 'Ziehe den Hintergrund, um die Kamera frei um 360° zu drehen.',
    howToSizes: 'Starte mit 2×2 zum Aufwärmen oder 3×3 für den Klassiker.',
    demoBtn: 'Drehung ansehen',
    goStep1: 'Zu Schritt 1',
    stepLabel: 'Schritt',
    tryBtn: 'Testen',
    tipPrefix: 'Tipp: ',
    prev: 'Zurück',
    cleanCube: 'Sauber',
    next: 'Weiter',
    notationDesc:
      'Jeder Buchstabe dreht eine Seite im Uhrzeigersinn. Ein Apostroph (\') dreht gegen den Uhrzeigersinn:',
    quickPracticeTitle: 'Kurze Übung',
    quickPracticeDesc: 'Führe R U R\' U\' 6-mal aus, um wieder zum gelösten Würfel zu gelangen.',
    runPractice: 'R U R\' U\' ausführen',
    notationMoves: {
      R: 'Rechts',
      "R'": 'Rechts geg.',
      U: 'Oben',
      "U'": 'Oben geg.',
      F: 'Vorne',
      "F'": 'Vorne geg.',
      L: 'Links',
      "L'": 'Links geg.',
      D: 'Unten',
      "D'": 'Unten geg.',
    },
    steps: [
      {
        title: 'Das Weiße Kreuz',
        goal: 'Bilde oben ein weißes + passend zu jedem Seiten-Mittelstein.',
        explanation:
          'Bringe die 4 weißen Kanten nach oben, sodass ihre zweite Farbe mit dem Mittelstein der jeweiligen Seite übereinstimmt.',
        tip: 'Mittelsteine ändern nie ihre Position zueinander.',
      },
      {
        title: 'Weiße Ecken',
        goal: 'Vervollständige die weiße Fläche und die erste Seitenreihe.',
        explanation:
          'Bringe eine weiße Ecke unter ihren Zielplatz und wiederhole die 4 Züge, bis sie richtig sitzt.',
        algorithmLabel: 'Ecke einsetzen',
        tip: '1- bis 5-mal wiederholen — das weiße Kreuz bleibt dabei intakt.',
      },
      {
        title: 'Mittlere Ebene',
        goal: 'Setze die 4 Kanten der mittleren Ebene (ohne Gelb) ein.',
        explanation:
          'Halte Weiß nach unten. Richte eine obere Kante ohne Gelb am Mittelstein aus und schiebe sie nach rechts oder links.',
        algorithmLabel: 'Kante nach rechts',
        tip: "Für links spiegelverkehrt ausführen: U' L' U L U F U' F'.",
      },
      {
        title: 'Gelbes Kreuz',
        goal: 'Erzeuge ein gelbes Kreuz auf der Oberseite.',
        explanation:
          'Halte ein gelbes L oben links oder eine gelbe Linie waagerecht und wende die Folge an:',
        algorithmLabel: 'Gelbes Kreuz bilden',
        tip: 'Hier zählt nur das gelbe Kreuz; die Seiten werden danach ausgerichtet.',
      },
      {
        title: 'Kreuz ausrichten',
        goal: 'Passe die gelben Kreuzkanten an ihre Mittelsteine an.',
        explanation:
          'Drehe U, bis 2 Kanten passen. Halte eine hinten und eine rechts und wende an:',
        algorithmLabel: 'Obere Kanten tauschen',
        tip: 'Passen 2 gegenüberliegende Seiten, führe die Folge einmal beliebig aus.',
      },
      {
        title: 'Ecken platzieren',
        goal: 'Bringe jede gelbe Ecke an ihren richtigen Platz.',
        explanation:
          'Suche eine Ecke, die schon am richtigen Platz sitzt, halte sie vorne rechts und rotiere die anderen:',
        algorithmLabel: 'Ecken tauschen',
        tip: 'Sitzt noch keine Ecke richtig, führe die Folge einmal aus.',
      },
      {
        title: 'Ecken drehen & lösen',
        goal: 'Drehe die letzten Ecken, bis der Würfel gelöst ist.',
        explanation:
          'Halte eine ungelöste Ecke vorne rechts und wiederhole, bis Gelb oben ist. Drehe dann NUR U für die nächste Ecke.',
        algorithmLabel: 'Letzte Ecke drehen',
        tip: 'Drehe zwischen den Ecken niemals den ganzen Würfel — nur die obere Ebene U.',
      },
    ],
  },
  saved: {
    title: 'Gespeicherte Würfel',
    saveCurrentTitle: 'Aktuellen Würfel speichern',
    namePlaceholder: 'Name (z. B. Abend 3×3)',
    saveBtn: 'Speichern',
    savedListTitle: 'Deine Sammlung',
    emptyState: 'Speichere jeden Würfel samt 3D-Vorschaubild, um später genau dort weiterzumachen.',
    resume: 'Fortsetzen',
    deleteBtn: 'Löschen',
    moves: 'Züge',
    scrambledTag: 'Laufend',
    freeTag: 'Übung',
    defaultSlotPrefix: 'Würfel',
  },
  profile: {
    title: 'Spielerprofil',
    createTitle: 'Profil erstellen',
    editBtn: 'Bearbeiten',
    saveProfile: 'Profil speichern',
    cancel: 'Abbrechen',
    namePlaceholder: 'Dein Cubing-Name',
    avatarLabel: 'Symbol',
    accentLabel: 'Farbe',
    levelPrefix: 'Stufe',
    xpToNext: 'XP bis nächste Stufe',
    stats: {
      solves: 'Gelöst',
      streak: 'Serie',
      turns: 'Züge gesamt',
      saved: 'Gespeichert',
    },
    daysUnit: 'T',
    bestTimesTitle: 'Bestzeiten',
    achievementsTitle: 'Erfolge',
    unlockedCount: 'freigeschaltet',
    achievementToastTitle: 'Erfolg freigeschaltet',
    ranks: ['Neuling', 'Entdecker', 'Schichtbauer', 'Taktiker', 'Cozy-Meister', 'Großmeister'],
    achievements: {
      first_turn: { name: 'Erste Drehung', desc: 'Führe deinen ersten Zug aus.' },
      first_solve: { name: 'Klarer Abschluss', desc: 'Löse deinen ersten gemischten Würfel.' },
      sub_60: { name: 'Ruhiges Tempo', desc: 'Löse einen gemischten Würfel unter 60 Sekunden.' },
      minimal_moves: { name: 'Reiner Fluss', desc: 'Löse einen gemischten Würfel in höchstens 45 Zügen.' },
      big_cube: { name: 'Großdenker', desc: 'Löse einen gemischten 4×4-Würfel.' },
      five_solves: { name: 'Tägliches Ritual', desc: 'Löse insgesamt 5 gemischte Würfel.' },
      scholar: { name: 'Gelehrter', desc: 'Übe Zugfolgen direkt aus dem Guide.' },
      collector: { name: 'Sammler', desc: 'Speichere einen Würfel für später.' },
      customizer: { name: 'Designer', desc: 'Passe Würfelfarben oder Hintergrund selbst an.' },
      lofi_soul: { name: 'Lo-Fi-Seele', desc: 'Höre beim Lösen das Lo-Fi-Radio.' },
    },
  },
  victory: {
    title: 'Würfel gelöst',
    subtitle: 'mit Ruhe und Präzision gelöst.',
    time: 'Zeit',
    moves: 'Züge',
    newRecord: 'Neuer Rekord',
    fewestMoves: 'Wenigste Züge',
    scrambleAnother: 'Neu mischen',
    keepHere: 'Hier bleiben',
    mainMenu: 'Hauptmenü',
    earnedXp: 'XP erhalten',
  },
  themeNames: {
    classic: 'Klassisch Matt',
    pastel: 'Cozy Pastell',
    ceramic: 'Holz & Keramik',
    nocturne: 'Sanfte Nacht',
    matcha: 'Matcha & Ton',
    aurora: 'Arktis Aurora',
    amber: 'Bernstein',
    mono: 'Studio Mono',
  },
  bgNames: {
    'noche-estrellada': 'Sternennacht',
    'cafe-tarde': 'Abendcafé',
    'ventana-lluvia': 'Regenfenster',
    'bosque-atardecer': 'Ruhiger Wald',
    'papel-calido': 'Creme Studio',
  },
};

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  en: EN,
  es: ES,
  de: DE,
};

export function getLevelInfo(xp: number) {
  // Progressive XP curve: Lv1=0, Lv2=150, Lv3=380, Lv4=700, Lv5=1150, Lv6+=+600
  const thresholds = [0, 150, 380, 700, 1150, 1750, 2500, 3400];
  let level = 1;
  for (let i = 1; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) level = i + 1;
  }
  const prevReq = thresholds[Math.min(level - 1, thresholds.length - 1)];
  const nextReq = thresholds[Math.min(level, thresholds.length - 1)] || prevReq + 700;
  const span = Math.max(100, nextReq - prevReq);
  const progress = Math.min(1, Math.max(0, (xp - prevReq) / span));
  const remaining = Math.max(0, nextReq - xp);
  return { level, progress, remaining };
}
