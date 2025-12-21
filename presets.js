// XML de presets para exemplos rápidos
export const presets = {
  '1': `<xml xmlns="https://developers.google.com/blockly/xml">
    <block type="fnf_onCreate" x="50" y="50">
      <statement name="DO">
        <block type="fnf_makeLuaSprite">
          <value name="TAG">
            <block type="text">
              <field name="TEXT">bg</field>
            </block>
          </value>
          <value name="IMAGE">
            <block type="text">
              <field name="TEXT">stage/background</field>
            </block>
          </value>
          <value name="X">
            <block type="math_number">
              <field name="NUM">-500</field>
            </block>
          </value>
          <value name="Y">
            <block type="math_number">
              <field name="NUM">-300</field>
            </block>
          </value>
          <next>
            <block type="fnf_addLuaSprite">
              <value name="TAG">
                <block type="text">
                  <field name="TEXT">bg</field>
                </block>
              </value>
              <field name="FOREGROUND">FALSE</field>
            </block>
          </next>
        </block>
      </statement>
    </block>
  </xml>`,

  '2': `<xml xmlns="https://developers.google.com/blockly/xml">
    <block type="fnf_onBeatHit" x="50" y="50">
      <statement name="DO">
        <block type="fnf_debugPrint">
          <value name="MSG">
            <block type="text">
              <field name="TEXT">Beat!</field>
            </block>
          </value>
        </block>
      </statement>
    </block>
  </xml>`,

  '3': `<xml xmlns="https://developers.google.com/blockly/xml">
    <block type="fnf_onCreate" x="50" y="50">
      <statement name="DO">
        <block type="fnf_runTimer">
          <value name="TAG">
            <block type="text">
              <field name="TEXT">startShow</field>
            </block>
          </value>
          <value name="TIME">
            <block type="math_number">
              <field name="NUM">2</field>
            </block>
          </value>
          <value name="LOOPS">
            <block type="math_number">
              <field name="NUM">1</field>
            </block>
          </value>
        </block>
      </statement>
    </block>
  </xml>`,

  '4': `<xml xmlns="https://developers.google.com/blockly/xml">
    <block type="fnf_onCreate" x="50" y="50">
      <statement name="DO">
        <block type="fnf_makeAnimatedLuaSprite">
          <value name="TAG"><block type="text"><field name="TEXT">logo</field></block></value>
          <value name="IMAGE"><block type="text"><field name="TEXT">logoBumpin</field></block></value>
          <value name="X"><block type="math_number"><field name="NUM">640</field></block></value>
          <value name="Y"><block type="math_number"><field name="NUM">360</field></block></value>
          <next>
            <block type="fnf_addAnimationByPrefix">
              <value name="TAG"><block type="text"><field name="TEXT">logo</field></block></value>
              <value name="NAME"><block type="text"><field name="TEXT">bump</field></block></value>
              <value name="PREFIX"><block type="text"><field name="TEXT">logo bumpin</field></block></value>
              <value name="FRAMERATE"><block type="math_number"><field name="NUM">24</field></block></value>
              <next>
                <block type="fnf_addLuaSprite">
                  <value name="TAG"><block type="text"><field name="TEXT">logo</field></block></value>
                </block>
              </next>
            </block>
          </next>
        </block>
      </statement>
    </block>
    <block type="fnf_onBeatHit" x="50" y="300">
      <statement name="DO">
        <block type="fnf_playAnim">
          <value name="TAG"><block type="text"><field name="TEXT">logo</field></block></value>
          <value name="NAME"><block type="text"><field name="TEXT">bump</field></block></value>
        </block>
      </statement>
    </block>
  </xml>`,

'5': `<xml xmlns="https://developers.google.com/blockly/xml">
    <block type="fnf_onUpdate" x="50" y="50">
      <statement name="DO">
        <block type="controls_if">
          <value name="IF0">
            <block type="logic_compare">
              <field name="OP">LT</field>
              <value name="A"><block type="fnf_var_rating"></block></value>
              <value name="B"><block type="math_number"><field name="NUM">0.5</field></block></value>
            </block>
          </value>
          <statement name="DO0">
            <block type="fnf_setHealth">
              <value name="VAL"><block type="math_number"><field name="NUM">0</field></block></value>
            </block>
          </statement>
        </block>
      </statement>
    </block>
  </xml>`,

  '6': `<xml xmlns="https://developers.google.com/blockly/xml">
    <variables>
      <variable id="var_dano">dano</variable>
      <variable id="var_mult">multiplicador</variable>
    </variables>
    
    <block type="fnf_custom_function_def" x="50" y="50">
      <field name="FUNC_NAME">calcularDano</field>
      <field name="PARAMS">multiplicador</field>
      <statement name="BODY">
        <block type="fnf_custom_var_declare">
          <field name="VAR" id="var_dano">dano</field>
          <value name="VALUE">
            <block type="math_arithmetic">
              <field name="OP">MULTIPLY</field>
              <value name="A">
                <block type="math_number">
                  <field name="NUM">0.1</field>
                </block>
              </value>
              <value name="B">
                <block type="variables_get">
                  <field name="VAR" id="var_mult">multiplicador</field>
                </block>
              </value>
            </block>
          </value>
        </block>
      </statement>
      <value name="RETURN">
        <block type="variables_get">
          <field name="VAR" id="var_dano">dano</field>
        </block>
      </value>
    </block>
    
    <block type="fnf_onBeatHit" x="50" y="300">
      <statement name="DO">
        <block type="fnf_addHealth">
          <value name="VAL">
            <block type="math_arithmetic">
              <field name="OP">MINUS</field>
              <value name="A">
                <block type="math_number">
                  <field name="NUM">0</field>
                </block>
              </value>
              <value name="B">
                <block type="fnf_custom_function_call_return">
                  <field name="FUNC_NAME">calcularDano</field>
                  <value name="ARGS">
                    <block type="math_number">
                      <field name="NUM">2</field>
                    </block>
                  </value>
                </block>
              </value>
            </block>
          </value>
        </block>
      </statement>
    </block>
  </xml>`
};

