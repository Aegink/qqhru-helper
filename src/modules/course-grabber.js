import EducationHelper from '../app.js';
import BrowserHelperCore from '../core/browser-helper.js';

EducationHelper.CourseGrabber = {
    // 课程列表操作
    courseList: {
        add: function(courseCode) {
            if (!courseCode) return false;
            
            const courses = courseCode.split('\n').map(code => code.trim());
            courses.forEach(course => {
                if (course && !EducationHelper.Config.state.targetCourses.includes(course)) {
                    EducationHelper.Config.state.targetCourses.push(course);
                }
            });
            
            this.updateUI();
            EducationHelper.Status.syncFromState();
            EducationHelper.Logger.success(`已添加课程: ${courses.join(', ')}`);
            return true;
        },
        
        remove: function(index) {
            if (index >= 0 && index < EducationHelper.Config.state.targetCourses.length) {
                const removedCourse = EducationHelper.Config.state.targetCourses.splice(index, 1)[0];
                this.updateUI();
                EducationHelper.Status.render();
                EducationHelper.Status.syncFromState();
                EducationHelper.Logger.success(`已移除课程: ${removedCourse}`);
                return true;
            }
            return false;
        },
        
        updateUI: function() {
            const courseListDiv = document.getElementById('courseList');
            if (!courseListDiv) return;

            courseListDiv.innerHTML = '';

            if (EducationHelper.Config.state.targetCourses.length === 0) {
                courseListDiv.innerHTML = `
                    <div style="
                        text-align: center;
                        color: #8E8E93;
                        padding: 20px 0;
                        font-size: 15px;
                    ">
                        暂无课程，请先添加课程代码
                    </div>
                `;
            } else {
                EducationHelper.Config.state.targetCourses.forEach((course, index) => {
                    const courseItem = document.createElement('div');
                    courseItem.className = 'course-item';
                    courseItem.style.cssText = `
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 12px 0;
                        border-bottom: 1px solid #E5E5EA;
                        font-size: 15px;
                        font-weight: 500;
                    `;

                    courseItem.innerHTML = `
                        <span style="
                            color: #172334;
                            font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
                            background: #F8FAFC;
                            padding: 4px 8px;
                            border-radius: 6px;
                            font-size: 13px;
                            border: 1px solid #DBE3EC;
                        ">${course}</span>
                        <button class="delete-btn" data-index="${index}" style="
                            background: #FFF1F2;
                            color: #DC2626;
                            border: 1px solid #FECDD3;
                            border-radius: 8px;
                            cursor: pointer;
                            padding: 5px 10px;
                            font-size: 13px;
                            font-weight: 600;
                            transition: all 0.2s ease;
                        ">删除</button>
                    `;

                    if (index === EducationHelper.Config.state.targetCourses.length - 1) {
                        courseItem.style.borderBottom = 'none';
                    }

                    courseListDiv.appendChild(courseItem);
                });

                courseListDiv.querySelectorAll('.delete-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const idx = parseInt(e.target.getAttribute('data-index'));
                        this.remove(idx);
                    });

                    btn.addEventListener('mouseenter', function() {
                        this.style.background = '#FFE4E6';
                    });

                    btn.addEventListener('mouseleave', function() {
                        this.style.background = '#FFF1F2';
                    });
                });
            }
        }
    },
    
    // 匹配成功课程操作
    matchedCourses: {
        add: function(courseCode) {
            if (courseCode && !EducationHelper.Config.state.matchedCourses.includes(courseCode)) {
                EducationHelper.Config.state.matchedCourses.push(courseCode);
                this.updateUI();
                EducationHelper.Logger.success(`已添加匹配成功课程: ${courseCode}`);
                return true;
            }
            return false;
        },
        
        updateUI: function() {
            const matchedCoursesDiv = document.getElementById('matchedCourses');
            if (!matchedCoursesDiv) return;

            matchedCoursesDiv.innerHTML = '';

            if (EducationHelper.Config.state.matchedCourses.length === 0) {
                matchedCoursesDiv.innerHTML = `
                    <div style="
                        text-align: center;
                        color: #8E8E93;
                        padding: 20px 0;
                        font-size: 15px;
                    ">
                        暂无匹配成功的课程
                    </div>
                `;
            } else {
                EducationHelper.Config.state.matchedCourses.forEach((course, index) => {
                    const courseItem = document.createElement('div');
                    courseItem.className = 'course-item';
                    courseItem.style.cssText = `
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 12px 0;
                        border-bottom: 1px solid #E5E5EA;
                        font-size: 15px;
                        font-weight: 500;
                    `;

                    courseItem.innerHTML = `
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="
                                color: #166534;
                                background: #F0FDF4;
                                border: 1px solid #BBF7D0;
                                border-radius: 999px;
                                padding: 2px 8px;
                                font-size: 12px;
                                font-weight: 600;
                            ">已匹配</span>
                            <span style="
                                color: #172334;
                                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
                                background: #F8FAFC;
                                padding: 4px 8px;
                                border-radius: 6px;
                                font-size: 13px;
                                border: 1px solid #DBE3EC;
                            ">${course}</span>
                        </div>
                    `;

                    if (index === EducationHelper.Config.state.matchedCourses.length - 1) {
                        courseItem.style.borderBottom = 'none';
                    }

                    matchedCoursesDiv.appendChild(courseItem);
                });
            }
        }
    },
    
    // 抢课过程控制
    control: {
        getCourseRows: function(iframeDoc) {
            return Array.from(iframeDoc.querySelectorAll(BrowserHelperCore.selectors.courseRows))
                .map(row => {
                    const checkbox = row.querySelector(BrowserHelperCore.selectors.courseCheckbox);
                    if (!checkbox) {
                        return null;
                    }

                    const text = EducationHelper.Utils.getElementText(row);
                    const numberTokens = text.match(/\d+/g) || [];
                    return {
                        row,
                        checkbox,
                        text,
                        numberTokens,
                    };
                })
                .filter(Boolean);
        },

        matchCourseRow: function(courseRow, targetCourse) {
            return BrowserHelperCore.matchCourseTarget(
                targetCourse,
                courseRow.text,
                courseRow.numberTokens
            );
        },

        start: function() {
            if (EducationHelper.Config.state.targetCourses.length === 0) {
                EducationHelper.UI.showMessage('请先添加课程', 'error');
                return false;
            }

            if (EducationHelper.Config.state.timer) {
                EducationHelper.Logger.warn('抢课脚本已经在运行中');
                return true;
            }
             
            document.getElementById('startScript').disabled = true;
            document.getElementById('stopScript').disabled = false;
            EducationHelper.Status.setNextAction('扫描课程列表并匹配目标课程');

            if (EducationHelper.Config.state.dryRunMode) {
                EducationHelper.Logger.action('演练模式下执行一次识别，不会进行实际勾选或提交');
                this.checkAndSelectCourses();
                document.getElementById('startScript').disabled = false;
                document.getElementById('stopScript').disabled = true;
                return true;
            }

            EducationHelper.Config.state.timer = EducationHelper.Runtime.setInterval(
                this.checkAndSelectCourses.bind(this),
                1000
            );
            EducationHelper.Logger.action('抢课脚本已启动');
            this.checkAndSelectCourses();
            return true;
        },
        
        stop: function() {
            if (EducationHelper.Config.state.timer) {
                EducationHelper.Runtime.clearInterval(EducationHelper.Config.state.timer);
                EducationHelper.Config.state.timer = null;
                
                document.getElementById('startScript').disabled = false;
                document.getElementById('stopScript').disabled = true;
                EducationHelper.Status.setNextAction('等待用户重新开始');
                
                EducationHelper.Logger.action('抢课脚本已停止');
                return true;
            }
            return false;
        },
        
        checkAndSelectCourses: function() {
            EducationHelper.Logger.action('开始检查课程...');
            
            const iframeDoc = document.querySelector('#ifra')?.contentDocument;
            if (!iframeDoc) {
                EducationHelper.Logger.error('无法获取 iframe 文档');
                return;
            }
            
            if (EducationHelper.Config.state.targetCourses.length === 0) {
                EducationHelper.Logger.action('所有课程已处理，尝试提交...');
                this.clickSubmitButton();
                this.stop();
                return;
            }
            
            const courseRows = this.getCourseRows(iframeDoc);
            EducationHelper.Logger.debug(`本轮共找到 ${courseRows.length} 条可选课程记录`);
            EducationHelper.Status.setRecognized(`识别到 ${courseRows.length} 条课程记录`);

            const matchedCourses = [];
            const unmatchedCourses = [];
            const matchedTargets = [];

            EducationHelper.Config.state.targetCourses.forEach(targetCourse => {
                const matchedRow = courseRows.find(courseRow => this.matchCourseRow(courseRow, targetCourse));

                if (!matchedRow) {
                    unmatchedCourses.push(targetCourse);
                    return;
                }

                matchedTargets.push(matchedRow.checkbox);

                if (EducationHelper.Config.state.dryRunMode) {
                    matchedCourses.push(targetCourse);
                    return;
                }

                if (!matchedRow.checkbox.checked) {
                    EducationHelper.Utils.clickElement(matchedRow.checkbox);
                    EducationHelper.Logger.success(`已勾选课程: ${targetCourse}`);
                }

                matchedCourses.push(targetCourse);
                EducationHelper.CourseGrabber.matchedCourses.add(targetCourse);
            });

            if (EducationHelper.Config.state.dryRunMode) {
                if (matchedTargets.length > 0) {
                    EducationHelper.Utils.handleDryRun(
                        matchedTargets,
                        `已识别 ${matchedTargets.length} 个可勾选课程，演练模式下不会真正勾选`
                    );
                    EducationHelper.Status.setRecognized(`演练命中 ${matchedCourses.length} / 目标 ${EducationHelper.Config.state.targetCourses.length}`);
                } else {
                    EducationHelper.Status.setRecognized(`演练未命中，目标 ${EducationHelper.Config.state.targetCourses.length}`);
                }
                return;
            }

            EducationHelper.Config.state.targetCourses = unmatchedCourses;
            EducationHelper.CourseGrabber.courseList.updateUI();
            EducationHelper.Status.syncFromState();

            matchedCourses.forEach(course => {
                EducationHelper.Logger.action(`本轮已处理课程: ${course}`);
            });

            if (matchedCourses.length === 0) {
                EducationHelper.Logger.warn(`本轮未匹配到目标课程: ${EducationHelper.Config.state.targetCourses.join(', ')}`);
            }

            if (EducationHelper.Config.state.targetCourses.length === 0 && matchedCourses.length > 0) {
                EducationHelper.Logger.action('目标课程已全部处理，尝试提交...');
                this.clickSubmitButton();
                this.stop();
            }
        },
        
        clickSubmitButton: function() {
            const button = document.querySelector('#submitButton');
            if (button) {
                EducationHelper.Logger.action('找到提交按钮，正在尝试提交...');
                if (EducationHelper.Utils.handleDryRun(button, '已识别提交按钮，演练模式下不会真正提交选课')) {
                    return true;
                }
                EducationHelper.Utils.clickElement(button);
                EducationHelper.Logger.success('已提交选课请求');
                return true;
            } else {
                EducationHelper.Logger.warn('未找到提交按钮，请检查页面结构');
                return false;
            }
        }
    },

    // 选课监控模块
    monitor: {
        roundCount: 0,

        start: function() {
            if (EducationHelper.Config.state.courseMonitorTimer) {
                EducationHelper.Logger.warn('监控已在运行中');
                return;
            }

            if (EducationHelper.Config.state.targetCourses.length === 0) {
                EducationHelper.UI.showMessage('请先添加要监控的课程代码', 'error', 2000);
                return;
            }

            const interval = Math.max(3, EducationHelper.Config.state.courseMonitorInterval) * 1000;
            this.roundCount = 0;
            EducationHelper.Config.state.courseMonitorEnabled = true;

            EducationHelper.Logger.action(`选课监控已启动，每 ${interval / 1000} 秒刷新一次`);
            this.updateStatusUI(true);

            this.checkOnce();

            EducationHelper.Config.state.courseMonitorTimer = EducationHelper.Runtime.setInterval(
                () => this.checkOnce(),
                interval
            );
        },

        stop: function() {
            EducationHelper.Runtime.clearInterval(EducationHelper.Config.state.courseMonitorTimer);
            EducationHelper.Config.state.courseMonitorTimer = null;
            EducationHelper.Config.state.courseMonitorEnabled = false;
            EducationHelper.Logger.action('选课监控已停止');
            this.updateStatusUI(false);
        },

        checkOnce: function() {
            this.roundCount++;
            const iframeDoc = document.querySelector('#ifra')?.contentDocument;
            if (!iframeDoc) {
                const iframe = document.querySelector('#ifra');
                if (iframe) {
                    EducationHelper.Logger.debug(`监控第 ${this.roundCount} 轮：刷新 iframe`);
                    try {
                        iframe.contentWindow.location.reload();
                    } catch (e) {
                        iframe.src = iframe.src;
                    }
                }
                this.updateMonitorStatusText(`第 ${this.roundCount} 轮 · 等待 iframe 加载...`);
                return;
            }

            const courseRows = EducationHelper.CourseGrabber.control.getCourseRows(iframeDoc);
            const targets = EducationHelper.Config.state.targetCourses;
            let foundAvailable = [];

            targets.forEach(target => {
                const matched = courseRows.find(row =>
                    EducationHelper.CourseGrabber.control.matchCourseRow(row, target)
                );
                if (matched) {
                    foundAvailable.push({ target, row: matched });
                }
            });

            if (foundAvailable.length > 0) {
                const names = foundAvailable.map(f => f.target).join('、');
                EducationHelper.Logger.success(`监控发现可选课程: ${names}`);
                EducationHelper.Notification.courseGrabbed(names);
                EducationHelper.UI.showMessage(`发现可选课程：${names}`, 'success', 5000);

                if (!EducationHelper.Config.state.dryRunMode) {
                    foundAvailable.forEach(({ row }) => {
                        if (!row.checkbox.checked) {
                            EducationHelper.Utils.clickElement(row.checkbox);
                        }
                    });
                    EducationHelper.Logger.action('已自动勾选发现的可选课程');
                }

                this.stop();
                return;
            }

            this.updateMonitorStatusText(`第 ${this.roundCount} 轮 · 未发现余量 · 继续监控中...`);
            EducationHelper.Logger.debug(`监控第 ${this.roundCount} 轮：未发现目标课程余量`);

            try {
                const iframe = document.querySelector('#ifra');
                if (iframe) {
                    iframe.contentWindow.location.reload();
                }
            } catch (e) {
                EducationHelper.Logger.debug('刷新 iframe 失败', e);
            }
        },

        updateStatusUI: function(running) {
            const startBtn = document.getElementById('startMonitor');
            const stopBtn = document.getElementById('stopMonitor');
            const statusDiv = document.getElementById('monitorStatus');
            if (startBtn) startBtn.disabled = running;
            if (stopBtn) stopBtn.disabled = !running;
            if (statusDiv) statusDiv.style.display = running ? 'block' : 'none';
        },

        updateMonitorStatusText: function(text) {
            const statusDiv = document.getElementById('monitorStatus');
            if (statusDiv) statusDiv.textContent = text;
        },
    },
    
    // UI内容生成
    generateUI: function() {
        return `
            ${EducationHelper.Status.generatePanel()}
            <div class="ui-checkbox-container compact" style="margin-bottom: 10px;">
                <input type="checkbox" id="courseDryRunMode" class="ui-checkbox" ${EducationHelper.Config.state.dryRunMode ? 'checked' : ''}>
                <label for="courseDryRunMode" class="ui-label" style="display: inline; margin: 0; font-size: 14px;">
                    演练模式（只识别，不提交）
                </label>
            </div>

            <details class="ui-disclosure">
                <summary>操作提示</summary>
                <div class="ui-disclosure-body">
                    演练模式只会高亮识别结果。关闭后才会真正勾选并提交课程。
                </div>
            </details>

            <div class="ui-panel">
                <label class="ui-label">课程代码</label>
                <textarea id="courseCode" class="ui-input" style="
                    height: 80px;
                    resize: vertical;
                    font-family: -apple-system, BlinkMacSystemFont, 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
                " placeholder="请输入课程代码，每行一个&#10;例如：&#10;123456&#10;789012"></textarea>

                <button class="ui-button" id="addCourses">
                    添加课程
                </button>
            </div>

            <div style="display: flex; gap: 8px; margin-bottom: 10px;">
                <button class="ui-button" id="startScript" style="flex: 1;">
                    开始抢课
                </button>
                <button class="ui-button" id="stopScript" disabled style="
                    flex: 1;
                    background: #E5E5EA;
                    color: #8E8E93;
                    box-shadow: none;
                ">
                    停止
                </button>
            </div>

            <details class="ui-disclosure">
                <summary>选课监控（自动刷新）</summary>
                <div class="ui-disclosure-body" style="padding-bottom: 0;">
                    <div style="font-size: 12px; color: var(--helper-muted); margin-bottom: 8px; line-height: 1.5;">
                        开启后定时刷新选课列表，发现目标课程有余量时自动勾选并通知。
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
                        <label class="ui-label" style="margin: 0; white-space: nowrap; font-size: 13px;">刷新间隔</label>
                        <input type="number" id="monitorInterval" class="ui-input" style="
                            width: 70px; padding: 6px 8px; margin: 0; font-size: 13px; text-align: center;
                        " value="${EducationHelper.Config.state.courseMonitorInterval}" min="3" max="60">
                        <span style="font-size: 13px; color: var(--helper-muted);">秒</span>
                    </div>
                    <div style="display: flex; gap: 8px; margin-bottom: 8px;">
                        <button id="startMonitor" class="ui-button" style="flex: 1; padding: 8px 10px; font-size: 13px; margin: 0;">开始监控</button>
                        <button id="stopMonitor" class="ui-button" style="
                            flex: 1; padding: 8px 10px; font-size: 13px; margin: 0;
                            background: var(--helper-surface); color: var(--helper-text); border: 1px solid var(--helper-border);
                        " disabled>停止监控</button>
                    </div>
                    <div id="monitorStatus" style="
                        font-size: 12px; color: var(--helper-muted); padding: 4px 0 6px; text-align: center; display: none;
                    ">监控中...</div>
                </div>
            </details>

            <div class="ui-panel">
                <div class="ui-panel-title">待抢课程</div>
                <div id="courseList">
                    <div style="
                        text-align: center;
                        color: #8E8E93;
                        padding: 16px 0;
                        font-size: 14px;
                    ">
                        暂无课程，请先添加课程代码
                    </div>
                </div>
            </div>

            <div class="ui-panel">
                <div class="ui-panel-title">已匹配课程</div>
                <div id="matchedCourses">
                    <div style="
                        text-align: center;
                        color: #8E8E93;
                        padding: 16px 0;
                        font-size: 14px;
                    ">
                        暂无匹配成功的课程
                    </div>
                </div>
            </div>
        `;
    },

    bindEvents: function() {
        document.getElementById('courseDryRunMode').addEventListener('change', function() {
            EducationHelper.Config.state.dryRunMode = this.checked;
            EducationHelper.Config.saveSettings();
            EducationHelper.Status.syncFromState();
            EducationHelper.Logger.action(`抢课演练模式: ${this.checked ? '已启用' : '已关闭'}`);
        });

        document.getElementById('addCourses').addEventListener('click', () => {
            const courseCodesInput = document.getElementById('courseCode').value.trim();
            if (this.courseList.add(courseCodesInput)) {
                document.getElementById('courseCode').value = '';
            }
        });
        
        document.getElementById('startScript').addEventListener('click', () => {
            this.control.start();
        });
        
        document.getElementById('stopScript').addEventListener('click', () => {
            this.control.stop();
        });

        document.getElementById('monitorInterval').addEventListener('change', function() {
            const val = Math.max(3, Math.min(60, parseInt(this.value) || 5));
            this.value = val;
            EducationHelper.Config.state.courseMonitorInterval = val;
            EducationHelper.Logger.action(`监控刷新间隔已设为 ${val} 秒`);
        });

        document.getElementById('startMonitor').addEventListener('click', () => {
            this.monitor.start();
        });
        document.getElementById('stopMonitor').addEventListener('click', () => {
            this.monitor.stop();
        });
    },
    
    init: function() {
        if (!EducationHelper.Config.pageType.isCoursePage) return;
        
        EducationHelper.Logger.action('初始化抢课模块...');
        EducationHelper.Status.setNextAction('等待添加课程代码或开始识别');
        EducationHelper.Status.syncFromState();
        return this;
    }
};
