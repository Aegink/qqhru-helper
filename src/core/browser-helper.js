/**
 * BrowserHelperCore — 浏览器辅助核心（纯函数，可独立测试）
 */
const BrowserHelperCore = {
    selectors: {
        helperContainer: '#qqhruHelperUI',
        helperStatusBody: '#helperStatusBody',
        evaluationAction: 'button, a, input[type="button"], input[type="submit"]',
        evaluationScope: '#page-content-template, #page-content, .page-content, .main-content, .widget-main, .widget-body, .widget-box, .tab-content, .content',
        evaluationIgnore: '#qqhruHelperUI, #sidebar, .sidebar, .nav-list, .sidebar-menu, #breadcrumbs, .breadcrumbs, .breadcrumb, .page-header, .navbar, .ace-nav, .nav-tabs, .pagination, .footer',
        evaluationContainer: 'tr, li, .list-item, .evaluation-item, .widget-main, .widget-body, .row',
        evaluationInputs: 'textarea, .ace, input[type="radio"], input[type="checkbox"]',
        evaluationChoices: 'input[type="radio"], input[type="checkbox"], .ace',
        submitAction: 'button, input[type="submit"], input[type="button"], a.btn',
        confirmAction: '.modal-footer .btn, .layui-layer-btn .layui-layer-btn0, .dialog-footer .btn, .layui-layer-btn a, button, a.btn, input[type="button"], input[type="submit"]',
        backAction: 'a[href*="index"], button, a',
        courseRows: 'tr',
        courseCheckbox: 'input[type="checkbox"]',
    },

    normalizeText: function(text) {
        return String(text || '').replace(/\s+/g, ' ').trim();
    },

    isEvaluationActionText: function(text) {
        const normalizedText = this.normalizeText(text);
        return (normalizedText.includes('评估') || normalizedText.includes('评价')) &&
            !normalizedText.includes('统计') &&
            !normalizedText.includes('提交') &&
            !normalizedText.includes('保存');
    },

    isCompletedText: function(text) {
        const normalizedText = this.normalizeText(text);
        return /(已评|已完成|完成)/.test(normalizedText) &&
            !/(未评|待评)/.test(normalizedText);
    },

    matchCourseTarget: function(target, rowText, numberTokens = []) {
        const normalizedTarget = this.normalizeText(target);
        const normalizedRowText = this.normalizeText(rowText);

        if (!normalizedTarget) {
            return false;
        }

        if (/^\d+$/.test(normalizedTarget)) {
            return numberTokens.includes(normalizedTarget);
        }

        return normalizedRowText.includes(normalizedTarget);
    },

    scoreSubmitCandidate: function(candidate) {
        const text = this.normalizeText(candidate.text);
        const type = candidate.type || '';
        const className = candidate.className || '';
        const rectTop = candidate.rectTop || 0;
        const viewportHeight = candidate.viewportHeight || 1000;
        let score = 0;

        if (text === '提交') {
            score += 20;
        }
        if (text.includes('提交')) {
            score += 10;
        }
        if (text.includes('保存并提交') || text.includes('确认提交')) {
            score += 6;
        }
        if (type === 'submit') {
            score += 6;
        }
        if (/btn-danger|btn-primary|layui-btn|submit/i.test(className)) {
            score += 4;
        }
        if (rectTop > viewportHeight / 2) {
            score += 3;
        }

        return score;
    },

    scoreBackCandidate: function(candidate) {
        const text = this.normalizeText(candidate.text);
        const href = candidate.href || '';
        let score = 0;

        if (text.includes('评估列表')) {
            score += 14;
        }
        if (text.includes('返回')) {
            score += 12;
        }
        if (text.includes('列表')) {
            score += 10;
        }
        if (href.includes('teachingEvaluation')) {
            score += 4;
        }
        if (href.includes('index')) {
            score += 3;
        }

        return score;
    },

    pickBestBackCandidate: function(candidates = []) {
        return candidates
            .map(candidate => ({
                candidate,
                score: this.scoreBackCandidate(candidate),
            }))
            .sort((a, b) => b.score - a.score)[0]?.candidate || null;
    }
};

export default BrowserHelperCore;
