import EducationHelper from '../app.js';

EducationHelper.Homepage = {
    _navLinksCache: null,
    getNavLinks: function() {
        if (!this._navLinksCache) {
            var u = EducationHelper.Config.urls;
            this._navLinksCache = [
                { label: '📊 成绩查询', path: u.scoreQuery, desc: '查看方案成绩 & 绩点' },
                { label: '📅 本学期课表', path: u.schedule, desc: '查看课表 & 今日课程' },
                { label: '📝 教学评估', path: u.evaluationList, desc: '一键完成教学评估' },
                { label: '📚 选课入口', path: u.courseSelect, desc: '抢课 & 余量监控' },
                { label: '📋 培养方案', path: u.planCompletion, desc: '查看培养方案完成度' },
            ];
        }
        return this._navLinksCache;
    },

    _todayCourses: null,
    _scheduleError: '',
    _planData: null,
    _planError: '',

    _getTodayWeekday: function() {
        const d = new Date().getDay();
        return d === 0 ? 7 : d;
    },

    _fetchPlanSummary: function(callback) {
        var self = this;
        var baseUrl = window.location.origin;
        var url = baseUrl + EducationHelper.Config.urls.planCompletion;

        EducationHelper.Logger.action('正在获取培养方案数据...');

        fetch(url, { credentials: 'same-origin' })
            .then(function(resp) {
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                return resp.text();
            })
            .then(function(html) {
                var parser = new DOMParser();
                var doc = parser.parseFromString(html, 'text/html');
                var result = { summary: {}, groups: [] };

                var sel = EducationHelper.Config.selectors;
                var pat = EducationHelper.Config.patterns;
                var tabOne = doc.querySelector(sel.planTabOne);
                if (tabOne) {
                    tabOne.querySelectorAll(sel.planInfobox).forEach(function(box) {
                        var numEl = box.querySelector(sel.planInfoboxNum);
                        var labelEl = box.querySelector(sel.planInfoboxLabel);
                        if (numEl && labelEl) {
                            result.summary[labelEl.textContent.trim()] = numEl.textContent.trim();
                        }
                        var percentEl = box.querySelector(sel.planInfoboxPercent);
                        var pctLabel = box.querySelector(sel.planInfoboxPercentLabel);
                        if (percentEl && pctLabel) {
                            result.summary[pctLabel.textContent.trim()] = percentEl.textContent.trim();
                        }
                    });
                    tabOne.querySelectorAll(sel.planInfoboxSmall).forEach(function(box) {
                        var numEl = box.querySelector(sel.planInfoboxNum);
                        var labelEls = box.querySelectorAll(sel.planInfoboxLabel);
                        var percentEl = box.querySelector(sel.planInfoboxPercent);
                        if (numEl && labelEls.length > 0) {
                            var label = Array.from(labelEls).map(function(el) { return el.textContent.trim(); }).join('');
                            result.summary[label] = numEl.textContent.trim();
                        }
                        if (percentEl && labelEls.length > 0) {
                            var pLabel = Array.from(labelEls).map(function(el) { return el.textContent.trim(); }).join('');
                            result.summary[pLabel] = percentEl.textContent.trim();
                        }
                    });
                }

                try {
                    var parseGroup = function(rawHtml, plainText) {
                        if (plainText.indexOf(pat.groupKeyword) === -1) return null;
                        var isCompleted = rawHtml.indexOf(pat.completedIcon) !== -1;
                        var nameM = plainText.match(pat.groupName);
                        var minM = plainText.match(pat.minCredit);
                        var passM = plainText.match(pat.passedCredit);
                        var failM = plainText.match(pat.failedCourses);
                        var missM = plainText.match(pat.missingCourses);
                        return {
                            name: nameM ? nameM[1].trim() : plainText,
                            completed: isCompleted,
                            minCredit: minM ? parseFloat(minM[1]) : 0,
                            passedCredit: passM ? parseFloat(passM[1]) : 0,
                            failedCourses: failM ? parseInt(failM[1]) : 0,
                            missingCourses: missM ? parseInt(missM[1]) : 0,
                        };
                    };

                    var nodeSpans = doc.querySelectorAll(sel.planTreeNodes);
                    if (nodeSpans.length > 0) {
                        EducationHelper.Logger.debug('DOM 方式提取到 ' + nodeSpans.length + ' 个节点');
                        nodeSpans.forEach(function(span) {
                            var g = parseGroup(span.innerHTML, span.textContent.trim());
                            if (g) result.groups.push(g);
                        });
                    }

                    if (result.groups.length === 0) {
                        EducationHelper.Logger.debug('DOM 无节点，尝试正则提取...');
                        var nameBlockRegex = /"name"\s*:\s*"((?:[^"\\]|\\[\s\S])*)"/g;
                        var nameMatch;
                        var rawNames = [];
                        while ((nameMatch = nameBlockRegex.exec(html)) !== null) {
                            if (nameMatch[1].indexOf(pat.groupKeyword) !== -1) {
                                rawNames.push(nameMatch[1]);
                            }
                        }
                        EducationHelper.Logger.debug('正则提取到 ' + rawNames.length + ' 个课组节点');
                        rawNames.forEach(function(raw) {
                            var decoded = raw.replace(/\\(.)/g, '$1');
                            var text = decoded.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
                            var g = parseGroup(decoded, text);
                            if (g) result.groups.push(g);
                        });
                    }

                    EducationHelper.Logger.debug('最终解析出 ' + result.groups.length + ' 个课组');
                } catch (e) {
                    EducationHelper.Logger.debug('解析课组失败: ' + e.message);
                }

                EducationHelper.Logger.success('培养方案数据获取完成');
                callback(result);
            })
            .catch(function(err) {
                EducationHelper.Logger.error('获取培养方案失败: ' + err.message);
                self._planError = '获取失败: ' + err.message;
                callback(null);
            });
    },

    _renderPlanSummary: function() {
        var esc = EducationHelper.escapeHtml;

        if (this._planError) {
            return '<div style="text-align:center; color:var(--helper-muted); padding:8px; font-size:12px;">' + esc(this._planError) + '</div>';
        }

        if (!this._planData) {
            return '<div style="text-align:center; color:var(--helper-muted); padding:12px; font-size:12px;">⏳ 正在获取...</div>';
        }

        var data = this._planData;
        var html = '';

        var keys = Object.keys(data.summary);
        if (keys.length > 0) {
            html += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">';
            keys.forEach(function(key) {
                html += '<div style="background:var(--helper-surface); border-radius:8px; padding:8px 10px; border:1px solid var(--helper-border);">';
                html += '<div style="font-size:16px; font-weight:700; color:var(--helper-text);">' + esc(data.summary[key]) + '</div>';
                html += '<div style="font-size:10px; color:var(--helper-muted); margin-top:2px;">' + esc(key) + '</div>';
                html += '</div>';
            });
            html += '</div>';
        }

        if (data.groups.length > 0) {
            var completed = data.groups.filter(function(g) { return g.completed; }).length;
            var total = data.groups.length;
            var incomplete = data.groups.filter(function(g) { return !g.completed; });

            html += '<div style="font-size:12px; color:var(--helper-muted); margin-bottom:6px;">课组 ' + completed + '/' + total + ' 已完成</div>';

            if (incomplete.length === 0) {
                html += '<div style="text-align:center; padding:8px; color:#16A34A; font-size:13px;">🎉 所有课组已完成！</div>';
            } else {
                incomplete.forEach(function(g) {
                    var progress = g.minCredit > 0 ? Math.min(100, Math.round(g.passedCredit / g.minCredit * 100)) : 100;
                    var diff = Math.max(0, g.minCredit - g.passedCredit);

                    html += '<div style="padding:6px 0; border-bottom:1px solid var(--helper-border); font-size:12px;">';
                    html += '<div style="display:flex; align-items:center; justify-content:space-between;">';
                    html += '<span style="font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1;" title="' + esc(g.name) + '">⬜ ' + esc(g.name) + '</span>';
                    html += '<span style="font-size:11px; color:#D97706; white-space:nowrap; margin-left:6px;">' + g.passedCredit + '/' + g.minCredit + '</span>';
                    html += '</div>';
                    html += '<div style="height:3px; background:var(--helper-border); border-radius:2px; margin-top:4px; overflow:hidden;">';
                    html += '<div style="height:100%; width:' + progress + '%; background:#D97706; border-radius:2px;"></div>';
                    html += '</div>';
                    var tips = [];
                    if (diff > 0) tips.push('差' + diff + '学分');
                    if (g.failedCourses > 0) tips.push(g.failedCourses + '门未及格');
                    if (g.missingCourses > 0) tips.push(g.missingCourses + '门缺修');
                    if (tips.length > 0) {
                        html += '<div style="font-size:10px; color:#DC2626; margin-top:3px;">' + tips.join(' · ') + '</div>';
                    }
                    html += '</div>';
                });
            }
        } else if (keys.length === 0) {
            html += '<div style="text-align:center; color:var(--helper-muted); padding:8px; font-size:12px;">未获取到培养方案数据</div>';
        }

        return html;
    },

    _fetchTodaySchedule: function(callback) {
        const self = this;
        const baseUrl = window.location.origin;
        const url = baseUrl + EducationHelper.Config.urls.schedule;
        const today = this._getTodayWeekday();

        EducationHelper.Logger.action('正在获取今日课表...');

        fetch(url, { credentials: 'same-origin' })
            .then(function(resp) {
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                return resp.text();
            })
            .then(function(html) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');

                const selectors = ['#courseTableBody .class_div', '.table-course-detail .class_div', 'table .class_div', '.class_div'];
                let divs = null;
                for (const sel of selectors) {
                    const found = doc.querySelectorAll(sel);
                    if (found.length > 0) { divs = found; break; }
                }

                if (!divs || divs.length === 0) {
                    self._scheduleError = '课表页未返回课程数据';
                    callback([]);
                    return;
                }

                const todayCourses = [];
                divs.forEach(function(div) {
                    const td = div.closest('td');
                    const tdId = td ? td.id : '';
                    const match = tdId.match(/(\d+)[_\-](\d+)/);
                    const weekday = match ? parseInt(match[1]) : 0;
                    const period = match ? parseInt(match[2]) : 0;

                    if (weekday !== today) return;

                    let name = '';
                    const kcmEl = div.querySelector('[class*="kcm"]');
                    if (kcmEl) {
                        name = kcmEl.textContent.trim();
                    } else {
                        const allEls = div.querySelectorAll('p, div, span');
                        for (const el of allEls) {
                            const t = el.textContent.trim();
                            if (t && !el.className.includes('gray') && t.length > 1) { name = t; break; }
                        }
                    }

                    let location = '';
                    const jxlEl = div.querySelector('[class*="jxl"]');
                    if (jxlEl) {
                        location = jxlEl.textContent.trim();
                    } else {
                        const grayPs = div.querySelectorAll('[class*="gray"], [class*="kcb_p"]');
                        for (const p of grayPs) {
                            const t = p.textContent.trim();
                            if (/楼|教室|实验|机房/.test(t)) { location = t; break; }
                        }
                    }

                    let periods = '';
                    const grayAll = div.querySelectorAll('[class*="gray"], [class*="kcb_p"]');
                    for (const p of grayAll) {
                        const t = p.textContent.trim();
                        if (/节$|^\d+-\d+节/.test(t)) { periods = t; break; }
                    }

                    todayCourses.push({ name: name, location: location, periods: periods, period: period });
                });

                todayCourses.sort(function(a, b) { return a.period - b.period; });

                EducationHelper.Logger.success('今日课程获取完成，共 ' + todayCourses.length + ' 门');
                callback(todayCourses);
            })
            .catch(function(err) {
                EducationHelper.Logger.error('获取课表失败: ' + err.message);
                self._scheduleError = '获取课表失败: ' + err.message;
                callback([]);
            });
    },

    _renderSchedule: function(courses) {
        const esc = EducationHelper.escapeHtml;
        const weekDayNames = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        const today = this._getTodayWeekday();
        const dayLabel = weekDayNames[today] || '今天';

        if (this._scheduleError) {
            return '<div style="text-align:center; color:var(--helper-muted); padding: 8px; font-size: 12px;">' + esc(this._scheduleError) + '</div>';
        }

        if (!courses || courses.length === 0) {
            return '<div style="text-align:center; padding: 12px; color: #16A34A; font-size: 14px;">🎉 ' + dayLabel + '没有课，好好休息！</div>';
        }

        let html = '';
        courses.forEach(function(c) {
            html += '<div style="display:flex; align-items:flex-start; gap:8px; padding:6px 0; border-bottom:1px solid var(--helper-border);">';
            html += '  <div style="min-width:50px; font-size:12px; color:var(--helper-muted); padding-top:1px;">' + esc(c.periods || ('第' + c.period + '节')) + '</div>';
            html += '  <div style="flex:1;">';
            html += '    <div style="font-size:13px; font-weight:500;">' + esc(c.name) + '</div>';
            if (c.location) {
                html += '    <div style="font-size:11px; color:var(--helper-muted); margin-top:2px;">📍 ' + esc(c.location) + '</div>';
            }
            html += '  </div>';
            html += '</div>';
        });
        return html;
    },

    generateUI: function() {
        const esc = EducationHelper.escapeHtml;
        const weekDayNames = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        const today = this._getTodayWeekday();
        const dayLabel = weekDayNames[today] || '今天';

        const scheduleContent = this._todayCourses !== null
            ? this._renderSchedule(this._todayCourses)
            : '<div style="text-align:center; color:var(--helper-muted); padding: 12px; font-size: 12px;">⏳ 正在获取课表...</div>';

        const baseUrl = window.location.origin;
        const navButtons = this.getNavLinks().map(link => `
            <a href="${baseUrl}${link.path}" class="homepage-nav-btn" title="${esc(link.desc)}">
                <span class="homepage-nav-label">${link.label}</span>
            </a>`).join('');

        return `
            ${EducationHelper.Status.generatePanel()}

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">📅 今日课程（${dayLabel}）</div>
                <div id="homepage-schedule-content">${scheduleContent}</div>
            </div>

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">📋 培养方案</div>
                <div id="homepage-plan-content">${this._renderPlanSummary()}</div>
            </div>

            <div class="ui-panel" style="max-height: none;">
                <div class="ui-panel-title">快捷导航</div>
                <div class="homepage-nav-grid">${navButtons}</div>
            </div>

            <style>
                .homepage-nav-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 6px;
                    padding: 4px 0;
                }
                .homepage-nav-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 10px 6px;
                    border-radius: 6px;
                    background: var(--helper-bg);
                    border: 1px solid var(--helper-border);
                    text-decoration: none;
                    color: var(--helper-text);
                    font-size: 13px;
                    transition: all 0.15s;
                    cursor: pointer;
                }
                .homepage-nav-btn:hover {
                    background: #EFF6FF;
                    border-color: #93C5FD;
                    color: #1D4ED8;
                    transform: translateY(-1px);
                    box-shadow: 0 2px 6px rgba(37,99,235,0.12);
                }
                .homepage-nav-btn:last-child:nth-child(odd) {
                    grid-column: 1 / -1;
                }
                .homepage-nav-label {
                    white-space: nowrap;
                }
            </style>
        `;
    },

    bindEvents: function() {
        // 首页无动态交互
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
        if (!EducationHelper.Config.pageType.isHomePage) return;
        EducationHelper.Logger.action('初始化首页仪表盘...');

        const self = this;
        this._fetchTodaySchedule(function(courses) {
            self._todayCourses = courses;
            self.refresh();
        });

        this._fetchPlanSummary(function(data) {
            self._planData = data;
            self.refresh();
        });

        EducationHelper.Status.setNextAction('首页就绪');
        EducationHelper.Status.syncFromState();
    },
};
