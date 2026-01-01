// toolbox-config.js
import { getString } from './i18n.js';

// Function to generate the toolbox XML structure dynamically based on current language
export function getToolboxXml() {
  const rawToolbox = {
    kind: 'categoryToolbox',
    contents: [
      {
        kind: 'search',
        name: getString('SEARCH') || 'Buscar',
        colour: '#5C81A6'
      },
      { kind: 'sep' }, // Separador visual
      
      // ========== EVENTOS ==========
      {
        kind: 'category',
        name: getString('CAT_EVENTS'),
        colour: '290',
        contents: [
          { kind: 'label', text: 'Principais', 'web-class': 'toolbox-section-label' },
          { kind: 'block', type: 'fnf_onCreate' },
          { kind: 'block', type: 'fnf_onCountdownStarted' },
          { kind: 'block', type: 'fnf_onSongStart' },
          { kind: 'block', type: 'fnf_onEndSong' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Loop Contínuo' },
          { kind: 'block', type: 'fnf_onUpdate' },
          { kind: 'block', type: 'fnf_onBeatHit' },
          { kind: 'block', type: 'fnf_onStepHit' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Outros' },
          { kind: 'block', type: 'fnf_onEvent' },
          { kind: 'block', type: 'fnf_onMoveCamera' },
          { kind: 'block', type: 'fnf_onTimerCompleted' },
          { kind: 'block', type: 'fnf_onTweenCompleted' },
          { kind: 'block', type: 'fnf_onSoundFinished' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Argumentos de Eventos', 'web-class': 'toolbox-subsection' },
          { kind: 'block', type: 'fnf_arg_elapsed' },
          { kind: 'block', type: 'fnf_arg_timerTag' },
          { kind: 'block', type: 'fnf_arg_strumTime' },
          { kind: 'block', type: 'fnf_arg_loops' },
          { kind: 'block', type: 'fnf_arg_loopsLeft' },
          { kind: 'block', type: 'fnf_arg_eventName' },
          { kind: 'block', type: 'fnf_arg_value1' },
          { kind: 'block', type: 'fnf_arg_value2' },
          
          { kind: 'sep', gap: '8' },
          { kind: 'label', text: '(Legado - Use os blocos acima)', 'web-class': 'text-slate-500' },
          { kind: 'block', type: 'fnf_event_arg_elapsed' },
          { kind: 'block', type: 'fnf_event_arg_tag' },
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Eventos de Notas' },
          { kind: 'block', type: 'fnf_goodNoteHit' },
          { kind: 'block', type: 'fnf_opponentNoteHit' },
          { kind: 'block', type: 'fnf_noteMissPress' },
          { kind: 'block', type: 'fnf_noteMiss' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Pós-Execução' },
          { kind: 'block', type: 'fnf_onCreatePost' },
          { kind: 'block', type: 'fnf_onStartCountdown' },
          { kind: 'block', type: 'fnf_onUpdatePost' },
          
          { kind: 'sep', gap: '8' },
          { kind: 'label', text: 'Argumentos de Notas', 'web-class': 'toolbox-subsection' },
          { kind: 'block', type: 'fnf_arg_noteId' },
          { kind: 'block', type: 'fnf_arg_noteData' },
          { kind: 'block', type: 'fnf_arg_noteType' },
          { kind: 'block', type: 'fnf_arg_isSustainNote' },
          { kind: 'block', type: 'fnf_arg_direction' }
        ]
      },

      // ========== SPRITES & ANIMAÇÃO ==========
      {
        kind: 'category',
        name: getString('CAT_SPRITES'),
        colour: '160',
        contents: [
          { kind: 'label', text: 'Criação' },
          
          // ✅ makeLuaSprite COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_makeLuaSprite',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              IMAGE: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              },
              X: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ makeAnimatedLuaSprite COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_makeAnimatedLuaSprite',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              IMAGE: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              },
              X: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ makeGraphic COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_makeGraphic',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              WIDTH: {
                shadow: { type: 'math_number', fields: { NUM: 256 } }
              },
              HEIGHT: {
                shadow: { type: 'math_number', fields: { NUM: 256 } }
              },
              COLOR: {
                shadow: { type: 'text', fields: { TEXT: 'FFFFFF' } }
              }
            }
          },
          
          // ✅ addLuaSprite COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_addLuaSprite',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              }
            }
          },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Propriedades Básicas', 'web-class': 'toolbox-subsection' },
          
          // ✅ prop_setX COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_prop_setX',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ prop_setY COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_prop_setY',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ prop_setAlpha COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_prop_setAlpha',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ prop_setColor COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_prop_setColor',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'text', fields: { TEXT: 'FFFFFF' } }
              }
            }
          },
          
          // ✅ prop_show COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_prop_show',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              }
            }
          },
          
          // ✅ prop_hide COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_prop_hide',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              }
            }
          },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Animações' },
          
          // ✅ addAnimationByPrefix COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_addAnimationByPrefix',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              NAME: {
                shadow: { type: 'text', fields: { TEXT: 'idle' } }
              },
              PREFIX: {
                shadow: { type: 'text', fields: { TEXT: 'BF idle' } }
              },
              FRAMERATE: {
                shadow: { type: 'math_number', fields: { NUM: 24 } }
              }
            }
          },
          
          // ✅ playAnim COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_playAnim',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              NAME: {
                shadow: { type: 'text', fields: { TEXT: 'idle' } }
              }
            }
          },
          
          // ✅ addOffset COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_addOffset',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              ANIM: {
                shadow: { type: 'text', fields: { TEXT: 'idle' } }
              },
              X: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ loadFrames COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_loadFrames',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              IMAGE: {
                shadow: { type: 'text', fields: { TEXT: 'characters/bf' } }
              }
            }
          },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Transformações' },
          
          // ✅ scaleObject COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_scaleObject',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              X: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              },
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ screenCenter COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_screenCenter',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              }
            }
          },
          
          // ✅ setScrollFactor COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setScrollFactor',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              X: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              },
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ setObjectCamera COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setObjectCamera',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              }
            }
          }
        ]
      },

      // ========== PERSONAGENS ==========
      {
        kind: 'category',
        name: getString('CAT_CHARACTERS'),
        colour: '190',
        contents: [
          { kind: 'block', type: 'fnf_characterDance' },
          
          // ✅ setCharacterX COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setCharacterX',
            inputs: {
              X: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ setCharacterY COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setCharacterY',
            inputs: {
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          { kind: 'block', type: 'fnf_getCharacterX' },
          { kind: 'block', type: 'fnf_getCharacterY' },
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'ID de Personagens' },
          { kind: 'block', type: 'fnf_character_id' }
        ]
      },

      // ========== GAMEPLAY ==========
      {
        kind: 'category',
        name: getString('CAT_GAMEPLAY'),
        colour: '0',
        contents: [
          { kind: 'label', text: 'Saúde' },
          
          // ✅ setHealth COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setHealth',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ addHealth COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_addHealth',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0.1 } }
              }
            }
          },
          
          { kind: 'block', type: 'fnf_getHealth' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Pontuação' },
          
          // ✅ addScore COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_addScore',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 10 } }
              }
            }
          },
          
          // ✅ setScore COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setScore',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ addMisses COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_addMisses',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ setMisses COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setMisses',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ addHits COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_addHits',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ setHits COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setHits',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ setRatingPercent COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setRatingPercent',
            inputs: {
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              }
            }
          },
          
          // ✅ setRatingName COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setRatingName',
            inputs: {
              VAL: {
                shadow: { type: 'text', fields: { TEXT: 'SICK!' } }
              }
            }
          },
          
          // ✅ setRatingFC COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setRatingFC',
            inputs: {
              VAL: {
                shadow: { type: 'text', fields: { TEXT: 'MFC' } }
              }
            }
          },
          
          { kind: 'block', type: 'fnf_updateScoreText' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Eventos do Chart' },
          
          // ✅ triggerEvent COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_triggerEvent',
            inputs: {
              NAME: {
                shadow: { type: 'text', fields: { TEXT: 'Camera Flash' } }
              },
              VALUE1: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              },
              VALUE2: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              }
            }
          }
        ]
      },

      // ========== ÁUDIO ==========
      {
        kind: 'category',
        name: getString('CAT_AUDIO'),
        colour: '330',
        contents: [
          { kind: 'label', text: 'Sons' },
          
          // ✅ playSound COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_playSound',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySound' } }
              },
              VOLUME: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              },
              PITCH: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ stopSound COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_stopSound',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'mySound' } }
              }
            }
          }
        ]
      },

      // ========== CÂMERA ==========
      {
        kind: 'category',
        name: getString('CAT_CAMERA'),
        colour: '260',
        contents: [
          { kind: 'label', text: 'Efeitos de Câmera' },
          
          // ✅ cameraShake COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_cameraShake',
            inputs: {
              INTENSITY: {
                shadow: { type: 'math_number', fields: { NUM: 0.05 } }
              },
              DURATION: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ cameraFlash COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_cameraFlash',
            inputs: {
              COLOR: {
                shadow: { type: 'text', fields: { TEXT: 'FFFFFF' } }
              },
              DURATION: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ cameraFade COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_cameraFade',
            inputs: {
              COLOR: {
                shadow: { type: 'text', fields: { TEXT: '000000' } }
              },
              DURATION: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ doTweenZoom COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_doTweenZoom',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'zoomTween' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 1.2 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          }
        ]
      },

      // ========== TWEENS ==========
      {
        kind: 'category',
        name: getString('CAT_TWEENS'),
        colour: '120',
        contents: [
          { kind: 'label', text: 'Tweens de Objetos' },
          
          // ✅ doTweenX_fn COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_doTweenX_fn',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'tweenX' } }
              },
              OBJ: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ doTweenY_fn COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_doTweenY_fn',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'tweenY' } }
              },
              OBJ: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ doTweenAngle_fn COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_doTweenAngle_fn',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'tweenAngle' } }
              },
              OBJ: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 90 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ doTweenAlpha_fn COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_doTweenAlpha_fn',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'tweenAlpha' } }
              },
              OBJ: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0.5 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ doTweenColor_fn COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_doTweenColor_fn',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'tweenColor' } }
              },
              OBJ: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VAL: {
                shadow: { type: 'text', fields: { TEXT: 'FF0000' } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          { kind: 'block', type: 'fnf_doTweenZoom' }, // Já tem shadows acima na categoria Câmera
      
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Tweens Avançados' },
          
          // ✅ startTween COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_startTween',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myTween' } }
              },
              OBJ: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              VALUES: {
                shadow: { type: 'text', fields: { TEXT: '{x = 100, y = 200}' } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              },
              OPTIONS: {
                shadow: { type: 'text', fields: { TEXT: 'nil' } }
              }
            }
          },
      
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Tweens de Notas' },
          
          // ✅ noteTweenX COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_noteTweenX',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'noteTweenX' } }
              },
              NOTE: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ noteTweenY COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_noteTweenY',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'noteTweenY' } }
              },
              NOTE: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ noteTweenAngle COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_noteTweenAngle',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'noteTweenAngle' } }
              },
              NOTE: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 90 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ noteTweenAlpha COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_noteTweenAlpha',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'noteTweenAlpha' } }
              },
              NOTE: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 0.5 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ noteTweenDirection COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_noteTweenDirection',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'noteTweenDir' } }
              },
              NOTE: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              VAL: {
                shadow: { type: 'math_number', fields: { NUM: 2 } }
              },
              DUR: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
      
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Controle' },
          
          // ✅ cancelTween COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_cancelTween',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myTween' } }
              }
            }
          }
        ]
      },

      // ========== VARIÁVEIS DO PSYCH ==========
      {
        kind: 'category',
        name: getString('CAT_PSYCH_VARS'),
        colour: '230',
        contents: [
          // Música & Timing
          { kind: 'label', text: 'Música & Timing' },
          { kind: 'block', type: 'fnf_var_songName' },
          { kind: 'block', type: 'fnf_var_bpm' },
          { kind: 'block', type: 'fnf_var_songLength' },
          { kind: 'block', type: 'fnf_var_scrollSpeed' },
          { kind: 'block', type: 'fnf_var_curStep' },
          { kind: 'block', type: 'fnf_var_curDecBeat' },
          { kind: 'block', type: 'fnf_var_curDecStep' },
          { kind: 'block', type: 'fnf_var_crochet' },
          { kind: 'block', type: 'fnf_var_stepCrochet' },

          { kind: 'sep', gap: '16' },

          // Score & Status
          { kind: 'label', text: 'Score & Status' },
          { kind: 'block', type: 'fnf_var_score' },
          { kind: 'block', type: 'fnf_var_misses' },
          { kind: 'block', type: 'fnf_var_hits' },
          { kind: 'block', type: 'fnf_var_combo' },
          { kind: 'block', type: 'fnf_var_rating' },
          { kind: 'block', type: 'fnf_var_ratingName' },
          { kind: 'block', type: 'fnf_var_ratingFC' },
          { kind: 'block', type: 'fnf_var_deaths' },

          { kind: 'sep', gap: '16' },

          // Personagens
          { kind: 'label', text: 'Personagens' },
          { kind: 'block', type: 'fnf_var_boyfriendName' },
          { kind: 'block', type: 'fnf_var_dadName' },
          { kind: 'block', type: 'fnf_var_gfName' },
          { kind: 'block', type: 'fnf_var_defaultBoyfriendX' },
          { kind: 'block', type: 'fnf_var_defaultBoyfriendY' },
          { kind: 'block', type: 'fnf_var_defaultOpponentX' },
          { kind: 'block', type: 'fnf_var_defaultOpponentY' },
          { kind: 'block', type: 'fnf_var_defaultGirlfriendX' },
          { kind: 'block', type: 'fnf_var_defaultGirlfriendY' },

          { kind: 'sep', gap: '16' },

          // Gameplay & Chart
          { kind: 'label', text: 'Gameplay & Chart' },
          { kind: 'block', type: 'fnf_var_playbackRate' },
          { kind: 'block', type: 'fnf_var_healthGainMult' },
          { kind: 'block', type: 'fnf_var_healthLossMult' },
          { kind: 'block', type: 'fnf_var_instakillOnMiss' },
          { kind: 'block', type: 'fnf_var_practice' },
          { kind: 'block', type: 'fnf_var_botPlay' },
          { kind: 'block', type: 'fnf_var_curStage' },
          { kind: 'block', type: 'fnf_var_difficulty' },
          { kind: 'block', type: 'fnf_var_difficultyName' },
          { kind: 'block', type: 'fnf_var_isStoryMode' },
          { kind: 'block', type: 'fnf_var_weekRaw' },
          { kind: 'block', type: 'fnf_var_week' },

          { kind: 'sep', gap: '16' },

          // Estado do Jogo
          { kind: 'label', text: 'Estado do Jogo' },
          { kind: 'block', type: 'fnf_var_startedCountdown' },
          { kind: 'block', type: 'fnf_var_seenCutscene' },
          { kind: 'block', type: 'fnf_var_inGameOver' },

          { kind: 'sep', gap: '16' },

          // Tela & Configurações
          { kind: 'label', text: 'Tela & Configurações' },
          { kind: 'block', type: 'fnf_var_screenWidth' },
          { kind: 'block', type: 'fnf_var_screenHeight' },
          { kind: 'block', type: 'fnf_var_downscroll' },
          { kind: 'block', type: 'fnf_var_middlescroll' },
          { kind: 'block', type: 'fnf_var_ghostTapping' },
          { kind: 'block', type: 'fnf_var_hideHud' },
          { kind: 'block', type: 'fnf_var_flashingLights' },
          { kind: 'block', type: 'fnf_var_cameraZoomOnBeat' },
          { kind: 'block', type: 'fnf_var_healthBarAlpha' },
          { kind: 'block', type: 'fnf_var_lowQuality' },
          { kind: 'block', type: 'fnf_var_framerate' }
        ]
      },

      // ========== TEXTO (HUD) ==========
      {
        kind: 'category',
        name: getString('CAT_TEXT_HUD'),
        colour: '260',
        contents: [
          { kind: 'label', text: 'Criar & Remover' },
          
          // ✅ makeLuaText COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_makeLuaText',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              TEXT: {
                shadow: { type: 'text', fields: { TEXT: 'Hello World' } }
              },
              WIDTH: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              X: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              },
              Y: {
                shadow: { type: 'math_number', fields: { NUM: 0 } }
              }
            }
          },
          
          // ✅ addLuaText COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_addLuaText',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ removeLuaText COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_removeLuaText',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Modificar Texto' },
          
          // ✅ setTextString COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextString',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              TEXT: {
                shadow: { type: 'text', fields: { TEXT: 'New Text' } }
              }
            }
          },
          
          // ✅ setTextSize COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextSize',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              SIZE: {
                shadow: { type: 'math_number', fields: { NUM: 20 } }
              }
            }
          },
          
          // ✅ setTextWidth COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextWidth',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              WIDTH: {
                shadow: { type: 'math_number', fields: { NUM: 200 } }
              }
            }
          },
          
          // ✅ setTextHeight COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextHeight',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              HEIGHT: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              }
            }
          },
          
          // ✅ setTextAutoSize COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setTextAutoSize',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ setTextBorder COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextBorder',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              SIZE: {
                shadow: { type: 'math_number', fields: { NUM: 2 } }
              },
              COLOR: {
                shadow: { type: 'text', fields: { TEXT: '000000' } }
              }
            }
          },
          
          // ✅ setTextColor COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextColor',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              COLOR: {
                shadow: { type: 'text', fields: { TEXT: 'FFFFFF' } }
              }
            }
          },
          
          // ✅ setTextFont COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_setTextFont',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              },
              FONT: {
                shadow: { type: 'text', fields: { TEXT: 'vcr.ttf' } }
              }
            }
          },
          
          // ✅ setTextItalic COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setTextItalic',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ setTextAlignment COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_setTextAlignment',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Ler Propriedades' },
          
          // ✅ getTextString COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_getTextString',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ getTextSize COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_getTextSize',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ getTextFont COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_getTextFont',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ getTextWidth COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_getTextWidth',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          },
          
          // ✅ luaTextExists COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_luaTextExists',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myText' } }
              }
            }
          }
        ]
      },

      // ========== CONTROLE (Fluxo) ==========
      {
        kind: 'category',
        name: 'Controle',
        colour: '120',
        contents: [
          { kind: 'label', text: 'Condições' },
          { kind: 'block', type: 'controls_if' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Loops' },
          { 
            kind: 'block', 
            type: 'controls_repeat_ext', 
            inputs: { 
              TIMES: { 
                shadow: { type: 'math_number', fields: { NUM: 10 } } 
              } 
            } 
          },
          { kind: 'block', type: 'controls_whileUntil' },
          { 
            kind: 'block', 
            type: 'controls_for', 
            inputs: { 
              FROM: { shadow: { type: 'math_number', fields: { NUM: 1 } } }, 
              TO: { shadow: { type: 'math_number', fields: { NUM: 10 } } }, 
              BY: { shadow: { type: 'math_number', fields: { NUM: 1 } } } 
            } 
          },
          { kind: 'block', type: 'controls_flow_statements' }
        ]
      },

      // ========== LÓGICA (Booleanos) ==========
      {
        kind: 'category',
        name: 'Lógica',
        colour: '210',
        contents: [
          { kind: 'label', text: 'Comparações' },
          { kind: 'block', type: 'logic_compare' },
          { kind: 'block', type: 'fnf_lua_neq' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Operações' },
          { kind: 'block', type: 'logic_operation' },
          { kind: 'block', type: 'logic_negate' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Valores' },
          { kind: 'block', type: 'logic_boolean' }
        ]
      },

      // ========== MATEMÁTICA ==========
      {
        kind: 'category',
        name: 'Matemática',
        colour: '230',
        contents: [
          { kind: 'block', type: 'math_number' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Operações Básicas' },
          { kind: 'block', type: 'math_arithmetic' },
          { kind: 'block', type: 'math_modulo' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Avançado' },
          { kind: 'block', type: 'math_single' },
          { kind: 'block', type: 'math_round' },
          { kind: 'block', type: 'math_constrain' },
          { kind: 'block', type: 'math_random_int' }
        ]
      },

      // ========== TEXTO ==========
      {
        kind: 'category',
        name: 'Texto',
        colour: '160',
        contents: [
          { kind: 'block', type: 'text' },
          { kind: 'block', type: 'fnf_text_join' }
        ]
      },

      // ========== TEMPO & UTILS ==========
      {
        kind: 'category',
        name: 'Tempo & Utils',
        colour: '290',
        contents: [
          { kind: 'label', text: 'Timers' },
          
          // ✅ runTimer COM SHADOWS
          { 
            kind: 'block', 
            type: 'fnf_runTimer',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myTimer' } }
              },
              TIME: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              },
              LOOPS: {
                shadow: { type: 'math_number', fields: { NUM: 1 } }
              }
            }
          },
          
          // ✅ cancelTimer COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_cancelTimer',
            inputs: {
              TAG: {
                shadow: { type: 'text', fields: { TEXT: 'myTimer' } }
              }
            }
          },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Ritmo Atual' },
          { kind: 'block', type: 'fnf_curBeat' },
          { kind: 'block', type: 'fnf_curStep' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Sistema' },
          
          // ✅ debugPrint COM SHADOW
          { 
            kind: 'block', 
            type: 'fnf_debugPrint',
            inputs: {
              MSG: {
                shadow: { type: 'text', fields: { TEXT: 'Debug message' } }
              }
            }
          },
          
          { kind: 'block', type: 'fnf_return' }
        ]
      },

      // ========== VARIÁVEIS (Sistema Unificado) ==========
      {
        kind: 'category',
        name: getString('CAT_VARIABLES'),
        colour: '330',
        custom: 'VARIABLE'
      },

      // ========== FUNÇÕES CUSTOMIZADAS ==========
      {
        kind: 'category',
        name: getString('CAT_CUSTOM_FUNCTIONS'),
        colour: '290',
        contents: [
          { kind: 'label', text: 'Definir Função' },
          { kind: 'block', type: 'fnf_custom_function_def' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Chamar Função' },
          { kind: 'block', type: 'fnf_custom_function_call' },
          { kind: 'block', type: 'fnf_custom_function_call_return' },

          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Helpers' },
          { kind: 'block', type: 'lists_create_with' }, 
          { kind: 'block', type: 'fnf_args_mutator' },
          { kind: 'block', type: 'fnf_args_join' } 
        ]
      },

      // ========== MOBILE ==========
      {
        kind: 'category',
        name: 'Mobile',
        colour: '330',
        contents: [
          { kind: 'label', text: 'Botões Extras' },
          { kind: 'block', type: 'mobile_extraButtonPressed' },
          { kind: 'block', type: 'mobile_extraButtonJustPressed' },
          { kind: 'block', type: 'mobile_extraButtonJustReleased' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Toque' },
          { kind: 'block', type: 'mobile_touchPressed' },
          { kind: 'block', type: 'mobile_touchJustPressed' },
          { kind: 'block', type: 'mobile_touchJustReleased' },
          
          { kind: 'sep', gap: '8' },
          { kind: 'label', text: 'Toque em Objeto' },
          { 
            kind: 'block', 
            type: 'mobile_touchPressedObject',
            inputs: {
              OBJECT: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              CAMERA: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              }
            }
          },
          { 
            kind: 'block', 
            type: 'mobile_touchJustPressedObject',
            inputs: {
              OBJECT: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              CAMERA: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              }
            }
          },
          { 
            kind: 'block', 
            type: 'mobile_touchJustReleasedObject',
            inputs: {
              OBJECT: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              CAMERA: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              }
            }
          },
          { 
            kind: 'block', 
            type: 'mobile_touchReleasedObject',
            inputs: {
              OBJECT: {
                shadow: { type: 'text', fields: { TEXT: 'mySprite' } }
              },
              CAMERA: {
                shadow: { type: 'text', fields: { TEXT: '' } }
              }
            }
          },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Android' },
          { kind: 'block', type: 'mobile_backPressed' },
          { kind: 'block', type: 'mobile_isAndroid' },
          { kind: 'block', type: 'mobile_isTablet' },
          { kind: 'block', type: 'mobile_isCharging' },
          
          // ✅ vibrate COM SHADOWS
          { 
            kind: 'block', 
            type: 'mobile_vibrate',
            inputs: {
              DURATION: {
                shadow: { type: 'math_number', fields: { NUM: 100 } }
              }
            }
          },
          
          { kind: 'block', type: 'mobile_setOrientation' },
          
          { kind: 'sep', gap: '16' },
          { kind: 'label', text: 'Variáveis do Sistema' },
          { kind: 'block', type: 'mobileC' },
          { kind: 'block', type: 'mobileControlsMode' }
        ]
      }
    ]
  };
  
  return rawToolbox;
}