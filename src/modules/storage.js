import EducationHelper from '../app.js';

EducationHelper.Storage = {
    prefix: 'qqhru-helper:',

    supportsGM: function() {
        return typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
    },

    getStorageKey: function(key) {
        return `${this.prefix}${key}`;
    },

    get: function(key, fallback = null) {
        const storageKey = this.getStorageKey(key);

        try {
            if (this.supportsGM()) {
                const rawValue = GM_getValue(storageKey, null);
                if (rawValue !== null && rawValue !== undefined) {
                    return JSON.parse(rawValue);
                }
            }
        } catch (error) {
            console.warn('[警告] 读取 GM 存储失败:', error);
        }

        try {
            const rawValue = localStorage.getItem(storageKey);
            if (rawValue !== null) {
                return JSON.parse(rawValue);
            }
        } catch (error) {
            console.warn('[警告] 读取 localStorage 失败:', error);
        }

        return fallback;
    },

    set: function(key, value) {
        const storageKey = this.getStorageKey(key);
        const serializedValue = JSON.stringify(value);

        if (this.supportsGM()) {
            GM_setValue(storageKey, serializedValue);
        }

        localStorage.setItem(storageKey, serializedValue);
    },

    remove: function(key) {
        const storageKey = this.getStorageKey(key);

        try {
            if (typeof GM_deleteValue === 'function') {
                GM_deleteValue(storageKey);
            }
        } catch (error) {
            console.warn('[警告] 删除 GM 存储失败:', error);
        }

        localStorage.removeItem(storageKey);
    }
};
