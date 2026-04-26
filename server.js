const http = require("http");
const { URL } = require("url");
const {
  generateJobAnalysis,
  generateSchedulePlan,
  regenerateJobsWithRules,
} = require("./miniprogram/services/analysis-fallback");

const PORT = Number(process.env.PORT || 8787);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4.1";

function loadEnvFile() {
  try {
    const fs = require("fs");
    const path = require("path");
    const envPath = path.join(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) {
      return;
    }

    const lines = fs.readFileSync(envPath, "utf8").split("\n");
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        return;
      }
      const index = trimmed.indexOf("=");
      if (index === -1) {
        return;
      }
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    });
  } catch (error) {
    console.warn("Failed to load .env:", error.message);
  }
}

loadEnvFile();

const ACTIVE_API_KEY = process.env.OPENAI_API_KEY || OPENAI_API_KEY;
const ACTIVE_MODEL = process.env.OPENAI_MODEL || OPENAI_MODEL;

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  res.end(JSON.stringify(body));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function extractResponseText(payload) {
  if (typeof payload.output_text === "string" && payload.output_text) {
    return payload.output_text;
  }

  const texts = [];
  for (const item of payload.output || []) {
    if (item.type !== "message") {
      continue;
    }
    for (const content of item.content || []) {
      if (content.type === "output_text" && content.text) {
        texts.push(content.text);
      }
    }
  }
  return texts.join("\n");
}

function buildJobPrompt(profile, input, fallback) {
  return [
    "你是一个帮助求职者准备多场面试的 AI 产品求职助手。",
    "请基于用户档案、岗位 JD 和面试日期，给出更贴近真实面试的分析。",
    "输出必须是 JSON，并严格符合 schema。",
    "如果 fallback 分析中已经有可复用信息，可以在保留逻辑一致性的前提下做更自然、更具体的表达。",
    "",
    `用户档案：${JSON.stringify(profile)}`,
    `岗位输入：${JSON.stringify(input)}`,
    `规则引擎初稿：${JSON.stringify(fallback)}`,
  ].join("\n");
}

function buildPlanPrompt(profile, jobs, fallback) {
  return [
    "你是一个求职排期助手。",
    "请结合多个岗位的匹配度、面试日期和用户方向，给出更可执行的 4 天准备计划。",
    "输出必须是 JSON，并严格符合 schema。",
    "",
    `用户档案：${JSON.stringify(profile)}`,
    `岗位列表：${JSON.stringify(jobs)}`,
    `规则引擎初稿：${JSON.stringify(fallback)}`,
  ].join("\n");
}

async function callOpenAI(prompt, schemaName, schema) {
  if (!ACTIVE_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ACTIVE_API_KEY}`,
    },
    body: JSON.stringify({
      model: ACTIVE_MODEL,
      input: prompt,
      text: {
        format: {
          type: "json_schema",
          name: schemaName,
          strict: true,
          schema,
        },
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed: ${response.status} ${errorText}`);
  }

  const payload = await response.json();
  const text = extractResponseText(payload);
  if (!text) {
    throw new Error("OpenAI response text is empty");
  }
  return JSON.parse(text);
}

const jobSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    matchScore: { type: "integer" },
    status: { type: "string", enum: ["优先准备", "正常推进", "建议延期", "建议放弃"] },
    summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    risks: { type: "array", items: { type: "string" } },
    focusTopics: { type: "array", items: { type: "string" } },
    probableQuestions: { type: "array", items: { type: "string" } },
    answerTips: { type: "array", items: { type: "string" } },
    askBack: { type: "array", items: { type: "string" } },
  },
  required: ["matchScore", "status", "summary", "strengths", "gaps", "risks", "focusTopics", "probableQuestions", "answerTips", "askBack"],
};

const planSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    jobs: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: true,
        properties: {
          id: { type: "string" },
          matchScore: { type: "integer" },
          status: { type: "string", enum: ["优先准备", "正常推进", "建议延期", "建议放弃"] },
          summary: { type: "string" },
          strengths: { type: "array", items: { type: "string" } },
          gaps: { type: "array", items: { type: "string" } },
          risks: { type: "array", items: { type: "string" } },
          focusTopics: { type: "array", items: { type: "string" } },
          probableQuestions: { type: "array", items: { type: "string" } },
          answerTips: { type: "array", items: { type: "string" } },
          askBack: { type: "array", items: { type: "string" } }
        },
        required: ["id", "matchScore", "status", "summary", "strengths", "gaps", "risks", "focusTopics", "probableQuestions", "answerTips", "askBack"]
      }
    },
    schedule: {
      type: "object",
      additionalProperties: false,
      properties: {
        generatedAt: { type: "string" },
        topPriorityJobs: { type: "array", items: { type: "string" } },
        delaySuggestions: { type: "array", items: { type: "string" } },
        dropSuggestions: { type: "array", items: { type: "string" } },
        dailyPlan: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              date: { type: "string" },
              title: { type: "string" },
              tasks: { type: "array", items: { type: "string" } }
            },
            required: ["date", "title", "tasks"]
          }
        }
      },
      required: ["generatedAt", "topPriorityJobs", "delaySuggestions", "dropSuggestions", "dailyPlan"]
    }
  },
  required: ["jobs", "schedule"]
};

async function handleAnalyzeJob(body) {
  const profile = body.profile || {};
  const input = body.input || {};
  const fallback = generateJobAnalysis(profile, input);
  const aiResult = await callOpenAI(buildJobPrompt(profile, input, fallback), "job_analysis", jobSchema);
  return {
    ...fallback,
    ...aiResult,
  };
}

async function handleReplan(body) {
  const profile = body.profile || {};
  const jobs = body.jobs || [];
  const jobsWithFallback = regenerateJobsWithRules(profile, jobs);
  const fallbackSchedule = generateSchedulePlan(profile, jobsWithFallback);
  const aiResult = await callOpenAI(
    buildPlanPrompt(profile, jobsWithFallback, fallbackSchedule),
    "job_replan",
    planSchema
  );
  return {
    jobs: aiResult.jobs,
    schedule: aiResult.schedule,
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "OPTIONS") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      model: ACTIVE_MODEL,
      hasApiKey: Boolean(ACTIVE_API_KEY),
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/analyze-job") {
    try {
      const body = await parseBody(req);
      const result = await handleAnalyzeJob(body);
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 500, { error: error.message });
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/replan") {
    try {
      const body = await parseBody(req);
      const result = await handleReplan(body);
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 500, { error: error.message });
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`AI proxy server listening on http://127.0.0.1:${PORT}`);
});
