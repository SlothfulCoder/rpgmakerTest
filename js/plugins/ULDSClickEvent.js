/*:
 * @plugindesc ULDS 点击事件插件
 * @author 恶堕纯爱战士
 * @help 
 * 这个插件用于为 ULDS 精灵添加点击事件。
 * 1. 为 ULDS 精灵添加 isClick 属性，值为 true 即可。
 * 2. 点击 ULDS 精灵时，会触发对应的事件。
 */
(function() {
      // 更新鼠标位置
    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        if (TouchInput.isTriggered()) {
            var hoveredSprite = null;
            var mousePosition = MouseManager.position;
            // 遍历 _spriteset._tilemap 的子元素，找到 ULDS 精灵
            if (this._spriteset && this._spriteset._tilemap && this._spriteset._tilemap.children) {
                for (var i = 0; i < this._spriteset._tilemap.children.length; i++) {
                    var sprite = this._spriteset._tilemap.children[i];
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
            // 处理点击事件
            if (hoveredSprite) {
                $gamePlayer.reserveTransfer(2, 8, 5, 0, 0);
            }
        }
  };
})();


/*

<NoFog>
<ulds> {
"name": "guangchang",
"x": "this.rx(400)",
"y": "this.ry(310)",
"z": "1",
"addressName": "'广场'",
"isClick": true,
"loop": false
} </ulds>
 <ulds> {
"name": "guangchang",
"x": "this.rx(192)",
"y": "this.ry(144)",
"z": "1",
"addressName": "'北门'",
"isClick": true,
"loop": false
} </ulds>
 <ulds> {
"name": "guangchang",
"x": "this.rx(164)",
"y": "this.ry(480)",
"z": "1",
"addressName": "'东门'",
"isClick": true,
"loop": false
} </ulds>
<ulds> {
"name": "guangchang",
"x": "this.rx(600)",
"y": "this.ry(432)",
"z": "1",
"addressName": "'南门'",
"isClick": true,
"loop": false
} </ulds>
<ulds> {
"name": "guangchang",
"x": "this.rx(288)",
"y": "this.ry(288)",
"z": "1",
"addressName": "'道具店'",
"isClick": true,
"loop": false
} </ulds>
<ulds> {
"name": "guangchang",
"x": "this.rx(480)",
"y": "this.ry(240)",
"z": "1",
"addressName": "'酒馆'",
"isClick": true,
"loop": false
} </ulds>
<ulds> {
"name": "addressName",
"x": "this.rx(Graphics.width - this.bitmap.width * this.scale.x)",
"y": "this.ry(0)",
"z": "1",
"scale.y": 0.12,
"scale.x": 0.12,
"addressShow": "",
"loop": false
} </ulds>
*/
