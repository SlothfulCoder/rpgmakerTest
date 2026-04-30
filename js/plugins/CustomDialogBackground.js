//=============================================================================
// CustomDialogBackground.js
//=============================================================================

/*:
 * @plugindesc 自定义对话框背景图片
 * @author YourName
 *
 * @param 对话框图片
 * @desc 对话框背景图片文件名（放在img/pictures/文件夹下）
 * @default DialogBackground
 * 
 * @param 选择框图片
 * @desc 选择框背景图片文件名（放在img/pictures/文件夹下）
 * @default ChoiceBackground
 *
 * @param 透明度
 * @desc 背景图片的透明度（0-255）
 * @default 255
 * 
 * @param 是否自适应大小
 * @desc 是否拉伸背景图片以适应窗口大小（true/false）
 * @default true
 * 
 * @param 图片X偏移
 * @desc 背景图片在X方向上的偏移量
 * @default 0
 * 
 * @param 图片Y偏移
 * @desc 背景图片在Y方向上的偏移量
 * @default 0
 *
 * @help 此插件允许您为所有对话框设置自定义背景图片。
 * 将背景图片放入img/pictures/文件夹，然后在插件参数中设置文件名(不包含扩展名)。
 * 对话框默认像素是816x180，选择框默认像素是132x108。
 */

(function() {
    var parameters = PluginManager.parameters('CustomDialogBackground');
    var bgImageName = parameters['对话框图片'] || 'DialogBackground';
    var choiceImageName = parameters['选择框图片'] || 'ChoiceBackground';
    var bgOpacity = Number(parameters['透明度'] || 255);

    var isAdaptive = parameters['是否自适应大小'] === 'true';
    var xOffset = Number(parameters['图片X偏移'] || 0);
    var yOffset = Number(parameters['图片Y偏移'] || 0);

    // 存储自定义背景精灵
    var _Window_Base_initialize = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(x, y, width, height) {
        _Window_Base_initialize.call(this, x, y, width, height);
        this._customBackgroundSprite = null;
        this._isLoadComplete = false;
    };

    // 重写背景设置方法
    var _Window_Base_setBackgroundType = Window_Base.prototype.setBackgroundType;
    Window_Base.prototype.setBackgroundType = function(type) {
        _Window_Base_setBackgroundType.call(this, 2);
        
        // 添加自定义背景图片
        this.setupCustomBackground();
    };

    // 设置自定义背景
    Window_Base.prototype.setupCustomBackground = function() {
        // 如果是对话框窗口才应用自定义背景
        if (this instanceof Window_Message || this instanceof Window_ChoiceList) {
            
            this.createCustomBackground(this instanceof Window_Message ? bgImageName : choiceImageName);
        }
    };

    // 创建自定义背景精灵
    Window_Base.prototype.createCustomBackground = function(imageName) {
        if (!this._customBackgroundSprite) {
            this._customBackgroundSprite = new Sprite();
            this.addChildAt(this._customBackgroundSprite, 0); 
        }
        
        // 加载背景图片
        var bitmap = ImageManager.loadPicture(imageName);
        console.log(this.width, this.height, bitmap.width, bitmap.height);
        if (bitmap.isReady) {
            this._customBackgroundSprite.bitmap = bitmap;
            if (isAdaptive) {
                this._customBackgroundSprite.scale.x = this.width / bitmap.width; // 根据窗口大小调整背景缩放
                this._customBackgroundSprite.scale.y = this.height / bitmap.height;
                this._customBackgroundSprite.x = 0; // 调整背景位置
                this._customBackgroundSprite.y = 0;
            } else {
                this._customBackgroundSprite.scale.x = 1;
                this._customBackgroundSprite.scale.y = 1;
                this._customBackgroundSprite.x = xOffset; // 使用参数设置的偏移
                this._customBackgroundSprite.y = yOffset;
            }
            

            // 设置透明度
            this._customBackgroundSprite.opacity = bgOpacity;
            this._isLoadComplete = true;
        }
    }

    // 修复：简化更新逻辑，避免冲突
    var _Window_Base_update = Window_Base.prototype.update;
    Window_Base.prototype.update = function() {
        _Window_Base_update.call(this);
        if (!this._isLoadComplete) {
            this.setupCustomBackground();
        }
    };

})();