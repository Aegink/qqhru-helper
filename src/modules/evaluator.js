import EducationHelper from '../app.js';
import BrowserHelperCore from '../core/browser-helper.js';

EducationHelper.Evaluator = {
    // 选项选择功能
    optionSelector: {
        getOptionCandidates: function() {
            return Array.from(document.querySelectorAll(BrowserHelperCore.selectors.evaluationChoices))
                .map(element => {
                    const parentText = EducationHelper.Utils.getElementText(
                        element.closest('label, td, tr, li, div')
                    );
                    const siblingText = EducationHelper.Utils.normalizeText(
                        [
                            element.nextElementSibling?.textContent || '',
                            element.parentElement?.textContent || '',
                        ].join(' ')
                    );
                    const text = EducationHelper.Utils.normalizeText(`${parentText} ${siblingText}`);

                    return {
                        element,
                        text,
                    };
                });
        },

        selectByLetter: function(letter) {
            EducationHelper.Logger.action(`正在选择${letter}选项...`);
            EducationHelper.Config.state.selectedOption = letter;

            try {
                const normalizedLetter = letter.toUpperCase();
                const candidates = this.getOptionCandidates();
                const matchedCandidates = candidates.filter(candidate =>
                    candidate.text.includes(`(${normalizedLetter})`) ||
                    candidate.text.includes(`${normalizedLetter} `)
                );
                let selectedCount = 0;

                if (matchedCandidates.length > 0 && EducationHelper.Utils.handleDryRun(
                    matchedCandidates.map(candidate => candidate.element),
                    `已识别 ${matchedCandidates.length} 个 ${letter} 选项，演练模式下不会真正勾选`
                )) {
                    EducationHelper.Status.setRecognized(`可选 ${letter} 项 ${matchedCandidates.length} 个`);
                    return true;
                }

                matchedCandidates.forEach(candidate => {
                    if (EducationHelper.Utils.clickElement(candidate.element)) {
                        selectedCount++;
                    }
                });

                if (selectedCount === 0 && typeof $ === 'function') {
                    $('.ace').each(function() {
                        const self = $(this);
                        const text = self.next().next().html();
                        if (text && text.indexOf(`(${normalizedLetter})`) !== -1) {
                            self.click();
                            selectedCount += 1;
                        }
                    });
                }

                if (selectedCount > 0) {
                    EducationHelper.Status.setRecognized(`已选择 ${selectedCount} 个${letter}选项`);
                    EducationHelper.Logger.success(`已选择 ${selectedCount} 个${letter}选项`);
                    return true;
                }

                EducationHelper.Logger.warn(`未找到可用的${letter}选项`);
                EducationHelper.Status.setRecognized(`未找到 ${letter} 选项`);
                return false;
            } catch (error) {
                EducationHelper.Logger.error(`选择${letter}选项时出错`, error);
                return false;
            }
        }
    },
    
    // 评价内容填写
    contentFiller: {
        getComment: function() {
            if (EducationHelper.Config.content.useRandomTemplate) {
                const templates = EducationHelper.Config.content.evaluationTemplates;
                if (templates && templates.length > 0) {
                    const picked = templates[Math.floor(Math.random() * templates.length)];
                    EducationHelper.Logger.debug(`随机选取评语模板: ${picked.substring(0, 20)}...`);
                    return picked;
                }
            }
            return EducationHelper.Config.content.evaluationComment;
        },

        fillContent: function(content) {
            content = content || this.getComment();
            EducationHelper.Logger.action('正在填写评价内容...');
            
            try {
                let filled = false;
                
                // 1. 通过name属性查找
                const mainTextarea = document.querySelector('textarea[name="zgpj"]');
                if (mainTextarea) {
                    if (EducationHelper.Utils.handleDryRun(mainTextarea, '已识别主观评价文本框，演练模式下不会真正填写')) {
                        EducationHelper.Status.setRecognized('已识别主观评价文本框');
                        return true;
                    }
                    mainTextarea.value = content;
                    const event = new Event('input', { bubbles: true });
                    mainTextarea.dispatchEvent(event);
                    EducationHelper.Status.setRecognized('已填写主观评价文本框');
                    EducationHelper.Logger.success("已通过name='zgpj'找到并填写主观评价文本框");
                    filled = true;
                } 
                
                // 2. 查找可见的文本区域
                if (!filled) {
                    const textareas = Array.from(document.querySelectorAll('textarea.form-control, textarea'))
                        .filter(textarea => EducationHelper.Utils.isElementVisible(textarea));
                    if (textareas.length > 0) {
                        if (EducationHelper.Utils.handleDryRun(textareas, `已识别 ${textareas.length} 个文本框，演练模式下不会真正填写`)) {
                            EducationHelper.Status.setRecognized(`文本框 ${textareas.length} 个`);
                            return true;
                        }
                        for (const textarea of textareas) {
                            textarea.value = content;
                            const event = new Event('input', { bubbles: true });
                            textarea.dispatchEvent(event);
                        }
                        EducationHelper.Status.setRecognized(`已填写 ${textareas.length} 个文本框`);
                        EducationHelper.Logger.success("已填写所有文本框");
                        filled = true;
                    }
                }

                // 3. 兼容旧页面结构的 jQuery 兜底
                if (!filled && typeof $ === 'function') {
                    const jqTextarea = $(EducationHelper.Config.selectors.evalJqTextarea);
                    if (jqTextarea.length > 0) {
                        jqTextarea.val(content);
                        EducationHelper.Status.setRecognized('已填写主观评价文本框');
                        EducationHelper.Logger.success("已使用jQuery选择器填写评价内容");
                        filled = true;
                    }
                }
                
                // 4. 最后尝试任何文本区域
                if (!filled) {
                    const allTextareas = document.querySelectorAll('textarea');
                    if (allTextareas.length > 0) {
                        for (const textarea of allTextareas) {
                            textarea.value = content;
                            const event = new Event('input', { bubbles: true });
                            textarea.dispatchEvent(event);
                        }
                        EducationHelper.Status.setRecognized(`已填写 ${allTextareas.length} 个文本框`);
                        EducationHelper.Logger.success("已填写所有找到的文本区域");
                        filled = true;
                    }
                }
                
                return filled;
            } catch (error) {
                EducationHelper.Logger.error("填写评价内容时出错", error);
                return false;
            }
        }
    },
    
    // 评价提交处理
    submitter: {
        countdown: {
            timer: null,
            seconds: 0,
            
            start: function(duration, onComplete) {
                this.stop();
                this.seconds = duration || EducationHelper.Config.timers.autoSubmitDelay / 1000;
                this.ensureDisplayExists();
                this.updateDisplay();
                 
                this.timer = EducationHelper.Runtime.setInterval(() => {
                    this.seconds--;
                    this.updateDisplay();
                     
                    if (this.seconds <= 0) {
                        this.stop();
                        if (typeof onComplete === 'function') {
                            onComplete();
                        }
                    }
                }, 1000);
                
                return this;
            },
            
            stop: function() {
                if (this.timer) {
                    EducationHelper.Runtime.clearInterval(this.timer);
                    this.timer = null;
                }
                return this;
            },
            
            ensureDisplayExists: function() {
                let timerDisplay = document.getElementById('timerDisplay');
                
                if (!timerDisplay) {
                    EducationHelper.Logger.action('创建倒计时显示元素');
                    timerDisplay = document.createElement('div');
                    timerDisplay.id = 'timerDisplay';
                    timerDisplay.className = 'timer-display';
                    
                    const uiContent = document.getElementById('uiContent');
                    if (uiContent) {
                        const buttons = uiContent.querySelector('div[style*="display: flex"]');
                        if (buttons) {
                            uiContent.insertBefore(timerDisplay, buttons);
                        } else {
                            uiContent.appendChild(timerDisplay);
                        }
                    } else {
                        document.body.appendChild(timerDisplay);
                    }
                }
                
                timerDisplay.style.display = 'block';
                timerDisplay.style.backgroundColor = '#e3f2fd';
                timerDisplay.style.border = '1px solid #1976d2';
                timerDisplay.style.padding = '10px';
                timerDisplay.style.borderRadius = '4px';
                timerDisplay.style.marginBottom = '10px';
                timerDisplay.style.fontWeight = 'bold';
                timerDisplay.style.fontSize = '16px';
                timerDisplay.style.textAlign = 'center';
                timerDisplay.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
                
                if (!timerDisplay.innerHTML || !timerDisplay.innerHTML.includes('timerValue')) {
                    timerDisplay.innerHTML = '等待提交: <span id="timerValue">120</span> 秒';
                }
                
                if (EducationHelper.Config.state.autoMode) {
                    timerDisplay.style.backgroundColor = '#e8f5e9';
                    timerDisplay.style.border = '1px solid #4caf50';
                    timerDisplay.innerHTML = '<span style="color:#2e7d32; font-size:18px;">自动提交倒计时: <span id="timerValue">120</span> 秒</span>';
                }
                
                return timerDisplay;
            },
            
            updateDisplay: function() {
                const timerElement = document.getElementById('timerValue');
                if (timerElement) {
                    timerElement.textContent = this.seconds;
                }
                return this;
            }
        },

        findSubmitButton: function() {
            const candidates = Array.from(document.querySelectorAll(BrowserHelperCore.selectors.submitAction))
                .filter(element => EducationHelper.Utils.isElementVisible(element))
                .map(element => {
                    const text = EducationHelper.Utils.getElementText(element);
                    const rect = element.getBoundingClientRect();
                    return {
                        element,
                        score: BrowserHelperCore.scoreSubmitCandidate({
                            text,
                            type: element.type,
                            className: element.className,
                            rectTop: rect.top,
                            viewportHeight: window.innerHeight,
                        })
                    };
                })
                .filter(item => item.score > 0)
                .sort((a, b) => b.score - a.score);

            return candidates[0]?.element || null;
        },

        findConfirmButton: function() {
            const exactMatch = EducationHelper.Utils.findClickableByText(
                ['确定', '确认', '是'],
                BrowserHelperCore.selectors.confirmAction
            );
            return exactMatch;
        },
         
        findAndClickSubmitButton: async function(showMessage = true) {
            EducationHelper.Logger.action('查找提交按钮...');
             
            let statusMsg = null;
            if (showMessage) {
                statusMsg = EducationHelper.UI.showMessage('<div>正在提交评价...</div>', 'info', 0);
            }
            const submitButton = await EducationHelper.Utils.waitFor(
                () => this.findSubmitButton() || document.querySelector('#submit, #btnSubmit, .submit-btn, [name="submit"]'),
                { timeout: 4000, message: '未找到提交按钮' }
            ).catch(() => null);

            if (submitButton) {
                if (statusMsg) {
                    statusMsg.innerHTML = '<div>找到提交按钮，正在点击...</div>';
                }

                if (EducationHelper.Utils.handleDryRun(submitButton, '已识别提交按钮，演练模式下不会真正提交评价')) {
                    if (statusMsg && document.contains(statusMsg)) {
                        statusMsg.remove();
                    }
                    return true;
                }

                EducationHelper.Logger.action("找到提交按钮，点击提交");
                EducationHelper.Utils.clickElement(submitButton);
                await this.handleConfirmDialog(statusMsg);
                return true;
            }

            EducationHelper.Logger.warn("未找到提交按钮");
            if (statusMsg) {
                statusMsg.innerHTML = '<div style="color:#ff9800">未找到提交按钮，尝试直接提交表单...</div>';
            }

            const mainForm = document.querySelector('form');
            if (mainForm) {
                EducationHelper.Logger.action("尝试直接提交表单");

                try {
                    mainForm.submit();
                    EducationHelper.Logger.success("已调用表单的submit()方法");

                    if (statusMsg) {
                        statusMsg.innerHTML = '<div style="color:#4caf50">已尝试提交表单，请检查是否成功</div>';
                        EducationHelper.Runtime.setTimeout(() => {
                            if (statusMsg && document.contains(statusMsg)) {
                                statusMsg.remove();
                            }
                        }, 2000);
                    }

                    return true;
                } catch (error) {
                    EducationHelper.Logger.error("尝试提交表单失败", error);
                }
            }

            if (statusMsg) {
                statusMsg.innerHTML = '<div style="color:red">自动提交失败，请手动点击页面中的"提交"按钮</div>';
                EducationHelper.Runtime.setTimeout(() => {
                    if (statusMsg && document.contains(statusMsg)) {
                        statusMsg.remove();
                    }
                }, 5000);
            }

            return false;
        },
         
        handleConfirmDialog: async function(statusMsg) {
            EducationHelper.Logger.action("等待确认对话框...");

            const confirmButton = await EducationHelper.Utils.waitFor(
                () => this.findConfirmButton(),
                { timeout: 3000, message: '未出现确认按钮' }
            ).catch(() => null);

            if (!confirmButton) {
                EducationHelper.Logger.action("未找到确认按钮，可能评价已直接提交或需要手动确认");

                if (statusMsg) {
                    statusMsg.innerHTML = '<div style="color:#ff9800">可能需要手动确认提交，请检查是否有弹出确认窗口</div>';
                    EducationHelper.Runtime.setTimeout(() => {
                        if (statusMsg && document.contains(statusMsg)) {
                            statusMsg.remove();
                        }
                    }, 5000);
                }

                return false;
            }

            EducationHelper.Logger.action("找到确认按钮，确认提交");

            if (statusMsg) {
                statusMsg.innerHTML = '<div>找到确认按钮，正在确认提交...</div>';
            }

            EducationHelper.Utils.clickElement(confirmButton);

            if (statusMsg) {
                statusMsg.innerHTML = '<div style="color:#4caf50">评价提交成功！</div>';
                EducationHelper.Runtime.setTimeout(() => {
                    if (statusMsg && document.contains(statusMsg)) {
                        statusMsg.remove();
                    }
                }, 2000);
            }

            EducationHelper.Logger.success("已完成评价提交");
            EducationHelper.UI.showMessage(`
                <div style="font-weight: 700; margin-bottom: 6px; font-size: 16px;">评价提交成功</div>
                <div>可以继续处理下一个评估项。</div>
            `, 'success', 2000);

            if (EducationHelper.Config.state.autoMode) {
                EducationHelper.Runtime.setTimeout(() => {
                    const fallbackCandidates = Array.from(document.querySelectorAll(BrowserHelperCore.selectors.backAction))
                        .filter(element => EducationHelper.Utils.isElementVisible(element))
                        .map(element => ({
                            element,
                            text: EducationHelper.Utils.getElementText(element),
                            href: element.getAttribute('href') || '',
                        }));
                    const bestBackCandidate = BrowserHelperCore.pickBestBackCandidate(fallbackCandidates);
                    const backBtn = EducationHelper.Utils.findClickableByText(['返回', '列表', '评估列表']) ||
                        bestBackCandidate?.element;

                    if (backBtn) {
                        EducationHelper.Logger.action("找到返回按钮，自动返回列表页");
                        EducationHelper.Utils.clickElement(backBtn);
                    } else {
                        EducationHelper.Logger.warn('未找到返回列表入口，尝试 history.back()');
                        window.history.back();
                    }
                }, 1500);
            }

            return true;
        }
    },
    
    // 流程控制
    process: {
        start: async function() {
            EducationHelper.Logger.action('开始评价流程...');
            EducationHelper.Status.setNextAction('识别题项、填写评价内容');

            await EducationHelper.Utils.waitFor(
                () => document.querySelector(BrowserHelperCore.selectors.evaluationInputs),
                { timeout: 10000, message: '评价页面元素未加载完成' }
            ).catch(error => {
                EducationHelper.Logger.warn(error.message);
                return null;
            });
             
            EducationHelper.UI.showMessage(
                '<div>正在进行评价操作...</div>',
                'info',
                2000
            );
             
            EducationHelper.Evaluator.optionSelector.selectByLetter(
                EducationHelper.Config.state.selectedOption
            );

            if (EducationHelper.Config.state.dryRunMode) {
                EducationHelper.Evaluator.contentFiller.fillContent(
                    document.getElementById('evaluationContent')?.value ||
                    EducationHelper.Config.content.evaluationComment
                );
                EducationHelper.Status.setNextAction('关闭演练模式后可执行真实评价流程');
                return;
            }
             
            EducationHelper.Runtime.setTimeout(() => {
                EducationHelper.Evaluator.contentFiller.fillContent(
                    document.getElementById('evaluationContent')?.value || 
                    EducationHelper.Config.content.evaluationComment
                );
                
                const startButton = document.getElementById('startEvaluation');
                if (startButton) {
                    startButton.disabled = true;
                    startButton.style.opacity = '0.6';
                    startButton.textContent = '评价已开始';
                }
                
                if (EducationHelper.Config.state.autoSubmitEnabled) {
                    EducationHelper.Logger.action('已启用自动提交，开始倒计时...');
                    EducationHelper.Status.setNextAction('等待 120 秒后自动提交');
                     
                    EducationHelper.Evaluator.submitter.countdown.start(
                        EducationHelper.Config.timers.autoSubmitDelay / 1000,
                        () => {
                            if (EducationHelper.Config.state.autoSubmitEnabled) {
                                EducationHelper.Logger.action('倒计时结束，自动提交评价');
                                EducationHelper.UI.showMessage(
                                    `<div style="font-size: 16px; margin-bottom: 6px; font-weight: 700;">倒计时结束</div>
                                     <div>正在自动提交评价...</div>`,
                                    'info',
                                    2000
                                );
                                 
                                EducationHelper.Runtime.setTimeout(() => {
                                    EducationHelper.Evaluator.process.submit();
                                }, 2000);
                            }
                        }
                    );
                }
            }, 500);
        },
         
        submit: async function() {
            EducationHelper.Logger.action('提交评价...');
            EducationHelper.Status.setNextAction('识别提交按钮并尝试提交');
             
            const contentElement = document.getElementById('evaluationContent');
            if (contentElement) {
                EducationHelper.Config.content.evaluationComment = contentElement.value;
                EducationHelper.Config.saveSettings();
            }
            
            EducationHelper.Evaluator.contentFiller.fillContent();
            await EducationHelper.Evaluator.submitter.findAndClickSubmitButton();
        }
    },
    
    generateUI: function() {
        return `
            ${EducationHelper.Status.generatePanel()}
            <div class="ui-checkbox-container compact" style="margin-bottom: 10px;">
                <input type="checkbox" id="evaluationDryRunMode" class="ui-checkbox" ${EducationHelper.Config.state.dryRunMode ? 'checked' : ''}>
                <label for="evaluationDryRunMode" class="ui-label" style="display: inline; margin: 0; font-size: 14px;">
                    演练模式（只识别，不提交）
                </label>
            </div>

            <details class="ui-disclosure">
                <summary>等待说明</summary>
                <div class="ui-disclosure-body">
                    教务系统要求等待 120 秒，脚本不会跳过，只会自动填写并到点提交。
                </div>
            </details>

            <div class="ui-panel" style="max-height: none; margin-bottom: 10px;">
                <div class="ui-panel-title">选项</div>
                <div class="option-container">
                    <div class="option-row">
                        <label class="radio-label">
                            <input type="radio" name="evaluationOption" value="A" ${EducationHelper.Config.state.selectedOption === 'A' ? 'checked' : ''}>
                            <span>A 选项（优秀）</span>
                        </label>
                    </div>
                    <div class="option-row">
                        <label class="radio-label">
                            <input type="radio" name="evaluationOption" value="B" ${EducationHelper.Config.state.selectedOption === 'B' ? 'checked' : ''}>
                            <span>B 选项（良好）</span>
                        </label>
                    </div>
                    <div class="option-row">
                        <label class="radio-label">
                            <input type="radio" name="evaluationOption" value="C" ${EducationHelper.Config.state.selectedOption === 'C' ? 'checked' : ''}>
                            <span>C 选项（一般）</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="ui-panel">
                <label class="ui-label">评价内容</label>
                <textarea id="evaluationContent" class="ui-input" style="
                    height: 100px;
                    resize: vertical;
                    line-height: 1.5;
                " placeholder="请输入对老师的评价内容...">${EducationHelper.Config.content.evaluationComment}</textarea>

                <div class="ui-checkbox-container compact" style="margin-bottom: 8px;">
                    <input type="checkbox" id="useRandomTemplate" class="ui-checkbox" ${EducationHelper.Config.content.useRandomTemplate ? 'checked' : ''}>
                    <label for="useRandomTemplate" class="ui-label" style="display: inline; margin: 0; font-size: 14px;">
                        随机评语模板（每位老师不同）
                    </label>
                </div>
                <button id="previewRandomTemplate" class="ui-button" style="
                    padding: 8px 12px; font-size: 13px; margin-bottom: 10px;
                    background: var(--helper-surface); color: var(--helper-text); border: 1px solid var(--helper-border);
                ">🔄 换一条预览</button>

                <div class="ui-checkbox-container compact" style="margin-bottom: 10px;">
                    <input type="checkbox" id="autoSubmitEvaluation" class="ui-checkbox" ${EducationHelper.Config.state.autoSubmitEnabled ? 'checked' : ''}>
                    <label for="autoSubmitEvaluation" class="ui-label" style="display: inline; margin: 0; font-size: 14px;">
                        到点后自动提交（120 秒）
                    </label>
                </div>
            </div>

            <div style="display: flex; gap: 8px; margin-bottom: 10px;">
                <button class="ui-button" id="selectOptions" style="flex: 1;">
                    选择选项
                </button>
                <button class="ui-button" id="submitEvaluation" style="flex: 1;">
                    立即提交
                </button>
            </div>

            <button class="ui-button" id="startEvaluation">
                开始流程
            </button>

            <div class="timer-display" id="timerDisplay">
                等待提交: <span id="timerValue">120</span> 秒
            </div>
        `;
    },
    
    bindEvents: function() {
        document.getElementById('evaluationDryRunMode').addEventListener('change', function() {
            EducationHelper.Config.state.dryRunMode = this.checked;
            EducationHelper.Config.saveSettings();
            EducationHelper.Status.syncFromState();
            EducationHelper.Logger.action(`评估演练模式: ${this.checked ? '已启用' : '已关闭'}`);
        });

        const optionRadios = Array.from(document.getElementsByName('evaluationOption'));
        optionRadios.forEach(radio => {
            radio.addEventListener('change', function() {
                EducationHelper.Config.state.selectedOption = this.value;
                EducationHelper.Logger.action(`已选择${this.value}选项`);
                EducationHelper.Config.saveSettings();
            });
        });
        
        document.getElementById('useRandomTemplate').addEventListener('change', function() {
            EducationHelper.Config.content.useRandomTemplate = this.checked;
            EducationHelper.Config.saveSettings();
            EducationHelper.Logger.action(`随机评语模板: ${this.checked ? '已启用' : '已禁用'}`);
            const previewBtn = document.getElementById('previewRandomTemplate');
            if (previewBtn) {
                previewBtn.style.display = this.checked ? 'block' : 'none';
            }
        });

        document.getElementById('previewRandomTemplate').addEventListener('click', function() {
            const templates = EducationHelper.Config.content.evaluationTemplates;
            if (templates && templates.length > 0) {
                const picked = templates[Math.floor(Math.random() * templates.length)];
                const textarea = document.getElementById('evaluationContent');
                if (textarea) {
                    textarea.value = picked;
                }
                EducationHelper.UI.showMessage(`预览评语：${picked.substring(0, 30)}...`, 'info', 2000);
            }
        });

        const previewBtn = document.getElementById('previewRandomTemplate');
        if (previewBtn) {
            previewBtn.style.display = EducationHelper.Config.content.useRandomTemplate ? 'block' : 'none';
        }

        document.getElementById('autoSubmitEvaluation').addEventListener('change', function() {
            EducationHelper.Config.state.autoSubmitEnabled = this.checked;
            EducationHelper.Logger.action(`自动提交评价: ${this.checked ? '已启用' : '已禁用'}`);
            EducationHelper.Status.setNextAction(this.checked ? '等待 120 秒后自动提交' : '等待用户手动提交');
            EducationHelper.Config.saveSettings();
        });
        
        document.getElementById('evaluationContent').addEventListener('input', function() {
            EducationHelper.Config.content.evaluationComment = this.value;
            EducationHelper.Status.setRecognized(`题项 ${document.querySelectorAll(BrowserHelperCore.selectors.evaluationChoices).length} / 文本框 ${document.querySelectorAll('textarea').length}`);
        });
        
        document.getElementById('selectOptions').addEventListener('click', () => {
            EducationHelper.Evaluator.optionSelector.selectByLetter(
                EducationHelper.Config.state.selectedOption
            );
            
            if (EducationHelper.Config.state.autoSubmitEnabled) {
                EducationHelper.Logger.action('已启用自动提交，将在3秒后提交评价...');
                EducationHelper.Status.setNextAction(EducationHelper.Config.state.dryRunMode ? '演练模式下仅预览提交按钮' : '即将尝试提交评价');
                EducationHelper.Runtime.setTimeout(() => {
                    EducationHelper.Evaluator.process.submit();
                }, 3000);
            }
        });
        
        document.getElementById('submitEvaluation').addEventListener('click', () => {
            EducationHelper.Evaluator.process.submit();
        });
        
        document.getElementById('startEvaluation').addEventListener('click', () => {
            EducationHelper.Evaluator.process.start();
        });
    },
    
    init: function() {
        if (!EducationHelper.Config.pageType.isEvaluationPage) return;

        EducationHelper.Logger.action('初始化评估模块...');
        EducationHelper.Status.setNextAction('等待开始评价流程');
        EducationHelper.Status.syncFromState();

        if (EducationHelper.Config.state.autoMode) {
            EducationHelper.Logger.action('检测到全自动模式，自动开始评价流程');

            EducationHelper.Runtime.setTimeout(() => {
                this.process.start();
            }, 1000);
        }

        return this;
    }
};
