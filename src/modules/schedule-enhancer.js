import EducationHelper from '../app.js';

EducationHelper.ScheduleEnhancer = {
    _degradeWarning: '',

    // 多选择器降级查找课程 div
    _findCourseDivs: function(root) {
        root = root || document;
        const selectors = [
            '#courseTableBody .class_div',
            '.table-course-detail .class_div',
            'table .class_div',
            '.class_div',
        ];
        for (const sel of selectors) {
            const found = root.querySelectorAll(sel);
            if (found.length > 0) {
                EducationHelper.Logger.debug('课表课程块匹配选择器: ' + sel + '，共 ' + found.length + ' 个');
                return found;
            }
        }
        return null;
    },

    // 从单个课程 div 中提取信息
    _parseCourseDiv: function(div) {
        let name = '';
        const kcmEl = div.querySelector('[class*="kcm"]');
        if (kcmEl) {
            name = kcmEl.textContent.trim();
        } else {
            const allPs = div.querySelectorAll('p, div, span');
            for (const p of allPs) {
                const text = p.textContent.trim();
                if (text && !p.className.includes('gray') && text.length > 1) {
                    name = text;
                    break;
                }
            }
        }

        const grayPs = div.querySelectorAll('[class*="gray"], [class*="kcb_p"]');
        const grayTexts = Array.from(grayPs).map(p => p.textContent.trim());

        let location = '';
        const jxlEl = div.querySelector('[class*="jxl"]');
        if (jxlEl) {
            location = jxlEl.textContent.trim();
        } else {
            location = grayTexts.find(t => /楼|教室|实验|机房/.test(t)) || '';
        }

        let codeInfo = '', teacher = '', weeks = '', periods = '';
        grayTexts.forEach(t => {
            if (/^\d{6,}/.test(t)) codeInfo = t;
            else if (/周$|^\d+-\d+周/.test(t)) weeks = t;
            else if (/节$|^\d+-\d+节/.test(t)) periods = t;
            else if (!teacher && t !== location && t.length >= 2) teacher = t;
        });

        const td = div.closest('td');
        const tdId = td?.id || '';
        const match = tdId.match(/(\d+)[_\-](\d+)/);
        const weekday = match ? parseInt(match[1]) : 0;
        const period = match ? parseInt(match[2]) : 0;

        return { name, codeInfo, teacher, weeks, periods, location, weekday, period };
    },

    parseCourses: function(root) {
        this._degradeWarning = '';
        const divs = this._findCourseDivs(root);
        if (!divs) {
            this._degradeWarning = '⚠️ 未找到课表课程元素。页面结构可能已更新，请联系脚本开发者。';
            EducationHelper.Logger.error('课表选择器全部失败');
            return [];
        }
        const courses = [];
        divs.forEach(div => {
            courses.push(this._parseCourseDiv(div));
        });
        return courses;
    },

    getTodayWeekday: function() {
        const d = new Date().getDay();
        return d === 0 ? 7 : d;
    },

    highlightToday: function() {
        const today = this.getTodayWeekday();
        const headerSelectors = ['#courseTableHead th', '.table-course-detail thead th', 'table thead th'];
        let ths = null;
        for (const sel of headerSelectors) {
            const found = document.querySelectorAll(sel);
            if (found.length >= 3) { ths = found; break; }
        }
        if (ths && ths.length >= today + 3) {
            ths[today + 2].style.backgroundColor = '#DBEAFE';
            ths[today + 2].style.fontWeight = '700';
        }
        for (let period = 1; period <= 12; period++) {
            const cell = document.getElementById(`${today}_${period}`);
            if (cell && !cell.querySelector('.class_div') && !cell.querySelector('[class*="class"]')) {
                cell.style.backgroundColor = 'rgba(59, 130, 246, 0.06)';
            }
        }
    },

    getTodaySummary: function(courses) {
        const today = this.getTodayWeekday();
        const todayCourses = courses.filter(c => c.weekday === today);
        if (todayCourses.length === 0) return '今天没有课程 🎉';
        todayCourses.sort((a, b) => a.period - b.period);
        return todayCourses.map(c => `${c.periods} ${c.name} · ${c.location}`).join('<br>');
    },

    generateUI: function() {
        const courses = this.parseCourses();
        this._courses = courses;
        const todaySummary = this.getTodaySummary(courses);
        const weekdays = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        const today = this.getTodayWeekday();

        let allCoursesHtml = '';
        const uniqueCourses = [];
        const seen = new Set();
        courses.forEach(c => {
            if (!seen.has(c.codeInfo)) {
                seen.add(c.codeInfo);
                uniqueCourses.push(c);
            }
        });
        uniqueCourses.forEach(c => {
            allCoursesHtml += `
                <div style="padding: 6px 0; border-bottom: 1px solid var(--helper-border); font-size: 12px;">
                    <div style="font-weight: 600;">${EducationHelper.escapeHtml(c.name)}</div>
                    <div style="color: var(--helper-muted); margin-top: 2px;">
                        ${EducationHelper.escapeHtml(c.teacher)} · ${EducationHelper.escapeHtml(c.weeks)} · ${EducationHelper.escapeHtml(c.periods)} · ${EducationHelper.escapeHtml(c.location)}
                    </div>
                </div>`;
        });

        const degradeHtml = this._degradeWarning ? `
            <div class="ui-panel" style="max-height: none; background: #FEF3C7; border: 1px solid #F59E0B;">
                <div style="font-size: 13px; color: #92400E; line-height: 1.6;">${EducationHelper.escapeHtml(this._degradeWarning)}</div>
            </div>` : '';

        return `
            ${EducationHelper.Status.generatePanel()}
            ${degradeHtml}

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">今日课程（${EducationHelper.escapeHtml(weekdays[today])}）</div>
                <div style="font-size: 13px; line-height: 1.8; padding: 6px 0;">${todaySummary}</div>
            </div>

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">本学期课程（${uniqueCourses.length}门）</div>
                <div style="max-height: 250px; overflow-y: auto;">${allCoursesHtml || '<div style="text-align:center; color:var(--helper-muted); padding:12px 0;">暂无课程数据</div>'}</div>
            </div>

            <details class="ui-disclosure">
                <summary>增强说明</summary>
                <div class="ui-disclosure-body" style="font-size: 12px; line-height: 1.6;">
                    已自动高亮今天（${EducationHelper.escapeHtml(weekdays[today])}）的列。<br>
                    课程数据来自页面课表，无需额外操作。
                </div>
            </details>
        `;
    },

    bindEvents: function() {
        // 课表页无交互按钮，纯展示 + 高亮
    },

    refresh: function() {
        const content = EducationHelper.UI.elements.content;
        if (content) {
            content.innerHTML = this.generateUI();
            content.insertAdjacentHTML('beforeend', EducationHelper.UI.generateSettingsFooter());
            EducationHelper.UI.bindSettingsFooter();
            EducationHelper.UI.syncViewportConstraints();
        }
    },

    init: function() {
        if (!EducationHelper.Config.pageType.isSchedulePage) return;
        EducationHelper.Logger.action('初始化课表增强模块...');
        this.highlightToday();

        const firstParse = this.parseCourses();
        if (firstParse.length === 0) {
            EducationHelper.Logger.action('课表数据未就绪，将延迟重试...');
            const self = this;
            EducationHelper.Runtime.setTimeout(function() {
                self.highlightToday();
                const retry = self.parseCourses();
                if (retry.length > 0) {
                    EducationHelper.Logger.success('课表延迟重试成功，找到 ' + retry.length + ' 门课程');
                }
                self.refresh();
            }, 1500);
        } else {
            EducationHelper.Status.setNextAction('课表已增强（' + firstParse.length + ' 门）');
            EducationHelper.Status.syncFromState();
        }
    },
};
