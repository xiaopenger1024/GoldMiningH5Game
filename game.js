class GoldMiningGame {
    constructor() {
        this.gold = 0;
        this.level = 1;
        this.experience = 0;
        this.experienceToNext = 100;

        // 升级系统
        this.upgrades = {
            pickaxe: { level: 1, baseCost: 50, multiplier: 1.5, bonus: 1 },
            miner: { level: 1, baseCost: 100, multiplier: 2.0, bonus: 1 },
            efficiency: { level: 1, baseCost: 200, multiplier: 2.5, bonus: 1 }
        };

        // 自动挖矿
        this.autoMining = false;
        this.autoMiningInterval = null;
        this.miningCooldown = false;
        this.miningCooldownTime = 1000;

        // 成就系统
        this.achievements = {
            'first-gold': { unlocked: false, requirement: () => this.gold >= 1 },
            'gold-100': { unlocked: false, requirement: () => this.gold >= 100 },
            'level-10': { unlocked: false, requirement: () => this.level >= 10 }
        };

        // 游戏统计
        this.stats = {
            totalMined: 0,
            totalClicks: 0,
            startTime: Date.now()
        };

        this.init();
    }

    init() {
        this.loadGame();
        this.bindEvents();
        this.updateUI();
        this.startGameLoop();
        this.generateGoldVeins();
    }

    bindEvents() {
        // 挖矿按钮
        const mineBtn = document.getElementById('mine-btn');
        mineBtn.addEventListener('click', () => this.mine());

        // 自动挖矿复选框
        const autoMineCheckbox = document.getElementById('auto-mine-checkbox');
        autoMineCheckbox.addEventListener('change', (e) => this.toggleAutoMine(e.target.checked));

        // 商店项目
        document.querySelectorAll('.shop-item').forEach(item => {
            item.addEventListener('click', () => this.buyUpgrade(item.dataset.upgrade));
        });

        // 金矿点击
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('gold-vein')) {
                this.mineGoldVein(e.target);
            }
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.mine();
            }
        });

        // 保存游戏
        window.addEventListener('beforeunload', () => this.saveGame());
    }

    mine() {
        if (this.miningCooldown) return;

        this.miningCooldown = true;
        this.stats.totalClicks++;

        // 播放挖矿动画
        const miner = document.getElementById('miner');
        miner.classList.add('mining');

        // 播放挖矿音效
        this.playMineSound();

        // 计算挖矿收益
        const baseGold = 5;
        const pickaxeBonus = this.upgrades.pickaxe.level * this.upgrades.pickaxe.bonus;
        const minerBonus = this.upgrades.miner.level * this.upgrades.miner.bonus;
        const efficiencyBonus = this.upgrades.efficiency.level * this.upgrades.efficiency.bonus;

        const goldMined = Math.floor(baseGold * pickaxeBonus * (1 + minerBonus * 0.1) * (1 + efficiencyBonus * 0.05));

        // 添加随机波动
        const randomMultiplier = 0.8 + Math.random() * 0.4;
        const finalGold = Math.floor(goldMined * randomMultiplier);

        this.addGold(finalGold);
        this.addExperience(finalGold * 2);
        this.stats.totalMined += finalGold;

        // 显示金币弹出效果
        this.showGoldPopup(finalGold);

        // 移除挖矿动画
        setTimeout(() => {
            miner.classList.remove('mining');
            this.miningCooldown = false;
        }, this.miningCooldownTime);

        // 检查成就
        this.checkAchievements();
    }

    mineGoldVein(vein) {
        const goldValue = parseInt(vein.dataset.gold);
        this.addGold(goldValue);
        this.addExperience(goldValue * 3);
        this.stats.totalMined += goldValue;

        // 显示特殊效果
        this.showSpecialEffect(vein);

        // 移除金矿并生成新的
        vein.remove();
        this.generateNewGoldVein();

        this.checkAchievements();
    }

    generateGoldVeins() {
        const miningArea = document.querySelector('.mining-area');
        const veinsContainer = document.querySelector('.gold-veins');

        // 清除现有金矿
        veinsContainer.innerHTML = '';

        // 生成新的金矿
        for (let i = 0; i < 4; i++) {
            this.generateNewGoldVein();
        }
    }

    generateNewGoldVein() {
        const veinsContainer = document.querySelector('.gold-veins');
        const vein = document.createElement('div');
        vein.className = 'gold-vein';

        // 随机金矿类型
        const veinTypes = [
            { emoji: '💎', gold: 15, weight: 10 },
            { emoji: '🪨', gold: 8, weight: 30 },
            { emoji: '💰', gold: 25, weight: 5 },
            { emoji: '🏆', gold: 18, weight: 15 },
            { emoji: '⭐', gold: 12, weight: 20 },
            { emoji: '💍', gold: 30, weight: 3 }
        ];

        const randomVein = this.weightedRandom(veinTypes);
        vein.textContent = randomVein.emoji;
        vein.dataset.gold = randomVein.gold;

        // 随机位置
        const maxX = veinsContainer.offsetWidth - 50;
        const maxY = veinsContainer.offsetHeight - 50;
        vein.style.left = Math.random() * maxX + 'px';
        vein.style.top = Math.random() * maxY + 'px';

        // 随机动画延迟
        vein.style.animationDelay = Math.random() * 2 + 's';

        veinsContainer.appendChild(vein);
    }

    weightedRandom(items) {
        const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
        let random = Math.random() * totalWeight;

        for (const item of items) {
            random -= item.weight;
            if (random <= 0) return item;
        }

        return items[0];
    }

    addGold(amount) {
        this.gold += amount;
        this.updateUI();
    }

    addExperience(amount) {
        this.experience += amount;

        while (this.experience >= this.experienceToNext) {
            this.experience -= this.experienceToNext;
            this.levelUp();
        }

        this.updateUI();
    }

    levelUp() {
        this.level++;
        this.experienceToNext = Math.floor(this.experienceToNext * 1.5);

        // 升级奖励
        const bonusGold = this.level * 10;
        this.addGold(bonusGold);

        // 显示升级通知
        this.showLevelUpNotification();

        this.checkAchievements();
    }

    buyUpgrade(upgradeType) {
        const upgrade = this.upgrades[upgradeType];
        const cost = this.getUpgradeCost(upgradeType);

        if (this.gold >= cost) {
            this.gold -= cost;
            upgrade.level++;

            // 特殊效果
            if (upgradeType === 'pickaxe') {
                this.miningCooldownTime = Math.max(200, this.miningCooldownTime - 50);
            }

            this.updateUI();
            this.checkAchievements();
            this.saveGame();
        }
    }

    getUpgradeCost(upgradeType) {
        const upgrade = this.upgrades[upgradeType];
        return Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, upgrade.level - 1));
    }

    toggleAutoMine(enabled) {
        this.autoMining = enabled;

        if (enabled) {
            this.startAutoMining();
        } else {
            this.stopAutoMining();
        }
    }

    startAutoMining() {
        this.autoMiningInterval = setInterval(() => {
            this.mine();
        }, this.miningCooldownTime * 2);
    }

    stopAutoMining() {
        if (this.autoMiningInterval) {
            clearInterval(this.autoMiningInterval);
            this.autoMiningInterval = null;
        }
    }

    checkAchievements() {
        Object.keys(this.achievements).forEach(achievementKey => {
            const achievement = this.achievements[achievementKey];

            if (!achievement.unlocked && achievement.requirement()) {
                achievement.unlocked = true;
                this.unlockAchievement(achievementKey);
            }
        });
    }

    unlockAchievement(achievementKey) {
        const achievementElement = document.querySelector(`[data-achievement="${achievementKey}"]`);
        achievementElement.classList.add('unlocked');

        // 成就奖励
        const rewards = {
            'first-gold': 10,
            'gold-100': 50,
            'level-10': 200
        };

        if (rewards[achievementKey]) {
            this.addGold(rewards[achievementKey]);
        }

        this.saveGame();
    }

    showGoldPopup(amount) {
        const popup = document.createElement('div');
        popup.className = 'gold-popup';
        popup.textContent = `+${amount} 💰`;

        const miningArea = document.querySelector('.mining-area');
        const rect = miningArea.getBoundingClientRect();

        popup.style.left = (Math.random() * rect.width - 100) + 'px';
        popup.style.top = (Math.random() * rect.height - 50) + 'px';

        miningArea.appendChild(popup);

        setTimeout(() => popup.remove(), 1000);
    }

    showSpecialEffect(element) {
        const effect = document.createElement('div');
        effect.className = 'click-effect';

        const rect = element.getBoundingClientRect();
        const parentRect = element.parentElement.getBoundingClientRect();

        effect.style.left = (rect.left - parentRect.left + rect.width / 2 - 15) + 'px';
        effect.style.top = (rect.top - parentRect.top + rect.height / 2 - 15) + 'px';

        element.parentElement.appendChild(effect);

        setTimeout(() => effect.remove(), 600);
    }

    showLevelUpNotification() {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #ffd700, #ffed4e);
            color: #000;
            padding: 20px 40px;
            border-radius: 15px;
            font-size: 24px;
            font-weight: bold;
            z-index: 1000;
            box-shadow: 0 10px 30px rgba(255, 215, 0, 0.5);
            animation: achievementUnlock 0.5s ease-in-out;
        `;
        notification.textContent = `升级! 等级 ${this.level} 🎉`;

        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 2000);
    }

    playMineSound() {
        const sound = document.getElementById('mine-sound');
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('音效播放失败:', e));
        }
    }

    updateUI() {
        // 更新金币显示
        document.querySelector('.gold-amount').textContent = this.formatNumber(this.gold);

        // 更新等级显示
        document.querySelector('.level-number').textContent = this.level;

        // 更新经验条（如果有的话）
        const expPercentage = (this.experience / this.experienceToNext) * 100;

        // 更新商店项目
        document.querySelectorAll('.shop-item').forEach(item => {
            const upgradeType = item.dataset.upgrade;
            const upgrade = this.upgrades[upgradeType];
            const cost = this.getUpgradeCost(upgradeType);
            const affordable = this.gold >= cost;

            // 更新成本显示
            item.querySelector('.item-cost').textContent = `💰 ${this.formatNumber(cost)}`;
            item.querySelector('.item-level').textContent = `等级 ${upgrade.level}`;

            // 更新按钮状态
            item.classList.toggle('affordable', affordable);
            item.classList.toggle('maxed', upgrade.level >= 50);
        });

        // 更新自动挖矿状态
        document.getElementById('auto-mine-checkbox').checked = this.autoMining;
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    startGameLoop() {
        // 每秒更新一次游戏状态
        setInterval(() => {
            this.saveGame();
            this.updateUI();
        }, 1000);
    }

    saveGame() {
        const gameState = {
            gold: this.gold,
            level: this.level,
            experience: this.experience,
            experienceToNext: this.experienceToNext,
            upgrades: this.upgrades,
            achievements: this.achievements,
            stats: this.stats,
            autoMining: this.autoMining
        };

        localStorage.setItem('goldMiningGame', JSON.stringify(gameState));
    }

    loadGame() {
        const savedGame = localStorage.getItem('goldMiningGame');

        if (savedGame) {
            const gameState = JSON.parse(savedGame);

            this.gold = gameState.gold || 0;
            this.level = gameState.level || 1;
            this.experience = gameState.experience || 0;
            this.experienceToNext = gameState.experienceToNext || 100;
            this.upgrades = gameState.upgrades || this.upgrades;
            this.achievements = gameState.achievements || this.achievements;
            this.stats = gameState.stats || this.stats;
            this.autoMining = gameState.autoMining || false;

            // 恢复自动挖矿状态
            if (this.autoMining) {
                this.startAutoMining();
            }

            // 恢复成就状态
            Object.keys(this.achievements).forEach(achievementKey => {
                if (this.achievements[achievementKey].unlocked) {
                    const achievementElement = document.querySelector(`[data-achievement="${achievementKey}"]`);
                    if (achievementElement) {
                        achievementElement.classList.add('unlocked');
                    }
                }
            });
        }
    }

    // 重置游戏
    resetGame() {
        if (confirm('确定要重置游戏吗？所有进度将会丢失！')) {
            localStorage.removeItem('goldMiningGame');
            location.reload();
        }
    }

    // 导出游戏数据
    exportGame() {
        const gameState = localStorage.getItem('goldMiningGame');
        if (gameState) {
            const blob = new Blob([gameState], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'gold-mining-save.json';
            a.click();
            URL.revokeObjectURL(url);
        }
    }

    // 导入游戏数据
    importGame(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const gameState = JSON.parse(e.target.result);
                localStorage.setItem('goldMiningGame', JSON.stringify(gameState));
                location.reload();
            } catch (error) {
                alert('导入失败：文件格式错误');
            }
        };
        reader.readAsText(file);
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new GoldMiningGame();

    // 将游戏实例暴露到全局作用域，方便调试
    window.game = game;

    // 添加调试命令
    window.debugGame = {
        addGold: (amount) => game.addGold(amount),
        addLevel: (levels) => {
            for (let i = 0; i < levels; i++) {
                game.addExperience(game.experienceToNext);
            }
        },
        resetGame: () => game.resetGame(),
        exportGame: () => game.exportGame()
    };

    console.log('🎮 黄金挖矿游戏已启动！');
    console.log('💡 调试命令：debugGame.addGold(100), debugGame.addLevel(5), debugGame.resetGame()');
});

// 添加触摸支持
if ('ontouchstart' in window) {
    document.addEventListener('touchstart', function(e) {
        e.preventDefault();
    });
}

// 防止页面滚动
document.body.addEventListener('touchmove', function(e) {
    e.preventDefault();
}, { passive: false });