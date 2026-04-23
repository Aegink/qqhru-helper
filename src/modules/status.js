import EducationHelper from '../app.js';
import BrowserHelperCore from '../core/browser-helper.js';

EducationHelper.Status = {
    state: {
        nextAction: '等待用户操作',
        lastAction: '脚本已就绪',
        recognized: '等待识别',
    },

    generatePanel: function() {
        return `
            <div class="ui-panel" id="helperStatusPanel" style="
                max-height: none;
                margin-bottom: 12px;
                background: #F8FAFC;
                border: 1px solid #DBE3EC;
            ">
                <div class="ui-panel-title">当前状态</div>
                <div id="helperStatusBody" class="helper-status-grid"></div>
            </div>
        `;
    },

    getPageLabel: function() {
        if (EducationHelper.Config.pageType.isCoursePage) {
            return '抢课页';
        }
        if (EducationHelper.Config.pageType.isEvaluationPage) {
            return '单个评估页';
        }
        if (EducationHelper.Config.pageType.isEvaluationListPage) {
            return '评估列表页';
        }
        if (EducationHelper.Config.pageType.isScorePage) {
            return '成绩查询页';
        }
        if (EducationHelper.Config.pageType.isSchedulePage) {
            return '课表页';
        }
        if (EducationHelper.Config.pageType.isHomePage) {
            return '首页';
        }
        if (EducationHelper.Config.pageType.isPlanPage) {
            return '培养方案页';
        }
        return '未知页面';
    },

    getModeLabel: function() {
        if (EducationHelper.Config.state.autoMode) {
            return '全自动';
        }
        if (EducationHelper.Config.state.autoClickEvaluationEnabled) {
            return '自动点击评估';
        }
        return '手动';
    },

    getDryRunLabel: function() {
        return EducationHelper.Config.state.dryRunMode ? '演练模式（不执行）' : '实际执行';
    },

    getModeSummary: function() {
        return `${this.getModeLabel()} · ${this.getDryRunLabel()}`;
    },

    getWaitPolicy: function() {
        if (EducationHelper.Config.pageType.isEvaluationPage || EducationHelper.Config.pageType.isEvaluationListPage) {
            return '系统要求等待 120 秒，脚本不会跳过';
        }
        return '按页面实时操作，无强制等待';
    },

    getRecognizedSummary: function() {
        if (EducationHelper.Config.pageType.isCoursePage) {
            return `待选 ${EducationHelper.Config.state.targetCourses.length} / 已匹配 ${EducationHelper.Config.state.matchedCourses.length}`;
        }

        if (EducationHelper.Config.pageType.isEvaluationListPage) {
            const total = EducationHelper.EvaluationList?.progress?.total || 0;
            const completed = EducationHelper.EvaluationList?.progress?.completed || 0;
            const pending = Math.max(total - completed, 0);
            return `待评 ${pending} / 总数 ${total}`;
        }

        if (EducationHelper.Config.pageType.isEvaluationPage) {
            const optionCount = document.querySelectorAll(BrowserHelperCore.selectors.evaluationChoices).length;
            const textareaCount = document.querySelectorAll('textarea').length;
            return `题项 ${optionCount} / 文本框 ${textareaCount}`;
        }

        if (EducationHelper.Config.pageType.isPlanPage) {
            var planData = EducationHelper.PlanCompletion._data;
            if (planData && planData.groups.length > 0) {
                var cg = planData.groups.filter(function(g) { return g.completed; }).length;
                var ig = planData.groups.length - cg;
                return '课组 ' + planData.groups.length + ' · 完成 ' + cg + ' · 未完成 ' + ig;
            }
            return '正在分析...';
        }

        return this.state.recognized;
    },

    setNextAction: function(value) {
        this.state.nextAction = value;
        this.render();
    },

    setLastAction: function(value) {
        this.state.lastAction = value;
        this.render();
    },

    setRecognized: function(value) {
        this.state.recognized = value;
        this.render();
    },

    syncFromState: function() {
        this.render();
    },

    render: function() {
        const container = document.querySelector(BrowserHelperCore.selectors.helperStatusBody);
        if (!container) {
            return;
        }

        const recognizedSummary = this.getRecognizedSummary() || this.state.recognized;
        const rows = [
            { label: '页面', value: this.getPageLabel() },
            { label: '模式', value: this.getModeSummary() },
            { label: '识别', value: recognizedSummary, wide: true },
            { label: '下一步', value: this.state.nextAction, wide: true },
        ];

        container.innerHTML = rows.map(({ label, value, wide }) => `
            <div class="helper-status-row${wide ? ' wide' : ''}">
                <div class="helper-status-label">${EducationHelper.escapeHtml(label)}</div>
                <div class="helper-status-value">${EducationHelper.escapeHtml(value)}</div>
            </div>
        `).join('') + `
            <div class="helper-status-note">最近动作：${EducationHelper.escapeHtml(this.state.lastAction)}</div>
        `;
    }
};
