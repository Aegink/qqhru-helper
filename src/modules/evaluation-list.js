import EducationHelper from '../app.js';
import BrowserHelperCore from '../core/browser-helper.js';

EducationHelper.EvaluationList = {
    itemHelpers: {
        getActionElements: function() {
            const root = EducationHelper.Utils.getEvaluationSearchRoot();
            return Array.from(root.querySelectorAll(BrowserHelperCore.selectors.evaluationAction))
                .filter(element => EducationHelper.Utils.isElementVisible(element))
                .filter(element => !EducationHelper.Utils.isIgnoredEvaluationElement(element));
        },

        isEvaluationAction: function(element) {
            if (EducationHelper.Utils.isIgnoredEvaluationElement(element)) return false;
            const text = EducationHelper.Utils.getElementText(element);
            if (BrowserHelperCore.isEvaluationActionText(text)) return true;
            if (EducationHelper.Config.pageType.isEvaluationListPage) {
                const normalized = BrowserHelperCore.normalizeText(text);
                if (normalized === '查看' && element.closest('tbody')) return true;
            }
            return false;
        },

        getContext: function(element) {
            const context = element.closest(BrowserHelperCore.selectors.evaluationContainer) || element;
            return EducationHelper.Utils.isIgnoredEvaluationElement(context) ? null : context;
        },

        isCompletedContext: function(context) {
            const text = EducationHelper.Utils.getElementText(context);
            if (BrowserHelperCore.isCompletedText(text)) return true;
            if (context.querySelector) {
                const successLabel = context.querySelector('.label-success');
                if (successLabel) {
                    const labelText = BrowserHelperCore.normalizeText(successLabel.textContent);
                    if (labelText === '是' || labelText.includes('已评')) return true;
                }
            }
            return false;
        },

        getEvaluationEntries: function() {
            const root = EducationHelper.Utils.getEvaluationSearchRoot();

            if (EducationHelper.Utils.hasEvaluationClosedNotice(root)) {
                return [];
            }

            const entries = new Map();

            this.getActionElements()
                .filter(element => this.isEvaluationAction(element))
                .forEach(element => {
                    const context = this.getContext(element);
                    if (!context) {
                        return;
                    }
                    if (!entries.has(context)) {
                        entries.set(context, {
                            context,
                            actions: [],
                        });
                    }

                    entries.get(context).actions.push(element);
                });

            const normalizedEntries = Array.from(entries.values()).map(entry => {
                const enabledActions = entry.actions.filter(action =>
                    !EducationHelper.Utils.isElementDisabled(action)
                );

                return {
                    context: entry.context,
                    actions: entry.actions,
                    enabledActions,
                    isCompleted: this.isCompletedContext(entry.context) || enabledActions.length === 0,
                };
            });

            if (normalizedEntries.length > 0) {
                return normalizedEntries;
            }

            return Array.from(root.querySelectorAll('tr, .list-item, .evaluation-item'))
                .filter(context => EducationHelper.Utils.isElementVisible(context))
                .filter(context => !EducationHelper.Utils.isIgnoredEvaluationElement(context))
                .filter(context => !context.closest('thead'))
                .map(context => {
                    const text = EducationHelper.Utils.getElementText(context);
                    if (!text || (!text.includes('评估') && !text.includes('评价') && !text.includes('教师') && !text.includes('问卷'))) {
                        return null;
                    }

                    return {
                        context,
                        actions: [],
                        enabledActions: [],
                        isCompleted: this.isCompletedContext(context),
                    };
                })
                .filter(Boolean);
        },

        getPendingActions: function() {
            return this.getEvaluationEntries()
                .filter(entry => !entry.isCompleted)
                .flatMap(entry => entry.enabledActions)
                .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
        }
    },

    // 进度统计
    progress: {
        total: 0,
        completed: 0,
        observer: null,
        updateTimer: null,

        scheduleUpdate: function() {
            EducationHelper.Runtime.clearTimeout(this.updateTimer);
            this.updateTimer = EducationHelper.Runtime.setTimeout(() => {
                this.updateProgress();
            }, 150);
        },

        startTracking: function() {
            this.stopTracking();
            this.observer = EducationHelper.Runtime.observe(
                document.body || document.documentElement,
                { childList: true, subtree: true, attributes: true },
                () => this.scheduleUpdate()
            );
        },

        stopTracking: function() {
            EducationHelper.Runtime.disconnectObserver(this.observer);
            this.observer = null;
            EducationHelper.Runtime.clearTimeout(this.updateTimer);
            this.updateTimer = null;
        },

        updateProgress: function() {
            try {
                const entries = EducationHelper.EvaluationList.itemHelpers.getEvaluationEntries();
                const totalCount = entries.length;
                const completedCount = entries.filter(entry => entry.isCompleted).length;
                const prevCompleted = this.completed;

                this.total = totalCount;
                this.completed = completedCount;

                EducationHelper.Logger.debug(`进度统计: ${completedCount}/${totalCount}`);

                if (totalCount > 0 && completedCount === totalCount && prevCompleted < totalCount) {
                    EducationHelper.Notification.evaluationComplete(completedCount, totalCount);
                }

                this.updateUI();

                return { total: totalCount, completed: completedCount };
            } catch (error) {
                EducationHelper.Logger.error('统计评价进度时出错', error);
                return { total: 0, completed: 0 };
            }
        },

        updateUI: function() {
            const progressDiv = document.getElementById('evaluationProgress');
            if (!progressDiv) return;

            const percentage = this.total > 0 ? Math.round((this.completed / this.total) * 100) : 0;
            const isCompleted = this.completed === this.total && this.total > 0;
            const summaryText = this.total === 0
                ? '当前页面没有待评项目'
                : (isCompleted ? '所有评价已完成' : `完成度 ${percentage}% · 还剩 ${this.total - this.completed} 个`);

            progressDiv.innerHTML = `
                <div style="
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 12px;
                ">
                    <div style="
                        font-weight: 600;
                        color: #172334;
                        font-size: 15px;
                    ">评估进度</div>
                    <div style="
                        font-weight: 700;
                        color: ${isCompleted ? '#166534' : '#2563EB'};
                        font-size: 15px;
                    ">${this.completed}/${this.total}</div>
                </div>

                <div style="
                    background: #E2E8F0;
                    border-radius: 8px;
                    height: 8px;
                    overflow: hidden;
                    margin-bottom: 12px;
                ">
                    <div style="
                        background: ${isCompleted ? '#16A34A' : '#2563EB'};
                        height: 100%;
                        width: ${percentage}%;
                        border-radius: 8px;
                        transition: width 0.3s ease;
                    "></div>
                </div>

                <div style="
                    text-align: center;
                    font-size: 13px;
                    color: #66758A;
                ">
                    ${summaryText}
                </div>
            `;
        }
    },

    // 自动点击功能
    autoClicker: {
        timerId: null,
        scanDelayTimerId: null,

        stopCountdown: function() {
            EducationHelper.Runtime.clearInterval(this.timerId);
            EducationHelper.Runtime.clearTimeout(this.scanDelayTimerId);
            this.timerId = null;
            this.scanDelayTimerId = null;
        },

        startCountdown: function() {
            EducationHelper.Logger.action(`开始自动点击倒计时，${EducationHelper.Config.timers.autoClickEvaluationDelay/1000}秒后开始执行...`);

            this.stopCountdown();
             
            const countdownElement = document.getElementById('countdownValue');
            if (!countdownElement) return false;
            
            let secondsLeft = EducationHelper.Config.timers.autoClickEvaluationDelay / 1000;
            countdownElement.textContent = secondsLeft;
            
            EducationHelper.Config.state.autoClickStopped = false;
            EducationHelper.Status.setNextAction(
                EducationHelper.Config.state.dryRunMode ?
                    '演练模式下将预览自动评估入口' :
                    '等待倒计时后自动点击评估入口'
            );
             
            this.timerId = EducationHelper.Runtime.setInterval(() => {
                if (EducationHelper.Config.state.autoClickStopped) {
                    this.stopCountdown();
                    EducationHelper.Logger.action('倒计时已被手动停止');
                    return;
                }
                
                secondsLeft -= 1;
                countdownElement.textContent = secondsLeft;
                
                if (secondsLeft <= 0) {
                    this.stopCountdown();
                     
                    if ((EducationHelper.Config.state.autoClickEvaluationEnabled || EducationHelper.Config.state.autoMode) && !EducationHelper.Config.state.autoClickStopped) {
                        EducationHelper.Logger.action('倒计时结束，开始扫描评估按钮...');
                        
                        const countdownDiv = document.getElementById('countdownDiv');
                        if (countdownDiv) {
                            countdownDiv.innerHTML = '<span style="color:#4caf50;">自动操作开始执行...</span>';
                        }
                        
                        this.scanDelayTimerId = EducationHelper.Runtime.setTimeout(() => {
                            if (!EducationHelper.Config.state.autoClickStopped) {
                                EducationHelper.EvaluationList.scanner.scanAndClick();

                                EducationHelper.Runtime.setTimeout(() => {
                                    if (countdownDiv) {
                                        countdownDiv.style.display = 'none';
                                    }

                                    if (!EducationHelper.Config.state.autoMode) {
                                        EducationHelper.Config.state.autoClickEvaluationEnabled = false;
                                        const checkbox = document.getElementById('autoClickEvaluation');
                                        if (checkbox) checkbox.checked = false;
                                    }
                                }, 2000);
                            } else {
                                EducationHelper.Logger.action('在延迟期间检测到停止请求，取消自动操作');
                                if (countdownDiv) {
                                    countdownDiv.style.display = 'none';
                                }
                            }
                        }, 500);
                    } else {
                        EducationHelper.Logger.action('倒计时结束，但自动点击已被禁用');
                        const countdownDiv = document.getElementById('countdownDiv');
                        if (countdownDiv) {
                            countdownDiv.style.display = 'none';
                        }
                    }
                }
            }, 1000);
            
            return true;
        }
    },
    
    // 扫描与点击
    scanner: {
        countdownTimerId: null,
        delayedClickTimerId: null,

        stopPendingClick: function() {
            EducationHelper.Runtime.clearInterval(this.countdownTimerId);
            EducationHelper.Runtime.clearTimeout(this.delayedClickTimerId);
            this.countdownTimerId = null;
            this.delayedClickTimerId = null;
        },

        scanAndClick: function() {
            EducationHelper.Logger.action('自动扫描评估按钮开始...');

            this.stopPendingClick();
            EducationHelper.Preview.clear();

            EducationHelper.EvaluationList.progress.updateProgress();
            const evaluationButtons = EducationHelper.EvaluationList.itemHelpers.getPendingActions();
            EducationHelper.Status.setRecognized(`待评入口 ${evaluationButtons.length} 个`);

            EducationHelper.Logger.action(`找到 ${evaluationButtons.length} 个评估按钮`);

            if (evaluationButtons.length > 0) {
                if (EducationHelper.Config.state.dryRunMode) {
                    EducationHelper.Status.setNextAction('演练模式下仅预览待评入口');
                    EducationHelper.Utils.handleDryRun(
                        evaluationButtons,
                        `已识别 ${evaluationButtons.length} 个待评入口，演练模式下不会点击`
                    );
                    EducationHelper.UI.showMessage(
                        `<div style="font-size: 16px; margin-bottom: 6px; font-weight: 600;">演练模式</div>
                         <div>已识别 ${evaluationButtons.length} 个待评入口，仅预览不点击</div>`,
                        'info',
                        2500
                    );
                    return;
                }

                const buttonToClick = evaluationButtons[0];
                let countdownSeconds = 3;

                const statusMsg = EducationHelper.UI.showMessage(`
                    <div style="font-size: 16px; margin-bottom: 6px; font-weight: 600;">已找到待评入口</div>
                    <div>将在 <span id="clickCountdown" style="font-size: 18px; font-weight: 700;">${countdownSeconds}</span> 秒后点击</div>
                `, 'info', 0);

                this.countdownTimerId = EducationHelper.Runtime.setInterval(() => {
                    countdownSeconds--;

                    if (EducationHelper.Config.state.autoClickStopped) {
                        this.stopPendingClick();
                        if (statusMsg && document.contains(statusMsg)) {
                            statusMsg.remove();
                        }
                        return;
                    }

                    const countdownElement = document.getElementById('clickCountdown');
                    if (countdownElement) {
                        countdownElement.textContent = countdownSeconds;
                    }

                    if (countdownSeconds <= 0) {
                        EducationHelper.Runtime.clearInterval(this.countdownTimerId);
                        this.countdownTimerId = null;

                        if (statusMsg && document.contains(statusMsg)) {
                            statusMsg.innerHTML = '<div style="font-size: 16px; font-weight: 600;">正在点击评估按钮...</div>';
                        }

                        this.delayedClickTimerId = EducationHelper.Runtime.setTimeout(() => {
                            if (!EducationHelper.Config.state.autoClickStopped) {
                                this.clickButton(buttonToClick);

                                if (statusMsg && document.contains(statusMsg)) {
                                    statusMsg.remove();
                                }
                            }
                        }, 500);
                    }
                }, 1000);
            } else {
                EducationHelper.UI.showMessage('未找到评估按钮', 'warning', 3000);
            }
        },
        
        clickButton: function(button) {
            EducationHelper.Logger.action(`点击按钮: ${button.outerHTML}`);
            if (EducationHelper.Utils.clickElement(button)) {
                EducationHelper.Status.setNextAction('已点击待评入口，等待进入评估页面');
                EducationHelper.Logger.success('已通过事件触发点击按钮');
                return true;
            }

            EducationHelper.Logger.error('无法点击按钮');
            return false;
        }
    },
    
    // 自动模式控制
    autoMode: {
        enable: function() {
            EducationHelper.Config.state.autoMode = true;
            EducationHelper.Config.state.autoClickEvaluationEnabled = true;
            EducationHelper.Config.state.autoClickStopped = false;
            EducationHelper.Logger.action('全自动模式已启用');

            const checkbox = document.getElementById('autoClickEvaluation');
            if (checkbox) checkbox.checked = true;

            EducationHelper.Config.saveSettings();
            
            const countdownDiv = document.getElementById('countdownDiv');
            if (countdownDiv) {
                countdownDiv.style.display = 'block';
                countdownDiv.innerHTML = `
                    <span style="display: block; margin-bottom: 4px; font-weight: 700; color: #1D4ED8;">
                        自动流程已启动
                    </span>
                    <span>将在 <span id="countdownValue">${EducationHelper.Config.timers.autoClickEvaluationDelay/1000}</span> 秒后开始执行</span>
                `;
            }
            
            EducationHelper.EvaluationList.autoClicker.startCountdown();
            
            EducationHelper.UI.showMessage(`
                <div style="margin-bottom: 6px; font-weight: 700; font-size: 16px;">自动流程已启动</div>
                <div>脚本会自动进入待评项、填写内容并提交。</div>
                <div style="margin-top: 6px;">需要时可随时停止。</div>
            `, 'success', 3500);
            
            return true;
        },
        
        disable: function() {
            EducationHelper.Config.state.autoMode = false;
            EducationHelper.Status.setNextAction('等待手动开始');
            EducationHelper.Logger.action('全自动模式已禁用');
             
            EducationHelper.shutdown('停止全自动模式', { keepProgressTracking: true });

            EducationHelper.UI.showMessage(`
                <div style="margin-bottom: 6px; font-weight: 700; font-size: 16px;">自动流程已停止</div>
                <div>后续操作将保持手动模式。</div>
            `, 'error', 2600);

            return true;
        }
    },
    
    generateUI: function() {
        return `
            ${EducationHelper.Status.generatePanel()}
            <div class="ui-checkbox-container compact" style="margin-bottom: 8px;">
                <input type="checkbox" id="evaluationListDryRunMode" class="ui-checkbox" ${EducationHelper.Config.state.dryRunMode ? 'checked' : ''}>
                <label for="evaluationListDryRunMode" class="ui-label" style="display: inline; margin: 0; font-size: 14px;">
                    演练模式（只识别，不点击）
                </label>
            </div>
            <div class="ui-checkbox-container compact" style="margin-bottom: 10px;">
                <input type="checkbox" id="autoClickEvaluation" class="ui-checkbox" ${EducationHelper.Config.state.autoClickEvaluationEnabled ? 'checked' : ''}>
                <label for="autoClickEvaluation" class="ui-label" style="display: inline; margin: 0; font-size: 14px;">
                    自动点击评估按钮
                </label>
            </div>

            <button class="ui-button" id="autoModeButton" style="
                background: ${EducationHelper.Config.state.autoMode ? '#DC2626' : '#2563EB'};
            ">
                ${EducationHelper.Config.state.autoMode ? '停止自动流程' : '启动自动流程'}
            </button>

            <div class="ui-panel" id="evaluationProgress" style="
                margin-bottom: 10px;
                background: #F8FAFC;
                border: 1px solid #DEE2E6;
            ">
                <div style="
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 10px;
                ">
                    <div style="
                    font-weight: 600;
                    color: #1C1C1E;
                    font-size: 15px;
                    ">评估进度</div>
                    <div style="
                    font-weight: 700;
                    color: #007AFF;
                    font-size: 15px;
                    ">0/0</div>
                </div>

                <div style="
                    background: #E5E5EA;
                    border-radius: 8px;
                    height: 8px;
                    overflow: hidden;
                    margin-bottom: 10px;
                ">
                    <div style="
                        background: #2563EB;
                        height: 100%;
                        width: 0%;
                        border-radius: 8px;
                        transition: width 0.3s ease;
                    "></div>
                </div>

                <div style="
                    text-align: center;
                    font-size: 13px;
                    color: #8E8E93;
                ">
                    正在统计评价进度...
                </div>
            </div>

            <div id="countdownDiv" style="
                display: ${(EducationHelper.Config.state.autoClickEvaluationEnabled || EducationHelper.Config.state.autoMode) ? 'block' : 'none'};
                margin: 10px 0;
                text-align: center;
                padding: 10px 14px;
                background: #EFF6FF;
                border-radius: 10px;
                border: 1px solid #2196F3;
                font-weight: 600;
                color: #1976D2;
            ">
                <div style="font-size: 13px;">自动操作倒计时</div>
                <div style="font-size: 20px; margin-top: 4px;">
                    <span id="countdownValue">${EducationHelper.Config.timers.autoClickEvaluationDelay/1000}</span> 秒
                </div>
            </div>

            <details class="ui-disclosure">
                <summary>操作提示</summary>
                <div class="ui-disclosure-body">
                  自动点击默认关闭。全自动模式会依次进入待评项、填写内容并提交，操作过程中可随时取消。
                </div>
            </details>

        `;
    },
    
    bindEvents: function() {
        document.getElementById('evaluationListDryRunMode').addEventListener('change', function() {
            EducationHelper.Config.state.dryRunMode = this.checked;
            EducationHelper.Config.saveSettings();
            EducationHelper.Status.syncFromState();
            EducationHelper.Logger.action(`评估列表演练模式: ${this.checked ? '已启用' : '已关闭'}`);
        });

        document.getElementById('autoClickEvaluation').addEventListener('change', function() {
            EducationHelper.Config.state.autoClickEvaluationEnabled = this.checked;
            EducationHelper.Config.state.autoClickStopped = !this.checked;
            EducationHelper.Status.setNextAction(
                this.checked ?
                    (EducationHelper.Config.state.dryRunMode ? '等待倒计时后预览评估入口' : '等待倒计时后点击评估入口') :
                    '等待手动开始'
            );
            EducationHelper.Logger.action(`自动点击评估按钮: ${this.checked ? '已启用' : '已禁用'}`);
             
            const countdownDiv = document.getElementById('countdownDiv');
            if (this.checked) {
                countdownDiv.style.display = 'block';
                EducationHelper.EvaluationList.autoClicker.startCountdown();
            } else {
                EducationHelper.Status.setNextAction('暂未识别到待评项目');
                countdownDiv.style.display = 'none';
                EducationHelper.EvaluationList.autoClicker.stopCountdown();
                EducationHelper.EvaluationList.scanner.stopPendingClick();
                EducationHelper.Status.setNextAction('等待手动开始');
            }

            EducationHelper.Config.saveSettings();
            EducationHelper.Status.syncFromState();
        });
        
        document.getElementById('autoModeButton').addEventListener('click', function() {
            if (EducationHelper.Config.state.autoMode) {
                EducationHelper.EvaluationList.autoMode.disable();
            } else {
                EducationHelper.EvaluationList.autoMode.enable();
            }
            
            this.style.background = EducationHelper.Config.state.autoMode ? '#DC2626' : '#2563EB';
            this.textContent = EducationHelper.Config.state.autoMode ? '停止自动流程' : '启动自动流程';
            EducationHelper.Status.syncFromState();
        });
        
    },
    
    init: function() {
        if (!EducationHelper.Config.pageType.isEvaluationListPage) return;
        EducationHelper.Status.setNextAction('等待扫描评估条目');
        EducationHelper.Status.syncFromState();

        EducationHelper.Logger.action('初始化评估列表模块...');

        this.progress.startTracking();
        EducationHelper.Runtime.setTimeout(() => {
            this.progress.updateProgress();
        }, 200);

        if (EducationHelper.Config.state.autoClickEvaluationEnabled || EducationHelper.Config.state.autoMode) {
            EducationHelper.Runtime.setTimeout(() => {
                const countdownDiv = document.getElementById('countdownDiv');
                if (countdownDiv) {
                    countdownDiv.style.display = 'block';
                    this.autoClicker.startCountdown();
                }
            }, 500);
        }

        return this;
    }
};
