/*:
 * @plugindesc 预加载 pictures 文件夹中的所有图片
 * @author 插件作者
 *
 * @param Picture List
 * @desc 需要预加载的图片列表，用逗号分隔
 * @default MenuBackground,SelectionIndicator,MenuItem,MenuItemSelected,MenuItemDisabled
 *
 * @param Load During Title
 * @desc 是否在标题画面加载（false 则在游戏开始时加载）
 * @type boolean
 * @default true
 *
 * @help
 * 这个插件会在游戏启动时预加载指定的图片，
 * 防止游戏运行时临时加载导致的卡顿。
 *
 * 使用方法：
 * 1. 在插件参数中填写需要预加载的图片名称（不含扩展名）
 * 2. 选择加载时机（标题画面或游戏开始时）
 *
 * 注意：
 * - 只预加载 img/pictures/ 文件夹中的图片
 * - 预加载的图片会被缓存，后续使用时直接从缓存获取
 */

(function() {
    var parameters = PluginManager.parameters('PreloadPictures');
    var pictureList = String(parameters['Picture List'] || '').split(',').map(function(name) {
        return name.trim();
    }).filter(function(name) {
        return name !== '';
    });
    var loadDuringTitle = Boolean(parameters['Load During Title'] === 'true');
    
    // 预加载图片的函数
    var preloadPictures = function() {
        if (pictureList.length === 0) return;
        
        console.log('开始预加载图片...');
        pictureList.forEach(function(filename) {
            if (filename) {
                console.log('预加载图片: ' + filename);
                ImageManager.loadPicture(filename);
            }
        });
        console.log('图片预加载完成');
    };
    
    // 根据配置选择加载时机
    if (loadDuringTitle) {
        // 在标题画面加载
        var originalScene_Title_create = Scene_Title.prototype.create;
        Scene_Title.prototype.create = function() {
            originalScene_Title_create.call(this);
            preloadPictures();
        };
    } else {
        // 在游戏开始时加载
        var originalDataManager_loadDatabase = DataManager.loadDatabase;
        DataManager.loadDatabase = function() {
            originalDataManager_loadDatabase.call(this);
            preloadPictures();
        };
    }
    
    // 扩展 ImageManager，添加预加载方法
    ImageManager.preloadPicture = function(filename) {
        return this.loadPicture(filename);
    };
    
    ImageManager.preloadPictures = function(filenames) {
        if (Array.isArray(filenames)) {
            filenames.forEach(function(filename) {
                this.preloadPicture(filename);
            }, this);
        }
    };
})();
