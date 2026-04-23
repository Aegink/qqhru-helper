import EducationHelper from '../app.js';

EducationHelper.Logger = {
    // 调试日志
    debug: function(message, data) {
        if (EducationHelper.Config.state.debugMode) {
            console.log(`[调试] ${message}`, data || '');
            
            const debugContent = document.getElementById('debugContent');
            if (debugContent) {
                const logItem = document.createElement('div');
                logItem.style.borderBottom = '1px dashed #eee';
                logItem.style.paddingBottom = '3px';
                logItem.style.marginBottom = '3px';
                
                let logText = message;
                if (data) {
                    if (typeof data === 'object') {
                        try {
                            logText += ` ${JSON.stringify(data)}`;
                        } catch (e) {
                            logText += ` [复杂对象]`;
                        }
                    } else {
                        logText += ` ${data}`;
                    }
                }
                
                logItem.textContent = logText;
                debugContent.appendChild(logItem);
                debugContent.scrollTop = debugContent.scrollHeight;
            }
        }
    },
    
    // 信息日志
    info: function(message) {
        console.log(`[信息] ${message}`);
        EducationHelper.Status?.setLastAction(message);
    },
     
    // 操作日志
    action: function(message) {
        console.log(`[操作] ${message}`);
        EducationHelper.Status?.setLastAction(message);
    },
     
    // 成功日志
    success: function(message) {
        console.log(`[成功] ${message}`);
        EducationHelper.Status?.setLastAction(message);
    },
     
    // 警告日志
    warn: function(message) {
        console.warn(`[警告] ${message}`);
        EducationHelper.Status?.setLastAction(`警告: ${message}`);
    },
    
    // 错误日志
    error: function(message, error) {
        if (error) {
            console.error(`[错误] ${message}`, error);
        } else {
            console.error(`[错误] ${message}`);
        }
        EducationHelper.Status?.setLastAction(`错误: ${message}`);
    }
};
