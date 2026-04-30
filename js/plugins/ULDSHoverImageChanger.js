/*:
 * @plugindesc ULDS 鼠标悬停更换图片扩展
 * @author 恶堕纯爱战士
 * 
 * @help
 * === 插件帮助 ===
 * 修改了 ULDS 插件一行代码，在第249行 delete 之前 加了代码
 *          sprite._uldSettings = assign({}, settings);
 * 现在在标签中添加 isClick 属性
 * "isClick": true
 * 则当鼠标停留在该精灵上时，自动更换为原图片名加 "1" 的图片
 * 
 * 且在悬停时，会显示 addressShow 属性中的文字
 * 
 */
(function() {
    // 记录当前悬停的 ULDS 精灵
    var currentHoveredSprite = null;
    var addressShowText = new Sprite(new Bitmap());
    
    var _Scene_Map_create = Spriteset_Map.prototype.initialize;
    Spriteset_Map.prototype.initialize = function() {
        _Scene_Map_create.call(this);
        
    }
    
    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        var mousePosition = MouseManager.position;
        
        // 临时变量，用于记录当前帧悬停的精灵
        var hoveredSprite = null;
        var addressShowSprite = null;
        
        
        // 遍历 _spriteset._tilemap 的子元素，找到 ULDS 精灵
        if (this._spriteset && this._spriteset._tilemap && this._spriteset._tilemap.children) {
            for (var i = 0; i < this._spriteset._tilemap.children.length; i++) {
                var sprite = this._spriteset._tilemap.children[i];
                if (sprite.addressShow !== undefined) {
                    addressShowSprite = sprite;
                }
                if (sprite.isClick) {
                    var x = sprite.x;
                    var y = sprite.y;
                    var width = sprite.width;
                    var height = sprite.height;
                    
                    // 检查鼠标是否在精灵范围内
                    if (mousePosition.x >= x && mousePosition.x <= x + width && 
                        mousePosition.y >= y && mousePosition.y <= y + height) {
                        hoveredSprite = sprite;
                        break; // 只处理第一个悬停的精灵
                    }
                }
            }
        }

        // 只有当悬停的精灵发生变化时才处理
        // 不进入时：hoveredSprite = currentHoveredSprite为null
        // 进入时：hoveredSprite为新悬停的精灵，currentHoveredSprite为null
        // 保持时：hoveredSprite = currentHoveredSprite；为悬停的精灵
        // 退出时：hoveredSprite为null，currentHoveredSprite为之前悬停的精灵
        if (hoveredSprite !== currentHoveredSprite) {
            // 恢复之前悬停精灵的原始图片
            if (currentHoveredSprite && currentHoveredSprite._originalBitmap) {
                currentHoveredSprite.bitmap = currentHoveredSprite._originalBitmap;
            }
            
            // 为新悬停的精灵更换图片
            if (hoveredSprite) {
                var settings = hoveredSprite._uldSettings;
                var originalName = settings.name;
                // 生成新图片名（原图片名加 1）
                var newName = originalName + 1;
                // 加载新图片
                var newBitmap = ImageManager.loadBitmap('img/' + settings.path + '/', newName, settings.hue, settings.smooth);
                // 保存原始图片，以便后续恢复
                if (!hoveredSprite._originalBitmap) {
                    hoveredSprite._originalBitmap = hoveredSprite.bitmap;
                }
                // 更新精灵的 bitmap
                hoveredSprite.bitmap = newBitmap;
            }
            
            // 更新当前悬停精灵
            currentHoveredSprite = hoveredSprite;
            if (addressShowSprite !== null) {
                if (this.children.indexOf(addressShowText) === -1) {
                    this.addChild(addressShowText);
                }
                if (hoveredSprite !== null) {
                    addressShowSprite.addressShow = hoveredSprite.addressName;
                } else {
                    addressShowSprite.addressShow = '';
                }
                drawText(addressShowSprite);
            }
        }
        
    }

    // 绘制地址显示文本
    var drawText = function(sprite) {
        var bitmap = addressShowText.bitmap;
        bitmap.clear();
        bitmap.resize(sprite.width * sprite.scale.x, sprite.height * sprite.scale.y);
        addressShowText.setFrame(0, 0, bitmap.width, bitmap.height);
        addressShowText.x = 816 - bitmap.width;
        addressShowText.y = 2;
        bitmap.fontSize = bitmap.height / 2.2;
        bitmap.fontFace = 'GameFont';
        bitmap.textColor = '#ffffff';
        bitmap.drawText(sprite.addressShow, 0, 0, bitmap.width, bitmap.height, 'center');
    }
})();