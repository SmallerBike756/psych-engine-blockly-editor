export const LANGUAGES = [
  { code: 'pt-BR', name: 'Português' },
  { code: 'en-US', name: 'English' },
  { code: 'es-ES', name: 'Español' }
];

const STRINGS = {
  'pt-BR': {
    TITLE: 'Editor Lua do Psych Engine',
    TAB_BLOCKS: 'Blocos',
    TAB_CODE: 'Código Lua',
    BTN_SIMULATE: 'Simular',
    BTN_COPY_LUA: 'Copiar Lua',
    BTN_SAVE: 'Salvar',
    BTN_OPEN: 'Abrir',
    BTN_DEBUG: 'Debug',
    BTN_SETTINGS: 'Configurações',
    BTN_CLEAR: 'Limpar Tela',
    CONFIRM_PRESET: 'Tem certeza que deseja carregar este preset? Todas as alterações não salvas serão perdidas.',
    CONFIRM_CLEAR: 'Tem certeza que deseja limpar todo o workspace? Todas as alterações não salvas serão perdidas.',
    CONFIRM_UNLOAD: 'Você tem certeza que deseja sair? As alterações não salvas serão perdidas.',
    CONFIRM_RECOVER_SESSION: 'Recuperar sessão anterior?',
    TOAST_COPIED: 'Código copiado',
    TOAST_SAVE_PROJECT: 'Projeto salvo (.zip com XML + Lua)',
    TOAST_SAVE_XML: 'Projeto salvo (.xml)',
    TOAST_LOADED: 'Projeto carregado',
    TOAST_THEME_LIGHT: 'Tema claro ativado',
    TOAST_THEME_DARK: 'Tema escuro ativado',
    TOAST_DEBUG: 'Informações de debug enviadas para o console.',
    TOAST_PRESET_LOADED: 'Preset carregado',
    TOAST_SIMULATION_EXECUTED: 'Simulação executada',
    WARNING_SECTION_LABEL: 'Avisos e Erros',
    WARNING_CLEAN_MSG: 'Nenhum problema detectado!',
    SEARCH_PLACEHOLDER: 'Pesquisar blocos...',
    CONSOLE_HEADER: 'Console de Simulação',

    // Toolbox Categories (matching categories in main.js)
    CAT_EVENTS: '🎭 Eventos',
    CAT_SPRITES: '🖼️ Sprites & Animação',
    CAT_CHARACTERS: '👤 Personagens',
    CAT_GAMEPLAY: '🎮 Gameplay',
    CAT_AUDIO: '🔊 Áudio',
    CAT_CAMERA: '📸 Câmera',
    CAT_TWEENS: '💫 Tweens',
    CAT_PSYCH_VARS: '📊 Variáveis do Psych',
    CAT_TEXT_HUD: '📝 Texto (HUD)',
    CAT_LOGIC_MATH: '🧮 Lógica & Math',
    CAT_VARIABLES: 'Variáveis',
    CAT_CUSTOM_VARS: 'Usar Variáveis (Lua)',
    CAT_CUSTOM_FUNCTIONS: 'Funções Customizadas',
  },
  'en-US': {
    TITLE: 'Psych Engine Lua Editor',
    TAB_BLOCKS: 'Blocks',
    TAB_CODE: 'Lua Code',
    BTN_SIMULATE: 'Simulate',
    BTN_COPY_LUA: 'Copy Lua',
    BTN_SAVE: 'Save',
    BTN_OPEN: 'Open',
    BTN_DEBUG: 'Debug',
    BTN_SETTINGS: 'Settings',
    BTN_CLEAR: 'Clear Workspace',
    CONFIRM_PRESET: 'Are you sure you want to load this preset? All unsaved changes will be lost.',
    CONFIRM_CLEAR: 'Are you sure you want to clear the entire workspace? All unsaved changes will be lost.',
    CONFIRM_UNLOAD: 'Are you sure you want to leave? Unsaved changes will be lost.',
    CONFIRM_RECOVER_SESSION: 'Recover previous session?',
    TOAST_COPIED: 'Code copied',
    TOAST_SAVE_PROJECT: 'Project saved (.zip with XML + Lua)',
    TOAST_SAVE_XML: 'Project saved (.xml)',
    TOAST_LOADED: 'Project loaded',
    TOAST_THEME_LIGHT: 'Light theme activated',
    TOAST_THEME_DARK: 'Dark theme activated',
    TOAST_DEBUG: 'Debug info sent to console.',
    TOAST_PRESET_LOADED: 'Preset loaded',
    TOAST_SIMULATION_EXECUTED: 'Simulation executed',
    WARNING_SECTION_LABEL: 'Warnings and Errors',
    WARNING_CLEAN_MSG: 'No issues detected!',
    SEARCH_PLACEHOLDER: 'Search blocks...',
    CONSOLE_HEADER: 'Simulation Console',

    // Toolbox Categories
    CAT_EVENTS: '🎭 Events',
    CAT_SPRITES: '🖼️ Sprites & Animation',
    CAT_CHARACTERS: '👤 Characters',
    CAT_GAMEPLAY: '🎮 Gameplay',
    CAT_AUDIO: '🔊 Audio',
    CAT_CAMERA: '📸 Camera',
    CAT_TWEENS: '💫 Tweens',
    CAT_PSYCH_VARS: '📊 Psych Variables',
    CAT_TEXT_HUD: '📝 Text (HUD)',
    CAT_LOGIC_MATH: '🧮 Logic & Math',
    CAT_VARIABLES: 'Variables',
    CAT_CUSTOM_VARS: 'Use Variables (Lua)',
    CAT_CUSTOM_FUNCTIONS: 'Custom Functions',
  },
  'es-ES': {
    TITLE: 'Editor Lua de Psych Engine',
    TAB_BLOCKS: 'Bloques',
    TAB_CODE: 'Código Lua',
    BTN_SIMULATE: 'Simular',
    BTN_COPY_LUA: 'Copiar Lua',
    BTN_SAVE: 'Guardar',
    BTN_OPEN: 'Abrir',
    BTN_DEBUG: 'Debug',
    BTN_SETTINGS: 'Configuración',
    BTN_CLEAR: 'Limpiar Área',
    CONFIRM_PRESET: '¿Estás seguro de que quieres cargar este preajuste? Todos los cambios no guardados se perderán.',
    CONFIRM_CLEAR: '¿Estás seguro de que quieres limpiar todo el espacio de trabajo? Todos los cambios no guardados se perderán.',
    CONFIRM_UNLOAD: '¿Estás seguro de que quieres irte? Los cambios no guardados se perderán.',
    CONFIRM_RECOVER_SESSION: '¿Recuperar sesión anterior?',
    TOAST_COPIED: 'Código copiado',
    TOAST_SAVE_PROJECT: 'Proyecto guardado (.zip con XML + Lua)',
    TOAST_SAVE_XML: 'Proyecto guardado (.xml)',
    TOAST_LOADED: 'Proyecto cargado',
    TOAST_THEME_LIGHT: 'Tema claro activado',
    TOAST_THEME_DARK: 'Tema oscuro activado',
    TOAST_DEBUG: 'Información de depuración enviada a la consola.',
    TOAST_PRESET_LOADED: 'Preajuste cargado',
    TOAST_SIMULATION_EXECUTED: 'Simulación ejecutada',
    WARNING_SECTION_LABEL: 'Advertencias y Errores',
    WARNING_CLEAN_MSG: '¡No se detectaron problemas!',
    SEARCH_PLACEHOLDER: 'Buscar bloques...',
    CONSOLE_HEADER: 'Consola de Simulación',

    // Toolbox Categories
    CAT_EVENTS: '🎭 Eventos',
    CAT_SPRITES: '🖼️ Sprites y Animación',
    CAT_CHARACTERS: '👤 Personajes',
    CAT_GAMEPLAY: '🎮 Jugabilidad',
    CAT_AUDIO: '🔊 Audio',
    CAT_CAMERA: '📸 Cámara',
    CAT_TWEENS: '💫 Tweens',
    CAT_PSYCH_VARS: '📊 Variables de Psych',
    CAT_TEXT_HUD: '📝 Texto (HUD)',
    CAT_LOGIC_MATH: '🧮 Lógica y Matemáticas',
    CAT_VARIABLES: 'Variables',
    CAT_CUSTOM_VARS: 'Usar Variables (Lua)',
    CAT_CUSTOM_FUNCTIONS: 'Funciones Personalizadas',
  }
};

let currentLang = localStorage.getItem('psych_blockly_lang') || 'pt-BR';

export function setLanguage(lang) {
  if (STRINGS[lang]) {
    currentLang = lang;
    localStorage.setItem('psych_blockly_lang', lang);
  }
}

export function getLanguage() {
  return currentLang;
}

export function getString(key) {
  return STRINGS[currentLang][key] || STRINGS['pt-BR'][key] || `[Missing: ${key}]`;
}

// Function to translate DOM elements based on data-i18n attributes
export function translateDom() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = getString(key);
  });

  // Translate title
  document.title = getString('TITLE');

  // Translate placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = getString(key);
  });
}