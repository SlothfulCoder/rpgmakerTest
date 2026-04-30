//=============================================================================
// MBS - Custom Title
//-----------------------------------------------------------------------------
// por Masked
//=============================================================================
//-----------------------------------------------------------------------------
// Especificações do plugin (Não modifique!)
//
/*:
  @author Masked
  @plugindesc MBS自定义标题界面[v1.0]
  @help
   =============================================================================
  介绍
  =============================================================================
  MBS - 自定义标题界面插件允许你对游戏标题界面进行若干自定义设置
  目前该插件仍处于测试版本阶段，请注意关注插件的更新

  =============================================================================
  使用方法
  =============================================================================
  无需特殊操作，只需正确配置插件参数即可
  请确保你设置的图片文件存在
  且文件扩展名完整且正确

  =============================================================================
  版权信息
  =============================================================================
  - Masked，插件开发者

  @param Logo
  @desc 多个Logo图片的路径，使用英文分号';'分隔
  @default img/system/Logo.png

  @param Logo Fade
  @text Logo淡入淡出时长
  @desc Logo图片淡入和淡出的帧数（1秒=60帧）
  @default 120

  @param Logo Still
  @text Logo停留时长
  @desc 单张Logo图片完全显示后，淡出前的停留帧数
  @default 50

  @param Skip Title
  @text 跳过标题界面
  @desc 直接跳过标题界面
  * @type boolean
  * @on 启用
  * @off 禁用
  @default false

  @param NewGame
  @text 新游戏按钮图
  @desc “新游戏”按钮的图片路径
  @default img/system/NewGame.png

  @param Continue
  @text 继续游戏按钮图
  @desc “继续游戏”按钮的图片路径
  @default img/system/Continue.png

  @param Config
  @text 设置按钮图
  @desc “设置”按钮的图片路径
  @default img/system/Config.png

  @param NewGame Position
  @text 新游戏按钮位置
  @desc 新游戏按钮的坐标，某一轴留空则该轴居中显示。格式：X;Y
  @default ;380

  @param Continue Position
  @text 继续游戏按钮位置
  @desc 继续游戏按钮的坐标，某一轴留空则该轴居中显示。格式：X;Y
  @default ;435

  @param Config Position
  @text 设置按钮位置
  @desc 设置按钮的坐标，某一轴留空则该轴居中显示。格式：X;Y
  @default ;490

  @param Cursor
  @text 光标图片
  @desc 光标图片的路径，留空则不显示光标
  @default img/system/Cursor.png

  @param Cursor Amplitude
  @text 光标摆动幅度
  @desc 光标上下/左右摆动的像素幅度，设为0则禁用摆动
  @default 30

  @param Cursor Speed
  @text 光标摆动速度
  @desc 光标每帧移动的像素数，设为0则禁用摆动效果
  @default 2

  @param Translucent
  @text 未选中按钮透明度
  @desc 未被选中的按钮的透明度（0-255）
  @default 100

  @param Button Scale
  @text 按钮缩放比例
  @desc 选项图片的缩放比例（0.1-2.0）
  @default 1.0
*/
//===========================================================================
var Imported = Imported || {};
var MBS = MBS || {};
MBS.CustomTitle = {};

"use strict";

(function($) {
  $.Parameters = PluginManager.parameters("MBS_CustomTitle");
  $.Param = $.Param || {};

  //---------------------------------------------------------------------------
  // Configuração
  // Logo
  $.Param.splash = $.Parameters["Logo"].split(';');
  $.Param.splashWait = Number($.Parameters["Logo Fade"]);
  $.Param.splashTime = Number($.Parameters["Logo Still"]);

  // Pular título
  $.Param.skipTitle = ($.Parameters["Skip Title"] === "true");

  // Opções [Imagens]
  $.Param.newGame = $.Parameters["NewGame"];
  $.Param.continue = $.Parameters["Continue"];
  $.Param.config = $.Parameters["Config"];

  // Opções [Posições]
  $.Param.newGamePos = $.Parameters["NewGame Position"];
  $.Param.continuePos = $.Parameters["Continue Position"];
  $.Param.configPos = $.Parameters["Config Position"];

  // Cursor
  $.Param.cursor = $.Parameters["Cursor"];
  $.Param.cursorAmp = Number($.Parameters["Cursor Amplitude"]);
  $.Param.cursorSpd = Number($.Parameters["Cursor Speed"]);

  // Outros
  $.Param.translucentAlpha = Number($.Parameters["Translucent"] || 96);
  $.Param.buttonScale = Number($.Parameters["Button Scale"] || 1.0);

  // 生成选中图片路径
  function getSelectedImagePath(originalPath) {
    var parts = originalPath.split('/');
    var filename = parts.pop();
    var nameWithoutExt = filename.split('.')[0];
    var ext = filename.split('.').slice(1).join('.');
    var selectedFilename = nameWithoutExt + '1.' + ext;
    parts.push(selectedFilename);
    return parts.join('/');
  }

  // 预加载选中状态的图片
  $.preloadSelectedImages = function() {
    if ($.Param.newGame) {
      ImageManager.loadNormalBitmap(getSelectedImagePath($.Param.newGame), 0);
    }
    if ($.Param.continue) {
      ImageManager.loadNormalBitmap(getSelectedImagePath($.Param.continue), 0);
    }
    if ($.Param.config) {
      ImageManager.loadNormalBitmap(getSelectedImagePath($.Param.config), 0);
    }
  };

  //-----------------------------------------------------------------------------  
  // Scene_Boot
  // Cena de inicialização do jogo
  Scene_Boot.prototype.start = function () {
      Scene_Base.prototype.start.call(this);
      SoundManager.preloadImportantSounds();
      // 预加载选中状态的图片
      $.preloadSelectedImages();
      if (DataManager.isBattleTest()) {
          DataManager.setupBattleTest();
          SceneManager.goto(Scene_Battle)
      } else if (DataManager.isEventTest()) {
          DataManager.setupEventTest();
          SceneManager.goto(Scene_Map)
      } else {
          this.checkPlayerLocation();
          DataManager.setupNewGame();
          SceneManager.goto(Scene_Splash);
      }
      this.updateDocumentTitle()
  };

  //-----------------------------------------------------------------------------
  // Scene_Splash
  // Cena das imagens de logo
  function Scene_Splash() {
     this.initialize.apply(this, arguments)
  }
  Scene_Splash.prototype = Object.create(Scene_Base.prototype);
  Scene_Splash.prototype.constructor = Scene_Splash;

  Scene_Splash.prototype.initialize = function () {
      Scene_Base.prototype.initialize.call(this);
      this._count = 0;
      this._n = 0;
      this._ratio = 255.0 / $.Param.splashWait * 2;
  };

  Scene_Splash.prototype.create = function() {
    Scene_Base.prototype.create.call(this);
    this.createSplash();
    this.addChild(this._splashSprite);
  };

  Scene_Splash.prototype.createSplash = function() {
    this._splashSprite = new Sprite(null);
    this._splashSprite.anchor.x = 0.5;
    this._splashSprite.anchor.y = 0.5;
    this._splashSprite.x = Graphics.width / 2;
    this._splashSprite.y = Graphics.height / 2;
  };

  Scene_Splash.prototype.update = function() {
    Scene_Base.prototype.update.call(this);

    var gotoTitle = function() {
      if ($.Param.skipTitle) {
        DataManager.setupNewGame();
        SceneManager.goto(Scene_Map);
      } else {
        SceneManager.goto(Scene_Title);
      }
      Window_TitleCommand.initCommandPosition();
    };

    if ($.Param.splash[this._n] === "") this._n++;

    if (Input.isTriggered('ok') || TouchInput.isTriggered()) gotoTitle();

    if (this._count++ % ($.Param.splashWait + $.Param.splashTime) === 0) {
      this.drawSplash(this._n++);
      this._count = 1;
    }

    if (this._n > $.Param.splash.length) gotoTitle();
    if (this._count < $.Param.splashWait / 2) this._splashSprite.opacity += this._ratio;
    else if (this._count > $.Param.splashWait / 2 + $.Param.splashTime) this._splashSprite.opacity -= this._ratio;
  };

  Scene_Splash.prototype.drawSplash = function(index) {
    if ($.Param.splash.length > index)
      this._splashSprite.bitmap = ImageManager.loadNormalBitmap($.Param.splash[index], 0);
    this._splashSprite.opacity = 0;
  };

  //-----------------------------------------------------------------------------
  // Scene_Title
  // Cena da cena de título
  Scene_Title.prototype.create = function() {
    Scene_Base.prototype.create.call(this);
    this.createBackground();
    this.createForeground();
    this._translucentAlpha = $.Param.translucentAlpha;
    this.createButtons();
    this.createCursor();
  };

  // Índice selecionado
  Scene_Title.index = 0;

  // Criação do cursor de opção
  Scene_Title.prototype.createCursor = function() {
    this._cursor = $.Param.cursor === "" ? new Sprite(null) : new Sprite(ImageManager.loadNormalBitmap($.Param.cursor, 0));
    // 初始化_offset对象，解决undefined报错
    this._cursor._offset = { x: 0, y: 0 };
    this._cursor._animFrame = 0;
    this.addChild(this._cursor);
  };

  // Atualização do cursor de opção
  Scene_Title.prototype.updateCursor = function() {
    // 光标图片/参数为空时跳过动画，避免无效计算
    if ($.Param.cursor === "" || $.Param.cursorAmp === 0 || $.Param.cursorSpd === 0) {
      return;
    }

    if (this._cursor._animFrame < $.Param.cursorAmp) {
      this._cursor._offset.x = -this._cursor._animFrame;
    } else {
      this._cursor._offset.x = -($.Param.cursorAmp * 2) + this._cursor._animFrame;
    }

    this._cursor._animFrame += $.Param.cursorSpd;
    this._cursor._animFrame %= ($.Param.cursorAmp * 2);
    
    // 应用偏移并重置，避免叠加
    if (this._cursor._offset.x !== 0) {
      this._cursor.x += this._cursor._offset.x;
      this._cursor._offset.x = 0;
    }
  };

  // Obtenção de um botão pelo índice dele
  Scene_Title.prototype.getButton = function(index) {
    switch (index) {
      case 0:
        return this._newGameButton;
      case 1:
        return this._continueButton;
      case 2:
        return this._configButton;
      default:
        return null;
    }
  };

  // Criação dos botões do título
  Scene_Title.prototype.createButtons = function() {
    this._index = Scene_Title.index;

    var position;
    var x;
    var y;

    // 新游戏按钮
    this._newGameButton = new Sprite(ImageManager.loadNormalBitmap($.Param.newGame, 0));
    position = $.Param.newGamePos.split(';');
    x = position[0] || "";
    this._newGameButton.x = x === "" ? Graphics.width/2 : Number(x || 0);
    this._newGameButton.anchor.x = x === "" ? 0.5 : 0;
    y = position[1] || "";
    this._newGameButton.y = y === "" ? Graphics.height/2 : Number(y || 0);
    this._newGameButton.anchor.y = y === "" ? 0.5 : 0; // 修复y轴锚点判断
    this._newGameButton.opacity = this._translucentAlpha;
    this._newGameButton.scale.x = this._newGameButton.scale.y = $.Param.buttonScale;
    this.addChild(this._newGameButton);

    // 继续游戏按钮
    this._continueButton = new Sprite(ImageManager.loadNormalBitmap($.Param.continue, 0));
    position = $.Param.continuePos.split(';');
    x = position[0] || "";
    this._continueButton.x = x === "" ? Graphics.width/2 : Number(x || 0);
    this._continueButton.anchor.x = x === "" ? 0.5 : 0;
    y = position[1] || "";
    this._continueButton.y = y === "" ? Graphics.height/2 : Number(y || 0);
    this._continueButton.anchor.y = y === "" ? 0.5 : 0; // 修复y轴锚点判断
    this._continueButton.opacity = this._translucentAlpha;
    this._continueButton.scale.x = this._continueButton.scale.y = $.Param.buttonScale;
    this.addChild(this._continueButton);

    // 设置按钮
    this._configButton = new Sprite(ImageManager.loadNormalBitmap($.Param.config, 0));
    position = $.Param.configPos.split(';');
    x = position[0] || "";
    this._configButton.x = x === "" ? Graphics.width/2 : Number(x || 0);
    this._configButton.anchor.x = x === "" ? 0.5 : 0;
    y = position[1] || "";
    this._configButton.y = y === "" ? Graphics.height/2 : Number(y || 0);
    this._configButton.anchor.y = y === "" ? 0.5 : 0; // 修复y轴锚点判断
    this._configButton.opacity = this._translucentAlpha;
    this._configButton.scale.x = this._configButton.scale.y = $.Param.buttonScale;
    this.addChild(this._configButton);
  };

  // Verificação de utilização da cena
  Scene_Title.prototype.isBusy = Scene_Base.prototype.isBusy;

  // Atualização da cena
  Scene_Title.prototype.update = function() {
    Scene_Base.prototype.update.call(this);
    this.updateIndex();
    this.updateButtons();
    this.updateTrigger();
    this.updateCursor();
  };



  // Atualização dos botões
  Scene_Title.prototype.updateButtons = function() {
    // 新游戏按钮
    if (this._index == 0) {
      this._newGameButton.bitmap = ImageManager.loadNormalBitmap(getSelectedImagePath($.Param.newGame), 0);
    } else {
      this._newGameButton.bitmap = ImageManager.loadNormalBitmap($.Param.newGame, 0);
    }
    this._newGameButton.opacity = 255;

    // 继续游戏按钮
    if (this._index == 1) {
      this._continueButton.bitmap = ImageManager.loadNormalBitmap(getSelectedImagePath($.Param.continue), 0);
    } else {
      this._continueButton.bitmap = ImageManager.loadNormalBitmap($.Param.continue, 0);
    }
    this._continueButton.opacity = 255;

    if (!DataManager.isAnySavefileExists()) {
      this._continueButton.tint = 0x777777;
      // 不可用时强制隐藏选中状态
      if (this._index === 1) this._index = 0;
    } else {
      this._continueButton.tint = 0xFFFFFF;
    }

    // 设置按钮
    if (this._index == 2) {
      this._configButton.bitmap = ImageManager.loadNormalBitmap(getSelectedImagePath($.Param.config), 0);
    } else {
      this._configButton.bitmap = ImageManager.loadNormalBitmap($.Param.config, 0);
    }
    this._configButton.opacity = 255;
  };

  // Atualização do índice selecionado
  Scene_Title.prototype.updateIndex = function() {
    if (Input.isRepeated('down')) this._index++;
    if (Input.isRepeated('up')) this._index--;

    // 触摸检测
    for (var i = 0; i < 3; i++) {
      if (this._index == i) continue;
      if (i == 1 && !DataManager.isAnySavefileExists()) continue;
      if (TouchInput.isTriggered() && this.isOverButton(i, TouchInput.x, TouchInput.y)) {
        this._index = i;
        TouchInput.update();
      }
    }

    // 索引边界修正
    if (this._index < 0) this._index = 2;
    if (this._index > 2) this._index = 0;
    // 跳过不可用的继续按钮
    if (this._index === 1 && !DataManager.isAnySavefileExists()) {
      this._index = this._index === 1 ? 2 : 1;
    }

    Scene_Title.index = this._index;
    
    // 安全赋值光标位置，避免按钮未加载报错
    var targetButton = this.getButton(this._index);
    if (targetButton && targetButton.getBounds) {
      this._cursor.x = targetButton.getBounds(null).x - (this._cursor.width || 0);
      this._cursor.y = targetButton.getBounds(null).y;
    }
  };

  // Verificação de se uma coordenada está sobre um botão
  Scene_Title.prototype.isOverButton = function(index, x, y) {
    var button = this.getButton(index);
    return button && button.getBounds && button.getBounds(null).contains(x, y);
  };

  // Atualização do índice selecionado (触发检测)
  Scene_Title.prototype.updateTrigger = function() {
    if (Input.isTriggered('ok') || (TouchInput.isTriggered() && this.isOverButton(this._index, TouchInput.x, TouchInput.y))) {
      switch (this._index) {
        case 0:
          this.commandNewGame();
          break;
        case 1:
          if (DataManager.isAnySavefileExists()) {
            this.commandContinue();
          } else {
            SoundManager.playBuzzer();
          }
          break;
        case 2:
          this.commandOptions();
          break;
      }
    }
  };

  // Novo Jogo
  Scene_Title.prototype.commandNewGame = function () {
      DataManager.setupNewGame();
      this.fadeOutAll();
      SceneManager.goto(Scene_Map)
  };

  // Continuar
  Scene_Title.prototype.commandContinue = function () {
      SceneManager.push(Scene_Load)
  };

  // Opções
  Scene_Title.prototype.commandOptions = function () {
      SceneManager.push(Scene_Options)
  };

})(MBS.CustomTitle);

Imported["MBS_CustomTitle"] = true;