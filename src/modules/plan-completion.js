import EducationHelper from '../app.js';

EducationHelper.PlanCompletion = {
    _degradeWarning: '',
    _data: null,

    // 从文档中解析培养方案摘要信息（Homepage 也会复用）
    _parseSummary: function(doc) {
        var summary = {};
        var sel = EducationHelper.Config.selectors;
        var tabOne = doc.querySelector(sel.planTabOne);
        if (!tabOne) return summary;

        tabOne.querySelectorAll(sel.planInfobox).forEach(function(box) {
            var numEl = box.querySelector(sel.planInfoboxNum);
            var labelEl = box.querySelector(sel.planInfoboxLabel);
            if (numEl && labelEl) {
                summary[labelEl.textContent.trim()] = numEl.textContent.trim();
            }
            var percentEl = box.querySelector(sel.planInfoboxPercent);
            var pctLabel = box.querySelector(sel.planInfoboxPercentLabel);
            if (percentEl && pctLabel) {
                summary[pctLabel.textContent.trim()] = percentEl.textContent.trim();
            }
        });

        tabOne.querySelectorAll(sel.planInfoboxSmall).forEach(function(box) {
            var numEl = box.querySelector(sel.planInfoboxNum);
            var labelEls = box.querySelectorAll(sel.planInfoboxLabel);
            var percentEl = box.querySelector(sel.planInfoboxPercent);
            if (numEl && labelEls.length > 0) {
                var label = Array.from(labelEls).map(function(el) { return el.textContent.trim(); }).join('');
                summary[label] = numEl.textContent.trim();
            }
            if (percentEl && labelEls.length > 0) {
                var pLabel = Array.from(labelEls).map(function(el) { return el.textContent.trim(); }).join('');
                summary[pLabel] = percentEl.textContent.trim();
            }
        });

        return summary;
    },

    // 从单个课组节点解析基础信息（Homepage 也会复用）
    _parseGroupNode: function(span) {
        var pat = EducationHelper.Config.patterns;
        var html = span.innerHTML;
        var text = span.textContent.trim();
        if (text.indexOf(pat.groupKeyword) === -1) return null;

        var isCompleted = html.indexOf(pat.completedIcon) !== -1;
        var nameM = text.match(pat.groupName);
        var minM = text.match(pat.minCredit);
        var passM = text.match(pat.passedCredit);
        var failM = text.match(pat.failedCourses);
        var missM = text.match(pat.missingCourses);

        return {
            name: nameM ? nameM[1].trim() : text,
            completed: isCompleted,
            minCredit: minM ? parseFloat(minM[1]) : 0,
            passedCredit: passM ? parseFloat(passM[1]) : 0,
            failedCourses: failM ? parseInt(failM[1]) : 0,
            missingCourses: missM ? parseInt(missM[1]) : 0,
        };
    },

    // 从 HTML 原文中正则提取课组（DOM 无节点时的兜底，Homepage 也会复用）
    _parseGroupsFromHtml: function(html) {
        var self = this;
        var pat = EducationHelper.Config.patterns;
        var groups = [];
        var nameBlockRegex = /"name"\s*:\s*"((?:[^"\\]|\\[\s\S])*)"/g;
        var nameMatch;
        while ((nameMatch = nameBlockRegex.exec(html)) !== null) {
            if (nameMatch[1].indexOf(pat.groupKeyword) !== -1) {
                var raw = nameMatch[1];
                var decoded = raw.replace(/\\(.)/g, '$1');
                var text = decoded.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
                var g = self._parseGroupNode({ innerHTML: decoded, textContent: text });
                if (g) groups.push(g);
            }
        }
        return groups;
    },

    // 从页面 DOM 抓取培养方案数据
    scrapeData: function() {
        this._degradeWarning = '';
        var data = { summary: {}, groups: [] };

        data.summary = this._parseSummary(document);

        var sel = EducationHelper.Config.selectors;
        var self = this;
        var treeNodes = document.querySelectorAll(sel.planTreeRootNodes);
        treeNodes.forEach(function(span) {
            var g = self._parseGroupNode(span);
            if (g) {
                // 补充 plan-completion 独有的额外字段
                var text = span.textContent.trim();
                var totalCourseMatch = text.match(/已修课程门数[：:]?(\d+)/);
                var passedCourseMatch = text.match(/已及格课程门数[：:]?(\d+)/);
                g.totalCourses = totalCourseMatch ? parseInt(totalCourseMatch[1]) : 0;
                g.passedCourses = passedCourseMatch ? parseInt(passedCourseMatch[1]) : 0;
                data.groups.push(g);
            }
        });

        if (data.groups.length === 0) {
            this._degradeWarning = '⚠️ 未找到培养方案课组数据。页面可能尚未加载完成或结构已变更。';
        }

        // 通过 zTree API 收集每个未完成课组的缺课明细
        try {
            var treeId = sel.planTreeContainer.replace(/^#/, '');
            var treeObj = (typeof $ !== 'undefined' && $.fn && $.fn.zTree) ? $.fn.zTree.getZTreeObj(treeId) : null;
            if (treeObj) {
                var rootNodes = treeObj.getNodes();
                data.groups.forEach(function(group) {
                    group.missingCourseDetails = [];
                    if (group.completed) return;

                    var matchNode = null;
                    for (var i = 0; i < rootNodes.length; i++) {
                        var nodeText = rootNodes[i].name.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
                        if (nodeText.indexOf(group.name) !== -1) {
                            matchNode = rootNodes[i];
                            break;
                        }
                    }
                    if (!matchNode) return;

                    var allCourses = [];
                    (function collect(nodes) {
                        if (!nodes) return;
                        nodes.forEach(function(n) {
                            if (n.flagType === 'kch') {
                                allCourses.push(n);
                            }
                            if (n.children) collect(n.children);
                        });
                    })(matchNode.children);

                    allCourses.forEach(function(course) {
                        var nm = course.name;
                        var isMissing = nm.indexOf('fa-meh-o') !== -1;
                        var isFailed = nm.indexOf('fa-frown-o') !== -1;
                        if (!isMissing && !isFailed) return;

                        var plain = nm.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
                        group.missingCourseDetails.push({
                            text: plain,
                            status: isFailed ? 'failed' : 'missing',
                        });
                    });

                    group.missingCourseDetails.sort(function(a, b) {
                        return a.status === 'failed' ? -1 : b.status === 'failed' ? 1 : 0;
                    });
                });
            }
        } catch (e) {
            EducationHelper.Logger.debug('zTree API 不可用: ' + e.message);
        }

        return data;
    },

    generateUI: function() {
        var esc = EducationHelper.escapeHtml;
        var data = this.scrapeData();
        this._data = data;

        var degradeHtml = this._degradeWarning ? '<div class="ui-panel" style="max-height:none; background:#FEF3C7; border:1px solid #F59E0B;"><div style="font-size:13px; color:#92400E; line-height:1.6;">' + esc(this._degradeWarning) + '</div></div>' : '';

        var groups = data.groups;
        var completedGroups = groups.filter(function(g) { return g.completed; });
        var incompleteGroups = groups.filter(function(g) { return !g.completed; });
        var totalMinCredit = groups.reduce(function(s, g) { return s + g.minCredit; }, 0);
        var totalPassedCredit = groups.reduce(function(s, g) { return s + g.passedCredit; }, 0);
        var overallPercent = totalMinCredit > 0 ? Math.min(100, (totalPassedCredit / totalMinCredit * 100)).toFixed(1) : '0.0';

        var inPlan = data.summary['方案内修读课程门数'] || '-';
        var outPlan = data.summary['方案外修读课程门数'] || '-';

        var summaryHtml = '<div style="text-align:center; padding:12px 0 8px;">'
            + '<div style="font-size:36px; font-weight:700; color:' + (parseFloat(overallPercent) >= 100 ? '#16A34A' : '#2563EB') + ';">' + overallPercent + '%</div>'
            + '<div style="font-size:13px; color:var(--helper-muted); margin-top:4px;">学分完成度 · 已修 ' + totalPassedCredit + ' / 要求 ' + totalMinCredit + '</div>'
            + '<div style="font-size:12px; color:var(--helper-muted); margin-top:4px;">方案内' + inPlan + '门 · 方案外' + outPlan + '门 · 课组 ' + completedGroups.length + '✅ ' + incompleteGroups.length + '⏳</div>'
            + '</div>';

        summaryHtml += '<div style="background:#E5E7EB; border-radius:6px; height:8px; margin:4px 0 6px; overflow:hidden;">'
            + '<div style="background:' + (parseFloat(overallPercent) >= 100 ? '#16A34A' : '#2563EB') + '; height:100%; width:' + overallPercent + '%; border-radius:6px; transition:width 0.3s;"></div>'
            + '</div>';

        var incompleteHtml = '';
        if (incompleteGroups.length > 0) {
            incompleteGroups.forEach(function(g) {
                var creditPercent = g.minCredit > 0 ? Math.min(100, (g.passedCredit / g.minCredit * 100)).toFixed(0) : '100';
                var remaining = Math.max(0, g.minCredit - g.passedCredit);
                incompleteHtml += '<div style="padding:8px 0; border-bottom:1px solid var(--helper-border);">'
                    + '<div style="display:flex; justify-content:space-between; align-items:center;">'
                    + '<div style="font-size:13px; font-weight:600; flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="' + esc(g.name) + '">' + esc(g.name) + '</div>'
                    + '<div style="font-size:12px; color:#D97706; font-weight:600; white-space:nowrap; margin-left:6px;">' + creditPercent + '%</div>'
                    + '</div>'
                    + '<div style="font-size:11px; color:var(--helper-muted); margin-top:3px;">学分 ' + g.passedCredit + '/' + g.minCredit + '（差' + remaining + '） · 缺修' + g.missingCourses + '门</div>'
                    + '<div style="background:#E5E7EB; border-radius:4px; height:4px; margin-top:4px; overflow:hidden;">'
                    + '<div style="background:#D97706; height:100%; width:' + creditPercent + '%; border-radius:4px;"></div>'
                    + '</div>';

                var details = g.missingCourseDetails || [];
                if (details.length > 0) {
                    var showLimit = 15;
                    var visibleItems = details.slice(0, showLimit);
                    var hiddenCount = details.length - showLimit;
                    incompleteHtml += '<div style="margin-top:6px; padding-left:2px;">';
                    visibleItems.forEach(function(d) {
                        var color = d.status === 'failed' ? '#DC2626' : 'var(--helper-muted)';
                        var icon = d.status === 'failed' ? '❌' : '○';
                        incompleteHtml += '<div style="font-size:11px; color:' + color + '; padding:2px 0; line-height:1.5;">'
                            + icon + ' ' + esc(d.text)
                            + '</div>';
                    });
                    if (hiddenCount > 0) {
                        incompleteHtml += '<div style="font-size:11px; color:var(--helper-muted); padding:2px 0; font-style:italic;">…还有 ' + hiddenCount + ' 门未修读</div>';
                    }
                    incompleteHtml += '</div>';
                }

                incompleteHtml += '</div>';
            });
        } else {
            incompleteHtml = '<div style="text-align:center; padding:12px; color:#16A34A; font-size:14px;">🎉 所有课组已完成！</div>';
        }

        var completedHtml = '';
        completedGroups.forEach(function(g) {
            completedHtml += '<div style="display:flex; justify-content:space-between; padding:5px 0; border-bottom:1px solid var(--helper-border); font-size:12px;">'
                + '<span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="' + esc(g.name) + '">✅ ' + esc(g.name) + '</span>'
                + '<span style="color:#16A34A; white-space:nowrap; margin-left:8px;">' + g.passedCredit + '/' + g.minCredit + '</span>'
                + '</div>';
        });

        return EducationHelper.Status.generatePanel()
            + degradeHtml
            + '<div class="ui-panel" style="max-height:none;">'
            + '<div class="ui-panel-title">📋 培养方案完成度</div>'
            + summaryHtml
            + '</div>'
            + (incompleteGroups.length > 0
                ? '<div class="ui-panel" style="max-height:none;">'
                + '<div class="ui-panel-title" style="color:#D97706;">⏳ 未完成课组（' + incompleteGroups.length + '）</div>'
                + incompleteHtml
                + '</div>'
                : '<div class="ui-panel" style="max-height:none;">' + incompleteHtml + '</div>')
            + '<details class="ui-disclosure">'
            + '<summary>已完成课组（' + completedGroups.length + '）</summary>'
            + '<div class="ui-disclosure-body" style="max-height:250px; overflow-y:auto;">'
            + completedHtml
            + '</div>'
            + '</details>';
    },

    bindEvents: function() {
        // 纯展示模块
    },

    refresh: function() {
        var content = EducationHelper.UI.elements.content;
        if (content) {
            content.innerHTML = this.generateUI();
            content.insertAdjacentHTML('beforeend', EducationHelper.UI.generateSettingsFooter());
            EducationHelper.UI.bindSettingsFooter();
            EducationHelper.UI.syncViewportConstraints();
        }
    },

    init: function() {
        if (!EducationHelper.Config.pageType.isPlanPage) return;
        EducationHelper.Logger.action('初始化培养方案分析模块...');

        var self = this;
        var firstData = this.scrapeData();
        if (firstData.groups.length === 0) {
            EducationHelper.Logger.action('培养方案数据未就绪，延迟重试...');
            EducationHelper.Runtime.setTimeout(function() {
                self.refresh();
                var retryData = self.scrapeData();
                if (retryData.groups.length > 0) {
                    EducationHelper.Logger.success('培养方案数据加载成功，共 ' + retryData.groups.length + ' 个课组');
                }
            }, 1500);
        }

        EducationHelper.Status.setNextAction('培养方案分析就绪');
        EducationHelper.Status.syncFromState();
    },
};
