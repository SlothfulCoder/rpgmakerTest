/*:
 * @plugindesc 自定义菜单系统插件
 * @author 恶堕纯爱战士
 * @version 1.0.0
 * @help 
 * 这个插件用于自定义菜单系统，提供更灵活的菜单选项。
 */
(function() {
    // 创建全局状态管理器（在插件开头添加）
    if (!window.ED_SceneState) {
        window.ED_SceneState = {
            save: function(sceneName, state) {
                this[sceneName] = state;
            },
            load: function(sceneName) {
                var state = this[sceneName];
                delete this[sceneName];
                return state;
            },
            has: function(sceneName) {
                return !!this[sceneName];
            }
        };
    }
    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
    };
    
    Scene_Map.prototype.callMenu = function() {
        // SoundManager.playOk();
        SceneManager.push(ED_Scene_Menu);
        // Window_MenuCommand.initCommandPosition();
        // $gameTemp.clearDestination();
        // this._mapNameWindow.hide();
        // this._waitCount = 2;
    }
    // SceneManager.push1 = function(scene) {
    //     this._stack.push(this._scene.constructor);
    //     this.goto(scene);
    // }
    function ED_Scene_Menu() {
        this.initialize.apply(this, arguments);
    }
    ED_Scene_Menu.prototype = Object.create(Scene_MenuBase.prototype);
    ED_Scene_Menu.prototype.constructor = ED_Scene_Menu;

    ED_Scene_Menu.prototype.initialize = function() {
        Scene_MenuBase.prototype.initialize.call(this);
    };

    ED_Scene_Menu.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.drawMenu();
        this.drawItem();
        // 尝试加载之前保存的状态
        var savedState = ED_SceneState.load('ED_Scene_Menu');
        // 如果有保存的状态，恢复它
        if (savedState) {
            this._commandWindow.select(savedState.commandIndex);
            
            // 根据之前选中的命令激活对应的窗口
            if (savedState.commandIndex === 0) {  // 假设物品是第一个命令
                this._commandWindow.deactivate();
                this._itemWindow.activate();
                this._itemWindow._currentPage = savedState.itemPage;
                this._itemWindow._updateItemVisibility();
                this._itemWindow.select(savedState.itemIndex);
            }
        }
    };
    ED_Scene_Menu.prototype.drawMenu = function() {
        this._commandWindow = new ED_Window_CommandMenu(0, 0, 816, 624);
        this._commandWindow.setHandler('item', this.activateItemWindow.bind(this));
        this._commandWindow.setHandler('cancel', this.popScene.bind(this));
        this.addChild(this._commandWindow);
    };
    ED_Scene_Menu.prototype.drawItem = function() {
        this._itemWindow  = new ED_Window_Item(208, 0, 608, 624);
        this._itemWindow.setHandler('cancel', this.activateCommandWindow.bind(this));
        this._itemWindow.deactivate();
        this.addChild(this._itemWindow);
    };
    ED_Scene_Menu.prototype.activateItemWindow = function() {
        this._commandWindow.deactivate();
        this._itemWindow.activate();
        this._itemWindow.select(0);
    };
    ED_Scene_Menu.prototype.activateCommandWindow = function() {
        this._itemWindow.toFirstPage();
        this._itemWindow._selectionIndicator.visible = false;
        this._itemWindow.deactivate();
        this._commandWindow.activate();
    };


    function ED_Window_Base() {
        this.initialize.apply(this, arguments);
    }

    ED_Window_Base.prototype = Object.create(Window.prototype);
    ED_Window_Base.prototype.constructor = ED_Window_Base;

    ED_Window_Base.prototype.initialize = function(x, y, width, height) {
        Window.prototype.initialize.call(this);
        this.x = x || 0;
        this.y = y || 0;
        this.width = width || 200;
        this.height = height || 50;
        this._handlers = {};
        this.active = true;
        this._touching = false;
        this._gold = 999;
        this._silver = 99;
        this._copper = 99;
    };



    ED_Window_Base.prototype.setHandler = function(symbol, method) {
        this._handlers[symbol] = method;
    };

    // 输入处理方法
    ED_Window_Base.prototype.update = function() {
        Window.prototype.update.call(this);
        this.updateGold();
        if (this.active) {
            this.processKeyboard();
            this.processTouch();
        }
    };

    ED_Window_Base.prototype.updateGold = function() {

        this._gold = Math.floor($gameParty.gold() / 10000);
        this._silver = Math.floor(($gameParty.gold() % 10000) / 100);
        this._copper = $gameParty.gold() % 100;
        if(this instanceof ED_Window_Item) {
            this._updateCurrency();
        }
    };

    ED_Window_Base.prototype.processKeyboard = function() {
        if (this.isOpenAndActive()) {
            if (Input.isTriggered('ok')) {
                this.processOk();
            } else if (Input.isTriggered('cancel')) {
                this.processCancel();
            } else if (Input.isTriggered('up')) {
                this.processUp();
            } else if (Input.isTriggered('down')) {
                this.processDown();
            } else if (Input.isTriggered('left')) {
                this.processLeft();
            } else if (Input.isTriggered('right')) {
                this.processRight();
            }
        }
    };

    ED_Window_Base.prototype.processTouch = function() {
        if (this.isOpenAndActive()) {
            if (TouchInput.isTriggered() && this.isTouchedInsideFrame()) {
                this._touching = true;
                this.onTouch(true);
            } else if (TouchInput.isCancelled()) {
                if (this.isCancelEnabled()) {
                    this.processCancel();
                }
            }
            if (this._touching) {
                if (TouchInput.isPressed()) {
                    this.onTouch(false);
                } else {
                    this._touching = false;
                }
            }
        } else {
            this._touching = false;
        }
    };

    // 状态检查方法
    ED_Window_Base.prototype.isOpenAndActive = function() {
        return this.isOpen() && this.active;
    };

    ED_Window_Base.prototype.isOkEnabled = function() {
        return this.active;
    };

    ED_Window_Base.prototype.isCancelEnabled = function() {
        return this.active;
    };

    // 触摸辅助方法
    ED_Window_Base.prototype.isTouchedInsideFrame = function() {
        var x = this.canvasToLocalX(TouchInput.x);
        var y = this.canvasToLocalY(TouchInput.y);
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    };

    ED_Window_Base.prototype.canvasToLocalX = function(x) {
        return x - this.x;
    };

    ED_Window_Base.prototype.canvasToLocalY = function(y) {
        return y - this.y;
    };

    ED_Window_Base.prototype.onTouch = function(triggered) {
        // 可根据需要重写
    };

    // 处理方法
    ED_Window_Base.prototype.processOk = function(command) {
    };

    ED_Window_Base.prototype.processCancel = function() {
        if (this.isCancelEnabled()) {
            this.playCancelSound();
            this.deactivate();
            this.callCancelHandler();
        }
    };

    ED_Window_Base.prototype.processUp = function() {
        // 可根据需要重写
    };

    ED_Window_Base.prototype.processDown = function() {
        // 可根据需要重写
    };

    ED_Window_Base.prototype.processLeft = function() {
        // 可根据需要重写
    };

    ED_Window_Base.prototype.processRight = function() {
        // 可根据需要重写
    };

    // 事件处理
    ED_Window_Base.prototype.callCancelHandler = function() {
        
        this.callHandler('cancel');
    };

    ED_Window_Base.prototype.callHandler = function(symbol) {
        if (this._handlers[symbol]) {
            this._handlers[symbol]();
        }
    };
    ED_Window_Base.prototype._isPointInRect = function(x, y, sprite) {
        // 计算精灵的屏幕坐标
        var screenX = this.x + sprite.x;
        var screenY = this.y + sprite.y;
        // 检测点是否在精灵的屏幕坐标范围内
        return x >= screenX && x <= screenX + sprite.width &&
            y >= screenY && y <= screenY + sprite.height;
    };

    // 音效播放
    ED_Window_Base.prototype.playOkSound = function() {
        SoundManager.playOk();
    };

    ED_Window_Base.prototype.playCancelSound = function() {
        SoundManager.playCancel();
    };

    ED_Window_Base.prototype.playBuzzerSound = function() {
        SoundManager.playBuzzer();
    };
    ED_Window_Base.prototype.deactivate = function() {
        this.active = false;
        // 如果是物品窗口，隐藏描述
        if (this._itemNameSprite && this._itemDescSprite) {
            this._itemNameSprite.visible = false;
            this._itemDescSprite.visible = false;
        }
    };

    ED_Window_Base.prototype.activate = function() {
        this.active = true;
};

    function ED_Window_CommandMenu() {
        this.initialize.apply(this, arguments);
    }
    ED_Window_CommandMenu.prototype = Object.create(ED_Window_Base.prototype);
    ED_Window_CommandMenu.prototype.constructor = ED_Window_CommandMenu;
    ED_Window_CommandMenu.prototype.initialize = function(x, y, width, height) {
        ED_Window_Base.prototype.initialize.call(this, x, y, width, height);

        // 创建菜单主背景
        this._createBackground();
        
        // 创建菜单项容器
        this._menuItems = [];
        this._selectedIndex = 1; 
        this._createMenuItems();
        
        // 创建选中指示器
        this._selectionIndicator = new Sprite();
        this._selectionIndicator.bitmap = ImageManager.loadPicture('SelectionIndicator');
        this.addChild(this._selectionIndicator);
        this._selectionIndicator.visible = false;
        this.select(0);
    };

    ED_Window_CommandMenu.prototype._createBackground = function() {
        // 创建菜单主背景
        this._menuBackground = new Sprite();
        this._menuBackground.bitmap = ImageManager.loadPicture('MenuBackground');
        
        // 等待图片加载完成后再设置 scale
        this._menuBackground.bitmap.addLoadListener(function() {
            this._menuBackground.scale.x = this.width / this._menuBackground.bitmap.width;
            this._menuBackground.scale.y = this.height / this._menuBackground.bitmap.height;
        }.bind(this));
        
        this.addChild(this._menuBackground);
    }



    ED_Window_CommandMenu.prototype._createMenuItems = function() {
        // 可根据需要重写
        var menuOptions = ['物品', '技能', '状态', '队伍', '保存', '退出'];
        var commands = ['item', 'skill', 'status', 'save', 'gameEnd'];
        var xOffset = 0;
        var yOffset = 0;
    
        // 创建菜单项容器
        this._menuItems = [];
        
        var self = this;
        
        // 先加载第一个图片获取尺寸
        var firstBitmap = ImageManager.loadPicture('MenuItem');
        firstBitmap.addLoadListener(function() {
            var iconHeight = firstBitmap.height;
            var iconWidth = firstBitmap.width;
            var itemsPerColumn = Math.floor(self.height / iconHeight);
            
            for (var i = 0; i < menuOptions.length; i++) {
                var item = {};
                
                // 正常状态
                item.normal = new Sprite(ImageManager.loadPicture('MenuItem'));
                
                // 计算位置（使用已加载的尺寸）
                var column = Math.floor(i / itemsPerColumn);
                var row = i % itemsPerColumn;
                item.normal.x = xOffset + column * iconWidth;
                item.normal.y = yOffset + row * iconHeight;
                self.addChild(item.normal);
                
                // 选中状态
                item.selected = new Sprite(ImageManager.loadPicture('MenuItemSelected'));
                item.selected.x = item.normal.x;
                item.selected.y = item.normal.y;
                item.selected.visible = false;
                self.addChild(item.selected);
                
                // 禁用状态
                item.disabled = new Sprite(ImageManager.loadPicture('SelectionIndicator'));
                item.disabled.x = item.normal.x;
                item.disabled.y = item.normal.y;
                item.disabled.visible = false;
                self.addChild(item.disabled);
                
                // 文本标签
                item.text = new Sprite(new Bitmap(iconWidth, iconHeight));
                item.text.bitmap.fontSize = iconHeight * 0.4;
                item.text.bitmap.drawText(menuOptions[i], 0, 0, iconWidth, iconHeight, 'center');
                item.text.x = item.normal.x;
                item.text.y = item.normal.y;
                self.addChild(item.text);
                
                item.command = commands[i];
                item.enabled = true;
                item.index = i;
                
                self._menuItems.push(item);
            }
            
            // 初始选择第一项
            self.select(0);
        });
    };


    ED_Window_CommandMenu.prototype.select = function(index) {
        if (this._selectedIndex !== index) {
            // 隐藏之前选中项的选中状态
            if (this._selectedIndex !== undefined && this._menuItems[this._selectedIndex]) {
                this._menuItems[this._selectedIndex].normal.visible = true;
                this._menuItems[this._selectedIndex].selected.visible = false;
            }
            
            // 显示新选中项的选中状态
            if (index >= 0 && index < this._menuItems.length) {
                this._selectedIndex = index;
                this._menuItems[index].normal.visible = false;
                this._menuItems[index].selected.visible = true;
                
                // // 更新选中指示器位置
                // this._selectionIndicator.x = this._menuItems[index].normal.x;
                // this._selectionIndicator.y = this._menuItems[index].normal.y;
                // this._selectionIndicator.visible = true;
            }
        }
    };


    ED_Window_CommandMenu.prototype.setEnabled = function(index, enabled) {
        if (index >= 0 && index < this._menuItems.length) {
            var item = this._menuItems[index];
            item.enabled = enabled;
            
            if (enabled) {
                item.disabled.visible = false;
                item.normal.visible = (this._selectedIndex !== index);
                item.selected.visible = (this._selectedIndex === index);
            } else {
                item.normal.visible = false;
                item.selected.visible = false;
                item.disabled.visible = true;
            }
        }
    };

    ED_Window_CommandMenu.prototype.processUp = function() {
        if (this._selectedIndex > 0) {
            this.select(this._selectedIndex - 1);
            SoundManager.playCursor();
        }
    };

    ED_Window_CommandMenu.prototype.processDown = function() {
        if (this._selectedIndex < this._menuItems.length - 1) {
            this.select(this._selectedIndex + 1);
            SoundManager.playCursor();
        }
    };

    ED_Window_CommandMenu.prototype.processLeft = function() {
        var itemsPerColumn = Math.floor(this.height / this._menuItems[0].normal.height);
        var newIndex = this._selectedIndex - itemsPerColumn;
        if (newIndex >= 0) {
            this.select(newIndex);
            SoundManager.playCursor();
        }
    };

    ED_Window_CommandMenu.prototype.processRight = function() {
        var itemsPerColumn = Math.floor(this.height / this._menuItems[0].normal.height);
        var newIndex = this._selectedIndex + itemsPerColumn;
        if (newIndex < this._menuItems.length) {
            this.select(newIndex);
            SoundManager.playCursor();
        }
    };

    ED_Window_CommandMenu.prototype.processOk = function(command) {
        if (this._selectedIndex >= 0 && this._menuItems[this._selectedIndex].enabled && !!this._handlers[command]) {
            SoundManager.playOk();
            this.deactivate();
            var cmd = command || this._menuItems[this._selectedIndex].command;
            this.callHandler(cmd);
        } else {
            SoundManager.playBuzzer();
        }
    };

    ED_Window_CommandMenu.prototype.onTouch = function(triggered) {
        var x = TouchInput.x;
        var y = TouchInput.y;
        
        for (var i = 0; i < this._menuItems.length; i++) {
            var item = this._menuItems[i];
            if (this._isPointInRect(x, y, item.normal)) {
                if (triggered) {
                    this.select(i);
                    if (item.enabled) {
                        this.processOk(item.command);
                    } else {
                        SoundManager.playBuzzer();
                    }
                } else {
                    this.select(i);
                }
                break;
            }
        }
    };



    function ED_Window_Item() {
        this.initialize.apply(this, arguments);
    }
    ED_Window_Item.prototype = Object.create(ED_Window_Base.prototype);
    ED_Window_Item.prototype.constructor = ED_Window_Item;
    ED_Window_Item.prototype.initialize = function(x, y, width, height) {
        ED_Window_Base.prototype.initialize.call(this, x, y, width, height);
        // 创建菜单主背景
        this._createBackground();

        // 创建菜单项容器
        this._itemIcon = [];
        this._selectedIndex = 0; 
        this._currentPage = 0; // 当前页码，从0开始
        this._itemsPerPage = 12; // 每页显示12个物品
        this._totalPages = 0; // 总页数
        
        // 创建页码指示器
        this._createPageIndicator();
        this._createPageButton();
        // 创建物品图标
        this._createItemIcon();
        
        // 创建选中指示器
        this._selectionIndicator = new Sprite();
        this._selectionIndicator.bitmap = ImageManager.loadPicture('SelectionIndicator');
        this.addChild(this._selectionIndicator);
        this._selectionIndicator.visible = false;

        // 添加金币、银币、铜币显示
        this._createCurrencyDisplay();
    };


    ED_Window_Item.prototype._createBackground = function() {
        this._menuBackground = new Sprite();
        this._menuBackground.bitmap = ImageManager.loadPicture('ItemBackground');
        
        // 等待图片加载完成后再设置 scale
        this._menuBackground.bitmap.addLoadListener(function() {
            this._menuBackground.scale.x = this.width / this._menuBackground.bitmap.width;
            this._menuBackground.scale.y = this.height / this._menuBackground.bitmap.height;
        }.bind(this));
        
        this.addChild(this._menuBackground);
    }

    // 创建货币显示
    ED_Window_Item.prototype._createCurrencyDisplay = function() {
        // 金币数量
        this._goldSprite = new Sprite(new Bitmap(70, 24));
        this._goldSprite.x = 110;
        this._goldSprite.y = 558;
        this._goldSprite.bitmap.fontSize = 20;
        this._goldSprite.bitmap.textColor = '#FFD700';
        this.addChild(this._goldSprite);
        
        // 银币数量
        this._silverSprite = new Sprite(new Bitmap(70, 24));
        this._silverSprite.x = 212;
        this._silverSprite.y = 558;
        this._silverSprite.bitmap.fontSize = 20;
        this._silverSprite.bitmap.textColor = '#C0C0C0';
        this.addChild(this._silverSprite);
        
        // 铜币数量
        this._copperSprite = new Sprite(new Bitmap(70, 24));
        this._copperSprite.x = 315;
        this._copperSprite.y = 558;
        this._copperSprite.bitmap.fontSize = 20;
        this._copperSprite.bitmap.textColor = '#B87333';
        this.addChild(this._copperSprite);
        
        // 更新货币数量
        this._updateCurrency();
    };
    // 更新货币数量显示
    ED_Window_Item.prototype._updateCurrency = function() {
        // 更新显示
        this._goldSprite.bitmap.clear();
        this._goldSprite.bitmap.drawText(this._gold.toString(), 0, 0, 70, 24, 'left');
        
        this._silverSprite.bitmap.clear();
        this._silverSprite.bitmap.drawText(this._silver.toString(), 0, 0, 70, 24, 'left');
        
        this._copperSprite.bitmap.clear();
        this._copperSprite.bitmap.drawText(this._copper.toString(), 0, 0, 70, 24, 'left');    
    };

    // 创建页码按钮
    ED_Window_Item.prototype._createPageButton = function() {
        this._prePageButton = new Sprite();
        this._prePageButton.bitmap = new Bitmap(158, 58);
        this._prePageButton.x = 409;
        this._prePageButton.y = 426;
        this._prePageButton.bitmap.fontSize = 24;
        this._prePageButton.bitmap.textColor = '#ffffff';
        this._prePageButton.bitmap.drawText('上一页', 0, 0, 158, 58, 'center');
        this.addChild(this._prePageButton);
        this._nextPageButton = new Sprite();
        this._nextPageButton.bitmap = new Bitmap(158, 58);
        this._nextPageButton.x = 409;
        this._nextPageButton.y = 498;
        this._nextPageButton.bitmap.fontSize = 24;
        this._nextPageButton.bitmap.textColor = '#ffffff';
        this._nextPageButton.bitmap.drawText('下一页', 0, 0, 158, 58, 'center');
        this.addChild(this._nextPageButton);
    };


    ED_Window_Item.prototype._createItemIcon = function() {
        // 隐藏物品描述（避免叠加）
        if (this._itemNameSprite) {
            this._itemNameSprite.visible = false;
        }
        if (this._itemDescSprite) {
            this._itemDescSprite.visible = false;
        }
        // 清空现有图标
        for (var i = 0; i < this._itemIcon.length; i++) {
            this.removeChild(this._itemIcon[i].sprite);
            this.removeChild(this._itemIcon[i].countSprite);
        }

        // 创建物品名称显示 Sprite
        this._itemNameSprite = new Sprite();
        this._itemNameSprite.x = 394;
        this._itemNameSprite.y = 94;
        this._itemNameSprite.bitmap = new Bitmap(182, 30);
        this._itemNameSprite.bitmap.fontSize = 24;
        this.addChild(this._itemNameSprite);
        this._itemNameSprite.visible = false;
        
        // 创建物品描述显示 Sprite
        this._itemDescSprite = new Sprite();
        this._itemDescSprite.x = 394;
        this._itemDescSprite.y = 124;
        this._itemDescSprite.bitmap = new Bitmap(182, 100);
        this._itemDescSprite.bitmap.fontSize = 16;
        this.addChild(this._itemDescSprite);
        this._itemDescSprite.visible = false;

        this._itemIcon = [];
        
        // 获取玩家拥有的所有道具
        var items = $gameParty.allItems();
        var xOffset = 45;
        var yOffset = 94;
        var iconSize = 99; // 道具图标大小
        var itemsPerRow = 3; // 每行显示的道具数量
        var marginRight = 10; // 右侧间距
        var marginBottom = 18; // 底部间距
        
        // 计算总页数
        this._totalPages = Math.ceil(items.length / this._itemsPerPage);
        
        // 为每个道具创建图标
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            // 计算物品所属页码
            var page = Math.floor(i / this._itemsPerPage);
            
            // 区分道具类型
            var itemType = '';
            if (DataManager.isItem(item)) {
                itemType = 'item';
            } else if (DataManager.isWeapon(item)) {
                itemType = 'weapon';
            } else if (DataManager.isArmor(item)) {
                itemType = 'armor';
            }
            
            // 计算在当前页中的索引（0-11）
            var pageIndex = i % this._itemsPerPage;
            var row = Math.floor(pageIndex / itemsPerRow); // 计算道具所在行
            var column = pageIndex % itemsPerRow; // 计算道具所在列
            
            // 创建图标精灵
            var iconSprite = new Sprite();
            iconSprite.bitmap = ImageManager.loadPicture('item_' + itemType + item.id);
        
            iconSprite.x = xOffset + column * (iconSize + marginRight);
            
            iconSprite.y = yOffset + row * (iconSize + marginBottom);
            // 使用 IIFE 捕获当前的 iconSprite
            (function(sprite) {
                sprite.bitmap.addLoadListener(function() {
                    sprite.scale.x = iconSize / sprite.bitmap.width;
                    sprite.scale.y = iconSize / sprite.bitmap.height;
                });
            })(iconSprite); 
            
            // 初始只显示当前页的物品
            iconSprite.visible = (page === this._currentPage);
            this.addChild(iconSprite);
            
            // 创建数量文本
            var countBitmap = new Bitmap(iconSize, iconSize);
            var count = $gameParty.numItems(item);
            countBitmap.fontSize = 16;
            countBitmap.drawText(count, 0, iconSize - 20, iconSize, 20, 'right');
            var countSprite = new Sprite(countBitmap);
            countSprite.x = xOffset + column * (iconSize + marginRight);
            countSprite.y = yOffset + row * (iconSize + marginBottom);
            countSprite.visible = (page === this._currentPage);
            this.addChild(countSprite);
            
            // 存储道具信息
            this._itemIcon.push({
                item: item,
                sprite: iconSprite,
                countSprite: countSprite,
                x: iconSprite.x,
                y: iconSprite.y,
                width: iconSize,
                height: iconSize,
                page: page
            });
        }
        
        // 更新页码指示器
        this._updatePageIndicator();
    };

    ED_Window_Item.prototype._createPageIndicator = function() {
        this._pageIndicator = new Sprite(new Bitmap(200, 30));
        this._pageIndicator.x = this.width - 210;
        this._pageIndicator.y = this.height - 70;
        this.addChild(this._pageIndicator);
        this._updatePageIndicator();
    };

    ED_Window_Item.prototype._updatePageIndicator = function() {
        var bitmap = this._pageIndicator.bitmap;
        bitmap.clear();
        bitmap.fontSize = 16;
        bitmap.drawText((this._currentPage + 1) + '/' + Math.max(1, this._totalPages), 0, 0, 200, 30, 'center');
    };

    ED_Window_Item.prototype.nextPage = function() {
        if (this._currentPage < this._totalPages - 1) {
            this._currentPage++;
            this._updateItemVisibility();
            this._updatePageIndicator();
            this.select(this._currentPage * this._itemsPerPage);
            SoundManager.playCursor();
        }
    };

    ED_Window_Item.prototype.prevPage = function() {
        if (this._currentPage > 0) {
            this._currentPage--;
            this._updateItemVisibility();
            this._updatePageIndicator();
            this.select(this._currentPage * this._itemsPerPage);
            SoundManager.playCursor();
        }
    };

    ED_Window_Item.prototype.toFirstPage = function() {
        this._currentPage = 0;
        this._updateItemVisibility();
        this._updatePageIndicator();
        this.select(this._currentPage * this._itemsPerPage);
    };

    ED_Window_Item.prototype._updateItemVisibility = function() {
        for (var i = 0; i < this._itemIcon.length; i++) {
            var item = this._itemIcon[i];
            item.sprite.visible = (item.page === this._currentPage);
            item.countSprite.visible = (item.page === this._currentPage);
        }
    };

    ED_Window_Item.prototype.processUp = function() {
        var itemsPerRow = 3; // 每行3个物品
        var newIndex = this._selectedIndex - itemsPerRow;
        var startIndex = this._currentPage * this._itemsPerPage;
        if (newIndex >= startIndex) {
            this.select(newIndex);
            SoundManager.playCursor();
        }
    };

    ED_Window_Item.prototype.processDown = function() {
        var itemsPerRow = 3; // 每行3个物品
        var newIndex = this._selectedIndex + itemsPerRow;
        var startIndex = this._currentPage * this._itemsPerPage;
        var endIndex = startIndex + this._itemsPerPage;
        if (newIndex < endIndex && newIndex < this._itemIcon.length) {
            this.select(newIndex);
            SoundManager.playCursor();
        }
    };

    ED_Window_Item.prototype.processLeft = function() {
        var itemsPerRow = 3; // 每行3个物品
        var newIndex = this._selectedIndex - 1;
        var startIndex = this._currentPage * this._itemsPerPage;
        var endIndex = startIndex + this._itemsPerPage;
        if (newIndex >= startIndex) {
            this.select(newIndex);
            SoundManager.playCursor();
        }
    };

    ED_Window_Item.prototype.processRight = function() {
        var itemsPerRow = 3; // 每行3个物品
        var newIndex = this._selectedIndex + 1;
        var startIndex = this._currentPage * this._itemsPerPage;
        var endIndex = startIndex + this._itemsPerPage;
        if (newIndex < endIndex && newIndex < this._itemIcon.length) {
            this.select(newIndex);
            SoundManager.playCursor();
        }
    };

    ED_Window_Item.prototype.select = function(index) {
        if (index >= this._itemIcon.length) {
            return;
        }
        // 计算当前页的起始和结束索引
        var startIndex = this._currentPage * this._itemsPerPage;
        var endIndex = startIndex + this._itemsPerPage;
        
        if (index >= startIndex && index < endIndex) {
            this._selectedIndex = index;
            // 更新选中指示器位置
            var item = this._itemIcon[index];
            this._selectionIndicator.x = item.x;
            this._selectionIndicator.y = item.y;
            this._selectionIndicator.visible = true;
            // 更新物品信息
            this._updateItemInfo(item);
        }
    };
    // 添加更新物品信息的方法
    ED_Window_Item.prototype._updateItemInfo = function(item) {
        if (item && item.item) {
            // 更新物品名称
            var nameBitmap = this._itemNameSprite.bitmap;
            nameBitmap.clear();
            nameBitmap.drawText(item.item.name, 0, 0, 182, 30, 'center');
            
            // 更新物品描述（支持自动换行）
            var descBitmap = this._itemDescSprite.bitmap;
            descBitmap.clear();
            
            var text = item.item.description || '无说明';
            var lines = descBitmap.wrapText(text, 150);
            for (var i = 0; i < lines.length; i++) {
                descBitmap.drawText(lines[i], 0, i * 24, 182, 24, 'center');
            }
            
            // 显示
            this._itemNameSprite.visible = true;
            this._itemDescSprite.visible = true;
        } else {
            // 隐藏
            this._itemNameSprite.visible = false;
            this._itemDescSprite.visible = false;
        }
    };
    
    // 文本换行辅助方法
    Bitmap.prototype.wrapText = function(text, maxWidth) {
        var lines = [];
        var currentLine = '';
        var words = text.split('');
        
        for (var i = 0; i < words.length; i++) {
            var testLine = currentLine + words[i];
            var width = this.measureTextWidth(testLine);  // 使用 this 代替 bitmap
            
            if (width > maxWidth && currentLine !== '') {
                lines.push(currentLine);
                currentLine = words[i];
            } else {
                currentLine = testLine;
            }
        }
        
        if (currentLine !== '') {
            lines.push(currentLine);
        }
        
        return lines;
    };
    
    ED_Window_Item.prototype._updateItemCount = function(item) {
        // 查找对应物品的图标
        for (var i = 0; i < this._itemIcon.length; i++) {
            if (this._itemIcon[i].item === item) {
                var count = $gameParty.numItems(item);
                
                // 如果物品数量为0，刷新整个物品列表
                if (count === 0) {
                    // 记录当前选中的索引位置
                    var selectedIndex = this._selectedIndex;
                    
                    // 重新创建物品图标
                    this._createItemIcon();
                    
                    // 调整选中索引（如果原来的索引超出新列表长度）
                    if (selectedIndex >= this._itemIcon.length) {
                        selectedIndex = Math.max(0, this._itemIcon.length - 1);
                    }
                    
                    // 如果当前页没有物品了，切换到上一页
                    if (this._itemIcon.length > 0) {
                        var pageIndex = selectedIndex % this._itemsPerPage;
                        this._currentPage = Math.floor(selectedIndex / this._itemsPerPage);
                        this.select(selectedIndex);
                    } else {
                        // 如果没有物品了，隐藏选择指示器
                        this._selectionIndicator.visible = false;
                    }
                } else {
                    // 只更新数量显示
                    var countSprite = this._itemIcon[i].countSprite;
                    countSprite.bitmap.clear();
                    countSprite.bitmap.fontSize = 16;
                    countSprite.bitmap.drawText(count, 0, countSprite.bitmap.height - 20, countSprite.bitmap.width, 20, 'right');
                }
                
                break;
            }
        }
    };
    
    ED_Window_Item.prototype.refresh = function() {
        // 重新创建物品图标和数量
        this._createItemIcon();
        
        // 重新选择当前索引
        if (this._selectedIndex >= 0) {
            this.select(this._selectedIndex);
        }
    };


    ED_Window_Item.prototype.onTouch = function(triggered) {
        var x = TouchInput.x;
        var y = TouchInput.y;
        if (x > 617 && x < 775 && y > 426 && y < 484) {
            this.prevPage();
            return;
        }
        if (x > 617 && x < 775 && y > 498 && y < 553) {
            this.nextPage();
            return;
        }
        for (var i = 0; i < this._itemIcon.length; i++) {
            var item = this._itemIcon[i];
            if (item.sprite.visible && this._isPointInRect(x, y, item)) {
                if (triggered) {
                    if (this._selectedIndex == i) {
                        // 创建动作对象
                        var action = new Game_Action($gameParty.menuActor());
                        // 设置物品
                        action.setItemObject(item.item);
                        // 检查是否可以使用
                        if ($gameParty.canUse(item.item)) {
                            // 确定目标
                            var targets = [];
                            if (action.isForFriendOne()) {
                                $gameTemp._isForOne = true;
                                $gameTemp._itemToUse = item.item;
                                $gameTemp._action = action;
                                // 保存整个菜单场景的状态
                                var scene = SceneManager._scene;
                                ED_SceneState.save('ED_Scene_Menu', {
                                    commandIndex: scene._commandWindow._selectedIndex,
                                    itemIndex: scene._itemWindow._selectedIndex,
                                    itemPage: scene._itemWindow._currentPage
                                });
                                SceneManager.push(ED_Scene_Team);
                            } else if (action.isForAll()) {
                                $gameTemp._isForOne = false;
                                $gameTemp._itemToUse = item.item;
                                $gameTemp._action = action;
                                // 保存整个菜单场景的状态
                                var scene = SceneManager._scene;
                                ED_SceneState.save('ED_Scene_Menu', {
                                    commandIndex: scene._commandWindow._selectedIndex,
                                    itemIndex: scene._itemWindow._selectedIndex,
                                    itemPage: scene._itemWindow._currentPage
                                });
                                SceneManager.push(ED_Scene_Team);
                            } else {
                                var target = action.subject();
                                action.apply(target);
                                action.applyGlobal();
                                // 立即执行预约的公共事件（如果需要同步执行）
                                while ($gameTemp.isCommonEventReserved()) {
                                    var eventId = $gameTemp._commonEventId;
                                    $gameTemp._commonEventId = 0;
                                    
                                    var interpreter = new Game_Interpreter();
                                    interpreter.setup($dataCommonEvents[eventId].list);
                                    interpreter.update();
                                }
                                action.subject().useItem(item.item);
                                SoundManager.playUseItem();
                                
                            }
                            
                            
                            // 更新物品数量显示
                            this._updateItemCount(item.item);
                        } else {
                            console.log('物品' + item.item.name + '无法使用');
                            SoundManager.playBuzzer();
                        }
                        break;
                    }
                    this.select(i);
                    SoundManager.playCursor();
                } else {

                }
                break;
            }
        }
    };

    Game_Action.prototype.isForFriendOne = function() {
        return this.checkItemScope([7, 9, 11]);
    };

    function ED_Scene_Team() {
        this.initialize.apply(this, arguments);
    }
    ED_Scene_Team.prototype = Object.create(Scene_Base.prototype);
    ED_Scene_Team.prototype.constructor = ED_Scene_Team;

    ED_Scene_Team.prototype.initialize = function() {
        Scene_Base.prototype.initialize.call(this);
    };

    ED_Scene_Team.prototype.create = function() {
        Scene_Base.prototype.create.call(this);
        this.drawTeam();
    };

    ED_Scene_Team.prototype.drawTeam = function() {
        this._windowTeam = new ED_Window_Team(0, 0, 816, 624);
        this._windowTeam.setHandler('cancel', this.popScene.bind(this));
        this.addChild(this._windowTeam);
    }

    function ED_Window_Team() {
        this.initialize.apply(this, arguments);
    }
    ED_Window_Team.prototype = Object.create(ED_Window_Base.prototype);
    ED_Window_Team.prototype.constructor = ED_Window_Team;
    ED_Window_Team.prototype.initialize = function(x, y, width, height) {
        ED_Window_Base.prototype.initialize.call(this, x, y, width, height);
        this._createBackground();
        
        this._characterList = [];
        this._createCharactersList();

        this._currentCharacterIndex = -1;
        
        this.select(0);

    }

    ED_Window_Team.prototype._createBackground = function() {
        // 创建菜单主背景
        this._menuBackground = new Sprite();
        this._menuBackground.bitmap = ImageManager.loadPicture('MenuBackground');
        
        // 等待图片加载完成后再设置 scale
        this._menuBackground.bitmap.addLoadListener(function() {
            this._menuBackground.scale.x = this.width / this._menuBackground.bitmap.width;
            this._menuBackground.scale.y = this.height / this._menuBackground.bitmap.height;
        }.bind(this));
        
        this.addChild(this._menuBackground);
    }

    ED_Window_Team.prototype._createCharactersList = function() {
        for(var i = 0; i < this._characterList.length; i++) {
            this.removeChild(this._characterList[i].itemFrame);
            this.removeChild(this._characterList[i].itemFrameSelected);
            this.removeChild(this._characterList[i].nameSprite);
            this.removeChild(this._characterList[i].levelSprite);
            this.removeChild(this._characterList[i].hpSpriteBg);
            this.removeChild(this._characterList[i].hpSpriteBar);
            this.removeChild(this._characterList[i].hpSpriteFrame);
            this.removeChild(this._characterList[i].hpValueSprite);
            this.removeChild(this._characterList[i].mpSpriteBg);
            this.removeChild(this._characterList[i].mpSpriteBar);
            this.removeChild(this._characterList[i].mpSpriteFrame);
            this.removeChild(this._characterList[i].mpValueSprite);
        }
        this._characterList = [];
        // 创建角色列表
        this._teamMemberList = $gameParty.members();
        this._teamMemberList.forEach(function(character) {
            this._createCharacterItem(character);
        }.bind(this));
    }

    ED_Window_Team.prototype._updateCharactersList = function() {
        this._createCharactersList();
    }

    ED_Window_Team.prototype._createCharacterItem = function(character) {

        

        var topPadding = 10;
        var itemHeight = 149 + 2;
        var itemPositionY = itemHeight * (character._actorId - 1) + topPadding;

        // 加载角色头像
        var faceSprite = new Sprite();
        faceSprite.bitmap = ImageManager.loadFace(character.faceName());

        // 设置显示区域（头像图片包含多个角色，需要裁剪）
        var faceWidth = 144;  // 每个头像的宽度
        var faceHeight = 144; // 每个头像的高度
        var index = character.faceIndex();
        var col = index % 4;  // 列
        var row = Math.floor(index / 4);  // 行
        
        faceSprite.setFrame(col * faceWidth, row * faceHeight, faceWidth, faceHeight);
    
        faceSprite.x = 47;
        faceSprite.y = itemPositionY + 7;
        faceSprite.scale.set(134/144, 134/144);
        this.addChild(faceSprite);

        // 创建角色边框
        var itemFrame = new Sprite();
        itemFrame.bitmap = ImageManager.loadPicture('itemFrame');
        itemFrame.y = itemPositionY;
        this.addChild(itemFrame);

        // 创建角色边框选中
        var itemFrameSelected = new Sprite();
        itemFrameSelected.bitmap = ImageManager.loadPicture('itemFrameSelected');
        itemFrameSelected.y = itemPositionY;
        itemFrameSelected.visible = false;
        this.addChild(itemFrameSelected);

        // 创建角色名称
        var nameSprite = new Sprite();
        nameSprite.bitmap = new Bitmap(250, 60);
        nameSprite.x = 185;
        nameSprite.y = itemPositionY + 80;
        nameSprite.bitmap.fontSize = 48;
        nameSprite.bitmap.textColor = '#000000';
        nameSprite.bitmap.drawText(character.name(), 0, 0, 250, 60);
        this.addChild(nameSprite);

        var levelSprite = new Sprite();
        levelSprite.bitmap = new Bitmap(250, 30);
        levelSprite.x = 200;
        levelSprite.y = itemPositionY + 50;
        levelSprite.bitmap.fontSize = 24;
        levelSprite.bitmap.textColor = '#000000';
        levelSprite.bitmap.drawText('LV.  ' + character._level, 0, 0, 250, 30);
        this.addChild(levelSprite);

        var hpX = 500;
        // 创建角色生命值条
        var hpSpriteBg = new Sprite();
        hpSpriteBg.bitmap = ImageManager.loadPicture('HPMPBg');
        hpSpriteBg.x = hpX;
        hpSpriteBg.y = itemPositionY + 20;
        hpSpriteBg.scale.set(0.5, 0.5);
        this.addChild(hpSpriteBg);
        var hpSpriteBar = new Sprite();
        hpSpriteBar.bitmap = ImageManager.loadPicture('HPBar');
        hpSpriteBar.x = hpX + 45;
        hpSpriteBar.y = itemPositionY + 33;
        hpSpriteBar.scale.set(character._hp / character.mhp * 0.5, 0.5);
        this.addChild(hpSpriteBar);
        var hpSpriteFrame = new Sprite();
        hpSpriteFrame.bitmap = ImageManager.loadPicture('HPFrame');
        hpSpriteFrame.x = hpX;
        hpSpriteFrame.y = itemPositionY + 20;
        hpSpriteFrame.scale.set(0.5, 0.5);
        this.addChild(hpSpriteFrame);

        var hpValueSprite = new Sprite();
        hpValueSprite.bitmap = new Bitmap(208, 30);
        hpValueSprite.x = hpX + 45;
        hpValueSprite.y = itemPositionY + 30;
        hpValueSprite.bitmap.fontSize = 24;
        hpValueSprite.bitmap.drawText(character._hp + '/' + character.mhp, 0, 0, 208, 30, 'center');
        this.addChild(hpValueSprite);
        
               // 创建角色MP条
        var mpSpriteBg = new Sprite();
        mpSpriteBg.bitmap = ImageManager.loadPicture('HPMPBg');
        mpSpriteBg.x = hpX;
        mpSpriteBg.y = itemPositionY + 71;
        mpSpriteBg.scale.set(0.5, 0.5);
        this.addChild(mpSpriteBg);
        var mpSpriteBar = new Sprite();
        mpSpriteBar.bitmap = ImageManager.loadPicture('MPBar');
        mpSpriteBar.x = hpX + 45;
        mpSpriteBar.y = itemPositionY + 84;
        mpSpriteBar.scale.set(character._mp / character.mmp * 0.5, 0.5);
        this.addChild(mpSpriteBar);
        var mpSpriteFrame = new Sprite();
        mpSpriteFrame.bitmap = ImageManager.loadPicture('MPFrame');
        mpSpriteFrame.x = hpX;
        mpSpriteFrame.y = itemPositionY + 71;
        mpSpriteFrame.scale.set(0.5, 0.5);
        this.addChild(mpSpriteFrame);

        var mpValueSprite = new Sprite();
        mpValueSprite.bitmap = new Bitmap(208, 30);
        mpValueSprite.x = hpX + 45;
        mpValueSprite.y = itemPositionY + 81;
        mpValueSprite.bitmap.fontSize = 24;
        mpValueSprite.bitmap.drawText(character._mp + '/' + character.mmp, 0, 0, 208, 30, 'center');
        this.addChild(mpValueSprite);


        this._characterList.push({
            itemFrame: itemFrame,
            itemFrameSelected: itemFrameSelected,
            nameSprite: nameSprite,
            levelSprite: levelSprite,
            hpSpriteBg: hpSpriteBg,
            hpSpriteBar: hpSpriteBar,
            hpSpriteFrame: hpSpriteFrame,
            hpValueSprite: hpValueSprite,
            mpSpriteBg: mpSpriteBg,
            mpSpriteBar: mpSpriteBar,
            mpSpriteFrame: mpSpriteFrame,
            mpValueSprite: mpValueSprite,
            character: character
        });
    }

    ED_Window_Team.prototype.select = function(index) {
        if(!$gameTemp._isForOne) {
            for(var i = 0; i < this._characterList.length; i++) {
                this._characterList[i].itemFrame.visible = false;
                this._characterList[i].itemFrameSelected.visible = true;
            }
            return;
        }
        if(index >= 0 && index < this._characterList.length) {
            if (this._currentCharacterIndex !== -1) {
                this._characterList[this._currentCharacterIndex].itemFrameSelected.visible = false;
                this._characterList[this._currentCharacterIndex].itemFrame.visible = true;
            }
            this._currentCharacterIndex = index;
            this._characterList[index].itemFrameSelected.visible = true;
            this._characterList[index].itemFrame.visible = false;
        }
    }


    ED_Window_Team.prototype.processUp = function() {
        // 可根据需要重写
        if(this._currentCharacterIndex > 0) {
            this.select(this._currentCharacterIndex - 1);
        }
    };
    ED_Window_Team.prototype.processDown = function() {
        // 可根据需要重写
        if(this._currentCharacterIndex < this._characterList.length - 1) {
            this.select(this._currentCharacterIndex + 1);
        }
    }

    ED_Window_Team.prototype.onTouch = function(triggered) {
        var x = TouchInput.x;
        var y = TouchInput.y;
        // 可根据需要重写
        for(var i = 0; i < this._characterList.length; i++) {
            var itemFrame = this._characterList[i].itemFrame;
            if(this._isPointInRect(x, y, itemFrame)){
                if(triggered) {
                    if($gameTemp._isForOne && this._currentCharacterIndex !== i) {
                        this.select(i);
                        SoundManager.playCursor();
                    } else {
                        if($gameParty.canUse($gameTemp._itemToUse)) {
                            var action = $gameTemp._action;
                            var targets = [];
                            if ($gameTemp._isForOne) {
                                targets.push(this._characterList[i].character);
                            } else {
                                targets = action.friendsUnit().aliveMembers();
                            }
                            var hasEffect = false;
                            targets.forEach(function(target) {
                                action.apply(target);
                                // 检查是否有实际效果
                                if (target.result().used) {
                                    hasEffect = true;
                                }
                            });
                            if(hasEffect) {
                                // 使用物品，数量变化
                                action.subject().useItem($gameTemp._itemToUse);
                                this._updateCharactersList();
                                this.select(i);
                                SoundManager.playUseItem();
                            } else {
                                // 没有实际效果，物品使用失败
                                SoundManager.playBuzzer();
                            }
                        } else {
                            // 物品不足
                            SoundManager.playBuzzer();
                        }
                        
                    }
                }
                break;

            }
        }
    };



    


})();