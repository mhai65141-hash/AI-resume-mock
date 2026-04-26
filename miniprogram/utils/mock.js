const { JOB_STATUS } = require("./constants");

const mockProfile = {
  name: "候选人本人",
  targetRoles: ["AI 产品经理", "增长产品经理"],
  education: "本科，信息管理与信息系统",
  experiences: [
    "负责校园项目从需求梳理到交付落地",
    "独立完成小游戏 demo 和求职工具原型",
  ],
  projects: [
    "AI 求职作战室：长期记忆简历、多 JD 对比、排期建议",
    "植物大战僵尸小游戏：前端交互、玩法设计、版本迭代",
  ],
  skills: ["产品设计", "用户研究", "Prompt 设计", "原型设计", "数据分析"],
  preferences: {
    preferredIndustry: ["AI 应用", "教育科技", "效率工具"],
    preferredCity: ["深圳", "广州", "杭州"],
    jobPriority: "优先看成长空间和能做出 demo 的团队",
  },
};

const mockJobs = [
  {
    id: "job-1",
    company: "星图智能",
    title: "AI 产品经理",
    interviewDate: "2026-04-29 14:00",
    interviewRound: "一面",
    interestLevel: 5,
    matchScore: 86,
    status: JOB_STATUS.PRIORITY,
    summary: "偏 AI 应用落地，强调用户场景拆解、评测和工作流设计。",
    strengths: ["有真实 demo 可展示", "目标动机清晰", "能讲清楚 MVP 设计"],
    gaps: ["RAG 和 Agent 方法论表达还不够体系化", "缺少正式上线产品经历"],
    risks: ["如果只讲工具功能，不讲评估指标，会显得偏浅"],
    focusTopics: ["Prompt 设计", "AI 评测指标", "Agent 工作流", "用户闭环"],
    probableQuestions: [
      "你为什么想做 AI 产品经理？",
      "你如何判断一个 AI 功能是真的有价值？",
      "这个小程序和普通求职助手相比，差异化是什么？",
    ],
    answerTips: [
      "先讲真实痛点，再讲为什么需要长期记忆和排期决策。",
      "回答时带上输入、处理、输出、评估四个层次。",
      "用你自己的求职场景做第一性案例。",
    ],
    askBack: ["团队目前最看重 AI 产品经理的哪类能力？", "现阶段 AI 能力主要应用在哪些场景？"],
  },
  {
    id: "job-2",
    company: "流光效率",
    title: "增长产品经理",
    interviewDate: "2026-05-01 10:30",
    interviewRound: "HR 面",
    interestLevel: 3,
    matchScore: 68,
    status: JOB_STATUS.NORMAL,
    summary: "偏增长和漏斗分析，强调数据敏感度与活动策略。",
    strengths: ["工具型思维明确", "能从用户路径解释产品价值"],
    gaps: ["缺少成体系增长案例", "数据分析深度不够"],
    risks: ["被追问具体转化指标时容易偏虚"],
    focusTopics: ["AARRR", "转化漏斗", "实验设计"],
    probableQuestions: ["你做过哪些增长相关动作？", "如何设计一次新用户激活实验？"],
    answerTips: ["从目标、指标、实验变量、复盘四步来答。"],
    askBack: ["增长团队现在最核心的北极星指标是什么？"],
  },
  {
    id: "job-3",
    company: "松塔教育",
    title: "AI 教育产品经理",
    interviewDate: "2026-05-03 16:00",
    interviewRound: "二面",
    interestLevel: 4,
    matchScore: 74,
    status: JOB_STATUS.DELAY,
    summary: "偏教育场景的 AI 助手，强调内容质量与教学闭环。",
    strengths: ["对工具场景敏感", "有 demo 迭代经验"],
    gaps: ["教育行业知识储备偏少"],
    risks: ["如果不补充教育用户画像，会显得不够懂场景"],
    focusTopics: ["教育用户画像", "学习路径设计", "AI 反馈质量"],
    probableQuestions: ["AI 在教育场景里最容易出的问题是什么？"],
    answerTips: ["围绕准确性、可解释性和家长信任来答。"],
    askBack: ["团队现在更偏工具还是课程产品？"],
  },
];

const mockSchedule = {
  topPriorityJobs: ["job-1", "job-2"],
  delaySuggestions: ["job-3"],
  dropSuggestions: [],
  dailyPlan: [
    {
      date: "2026-04-26",
      title: "今天",
      tasks: ["完善 AI 产品经理 1 分钟自我介绍", "补齐 RAG、Agent、评测指标的表述模版"],
    },
    {
      date: "2026-04-27",
      title: "第 1 天",
      tasks: ["围绕星图智能 JD 准备 5 个案例回答", "整理 demo 的差异化和取舍逻辑"],
    },
    {
      date: "2026-04-28",
      title: "第 2 天",
      tasks: ["模拟一面问答 30 分钟", "补增长岗位的实验设计答题框架"],
    },
    {
      date: "2026-04-29",
      title: "第 3 天",
      tasks: ["面试前速记复盘", "准备 2 个反问问题", "记录面试复盘"],
    },
    {
      date: "2026-04-30",
      title: "后续",
      tasks: ["根据前面反馈决定是否推进教育岗", "有空再补教育行业知识"],
    },
  ],
};

module.exports = {
  mockProfile,
  mockJobs,
  mockSchedule,
};
