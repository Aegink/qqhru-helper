import EducationHelper from '../app.js';
import { addStyles } from './styles.js';

EducationHelper.UI = {
    elements: {
        container: null,
        dragBar: null,
        content: null,
    },

    getDragBounds: function() {
        const container = this.elements.container;
        const dragBar = this.elements.dragBar;

        if (!container) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }

        const width = container.offsetWidth || 320;
        const visibleWidth = Math.min(96, Math.max(64, Math.round(width * 0.35)));
        const dragBarHeight = dragBar?.offsetHeight || 60;

        return {
            minX: Math.min(0, visibleWidth - width),
            maxX: Math.max(0, window.innerWidth - visibleWidth),
            minY: 0,
            maxY: Math.max(0, window.innerHeight - dragBarHeight),
        };
    },

    clampPanelPosition: function(left, top) {
        const bounds = this.getDragBounds();
        return {
            left: Math.min(Math.max(left, bounds.minX), bounds.maxX),
            top: Math.min(Math.max(top, bounds.minY), bounds.maxY),
        };
    },

    applyPanelPosition: function(left, top) {
        if (!this.elements.container) return { left, top };
        const position = this.clampPanelPosition(left, top);
        this.elements.container.style.left = `${Math.round(position.left)}px`;
        this.elements.container.style.top = `${Math.round(position.top)}px`;
        this.elements.container.style.right = 'auto';
        return position;
    },

    syncViewportConstraints: function() {
        if (!this.elements.container || !this.elements.content) return;
        const viewportPadding = 20;
        const maxHeight = Math.max(320, window.innerHeight - viewportPadding * 2);
        const dragBarHeight = this.elements.dragBar?.offsetHeight || 60;
        const contentMaxHeight = Math.max(180, maxHeight - dragBarHeight);

        this.elements.container.style.maxHeight = `${Math.round(maxHeight)}px`;
        this.elements.content.style.maxHeight = `${Math.round(contentMaxHeight)}px`;
        this.elements.content.style.overflowY = 'auto';
        this.elements.content.style.overscrollBehavior = 'contain';
        this.elements.content.style.paddingBottom = '28px';
    },

    // 公共「更多设置」区块
    generateSettingsFooter: function() {
        var cfg = EducationHelper.Config;
        var esc = EducationHelper.escapeHtml;
        return '<details class="ui-disclosure">'
            + '<summary>更多设置</summary>'
            + '<div class="ui-disclosure-body" style="padding-bottom: 0;">'

            + '<div style="margin-bottom: 10px;">'
            + '<div style="font-size: 12px; font-weight: 600; color: var(--helper-text); margin-bottom: 6px;">评估默认选项</div>'
            + '<div style="display: flex; gap: 6px;">'
            + ['A', 'B', 'C'].map(function(v) {
                var active = cfg.state.selectedOption === v;
                return '<label style="flex:1; display:flex; align-items:center; justify-content:center; padding:6px 0; border-radius:8px; cursor:pointer; font-size:13px; font-weight:600;'
                    + ' background:' + (active ? 'var(--helper-primary-soft)' : 'var(--helper-surface)') + ';'
                    + ' color:' + (active ? 'var(--helper-primary)' : 'var(--helper-muted)') + ';'
                    + ' border:1px solid ' + (active ? '#cfe0ff' : 'var(--helper-border)') + ';">'
                    + '<input type="radio" name="globalOption" value="' + v + '"' + (active ? ' checked' : '') + ' style="display:none;">'
                    + v
                    + '</label>';
            }).join('')
            + '</div>'
            + '</div>'

            + '<div style="margin-bottom: 10px;">'
            + '<div style="font-size: 12px; font-weight: 600; color: var(--helper-text); margin-bottom: 6px;">评语内容</div>'
            + '<textarea id="globalEvalComment" class="ui-input" style="width:100%; height:60px; resize:vertical; font-size:12px; line-height:1.5; padding:6px 8px;" placeholder="输入默认评语...">' + esc(cfg.content.evaluationComment) + '</textarea>'
            + '</div>'

            + '<div style="margin-bottom: 10px;">'
            + this._settingsCheckbox('globalUseRandom', '随机评语模板', cfg.content.useRandomTemplate)
            + this._settingsCheckbox('globalDryRun', '演练模式（只识别，不操作）', cfg.state.dryRunMode)
            + this._settingsCheckbox('globalAutoSubmit', '自动提交评价', cfg.state.autoSubmitEnabled)
            + this._settingsCheckbox('debugMode', '调试模式', cfg.state.debugMode)
            + '</div>'

            + '<div style="display: flex; gap: 8px; margin-bottom: 10px; padding: 0 2px;">'
            + '<button id="exportSettings" class="ui-button" style="flex: 1; padding: 8px 10px; font-size: 13px; margin: 0;">导出设置</button>'
            + '<button id="importSettings" class="ui-button" style="flex: 1; padding: 8px 10px; font-size: 13px; margin: 0; background: var(--helper-surface); color: var(--helper-text); border: 1px solid var(--helper-border);">导入设置</button>'
            + '<input type="file" id="importSettingsFile" accept=".json" style="display: none;">'
            + '</div>'

            + '<div style="padding: 0 2px 8px; font-size: 11px; color: var(--helper-muted); line-height: 1.5;">'
            + '快捷键：Ctrl+Shift+H 显示/隐藏 · Ctrl+Shift+S 启停自动 · Esc 取消'
            + '</div>'

            + '</div>'

            + '<div id="debugInfo" class="ui-panel" style="'
            + 'max-height: 180px;'
            + 'display:' + (cfg.state.debugMode ? 'block' : 'none') + ';'
            + 'background: #F8FAFC; border: 1px solid #DEE2E6; margin: 0 10px 10px;">'
            + '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">'
            + '<div class="ui-panel-title" style="color: #6C757D; margin-bottom:0;">调试信息</div>'
            + '<button id="exportLogs" style="font-size:11px; padding:2px 8px; border-radius:6px; border:1px solid var(--helper-border); background:var(--helper-surface); color:var(--helper-muted); cursor:pointer;">导出日志</button>'
            + '</div>'
            + '<div id="debugContent" style="font-size:13px; color:#6C757D; font-family:monospace; line-height:1.4;">'
            + '<div style="padding: 8px 0; color: #166534;">调试模式已启用</div>'
            + '</div></div>'

            + '</details>';
    },

    _settingsCheckbox: function(id, label, checked) {
        return '<div class="ui-checkbox-container compact" style="margin-bottom: 6px;">'
            + '<input type="checkbox" id="' + id + '" class="ui-checkbox"' + (checked ? ' checked' : '') + '>'
            + '<label for="' + id + '" class="ui-label" style="display: inline; margin: 0; font-size: 13px;">' + label + '</label>'
            + '</div>';
    },

    bindSettingsFooter: function() {
        var save = function() { EducationHelper.Config.saveSettings(); };

        var optionRadios = document.querySelectorAll('input[name="globalOption"]');
        optionRadios.forEach(function(radio) {
            radio.addEventListener('change', function() {
                EducationHelper.Config.state.selectedOption = this.value;
                EducationHelper.Logger.action('默认评估选项: ' + this.value);
                save();
                optionRadios.forEach(function(r) {
                    var lbl = r.parentElement;
                    var active = r.checked;
                    lbl.style.background = active ? 'var(--helper-primary-soft)' : 'var(--helper-surface)';
                    lbl.style.color = active ? 'var(--helper-primary)' : 'var(--helper-muted)';
                    lbl.style.borderColor = active ? '#cfe0ff' : 'var(--helper-border)';
                });
            });
        });

        var commentEl = document.getElementById('globalEvalComment');
        if (commentEl) {
            commentEl.addEventListener('input', function() {
                EducationHelper.Config.content.evaluationComment = this.value;
                save();
            });
        }

        var randomEl = document.getElementById('globalUseRandom');
        if (randomEl) {
            randomEl.addEventListener('change', function() {
                EducationHelper.Config.content.useRandomTemplate = this.checked;
                EducationHelper.Logger.action('随机评语: ' + (this.checked ? '已启用' : '已禁用'));
                save();
            });
        }

        var dryRunEl = document.getElementById('globalDryRun');
        if (dryRunEl) {
            dryRunEl.addEventListener('change', function() {
                EducationHelper.Config.state.dryRunMode = this.checked;
                EducationHelper.Logger.action('演练模式: ' + (this.checked ? '已启用' : '已关闭'));
                save();
                EducationHelper.Status.syncFromState();
            });
        }

        var autoSubmitEl = document.getElementById('globalAutoSubmit');
        if (autoSubmitEl) {
            autoSubmitEl.addEventListener('change', function() {
                EducationHelper.Config.state.autoSubmitEnabled = this.checked;
                EducationHelper.Logger.action('自动提交: ' + (this.checked ? '已启用' : '已禁用'));
                save();
            });
        }

        var debugEl = document.getElementById('debugMode');
        if (debugEl) {
            debugEl.addEventListener('change', function() {
                EducationHelper.Config.state.debugMode = this.checked;
                EducationHelper.Logger.action('调试模式: ' + (this.checked ? '已启用' : '已禁用'));
                save();
                var debugPanel = document.getElementById('debugInfo');
                if (debugPanel) debugPanel.style.display = this.checked ? 'block' : 'none';
                if (this.checked) {
                    EducationHelper.Logger.debug('调试模式已启用');
                    EducationHelper.Logger.debug('当前URL: ' + window.location.href);
                    EducationHelper.Logger.debug('页面标题: ' + document.title);
                }
            });
        }

        var exportEl = document.getElementById('exportSettings');
        if (exportEl) {
            exportEl.addEventListener('click', function() {
                try {
                    var settings = EducationHelper.Storage.get('settings', {});
                    var blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
                    var url = URL.createObjectURL(blob);
                    var a = document.createElement('a');
                    a.href = url;
                    a.download = '齐大教务助手_设置_' + new Date().toISOString().slice(0, 10) + '.json';
                    a.click();
                    URL.revokeObjectURL(url);
                    EducationHelper.Logger.success('设置已导出');
                    EducationHelper.UI.showMessage('设置已导出为 JSON 文件', 'success', 2000);
                } catch (error) {
                    EducationHelper.Logger.error('导出设置失败', error);
                    EducationHelper.UI.showMessage('导出失败: ' + error.message, 'error', 3000);
                }
            });
        }

        var importBtn = document.getElementById('importSettings');
        var importFile = document.getElementById('importSettingsFile');
        if (importBtn && importFile) {
            importBtn.addEventListener('click', function() {
                importFile.click();
            });
            importFile.addEventListener('change', function(event) {
                var file = event.target.files[0];
                if (!file) return;
                var reader = new FileReader();
                reader.onload = function(e) {
                    try {
                        var imported = JSON.parse(e.target.result);
                        if (typeof imported !== 'object' || imported === null) {
                            throw new Error('无效的设置文件格式');
                        }
                        EducationHelper.Storage.set('settings', imported);
                        EducationHelper.Config.loadSavedSettings();
                        EducationHelper.Status.syncFromState();
                        EducationHelper.Logger.success('设置已导入，部分设置需刷新页面生效');
                        EducationHelper.UI.showMessage('设置导入成功！部分设置需刷新页面', 'success', 3000);
                    } catch (error) {
                        EducationHelper.Logger.error('导入设置失败', error);
                        EducationHelper.UI.showMessage('导入失败: ' + error.message, 'error', 3000);
                    }
                };
                reader.readAsText(file);
                event.target.value = '';
            });
        }

        var exportLogsEl = document.getElementById('exportLogs');
        if (exportLogsEl) {
            exportLogsEl.addEventListener('click', function() {
                var debugContent = document.getElementById('debugContent');
                var logText = debugContent ? debugContent.innerText : '无日志内容';
                var header = '齐大教务助手 调试日志\n'
                    + '导出时间: ' + new Date().toLocaleString() + '\n'
                    + '页面URL: ' + window.location.href + '\n'
                    + '版本: ' + (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '未知') + '\n'
                    + '========================================\n\n';
                var blob = new Blob([header + logText], { type: 'text/plain;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = '齐大教务助手_日志_' + new Date().toISOString().slice(0, 10) + '.txt';
                a.click();
                URL.revokeObjectURL(url);
                EducationHelper.UI.showMessage('日志已导出', 'success', 2000);
            });
        }
    },

    // 创建UI界面
    create: function() {
        EducationHelper.Logger.action('正在创建助手面板...');

        if (document.getElementById('qqhruHelperUI')) {
            this.elements.container = document.getElementById('qqhruHelperUI');
            this.elements.dragBar = document.getElementById('dragBar');
            this.elements.content = document.getElementById('uiContent');
            return this;
        }

        addStyles();

        this.elements.container = document.createElement('div');
        this.elements.container.id = 'qqhruHelperUI';
        // width/bg/border/shadow/radius/font/backdrop 由 styles.js !important 规则控制
        this.elements.container.style.position = EducationHelper.Config.state.uiFollowPage ? 'fixed' : 'absolute';
        this.elements.container.style.top = '20px';
        this.elements.container.style.right = '20px';
        this.elements.container.style.padding = '0';
        this.elements.container.style.zIndex = '9999';
        this.elements.container.style.overflow = 'hidden';

        if (EducationHelper.Config.state.panelPosition) {
            this.elements.container.style.left = `${EducationHelper.Config.state.panelPosition.left}px`;
            this.elements.container.style.top = `${EducationHelper.Config.state.panelPosition.top}px`;
            this.elements.container.style.right = 'auto';
        }

        this.elements.container.innerHTML = `
            <div id="dragBar" style="
                background: #FFFFFF;
                color: #172334;
                padding: 12px 14px;
                text-align: center;
                cursor: grab;
                font-weight: 700;
                font-size: 15px;
                letter-spacing: 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #DBE3EC;
            ">
                <span>齐大教务助手</span>
                <div style="display: flex; gap: 8px;">
                    <button id="minimizeBtn" style="
                        background: #F8FAFC;
                        border: 1px solid #DBE3EC;
                        color: #172334;
                        cursor: pointer;
                        font-size: 16px;
                        width: 32px;
                        height: 32px;
                        border-radius: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: all 0.2s ease;
                    ">−</button>
                    <button id="closeBtn" style="
                        background: #FFF1F2;
                        border: 1px solid #FECDD3;
                        color: #DC2626;
                        cursor: pointer;
                        font-size: 16px;
                        width: 32px;
                        height: 32px;
                        border-radius: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: all 0.2s ease;
                    ">×</button>
                </div>
            </div>
            <div id="uiContent" style="
                padding: 14px;
                background: #FFFFFF;
                min-height: 200px;
                overflow-y: auto;
                overscroll-behavior: contain;
            ">
                <!-- 内容将根据页面类型动态生成 -->
            </div>
        `;

        document.body.appendChild(this.elements.container);

        this.elements.dragBar = document.getElementById('dragBar');
        this.elements.content = document.getElementById('uiContent');
        this.syncViewportConstraints();

        if (EducationHelper.Config.state.panelPosition) {
            this.applyPanelPosition(
                EducationHelper.Config.state.panelPosition.left,
                EducationHelper.Config.state.panelPosition.top
            );
        }

        this.generateContent();
        this.makeDraggable();

        document.getElementById('minimizeBtn').addEventListener('click', this.toggleMinimize.bind(this));
        document.getElementById('closeBtn').addEventListener('click', () => {
            EducationHelper.shutdown('用户关闭面板');
            this.elements.container.style.transform = 'scale(0.8)';
            this.elements.container.style.opacity = '0';
            EducationHelper.Runtime.setTimeout(() => {
                this.elements.container.style.display = 'none';
                this.elements.container.style.transform = 'scale(1)';
                this.elements.container.style.opacity = '1';
            }, 200);
        });

        EducationHelper.Logger.success('助手面板创建完成');
        return this;
    },

    generateContent: function() {
        EducationHelper.Logger.action('生成页面内容');
    },

    makeDraggable: function() {
        let offsetX = 0;
        let offsetY = 0;
        let isDragging = false;

        this.elements.dragBar.addEventListener('mousedown', (e) => {
            isDragging = true;
            this.elements.container.style.right = 'auto';
            offsetX = e.clientX - this.elements.container.getBoundingClientRect().left;
            offsetY = e.clientY - this.elements.container.getBoundingClientRect().top;
            this.elements.dragBar.style.cursor = 'grabbing';
            document.body.style.userSelect = 'none';
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                const newX = e.clientX - offsetX;
                const newY = e.clientY - offsetY;
                this.applyPanelPosition(newX, newY);
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            this.elements.dragBar.style.cursor = 'grab';
            document.body.style.userSelect = '';
            const rect = this.elements.container.getBoundingClientRect();
            EducationHelper.Config.state.panelPosition = this.clampPanelPosition(rect.left, rect.top);
            EducationHelper.Config.saveSettings();
        });

        window.addEventListener('resize', () => {
            if (!this.elements.container || this.elements.container.style.display === 'none') return;
            this.syncViewportConstraints();
            const rect = this.elements.container.getBoundingClientRect();
            const position = this.applyPanelPosition(rect.left, rect.top);
            EducationHelper.Config.state.panelPosition = {
                left: Math.round(position.left),
                top: Math.round(position.top),
            };
            EducationHelper.Config.saveSettings();
        });
    },

    toggleMinimize: function() {
        const content = this.elements.content;
        const btn = document.getElementById('minimizeBtn');

        if (content.style.display === 'none') {
            content.style.display = 'block';
            this.syncViewportConstraints();
            content.style.opacity = '0';
            content.style.transform = 'translateY(-10px)';

            EducationHelper.Runtime.setTimeout(() => {
                content.style.transition = 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                content.style.opacity = '1';
                content.style.transform = 'translateY(0)';
            }, 10);

            btn.textContent = '−';
            btn.style.transform = 'rotate(0deg)';
        } else {
            content.style.transition = 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            content.style.opacity = '0';
            content.style.transform = 'translateY(-10px)';

            EducationHelper.Runtime.setTimeout(() => {
                content.style.display = 'none';
                content.style.transition = '';
            }, 300);

            btn.textContent = '+';
            btn.style.transform = 'rotate(90deg)';
        }
    },

    showMessage: function(message, type = 'info', duration = 3000) {
        const msgElement = document.createElement('div');
        msgElement.style = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0.96);
            padding: 14px 16px;
            border-radius: 12px;
            z-index: 10000;
            text-align: center;
            box-shadow: 0 12px 28px rgba(15, 23, 42, 0.12);
            color: #172334;
            font-weight: 600;
            font-size: 14px;
            line-height: 1.5;
            opacity: 0;
            transition: all 0.2s ease;
            font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
            max-width: 280px;
            min-width: 180px;
            border: 1px solid #DBE3EC;
            background: #FFFFFF;
        `;

        switch(type) {
            case 'success':
                msgElement.style.background = '#F0FDF4';
                msgElement.style.borderColor = '#BBF7D0';
                msgElement.style.color = '#166534';
                break;
            case 'error':
                msgElement.style.background = '#FEF2F2';
                msgElement.style.borderColor = '#FECACA';
                msgElement.style.color = '#B91C1C';
                break;
            case 'warning':
                msgElement.style.background = '#FFF7ED';
                msgElement.style.borderColor = '#FED7AA';
                msgElement.style.color = '#C2410C';
                break;
            default:
                msgElement.style.background = '#EFF6FF';
                msgElement.style.borderColor = '#BFDBFE';
                msgElement.style.color = '#1D4ED8';
        }

        msgElement.innerHTML = message;
        document.body.appendChild(msgElement);

        EducationHelper.Runtime.setTimeout(() => {
            msgElement.style.opacity = '1';
            msgElement.style.transform = 'translate(-50%, -50%) scale(1)';
        }, 10);

        if (duration > 0) {
            EducationHelper.Runtime.setTimeout(() => {
                if (msgElement && document.contains(msgElement)) {
                    msgElement.style.opacity = '0';
                    msgElement.style.transform = 'translate(-50%, -50%) scale(0.96)';
                    EducationHelper.Runtime.setTimeout(() => {
                        if (msgElement && document.contains(msgElement)) {
                            msgElement.remove();
                        }
                    }, 300);
                }
            }, duration);
        }

        return msgElement;
    }
};
