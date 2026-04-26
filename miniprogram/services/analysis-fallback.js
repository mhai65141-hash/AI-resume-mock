const { JOB_STATUS } = require("../utils/constants");

const KEYWORD_GROUPS = [
  {
    topic: "Prompt 设计",
    keywords: ["prompt", "提示词", "指令", "对话"],
    questions: ["你如何设计一条高质量 Prompt？"],
    tips: ["回答时用目标、上下文、约束、输出格式四段式结构。"],
  },
  {
    topic: "RAG",
    keywords: ["rag", "知识库", "检索", "embedding"],
    questions: ["你会如何评估一个 RAG 系统是否真正提升了回答质量？"],
    tips: ["从召回、命中、引用准确率和最终任务完成率四层回答。"],
  },
  {
    topic: "Agent 工作流",
    keywords: ["agent", "工作流", "tool", "多步骤", "任务拆解"],
    questions: ["什么场景下你会选择 Agent，而不是单轮问答？"],
    tips: ["强调任务拆解、工具调用和状态管理，而不只是对话本身。"],
  },
  {
    topic: "AI 评测指标",
    keywords: ["评测", "质量", "准确率", "效果", "评估"],
    questions: ["AI 产品上线前你会看哪些评估指标？"],
    tips: ["从离线评测、线上行为指标、人工质检三个层次来答。"],
  },
  {
    topic: "增长实验",
    keywords: ["增长", "转化", "留存", "拉新", "激活", "aarrr"],
    questions: ["如果这个岗位要求增长能力，你会如何设计一次实验？"],
    tips: ["用目标指标、变量设计、分组策略和复盘框架来组织答案。"],
  },
  {
    topic: "教育场景",
    keywords: ["教育", "学习", "课程", "家长", "教师"],
    questions: ["AI 在教育场景里最大的风险是什么？"],
    tips: ["围绕准确性、信任、反馈闭环和教学节奏回答。"],
  },
];

function normalizeText(text) {
  return String(text || "").toLowerCase();
}

function getDaysUntil(interviewDate) {
  const parsed = new Date(String(interviewDate || "").replace(/-/g, "/"));
  if (Number.isNaN(parsed.getTime())) {
    return 7;
  }
  const now = new Date();
  const diff = parsed.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

function collectTopics(text) {
  const content = normalizeText(text);
  const hits = KEYWORD_GROUPS.filter((group) => group.keywords.some((keyword) => content.includes(keyword)));
  if (hits.length) {
    return hits;
  }
  return KEYWORD_GROUPS.slice(0, 2);
}

function calculateMatchScore(profile, input, topicGroups) {
  const roleText = normalizeText((profile.targetRoles || []).join(" "));
  const skillText = normalizeText((profile.skills || []).join(" "));
  const projectText = normalizeText((profile.projects || []).join(" "));
  const targetText = normalizeText(`${input.title} ${input.jdText}`);
  let score = 45;

  if (roleText && targetText.includes(roleText.split(" ")[0])) {
    score += 10;
  }
  if (targetText.includes("ai") || targetText.includes("大模型")) {
    score += skillText.includes("prompt") || skillText.includes("设计") ? 10 : 4;
  }
  if (targetText.includes("产品")) {
    score += projectText.includes("demo") ? 8 : 4;
  }
  if (targetText.includes("增长")) {
    score += skillText.includes("数据") ? 8 : 2;
  }
  if (targetText.includes("教育")) {
    score -= 2;
  }

  score += Math.min(12, topicGroups.length * 4);
  score += (Number(input.interestLevel) - 3) * 4;

  return Math.max(55, Math.min(92, Math.round(score)));
}

function getStatus(matchScore, daysUntil, interestLevel) {
  if (daysUntil <= 3 && matchScore >= 75) {
    return JOB_STATUS.PRIORITY;
  }
  if (matchScore < 62 && Number(interestLevel) <= 2) {
    return JOB_STATUS.DROP;
  }
  if (daysUntil >= 6 && matchScore < 76) {
    return JOB_STATUS.DELAY;
  }
  return JOB_STATUS.NORMAL;
}

function buildStrengths(profile, topicGroups, input) {
  const strengths = [];
  if ((profile.projects || []).some((project) => project.includes("AI") || project.includes("demo"))) {
    strengths.push("有可直接展示的项目 demo，适合讲真实产品闭环。");
  }
  if ((profile.skills || []).includes("Prompt 设计")) {
    strengths.push("已具备 Prompt 设计基础，适合承接 AI 应用岗位。");
  }
  if (normalizeText(input.jdText).includes("产品")) {
    strengths.push("能够从用户场景、需求拆解和 MVP 取舍三个层次解释方案。");
  }
  if (topicGroups.some((group) => group.topic === "增长实验")) {
    strengths.push("具备一定数据分析表达能力，可承接增长问题。");
  }
  return strengths.slice(0, 3);
}

function buildGaps(profile, topicGroups) {
  const gaps = [];
  const skills = profile.skills || [];
  if (topicGroups.some((group) => group.topic === "RAG") && !skills.includes("RAG")) {
    gaps.push("需要补齐 RAG 的基本链路、评测方法和适用边界。");
  }
  if (topicGroups.some((group) => group.topic === "Agent 工作流")) {
    gaps.push("需要把 Agent 从概念层，提升到任务拆解与工具调用层来表达。");
  }
  if (topicGroups.some((group) => group.topic === "教育场景")) {
    gaps.push("教育行业用户画像和教学闭环认知仍需补充。");
  }
  if (topicGroups.some((group) => group.topic === "增长实验")) {
    gaps.push("增长实验案例需要再具体一些，最好准备目标和指标。");
  }
  if (!gaps.length) {
    gaps.push("需要把已有项目经历进一步数据化，避免表达偏泛。");
  }
  return gaps.slice(0, 3);
}

function buildRisks(matchScore, daysUntil, input) {
  const risks = [];
  if (daysUntil <= 2) {
    risks.push("距离面试较近，若不快速收敛准备范围，容易分散精力。");
  }
  if (matchScore < 70) {
    risks.push("岗位匹配度中等，若不强调可迁移能力，容易被追问短板。");
  }
  if (normalizeText(input.jdText).includes("负责从0到1")) {
    risks.push("如果只讲执行细节，不讲从 0 到 1 的判断逻辑，会显得层级偏低。");
  }
  if (!risks.length) {
    risks.push("需要准备更明确的项目取舍与评估指标，避免回答停留在功能层。");
  }
  return risks.slice(0, 3);
}

function buildSummary(topicGroups, status) {
  const topicText = topicGroups.map((group) => group.topic).slice(0, 3).join("、");
  if (status === JOB_STATUS.PRIORITY) {
    return `该岗位与当前方向较贴合，建议优先准备，重点围绕 ${topicText} 组织表达。`;
  }
  if (status === JOB_STATUS.DELAY) {
    return `该岗位可以继续保留，但不建议立刻投入过多精力，先补 ${topicText}。`;
  }
  if (status === JOB_STATUS.DROP) {
    return `该岗位当前性价比偏低，除非有强烈兴趣，否则建议降低优先级。`;
  }
  return `该岗位可以正常推进，准备重点集中在 ${topicText}。`;
}

function generateJobAnalysis(profile, input) {
  const topicGroups = collectTopics(`${input.title} ${input.jdText}`);
  const daysUntil = getDaysUntil(input.interviewDate);
  const matchScore = calculateMatchScore(profile, input, topicGroups);
  const status = getStatus(matchScore, daysUntil, input.interestLevel);
  return {
    matchScore,
    status,
    summary: buildSummary(topicGroups, status),
    strengths: buildStrengths(profile, topicGroups, input),
    gaps: buildGaps(profile, topicGroups),
    risks: buildRisks(matchScore, daysUntil, input),
    focusTopics: topicGroups.map((group) => group.topic).slice(0, 4),
    probableQuestions: ["你为什么适合这个岗位？", ...topicGroups.flatMap((group) => group.questions)].slice(0, 5),
    answerTips: ["先讲真实场景，再讲判断逻辑，最后补充评估方式。", ...topicGroups.flatMap((group) => group.tips)].slice(0, 4),
    askBack: [
      "这个岗位在入职前 3 个月最关键的成功标准是什么？",
      "团队目前最希望这个岗位补齐哪块能力？",
    ],
  };
}

function sortJobsForDecision(jobs) {
  return [...jobs].sort((a, b) => {
    const aDays = getDaysUntil(a.interviewDate);
    const bDays = getDaysUntil(b.interviewDate);
    const aScore = a.matchScore + a.interestLevel * 3 - aDays * 2;
    const bScore = b.matchScore + b.interestLevel * 3 - bDays * 2;
    return bScore - aScore;
  });
}

function buildTaskForJob(job, phase) {
  const topicText = (job.focusTopics || []).slice(0, 2).join("、");
  if (phase === "prep") {
    return `围绕 ${job.company}${job.title} 准备 ${topicText} 的答题框架。`;
  }
  if (phase === "mock") {
    return `模拟 ${job.company} 的高频问题，重点练习项目案例与取舍逻辑。`;
  }
  if (phase === "review") {
    return `复盘 ${job.company} 的面试表现，并补齐被追问的短板。`;
  }
  return `浏览 ${job.company} 的 JD，判断是否继续投入准备精力。`;
}

function formatDateOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function generateSchedulePlan(profile, jobs) {
  const rankedJobs = sortJobsForDecision(jobs);
  const topPriorityJobs = rankedJobs.filter((job) => job.status === JOB_STATUS.PRIORITY).map((job) => job.id);
  const delaySuggestions = rankedJobs.filter((job) => job.status === JOB_STATUS.DELAY).map((job) => job.id);
  const dropSuggestions = rankedJobs.filter((job) => job.status === JOB_STATUS.DROP).map((job) => job.id);
  const primaryJob = rankedJobs[0];
  const secondaryJob = rankedJobs[1];
  const delayJob = rankedJobs.find((job) => job.status === JOB_STATUS.DELAY);

  const dailyPlan = [
    {
      date: formatDateOffset(0),
      title: "今天",
      tasks: [
        primaryJob ? buildTaskForJob(primaryJob, "prep") : "完善你的 1 分钟自我介绍和主项目表达。",
        "补一轮 AI 产品经理通用问题：为什么做 AI、如何评估效果、如何定义 MVP。",
      ],
    },
    {
      date: formatDateOffset(1),
      title: "第 1 天",
      tasks: [
        primaryJob ? buildTaskForJob(primaryJob, "mock") : "模拟一轮核心岗位问答。",
        secondaryJob ? buildTaskForJob(secondaryJob, "prep") : "梳理第二目标岗位的 JD 差异。",
      ],
    },
    {
      date: formatDateOffset(2),
      title: "第 2 天",
      tasks: [
        primaryJob ? `整理 ${primaryJob.company} 的反问问题和速记卡片。` : "准备反问问题和速记卡片。",
        secondaryJob ? `继续补 ${secondaryJob.company} 所需知识点。` : "补充岗位差异化知识点。",
      ],
    },
    {
      date: formatDateOffset(3),
      title: "第 3 天",
      tasks: [
        primaryJob ? buildTaskForJob(primaryJob, "review") : "复盘前面演练中的薄弱点。",
        delayJob ? buildTaskForJob(delayJob, "delay") : "决定是否继续推进低优先级岗位。",
      ],
    },
  ];

  if (profile.targetRoles && profile.targetRoles[0]) {
    dailyPlan[0].tasks.unshift(`围绕“${profile.targetRoles[0]}”更新你的主叙事，确保所有回答都能回到这个目标。`);
  }

  return {
    generatedAt: new Date().toISOString(),
    topPriorityJobs,
    delaySuggestions,
    dropSuggestions,
    dailyPlan,
  };
}

function regenerateJobsWithRules(profile, jobs) {
  return jobs.map((job) => ({
    ...job,
    ...generateJobAnalysis(profile, job),
  }));
}

module.exports = {
  generateJobAnalysis,
  generateSchedulePlan,
  regenerateJobsWithRules,
  sortJobsForDecision,
};
