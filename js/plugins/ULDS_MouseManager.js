/*:
 * @plugindesc 鼠标管理器插件，提供鼠标实时位置
 * @author 恶堕纯爱战士
 * @version 1.0.0
 * @help 
 * 这个插件提供了一个统一的鼠标位置管理系统，其他插件可以通过 MouseManager.position 来获取当前鼠标在Canvas上的位置，而不需要各自独立监听鼠标事件。
 * 使用方法：
 * 1. 在插件管理中启用此插件
 * 2. 在其他插件中使用 MouseManager.position.x 和 MouseManager.position.y，来获取鼠标位置
 * 例如： var mouseX = MouseManager.position.x; 
 *       var mouseY = MouseManager.position.y; 
 */
(function() {
    // 鼠标管理器对象
    window.MouseManager = {
        // 存储鼠标位置
        position: { x: 0, y: 0 },
        
        // 初始化函数
        init: function() {
            // 监听鼠标移动事件
            document.addEventListener('mousemove', this.update.bind(this));
        },
        
        // 更新鼠标位置
        update: function(event) {
            this.position.x = Graphics.pageToCanvasX(event.pageX);
            this.position.y = Graphics.pageToCanvasY(event.pageY);
        },
        
        // 获取鼠标位置
        getPosition: function() {
            return { x: this.position.x, y: this.position.y };
        },
        
        // 获取鼠标X坐标
        getX: function() {
            return this.position.x;
        },
        
        // 获取鼠标Y坐标
        getY: function() {
            return this.position.y;
        }
    };
    
    // 初始化鼠标管理器
    MouseManager.init();
    
    // 在场景更新时也更新鼠标位置（确保即使鼠标不动也能获取到位置）
    var _Scene_Base_update = Scene_Base.prototype.update;
    Scene_Base.prototype.update = function() {
        _Scene_Base_update.call(this);
        // 这里可以添加额外的鼠标处理逻辑
    };
    
})();