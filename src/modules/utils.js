import EducationHelper from '../app.js';
import BrowserHelperCore from '../core/browser-helper.js';

// HTML 转义工具
EducationHelper.escapeHtml = function(str) {
    if (typeof str !== 'string') return String(str);
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return str.replace(/[&<>"']/g, (c) => map[c]);
};

EducationHelper.Utils = {
    normalizeText: function(text) {
        return BrowserHelperCore.normalizeText(text);
    },

    getElementText: function(element) {
        if (!element) {
            return '';
        }

        return this.normalizeText(
            element.innerText ||
            element.textContent ||
            element.value ||
            ''
        );
    },

    isIgnoredEvaluationElement: function(element) {
        if (!element) {
            return false;
        }

        return !!element.closest(BrowserHelperCore.selectors.evaluationIgnore);
    },

    getEvaluationSearchRoot: function() {
        const defaultRoot = document.body || document.documentElement;
        const candidates = Array.from(document.querySelectorAll(BrowserHelperCore.selectors.evaluationScope))
            .filter(element => this.isElementVisible(element))
            .filter(element => !this.isIgnoredEvaluationElement(element));

        if (candidates.length === 0) {
            return defaultRoot;
        }

        return candidates
            .map(element => {
                const rect = element.getBoundingClientRect();
                return {
                    element,
                    score: (rect.width * rect.height) + (element.querySelectorAll(BrowserHelperCore.selectors.evaluationAction).length * 5000),
                };
            })
            .sort((a, b) => b.score - a.score)[0].element;
    },

    hasEvaluationClosedNotice: function(root) {
        const searchRoot = root || this.getEvaluationSearchRoot();
        const alerts = Array.from(searchRoot.querySelectorAll('.alert, .alert-success, .alert-warning, .message, .no-data, .empty, .widget-body'));

        return alerts.some(element =>
            this.isElementVisible(element) &&
            this.getElementText(element).includes('评估开关已关闭')
        );
    },

    isElementVisible: function(element) {
        if (!element || !element.isConnected) {
            return false;
        }

        const style = window.getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            rect.width > 0 &&
            rect.height > 0;
    },

    isElementDisabled: function(element) {
        return !!(
            !element ||
            element.disabled ||
            element.getAttribute('aria-disabled') === 'true' ||
            element.classList.contains('disabled')
        );
    },

    clickElement: function(element) {
        if (!element) {
            return false;
        }

        try {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (error) {
            // 忽略滚动失败
        }

        try {
            element.click();
            return true;
        } catch (error) {
            EducationHelper.Logger.warn('直接点击失败，尝试派发事件');
        }

        try {
            const event = new MouseEvent('click', {
                bubbles: true,
                cancelable: true,
                view: window
            });
            element.dispatchEvent(event);
            return true;
        } catch (error) {
            EducationHelper.Logger.error('点击元素失败', error);
            return false;
        }
    },

    findClickableByText: function(keywords, selectors = 'button, a, input[type="button"], input[type="submit"]') {
        const normalizedKeywords = keywords.map(keyword => this.normalizeText(keyword));
        const candidates = Array.from(document.querySelectorAll(selectors))
            .filter(element => this.isElementVisible(element));

        return candidates.find(element => {
            const text = this.getElementText(element);
            return normalizedKeywords.some(keyword => text.includes(keyword));
        }) || null;
    },

    handleDryRun: function(targets, description) {
        if (!EducationHelper.Config.state.dryRunMode) {
            return false;
        }

        EducationHelper.Preview.highlightTargets(targets, description);
        EducationHelper.Status.setNextAction('关闭演练模式后可执行真实点击/提交');
        EducationHelper.Status.setLastAction(`演练模式: ${description}`);
        return true;
    },

    waitFor: function(checker, options = {}) {
        const timeout = options.timeout || 8000;
        const interval = options.interval || 150;
        const root = options.root || document.body || document.documentElement;

        return new Promise((resolve, reject) => {
            let settled = false;
            let observer = null;
            let intervalTimer = null;
            let timeoutTimer = null;

            const cleanup = () => {
                EducationHelper.Runtime.disconnectObserver(observer);
                EducationHelper.Runtime.clearInterval(intervalTimer);
                EducationHelper.Runtime.clearTimeout(timeoutTimer);
            };

            const finish = (result) => {
                if (settled) {
                    return;
                }
                settled = true;
                cleanup();
                resolve(result);
            };

            const fail = () => {
                if (settled) {
                    return;
                }
                settled = true;
                cleanup();
                reject(new Error(options.message || '等待元素超时'));
            };

            const runCheck = () => {
                try {
                    const result = checker();
                    if (result) {
                        finish(result);
                    }
                } catch (error) {
                    EducationHelper.Logger.debug('waitFor 检查失败', error);
                }
            };

            runCheck();
            if (settled) {
                return;
            }

            intervalTimer = EducationHelper.Runtime.setInterval(runCheck, interval);
            timeoutTimer = EducationHelper.Runtime.setTimeout(fail, timeout);
            observer = EducationHelper.Runtime.observe(root, {
                childList: true,
                subtree: true,
                attributes: true
            }, runCheck);
        });
    }
};
