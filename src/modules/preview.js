import EducationHelper from '../app.js';

EducationHelper.Preview = {
    highlightedTargets: new Set(),

    clear: function() {
        this.highlightedTargets.forEach(element => {
            if (element?.classList) {
                element.classList.remove('helper-preview-outline');
            }
        });
        this.highlightedTargets.clear();
    },

    highlightTargets: function(targets, description) {
        const targetList = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
        this.clear();

        targetList.forEach(target => {
            if (target.classList) {
                target.classList.add('helper-preview-outline');
            }
            this.highlightedTargets.add(target);
        });

        if (targetList[0]?.scrollIntoView) {
            try {
                targetList[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            } catch (error) {
                EducationHelper.Logger.debug('预览滚动失败', error);
            }
        }

        EducationHelper.UI.showMessage(`
            <div style="font-size: 16px; margin-bottom: 6px; font-weight: 600;">演练模式</div>
            <div>${description}</div>
        `, 'warning', 2200);
    }
};
