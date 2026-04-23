import EducationHelper from '../app.js';

EducationHelper.GpaCalculator = {
    // 五级制文字成绩 → 数值映射
    textGradeMap: {
        '优秀': 95, '优': 95,
        '良好': 85, '良': 85,
        '中等': 75, '中': 75,
        '及格': 65,
        '不及格': 0, '不通过': 0,
    },
    // 排除项：通过/免修等不计入 GPA
    excludedGrades: ['通过', '免修', '缓考', '缺考', '取消', ''],

    // GPA 算法：标准 4.0 制 (score-50)/10，上限 4.0
    scoreToGpa: function(score) {
        if (score < 60) return 0;
        return Math.min(4.0, (score - 50) / 10);
    },

    // 解析成绩文本为数值
    parseGrade: function(gradeText) {
        const trimmed = gradeText.trim();
        const num = parseFloat(trimmed);
        if (!isNaN(num)) return { score: num, excluded: false };
        if (this.textGradeMap.hasOwnProperty(trimmed)) {
            return { score: this.textGradeMap[trimmed], excluded: false };
        }
        if (this.excludedGrades.includes(trimmed)) {
            return { score: 0, excluded: true };
        }
        return { score: 0, excluded: true };
    },

    _degradeWarning: '',

    // 表头关键词 → 字段名映射
    headerMapping: [
        { field: 'courseId',   keywords: ['课程号', '课程代码', '课程编号', '课号'] },
        { field: 'courseName', keywords: ['课程名', '课程名称'] },
        { field: 'courseAttr', keywords: ['课程属性', '属性', '课程性质'] },
        { field: 'credit',    keywords: ['学分'] },
        { field: 'gradeText', keywords: ['成绩', '总成绩', '总评成绩'] },
        { field: 'gpaValue',  keywords: ['绩点'] },
    ],

    // 从表头自动检测列索引
    detectColumns: function(table) {
        const ths = table.querySelectorAll('thead th, thead td');
        if (ths.length === 0) return null;

        const colMap = {};
        const headers = Array.from(ths).map(th => th.textContent.trim());

        this.headerMapping.forEach(({ field, keywords }) => {
            for (let i = 0; i < headers.length; i++) {
                if (keywords.some(kw => headers[i].includes(kw))) {
                    colMap[field] = i;
                    break;
                }
            }
        });

        const required = ['courseName', 'credit', 'gradeText'];
        const missing = required.filter(f => colMap[f] === undefined);
        if (missing.length > 0) {
            EducationHelper.Logger.debug('表头缺少必要列: ' + missing.join(', ') + '，表头为: ' + headers.join(' | '));
            return null;
        }

        EducationHelper.Logger.debug('表头自适应检测结果: ' + JSON.stringify(colMap) + '，表头: ' + headers.join(' | '));
        return colMap;
    },

    // 从页面表格抓取成绩数据
    scrapeScores: function() {
        this._degradeWarning = '';
        var cfgSelectors = EducationHelper.Config.selectors.scoreTable || [];
        const selectors = cfgSelectors.concat([
            'table.table-striped',
        ]);
        let tables = null;
        for (const sel of selectors) {
            const found = document.querySelectorAll(sel);
            if (found.length > 0) {
                tables = found;
                EducationHelper.Logger.debug('成绩表格匹配选择器: ' + sel + '，共 ' + found.length + ' 张表');
                break;
            }
        }

        const courses = [];
        if (!tables) {
            this._degradeWarning = '⚠️ 未找到成绩表格。页面结构可能已更新，请联系脚本开发者。';
            EducationHelper.Logger.error('成绩表格选择器全部失败');
            return courses;
        }

        tables.forEach(table => {
            const colMap = this.detectColumns(table);
            if (!colMap) {
                this._degradeWarning = '⚠️ 表格列结构无法识别（表头变化）。请联系脚本开发者适配。';
                return;
            }

            const rows = table.querySelectorAll('tbody tr');
            const hasOfficialGpa = colMap.gpaValue !== undefined;
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length <= Math.max(...Object.values(colMap))) return;

                const courseId = colMap.courseId !== undefined ? cells[colMap.courseId].textContent.trim() : '';
                const courseName = cells[colMap.courseName].textContent.trim();
                const courseAttr = colMap.courseAttr !== undefined ? cells[colMap.courseAttr].textContent.trim() : '';
                const credit = parseFloat(cells[colMap.credit].textContent.trim()) || 0;
                const gradeText = cells[colMap.gradeText].textContent.trim();
                const parsed = this.parseGrade(gradeText);

                let gpa = null;
                let excluded = parsed.excluded;
                if (hasOfficialGpa) {
                    const officialGpa = parseFloat(cells[colMap.gpaValue].textContent.trim());
                    if (!isNaN(officialGpa)) {
                        gpa = officialGpa;
                        excluded = false;
                    }
                }
                if (gpa === null && !excluded) {
                    gpa = this.scoreToGpa(parsed.score);
                }

                courses.push({
                    courseId, courseName, courseAttr, credit,
                    gradeText, score: parsed.score, excluded,
                    gpa, hasOfficialGpa: hasOfficialGpa && gpa !== null,
                });
            });
        });
        return courses;
    },

    // 按课程属性分组计算
    calculate: function(courses, filter) {
        let filtered = courses.filter(c => !c.excluded && c.credit > 0);
        if (filter && filter !== '全部') {
            filtered = filtered.filter(c => c.courseAttr === filter);
        }
        if (filtered.length === 0) return { gpa: 0, totalCredit: 0, count: 0 };
        const totalWeighted = filtered.reduce((sum, c) => sum + c.gpa * c.credit, 0);
        const totalCredit = filtered.reduce((sum, c) => sum + c.credit, 0);
        return {
            gpa: totalCredit > 0 ? (totalWeighted / totalCredit) : 0,
            totalCredit,
            count: filtered.length,
        };
    },

    getAttributes: function(courses) {
        const attrs = new Set();
        courses.forEach(c => { if (c.courseAttr) attrs.add(c.courseAttr); });
        return ['全部', ...Array.from(attrs)];
    },

    generateUI: function() {
        const courses = this.scrapeScores();
        this._courses = courses;
        const attrs = this.getAttributes(courses);
        const allResult = this.calculate(courses, '全部');
        const usingOfficial = courses.some(c => c.hasOfficialGpa);

        const degradeHtml = this._degradeWarning ? `
            <div class="ui-panel" style="max-height: none; background: #FEF3C7; border: 1px solid #F59E0B;">
                <div style="font-size: 13px; color: #92400E; line-height: 1.6;">${EducationHelper.escapeHtml(this._degradeWarning)}</div>
            </div>` : '';

        let attrRows = '';
        attrs.forEach(attr => {
            const r = this.calculate(courses, attr);
            if (r.count === 0) return;
            attrRows += `
                <div class="helper-status-row">
                    <div class="helper-status-label">${EducationHelper.escapeHtml(attr)}</div>
                    <div class="helper-status-value">${r.gpa.toFixed(3)}（${r.count}门 / ${r.totalCredit}学分）</div>
                </div>`;
        });

        return `
            ${EducationHelper.Status.generatePanel()}
            ${degradeHtml}

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">绩点计算结果</div>
                <div style="text-align: center; padding: 12px 0 8px;">
                    <div style="font-size: 36px; font-weight: 700; color: #2563EB;">${allResult.gpa.toFixed(3)}</div>
                    <div style="font-size: 13px; color: var(--helper-muted); margin-top: 4px;">
                        加权平均绩点 · ${allResult.count}门 · ${allResult.totalCredit}学分
                    </div>
                    <div style="font-size: 11px; margin-top: 4px;">
                        <span style="display:inline-block; padding: 1px 6px; border-radius: 3px; background: ${usingOfficial ? '#DCFCE7' : '#FEF3C7'}; color: ${usingOfficial ? '#166534' : '#92400E'}; font-weight: 500;">
                            ${usingOfficial ? '✅ 使用教务系统官方绩点' : '⚠️ 公式估算（表中未找到绩点列）'}
                        </span>
                    </div>
                </div>
            </div>

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">分类绩点</div>
                <div class="helper-status-grid">${attrRows}</div>
            </div>

            <details class="ui-disclosure">
                <summary>计算说明</summary>
                <div class="ui-disclosure-body" style="font-size: 12px; line-height: 1.6;">
                    ${usingOfficial
                        ? '<b>数据来源</b>：直接读取成绩表中「绩点」列，与教务系统一致<br>'
                        : '<b>算法</b>：GPA = (百分制成绩 - 50) ÷ 10，上限 4.0（估算，可能与系统有差异）<br>'}
                    <b>五级制</b>：优秀→95, 良好→85, 中等→75, 及格→65<br>
                    <b>排除</b>：「通过」「免修」等无绩点课程不计入<br>
                    <b>加权</b>：按学分加权平均
                </div>
            </details>

            <details class="ui-disclosure">
                <summary>全部课程明细（${courses.length}门）</summary>
                <div class="ui-disclosure-body" style="max-height: 300px; overflow-y: auto; font-size: 12px;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                        <thead><tr style="border-bottom: 1px solid var(--helper-border);">
                            <th style="text-align: left; padding: 4px;">课程</th>
                            <th style="text-align: center; padding: 4px;">学分</th>
                            <th style="text-align: center; padding: 4px;">成绩</th>
                            <th style="text-align: center; padding: 4px;">绩点</th>
                        </tr></thead>
                        <tbody>${courses.map(c => `
                            <tr style="border-bottom: 1px solid var(--helper-border);">
                                <td style="padding: 3px 4px; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${EducationHelper.escapeHtml(c.courseName)}">${EducationHelper.escapeHtml(c.courseName)}</td>
                                <td style="text-align: center; padding: 3px;">${c.credit}</td>
                                <td style="text-align: center; padding: 3px;">${EducationHelper.escapeHtml(c.gradeText)}</td>
                                <td style="text-align: center; padding: 3px; color: ${c.excluded ? '#999' : (c.gpa >= 3.0 ? '#16A34A' : c.gpa >= 2.0 ? '#D97706' : '#DC2626')};">${c.excluded ? '-' : c.gpa.toFixed(1)}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </details>
        `;
    },

    bindEvents: function() {
        // 绩点页无交互按钮，纯展示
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
        if (!EducationHelper.Config.pageType.isScorePage) return;
        EducationHelper.Logger.action('初始化绩点计算模块...');

        const firstScrape = this.scrapeScores();
        if (firstScrape.length === 0) {
            EducationHelper.Logger.action('成绩表格未就绪，将延迟重试...');
            EducationHelper.Status.setNextAction('等待页面渲染...');
            EducationHelper.Status.syncFromState();
            const self = this;
            EducationHelper.Runtime.setTimeout(function() {
                const retry1 = self.scrapeScores();
                if (retry1.length > 0) {
                    EducationHelper.Logger.success('延迟重试成功，找到 ' + retry1.length + ' 门课程');
                    self.refresh();
                    return;
                }
                EducationHelper.Runtime.setTimeout(function() {
                    const retry2 = self.scrapeScores();
                    EducationHelper.Logger.action('第二次重试: ' + retry2.length + ' 门课程');
                    self.refresh();
                }, 2000);
            }, 1000);
        } else {
            EducationHelper.Status.setNextAction('成绩数据已解析（' + firstScrape.length + ' 门）');
            EducationHelper.Status.syncFromState();
        }
    },
};
