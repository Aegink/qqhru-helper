// iOS 风格 CSS 样式（所有 CSS 规则）
export const cssRules = `
    /* 样式作用域限定在助手容器内，避免污染宿主页面 */
    #qqhruHelperUI, #qqhruHelperUI * {
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        box-sizing: border-box;
    }

    /* iOS风格按钮 */
    .ui-button {
        background: #2563EB;
        color: white;
        border: none;
        padding: 12px 16px;
        cursor: pointer;
        width: 100%;
        margin-bottom: 12px;
        border-radius: 12px;
        transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        font-weight: 600;
        font-size: 16px;
        letter-spacing: -0.24px;
        box-shadow: 0 2px 8px rgba(0, 122, 255, 0.25);
        position: relative;
        overflow: hidden;
    }

    .ui-button::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: transparent;
        border-radius: 12px;
        pointer-events: none;
    }

    .ui-button:hover {
        background: #1D4ED8;
        transform: translateY(-1px);
        box-shadow: 0 4px 16px rgba(0, 122, 255, 0.35);
    }

    .ui-button:active {
        transform: scale(0.96);
        box-shadow: 0 1px 4px rgba(0, 122, 255, 0.2);
    }

    .ui-button:disabled {
        background: #E5E5EA;
        color: #8E8E93;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
    }

    /* iOS风格输入框 */
    .ui-input {
        width: 100%;
        padding: 12px 16px;
        margin-bottom: 12px;
        border: 1px solid #E5E5EA;
        border-radius: 12px;
        box-sizing: border-box;
        font-size: 16px;
        background: #FFFFFF;
        transition: all 0.2s ease;
        -webkit-appearance: none;
    }

    .ui-input:focus {
        outline: none;
        border-color: #007AFF;
        box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.1);
    }

    /* iOS风格标签 */
    .ui-label {
        display: block;
        margin-bottom: 8px;
        font-weight: 600;
        color: #1C1C1E;
        font-size: 15px;
        letter-spacing: -0.24px;
    }

    /* iOS风格面板 */
    .ui-panel {
        border: none;
        border-radius: 16px;
        padding: 16px;
        margin-bottom: 16px;
        background: #F2F2F7;
        max-height: 140px;
        overflow-y: auto;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .ui-panel-title {
        font-weight: 700;
        margin-bottom: 8px;
        color: #007AFF;
        font-size: 16px;
        letter-spacing: -0.32px;
    }

    /* iOS风格标签页 */
    .ui-tabs {
        display: flex;
        margin-bottom: 16px;
        background: #F2F2F7;
        border-radius: 12px;
        padding: 4px;
        box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .ui-tab {
        flex: 1;
        padding: 10px 16px;
        cursor: pointer;
        background: transparent;
        border: none;
        border-radius: 8px;
        margin: 0;
        font-weight: 500;
        color: #8E8E93;
        transition: all 0.2s ease;
        text-align: center;
        font-size: 15px;
    }

    .ui-tab.active {
        background: #FFFFFF;
        color: #007AFF;
        font-weight: 600;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .ui-tab-content {
        display: none;
    }

    .ui-tab-content.active {
        display: block;
    }

    /* iOS风格删除按钮 */
    .delete-btn {
        background: #FF3B30;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        padding: 6px 12px;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.2s ease;
    }

    .delete-btn:hover {
        background: #D70015;
        transform: scale(0.95);
    }

    /* 课程项目 */
    .course-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #E5E5EA;
        font-size: 15px;
    }

    .course-item:last-child {
        border-bottom: none;
    }

    /* iOS风格复选框容器 */
    .ui-checkbox-container {
        display: flex;
        align-items: center;
        margin-bottom: 16px;
        padding: 12px 16px;
        background: #F2F2F7;
        border-radius: 12px;
    }

    .ui-checkbox {
        margin-right: 12px;
        width: 20px;
        height: 20px;
        accent-color: #007AFF;
    }

    /* 选项容器 */
    .option-container {
        margin-bottom: 16px;
        background: #F2F2F7;
        border-radius: 12px;
        padding: 8px;
    }

    .option-row {
        margin-bottom: 0;
    }

    .radio-label {
        display: flex;
        align-items: center;
        cursor: pointer;
        padding: 12px 16px;
        border-radius: 8px;
        transition: background-color 0.2s ease;
        font-size: 15px;
        font-weight: 500;
    }

    .radio-label:hover {
        background: rgba(0, 122, 255, 0.1);
    }

    .radio-label input {
        margin-right: 12px;
        width: 18px;
        height: 18px;
        accent-color: #007AFF;
    }

    /* iOS风格计时器显示 */
    .timer-display {
        background: #EFF6FF;
        color: #2563EB;
        padding: 12px 16px;
        border-radius: 12px;
        text-align: center;
        margin-bottom: 16px;
        font-weight: 600;
        font-size: 16px;
        display: none;
        box-shadow: 0 2px 8px rgba(52, 199, 89, 0.25);
    }

    .helper-preview-outline {
        outline: 3px solid #FF9500 !important;
        outline-offset: 3px;
        box-shadow: 0 0 0 6px rgba(255, 149, 0, 0.18) !important;
        transition: box-shadow 0.2s ease, outline-color 0.2s ease;
    }

    .helper-status-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
    }

    .helper-status-row {
        display: block;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(36, 91, 145, 0.08);
    }

    .helper-status-row.wide {
        grid-column: 1 / -1;
    }

    .helper-status-label {
        display: block;
        margin-bottom: 4px;
        font-size: 11px;
        font-weight: 700;
        color: #245B91;
    }

    .helper-status-value {
        font-size: 12px;
        line-height: 1.5;
        color: #1C1C1E;
        word-break: break-word;
    }

    #qqhruHelperUI {
        --helper-bg: #ffffff;
        --helper-surface: #f8fafc;
        --helper-surface-soft: #f1f5f9;
        --helper-border: #dbe3ec;
        --helper-text: #172334;
        --helper-muted: #66758a;
        --helper-primary: #2563eb;
        --helper-primary-hover: #1d4ed8;
        --helper-primary-soft: #eff6ff;
        --helper-warning-bg: #fff7ed;
        --helper-warning-border: #fed7aa;
        --helper-warning-text: #c2410c;
        --helper-success-bg: #f0fdf4;
        --helper-success-border: #bbf7d0;
        --helper-success-text: #166534;
        --helper-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
    }

    #qqhruHelperUI {
        width: 300px !important;
        background: var(--helper-bg) !important;
        border: 1px solid var(--helper-border) !important;
        border-radius: 14px !important;
        box-shadow: var(--helper-shadow) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif !important;
    }

    #dragBar {
        background: var(--helper-bg) !important;
        color: var(--helper-text) !important;
        border-bottom: 1px solid var(--helper-border) !important;
        padding: 12px 14px !important;
    }

    #dragBar span {
        font-size: 15px !important;
        font-weight: 700 !important;
        letter-spacing: 0 !important;
    }

    #dragBar button {
        background: var(--helper-surface) !important;
        color: var(--helper-text) !important;
        border: 1px solid var(--helper-border) !important;
        border-radius: 10px !important;
        box-shadow: none !important;
    }

    #dragBar button:hover {
        background: var(--helper-surface-soft) !important;
    }

    #closeBtn {
        background: #fff1f2 !important;
        color: #dc2626 !important;
        border-color: #fecdd3 !important;
    }

    #closeBtn:hover {
        background: #ffe4e6 !important;
    }

    #uiContent {
        background: var(--helper-bg) !important;
        padding: 14px !important;
    }

    .ui-tabs {
        background: transparent !important;
        padding: 0 !important;
        box-shadow: none !important;
        margin-bottom: 12px !important;
    }

    .ui-tab {
        background: var(--helper-surface) !important;
        color: var(--helper-muted) !important;
        border: 1px solid var(--helper-border) !important;
        border-radius: 10px !important;
        box-shadow: none !important;
        font-weight: 600 !important;
        padding: 8px 12px !important;
        font-size: 14px !important;
    }

    .ui-tab.active {
        background: var(--helper-primary-soft) !important;
        color: var(--helper-primary) !important;
        border-color: #cfe0ff !important;
    }

    .ui-button {
        background: var(--helper-primary) !important;
        color: #ffffff !important;
        border: 1px solid transparent !important;
        border-radius: 10px !important;
        box-shadow: none !important;
        padding: 10px 14px !important;
        font-size: 14px !important;
        letter-spacing: 0 !important;
    }

    .ui-button:hover {
        background: var(--helper-primary-hover) !important;
        transform: none !important;
        box-shadow: none !important;
    }

    .ui-button::before {
        display: none !important;
    }

    .ui-button:active {
        transform: none !important;
        box-shadow: none !important;
    }

    .ui-button:disabled,
    #stopScript {
        background: var(--helper-surface) !important;
        color: var(--helper-muted) !important;
        border: 1px solid var(--helper-border) !important;
        box-shadow: none !important;
    }

    .ui-input,
    textarea.ui-input {
        border: 1px solid var(--helper-border) !important;
        border-radius: 10px !important;
        background: var(--helper-bg) !important;
        box-shadow: none !important;
        font-size: 14px !important;
    }

    .ui-label {
        margin-bottom: 6px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        color: var(--helper-text) !important;
        letter-spacing: 0 !important;
    }

    .ui-panel,
    .ui-checkbox-container,
    .option-container {
        background: var(--helper-surface) !important;
        border: 1px solid var(--helper-border) !important;
        border-radius: 12px !important;
        box-shadow: none !important;
    }

    .ui-panel {
        padding: 10px !important;
        margin-bottom: 10px !important;
    }

    .ui-checkbox-container {
        display: grid !important;
        grid-template-columns: 18px 1fr !important;
        column-gap: 10px !important;
        align-items: center !important;
        padding: 9px 10px !important;
    }

    .ui-checkbox-container.compact {
        margin-bottom: 0 !important;
        padding: 8px 10px !important;
    }

    .ui-checkbox {
        width: 18px !important;
        height: 18px !important;
        margin: 0 !important;
        vertical-align: middle !important;
        accent-color: var(--helper-primary) !important;
        align-self: center !important;
        justify-self: start !important;
    }

    .ui-checkbox-container .ui-label {
        display: block !important;
        margin: 0 !important;
        font-size: 14px !important;
        line-height: 1.45 !important;
        color: var(--helper-text) !important;
        cursor: pointer !important;
    }

    .option-container {
        padding: 4px !important;
    }

    .ui-panel-title {
        color: var(--helper-text) !important;
        font-size: 14px !important;
        margin-bottom: 8px !important;
        letter-spacing: 0 !important;
    }

    .radio-label:hover {
        background: var(--helper-primary-soft) !important;
    }

    .helper-status-row {
        background: var(--helper-surface) !important;
        border-color: var(--helper-border) !important;
        padding: 7px 9px !important;
        border-radius: 10px !important;
    }

    .helper-status-label {
        font-size: 12px !important;
        color: var(--helper-muted) !important;
    }

    .helper-status-value {
        font-size: 12px !important;
        color: var(--helper-text) !important;
    }

    .helper-status-note {
        margin-top: 2px !important;
        grid-column: 1 / -1 !important;
        padding: 6px 2px 0 !important;
        font-size: 12px !important;
        line-height: 1.5 !important;
        color: var(--helper-muted) !important;
    }

    .ui-disclosure {
        margin-bottom: 10px !important;
        border: 1px solid var(--helper-border) !important;
        border-radius: 12px !important;
        background: var(--helper-surface) !important;
        overflow: hidden !important;
    }

    .ui-disclosure summary {
        list-style: none !important;
        cursor: pointer !important;
        padding: 10px 12px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        color: var(--helper-text) !important;
    }

    .ui-disclosure summary::-webkit-details-marker {
        display: none !important;
    }

    .ui-disclosure[open] summary {
        border-bottom: 1px solid var(--helper-border) !important;
    }

    .ui-disclosure-body {
        padding: 10px 12px !important;
        font-size: 12px !important;
        line-height: 1.6 !important;
        color: var(--helper-muted) !important;
    }

    .timer-display,
    #countdownDiv {
        background: var(--helper-primary-soft) !important;
        color: var(--helper-primary) !important;
        border: 1px solid #cfe0ff !important;
        border-radius: 10px !important;
        box-shadow: none !important;
    }

    #qqhruHelperUI .ui-panel[style*="#FFF8E1"] {
        background: var(--helper-warning-bg) !important;
        border-color: var(--helper-warning-border) !important;
    }

    #qqhruHelperUI .ui-panel[style*="#FFF8E1"] .ui-panel-title,
    #qqhruHelperUI .ui-panel[style*="#FFF8E1"] div {
        color: var(--helper-warning-text) !important;
    }

    #evaluationProgress,
    #debugInfo {
        background: var(--helper-surface) !important;
    }
`;

export function addStyles() {
    if (document.getElementById('qqhruHelperStyles')) return;
    const style = document.createElement('style');
    style.id = 'qqhruHelperStyles';
    style.textContent = cssRules;
    document.head.appendChild(style);
}
