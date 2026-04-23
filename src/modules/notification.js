import EducationHelper from '../app.js';

EducationHelper.Notification = {
    send: function(title, text, options = {}) {
        try {
            if (typeof GM_notification === 'function') {
                GM_notification({
                    title: '齐大教务助手 - ' + title,
                    text: text,
                    timeout: options.timeout || 5000,
                    onclick: options.onclick || function() {},
                });
            }
        } catch (error) {
            console.warn('[通知] GM_notification 不可用:', error);
        }
    },
    evaluationComplete: function(completed, total) {
        this.send('评估完成', `已完成全部 ${total} 项教学评估！`);
    },
    evaluationProgress: function(completed, total) {
        this.send('评估进度', `已完成 ${completed}/${total} 项评估`);
    },
    courseGrabbed: function(courseName) {
        this.send('抢课成功', `课程「${courseName}」已成功选中！`);
    },
    scriptError: function(message) {
        this.send('运行异常', message, { timeout: 8000 });
    },
};
