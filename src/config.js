/**
 * ================================================================
 * 🔧 集中配置区 —— 学校 URL 或页面结构变更时只需修改此处
 * ================================================================
 */

// 页面路由关键词（用于 URL 匹配检测页面类型）
export const ROUTES = {
    evaluationPage:     'teachingEvaluation/evaluationPage',       // 单个评估页
    evaluationList:     ['teachingEvaluation/teachingEvaluation/index', 'teachingEvaluation/evaluation/index'], // 评估列表页
    scorePage:          'integratedQuery/scoreQuery',              // 成绩查询页
    schedulePage:       ['thisSemesterCurriculum', 'calendarSemesterCurriculum'], // 课表页
    planPage:           'integratedQuery/planCompletion',          // 培养方案页
    coursePage:         'courseSelect',                            // 选课页（排除课表）
};

// 页面 URL 路径（用于 fetch 和导航链接）
export const URLS = {
    schedule:           '/student/courseSelect/thisSemesterCurriculum/index',
    planCompletion:     '/student/integratedQuery/planCompletion/index',
    scoreQuery:         '/student/integratedQuery/scoreQuery/schemeScores/index',
    evaluationList:     '/student/teachingEvaluation/evaluation/index',
    courseSelect:       '/student/courseSelect/courseSelect/index',
};

// DOM 选择器（页面结构变更时修改）
export const SELECTORS = {
    // 培养方案页
    planTabOne:         '#one',                                    // 概览 Tab
    planInfobox:        '.infobox',                                // 统计卡片
    planInfoboxNum:     '.infobox-data-number',                    // 卡片数字
    planInfoboxLabel:   '.infobox-content',                        // 卡片标签
    planInfoboxPercent: '.percent',                                // 百分比
    planInfoboxPercentLabel: '.infobox-text',                      // 百分比标签
    planInfoboxSmall:   '.infobox-small',                          // 小卡片
    planTreeNodes:      '.node_name',                              // zTree 课组节点
    planTreeContainer:  '#treeDemo',                               // zTree 容器
    planTreeRootNodes:  '#treeDemo > li > a .node_name',           // zTree 根节点

    // 成绩页
    scoreTable: [                                                  // 成绩表格（按优先级尝试）
        '#page-content-template table.table-striped',
        '#timeline table.table-striped',
        'table.table-striped.table-bordered',
        '.scrollspy-example table.table-striped',
    ],

    // 评估页
    evalJqTextarea:     '#page-content-template > div > div > div.widget-content > form > div > table > tbody > tr:nth-child(25) > td > div > textarea',
};

// 课组数据提取模式（从 HTML 中提取 zTree 课组数据）
export const PATTERNS = {
    groupKeyword:       '最低修读学分',                            // 课组节点关键词
    completedIcon:      'fa-check-square-o',                       // 已完成课组图标 class
    minCredit:          /最低修读学分[：:]?([\d.]+)/,
    passedCredit:       /通过学分[：:]?([\d.]+)/,
    failedCourses:      /未及格课程门数[：:]?(\d+)/,
    missingCourses:     /必修课缺修门数[：:]?(\d+)/,
    groupName:          /\s*(.+?)\(/,                              // 课组名提取（括号前的文本）
};

// ================================================================

import EducationHelper from './app.js';

EducationHelper.Config = {
    // 引用集中配置区
    routes: ROUTES,
    urls: URLS,
    selectors: SELECTORS,
    patterns: PATTERNS,

    // 全局状态
    state: {
        targetCourses: [],
        matchedCourses: [],
        timer: null,
        autoMode: false,
        autoClickEvaluationEnabled: false,
        autoClickStopped: false,
        dryRunMode: false,
        courseMonitorEnabled: false,
        courseMonitorInterval: 5,
        courseMonitorTimer: null,
        selectedOption: "A",
        autoSubmitEnabled: true,
        debugMode: false,
        uiFollowPage: true,
        panelPosition: null,
    },

    // 页面类型
    pageType: {
        currentPageUrl: window.location.href,
        isCoursePage: false,
        isEvaluationPage: false,
        isEvaluationListPage: false,
        isScorePage: false,
        isSchedulePage: false,
        isHomePage: false,
        isPlanPage: false
    },

    // 时间设置
    timers: {
        autoClickEvaluationDelay: 10000,
        autoSubmitDelay: 120000,
    },

    // 内容设置
    content: {
        evaluationComment: "上课有热情，积极解决学生问题，很好的老师！！",
        evaluationTemplates: [
            "老师上课讲解清晰，条理分明，课堂气氛活跃，能够很好地调动同学们的学习积极性。",
            "课程内容丰富充实，老师备课认真，教学态度端正，对学生耐心负责，值得称赞。",
            "老师教学经验丰富，善于用生动的例子帮助理解抽象概念，课堂内容深入浅出。",
            "教学方法灵活多样，注重理论联系实际，拓宽了我们的知识面和视野，受益匪浅。",
            "老师对待教学认真负责，课上互动积极，课下答疑耐心，是一位优秀的老师。",
            "上课有热情，积极解决学生问题，讲课逻辑清晰，重点突出，学到了很多知识。",
            "老师授课风格独特，课堂生动有趣，能够激发我们的学习兴趣和思考能力。",
            "课程安排合理，教学进度适当，老师注重培养我们的实践能力，教学效果很好。",
            "老师为人和蔼可亲，上课幽默风趣，与同学们关系融洽，教学水平高，值得尊敬。",
            "课堂氛围轻松活跃，老师鼓励学生表达观点，培养了我们的独立思考能力，感谢老师的付出。",
        ],
        useRandomTemplate: false,
    },

    // 初始化配置
    init: function() {
        this.pageType.currentPageUrl = window.location.href;
        var url = this.pageType.currentPageUrl;
        var r = this.routes;

        var urlHas = function(keywords) {
            if (Array.isArray(keywords)) return keywords.some(function(k) { return url.includes(k); });
            return url.includes(keywords);
        };

        this.pageType.isEvaluationPage = urlHas(r.evaluationPage);
        this.pageType.isEvaluationListPage = urlHas(r.evaluationList);
        this.pageType.isScorePage = urlHas(r.scorePage);
        this.pageType.isSchedulePage = urlHas(r.schedulePage);
        this.pageType.isPlanPage = urlHas(r.planPage);
        this.pageType.isHomePage = /\/(student(\/index)?)?\/?([?#].*)?$/.test(url) &&
            !this.pageType.isEvaluationPage && !this.pageType.isEvaluationListPage &&
            !this.pageType.isScorePage && !this.pageType.isSchedulePage;
        this.pageType.isCoursePage = urlHas(r.coursePage) && !this.pageType.isSchedulePage;

        this.loadSavedSettings();

        return this;
    },

    // 保存设置到localStorage
    saveSettings: function() {
        try {
            EducationHelper.Storage.set('settings', {
                autoMode: this.state.autoMode,
                autoClickEvaluationEnabled: this.state.autoClickEvaluationEnabled,
                autoSubmitEnabled: this.state.autoSubmitEnabled,
                dryRunMode: this.state.dryRunMode,
                selectedOption: this.state.selectedOption,
                debugMode: this.state.debugMode,
                uiFollowPage: this.state.uiFollowPage,
                panelPosition: this.state.panelPosition,
                evaluationComment: this.content.evaluationComment,
                useRandomTemplate: this.content.useRandomTemplate,
            });
            console.log('[设置] 已保存设置');
        } catch (e) {
            console.warn("[警告] 保存设置失败:", e);
        }
    },

    // 从localStorage加载设置
    loadSavedSettings: function() {
        try {
            const storedSettings = EducationHelper.Storage.get('settings', {});
            if (storedSettings.autoMode === true) {
                this.state.autoMode = true;
                console.log('[检测] 从localStorage检测到全自动模式已启用');
            }

            if (typeof storedSettings.autoClickEvaluationEnabled === 'boolean') {
                this.state.autoClickEvaluationEnabled = storedSettings.autoClickEvaluationEnabled;
            }

            if (typeof storedSettings.autoSubmitEnabled === 'boolean') {
                this.state.autoSubmitEnabled = storedSettings.autoSubmitEnabled;
            }

            if (typeof storedSettings.dryRunMode === 'boolean') {
                this.state.dryRunMode = storedSettings.dryRunMode;
            }

            if (typeof storedSettings.debugMode === 'boolean') {
                this.state.debugMode = storedSettings.debugMode;
            }

            if (typeof storedSettings.uiFollowPage === 'boolean') {
                this.state.uiFollowPage = storedSettings.uiFollowPage;
            }

            if (storedSettings.panelPosition) {
                this.state.panelPosition = storedSettings.panelPosition;
            }

            if (storedSettings.evaluationComment) {
                this.content.evaluationComment = storedSettings.evaluationComment;
            }

            if (typeof storedSettings.useRandomTemplate === 'boolean') {
                this.content.useRandomTemplate = storedSettings.useRandomTemplate;
            }

            if (storedSettings.selectedOption) {
                this.state.selectedOption = storedSettings.selectedOption;
            }
        } catch (e) {
            console.warn("[警告] 读取设置失败:", e);
        }
    }
};
