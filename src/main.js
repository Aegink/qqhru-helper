/**
 * 齐大教务助手 — 主入口
 * vite-plugin-monkey 会将此文件作为 userscript 入口
 * 所有模块通过 import 副作用注册到 EducationHelper 单例上
 */

// 1. 共享单例
import EducationHelper from './app.js';

// 2. 基础设施（顺序敏感：Storage → Logger → Runtime → Config）
import './modules/storage.js';
import './modules/logger.js';
import './modules/runtime.js';
import './config.js';

// 3. 核心工具
import './modules/utils.js';
import './modules/status.js';
import './modules/preview.js';
import './modules/notification.js';

// 4. UI
import './ui/panel.js';

// 5. 业务模块
import './modules/course-grabber.js';
import './modules/evaluator.js';
import './modules/evaluation-list.js';
import './modules/gpa-calculator.js';
import './modules/schedule-enhancer.js';
import './modules/homepage.js';
import './modules/plan-completion.js';

// 6. shutdown 方法挂载到 EducationHelper
EducationHelper.shutdown = function(reason = 'manual-stop', options = {}) {
    EducationHelper.Logger.action(`停止自动流程: ${reason}`);

    const keepProgressTracking = options.keepProgressTracking === true;

    EducationHelper.Config.state.autoMode = false;
    EducationHelper.Config.state.autoClickEvaluationEnabled = false;
    EducationHelper.Config.state.autoClickStopped = true;

    if (EducationHelper.Config.state.timer) {
        EducationHelper.Runtime.clearInterval(EducationHelper.Config.state.timer);
        EducationHelper.Config.state.timer = null;
    }

    if (EducationHelper.Config.state.courseMonitorTimer) {
        try { EducationHelper.CourseGrabber.monitor.stop(); } catch (e) {}
    }

    try {
        EducationHelper.Evaluator.submitter.countdown.stop();
    } catch (error) {
        EducationHelper.Logger.debug('停止评价倒计时时忽略异常', error);
    }

    try {
        EducationHelper.EvaluationList.autoClicker.stopCountdown();
        EducationHelper.EvaluationList.scanner.stopPendingClick();
        if (!keepProgressTracking) {
            EducationHelper.EvaluationList.progress.stopTracking();
        }
    } catch (error) {
        EducationHelper.Logger.debug('停止评估列表自动化时忽略异常', error);
    }

    const startButton = document.getElementById('startScript');
    const stopButton = document.getElementById('stopScript');
    if (startButton) startButton.disabled = false;
    if (stopButton) stopButton.disabled = true;

    const autoClickCheckbox = document.getElementById('autoClickEvaluation');
    if (autoClickCheckbox) autoClickCheckbox.checked = false;

    EducationHelper.Preview.clear();
    EducationHelper.Status.setNextAction('等待用户重新开始');
    EducationHelper.Config.saveSettings();
};

// ================================================================
// 7. 键盘快捷键
// ================================================================
function registerKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl+Shift+H: 显示/隐藏面板
        if (e.ctrlKey && e.shiftKey && e.key === 'H') {
            e.preventDefault();
            const container = EducationHelper.UI.elements.container;
            if (container) {
                if (container.style.display === 'none') {
                    container.style.display = '';
                    container.style.opacity = '1';
                    container.style.transform = 'scale(1)';
                } else {
                    EducationHelper.UI.toggleMinimize();
                }
            }
        }

        // Ctrl+Shift+S: 启停自动流程
        if (e.ctrlKey && e.shiftKey && e.key === 'S') {
            e.preventDefault();
            if (EducationHelper.Config.state.autoMode) {
                EducationHelper.shutdown('keyboard-shortcut');
                EducationHelper.UI.showMessage('已通过快捷键停止自动流程', 'warning', 2000);
            } else {
                const startBtn = document.getElementById('startAutoMode');
                if (startBtn) startBtn.click();
            }
        }

        // Esc: 取消当前操作
        if (e.key === 'Escape') {
            if (EducationHelper.Config.state.autoMode || EducationHelper.Config.state.autoClickEvaluationEnabled) {
                e.preventDefault();
                EducationHelper.shutdown('escape-key');
                EducationHelper.UI.showMessage('已通过 Esc 取消操作', 'warning', 2000);
            }
        }
    });
}

// ================================================================
// 8. 版本更新检查
// ================================================================
function compareVersions(a, b) {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const na = pa[i] || 0;
        const nb = pb[i] || 0;
        if (na > nb) return 1;
        if (na < nb) return -1;
    }
    return 0;
}

function checkForUpdate() {
    try {
        const currentVersion = __APP_VERSION__;
        const lastCheckKey = 'lastUpdateCheck';
        const lastCheck = EducationHelper.Storage.get(lastCheckKey, 0);
        const now = Date.now();
        if (now - lastCheck < 86400000) return;
        EducationHelper.Storage.set(lastCheckKey, now);
        EducationHelper.Logger.debug('检查更新中...');

        if (typeof GM_xmlhttpRequest !== 'function') {
            EducationHelper.Logger.debug('GM_xmlhttpRequest 不可用，跳过更新检查');
            return;
        }

        GM_xmlhttpRequest({
            method: 'GET',
            url: 'https://scriptcat.org/scripts/code/3312/%E9%BD%90%E5%A4%A7%E6%95%99%E5%8A%A1%E5%8A%A9%E6%89%8B.user.js',
            headers: { 'Cache-Control': 'no-cache' },
            onload: function(response) {
                try {
                    const match = response.responseText.match(/@version\s+(\S+)/);
                    if (!match) return;
                    const remoteVersion = match[1];
                    if (compareVersions(remoteVersion, currentVersion) > 0) {
                        EducationHelper.Logger.info('发现新版本: v' + remoteVersion);
                        EducationHelper.Notification.send('发现新版本',
                            '当前 v' + currentVersion + ' → 最新 v' + remoteVersion,
                            { timeout: 10000 }
                        );
                    } else {
                        EducationHelper.Logger.debug('当前已是最新版本: v' + currentVersion);
                    }
                } catch (e) {
                    EducationHelper.Logger.debug('解析远程版本失败', e);
                }
            },
            onerror: function() {
                EducationHelper.Logger.debug('更新检查请求失败');
            }
        });
    } catch (error) {
        EducationHelper.Logger.debug('更新检查跳过', error);
    }
}

// ================================================================
// 9. 根据页面类型初始化模块
// ================================================================
const PAGE_MODULE_MAP = [
    { flag: 'isCoursePage',         module: 'CourseGrabber' },
    { flag: 'isEvaluationPage',     module: 'Evaluator' },
    { flag: 'isEvaluationListPage', module: 'EvaluationList' },
    { flag: 'isScorePage',          module: 'GpaCalculator' },
    { flag: 'isSchedulePage',       module: 'ScheduleEnhancer' },
    { flag: 'isPlanPage',           module: 'PlanCompletion' },
    { flag: 'isHomePage',           module: 'Homepage' },
];

function initModulesByPageType() {
    const config = EducationHelper.Config;
    const matched = PAGE_MODULE_MAP.find(({ flag }) => config.pageType[flag]);

    if (matched) {
        const mod = EducationHelper[matched.module];
        EducationHelper.UI.elements.content.innerHTML = mod.generateUI();
        EducationHelper.UI.syncViewportConstraints();
        mod.bindEvents();
        mod.init();
    } else {
        EducationHelper.UI.elements.content.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <p>当前页面不支持本助手功能</p>
            </div>
        `;
        EducationHelper.UI.syncViewportConstraints();
    }

    // 所有页面统一追加「更多设置」区块
    EducationHelper.UI.elements.content.insertAdjacentHTML('beforeend', EducationHelper.UI.generateSettingsFooter());
    EducationHelper.UI.bindSettingsFooter();
    EducationHelper.UI.syncViewportConstraints();
}

// ================================================================
// 10. 主入口
// ================================================================
function init() {
    console.log('齐大教务助手启动中...');

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAfterDOMLoaded);
    } else {
        initAfterDOMLoaded();
    }
}

function initAfterDOMLoaded() {
    try {
        // 初始化配置
        EducationHelper.Config.init();

        // 创建UI界面
        EducationHelper.UI.create();

        // 根据页面类型初始化相应模块
        initModulesByPageType();

        // 注册键盘快捷键
        registerKeyboardShortcuts();

        // 后台检查更新
        checkForUpdate();
    } catch (error) {
        console.error('[齐大教务助手] 初始化失败:', error);
        EducationHelper.Notification.scriptError('脚本初始化失败: ' + error.message);
    }
}

// 启动脚本
init();
