import EducationHelper from '../app.js';

EducationHelper.Runtime = {
    setTimeout: function(callback, delay) {
        return window.setTimeout(callback, delay);
    },

    clearTimeout: function(timerId) {
        if (timerId) {
            window.clearTimeout(timerId);
        }
    },

    setInterval: function(callback, delay) {
        return window.setInterval(callback, delay);
    },

    clearInterval: function(timerId) {
        if (timerId) {
            window.clearInterval(timerId);
        }
    },

    observe: function(target, options, callback) {
        if (!target || typeof MutationObserver === 'undefined') {
            return null;
        }

        const observer = new MutationObserver(callback);
        observer.observe(target, options);
        return observer;
    },

    disconnectObserver: function(observer) {
        if (observer) {
            observer.disconnect();
        }
    }
};
