// ============================
// 14. variables.js (COMPLETO)
// ============================
export const psychVarsConfig = {
  // Song Info
  songName: ['String', 230, 'Nome da música atual (ex: "Bopeebo")'],
  bpm: ['Number', 230, 'BPM inicial da música'],
  songLength: ['Number', 230, 'Duração total da música em milissegundos'],
  scrollSpeed: ['Number', 230, 'Velocidade de scroll das notas'],

  // Timing
  curStep: ['Number', 230, 'Step atual (número inteiro). 1 beat = 4 steps'],
  curDecBeat: ['Number', 230, 'Beat atual com decimais (ex: 4.5 = meio do beat 4)'],
  curDecStep: ['Number', 230, 'Step atual com decimais'],
  crochet: ['Number', 230, 'Duração de 1 beat em milissegundos'],
  stepCrochet: ['Number', 230, 'Duração de 1 step em milissegundos'],

  // Section Info
  curSection: ['Number', 230, 'Número da seção atual do chart'],
  mustHitSection: ['Boolean', 230, 'true = vez do player cantar, false = vez do oponente'],
  altAnim: ['Boolean', 230, 'true = seção usa animação alternativa (-alt)'],
  gfSection: ['Boolean', 230, 'true = seção foca na Girlfriend'],

  // Score & Stats
  score: ['Number', 0, 'Pontuação atual do jogador'],
  misses: ['Number', 0, 'Número total de misses'],
  hits: ['Number', 0, 'Número total de acertos'],
  combo: ['Number', 0, 'Combo atual (quebra ao errar)'],
  rating: ['Number', 0, 'Rating de 0 a 1 (1 = 100% accuracy)'],
  ratingName: ['String', 0, 'Nome do rating: "Sick!", "Good", "Bad", "Shit"'],
  ratingFC: ['String', 0, 'Tipo de FC: "SFC" (Sick FC), "GFC" (Good FC), "FC", "SDCB", etc.'],
  deaths: ['Number', 0, 'Quantas vezes morreu nesta música'],

  // Characters
  boyfriendName: ['String', 190, 'Nome do char do player (ex: "bf", "pico")'],
  dadName: ['String', 190, 'Nome do char do oponente'],
  gfName: ['String', 190, 'Nome do char da girlfriend'],
  defaultBoyfriendX: ['Number', 190, 'Posição X inicial do Boyfriend'],
  defaultBoyfriendY: ['Number', 190, 'Posição Y inicial do Boyfriend'],
  defaultOpponentX: ['Number', 190, 'Posição X inicial do Dad/Oponente'],
  defaultOpponentY: ['Number', 190, 'Posição Y inicial do Dad/Oponente'],
  defaultGirlfriendX: ['Number', 190, 'Posição X inicial da Girlfriend'],
  defaultGirlfriendY: ['Number', 190, 'Posição Y inicial da Girlfriend'],

  // Gameplay Modifiers
  playbackRate: ['Number', 210, 'Velocidade da música (1 = normal, 1.5 = 50% mais rápido)'],
  healthGainMult: ['Number', 210, 'Multiplicador de ganho de vida ao acertar'],
  healthLossMult: ['Number', 210, 'Multiplicador de perda de vida ao errar'],
  instakillOnMiss: ['Boolean', 210, 'true = morte instantânea ao errar nota'],
  practice: ['Boolean', 210, 'true = modo prática ativo (não salva score)'],
  botPlay: ['Boolean', 210, 'true = bot jogando automaticamente'],

  // Chart Info
  curStage: ['String', 230, 'Nome do stage atual (ex: "stage", "philly")'],
  difficulty: ['Number', 230, 'Dificuldade: 0=Easy, 1=Normal, 2=Hard'],
  difficultyName: ['String', 230, 'Nome da dificuldade (ex: "Hard", "Easy")'],
  isStoryMode: ['Boolean', 230, 'true = Story Mode, false = Freeplay'],
  weekRaw: ['Number', 230, 'ID numérico da week (week 1 = 0)'],
  week: ['String', 230, 'Nome da week (ex: "week1", "tutorial")'],

  // Game State
  startedCountdown: ['Boolean', 230, 'true = countdown (3, 2, 1, GO) já iniciou'],
  seenCutscene: ['Boolean', 230, 'true = já assistiu a cutscene desta música'],
  inGameOver: ['Boolean', 230, 'true = está na tela de game over'],

  // Screen
  screenWidth: ['Number', 230, 'Largura da tela em pixels (padrão: 1280)'],
  screenHeight: ['Number', 230, 'Altura da tela em pixels (padrão: 720)'],

  // Settings (ClientPrefs)
  downscroll: ['Boolean', 210, 'true = notas descem (downscroll), false = sobem'],
  middlescroll: ['Boolean', 210, 'true = notas do player centralizadas'],
  ghostTapping: ['Boolean', 210, 'true = não perde vida ao apertar tecla errada'],
  hideHud: ['Boolean', 210, 'true = HUD (vida, score) oculta'],
  flashingLights: ['Boolean', 210, 'true = luzes piscantes ativas'],
  cameraZoomOnBeat: ['Boolean', 210, 'true = câmera dá zoom nos beats'],
  healthBarAlpha: ['Number', 210, 'Opacidade da barra de vida (0 a 1)'],
  lowQuality: ['Boolean', 210, 'true = modo low quality (menos efeitos)'],
  framerate: ['Number', 210, 'FPS limite configurado (padrão: 60)']
};

export const initPsychVariables = (Blockly) => {
  Object.entries(psychVarsConfig).forEach(([varName, [type, color, tooltip]]) => {
    const outputType =
      type === 'Boolean' ? 'Boolean' : type === 'String' ? 'String' : 'Number';

    Blockly.Blocks[`fnf_var_${varName}`] = {
      init: function () {
        this.appendDummyInput().appendField(`📊 ${varName}`);
        this.setOutput(true, outputType);
        this.setColour(color);
        this.setTooltip(tooltip);
        this.setHelpUrl('https://shadowmario.github.io/psychengine.lua/pages/variables.html');
      }
    };
  });
};