const { generateJobAnalysis, generateSchedulePlan, regenerateJobsWithRules } = require("./analysis-fallback");

const API_BASE_URL = "http://127.0.0.1:8787";

function request(path, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE_URL}${path}`,
      method: "POST",
      timeout: 15000,
      header: {
        "content-type": "application/json",
      },
      data,
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300 && res.data) {
          resolve(res.data);
          return;
        }
        reject(new Error(`Request failed with status ${res.statusCode}`));
      },
      fail(error) {
        reject(error);
      },
    });
  });
}

async function analyzeJob(profile, input) {
  try {
    const result = await request("/api/analyze-job", { profile, input });
    return {
      ...result,
      source: "openai",
    };
  } catch (error) {
    return {
      ...generateJobAnalysis(profile, input),
      source: "fallback",
      fallbackReason: error.message || "backend unavailable",
    };
  }
}

async function regenerateAll(profile, jobs) {
  try {
    const result = await request("/api/replan", { profile, jobs });
    return {
      ...result,
      source: "openai",
    };
  } catch (error) {
    const nextJobs = regenerateJobsWithRules(profile, jobs);
    return {
      jobs: nextJobs,
      schedule: generateSchedulePlan(profile, nextJobs),
      source: "fallback",
      fallbackReason: error.message || "backend unavailable",
    };
  }
}

module.exports = {
  analyzeJob,
  generateJobAnalysis,
  generateSchedulePlan,
  regenerateAll,
  regenerateJobsWithRules,
};
