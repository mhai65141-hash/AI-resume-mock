const { mockProfile, mockJobs, mockSchedule } = require("./mock");
const { generateSchedulePlan, regenerateAll, regenerateJobsWithRules } = require("../services/ai");

const PROFILE_KEY = "ai_job_profile";
const JOBS_KEY = "ai_job_jobs";
const SCHEDULE_KEY = "ai_job_schedule";

function getProfile() {
  return wx.getStorageSync(PROFILE_KEY) || { ...mockProfile };
}

function saveProfile(profile) {
  wx.setStorageSync(PROFILE_KEY, profile);
}

function getJobs() {
  return wx.getStorageSync(JOBS_KEY) || [...mockJobs];
}

function saveJobs(jobs) {
  wx.setStorageSync(JOBS_KEY, jobs);
}

function getJobById(id) {
  return getJobs().find((job) => job.id === id);
}

function addJob(job) {
  const jobs = getJobs();
  const nextJobs = [{ ...job }, ...jobs];
  saveJobs(nextJobs);
  saveSchedule(generateSchedulePlan(getProfile(), nextJobs));
  return nextJobs;
}

function getSchedule() {
  return wx.getStorageSync(SCHEDULE_KEY) || { ...mockSchedule };
}

function saveSchedule(schedule) {
  wx.setStorageSync(SCHEDULE_KEY, schedule);
}

function initializeMockData() {
  if (!wx.getStorageSync(PROFILE_KEY)) {
    saveProfile({ ...mockProfile });
  }
  if (!wx.getStorageSync(JOBS_KEY)) {
    saveJobs([...mockJobs]);
  }
  if (!wx.getStorageSync(SCHEDULE_KEY)) {
    saveSchedule({ ...mockSchedule });
  }
}

function refreshDerivedData() {
  const profile = getProfile();
  const jobs = regenerateJobsWithRules(profile, getJobs());
  saveJobs(jobs);
  saveSchedule(generateSchedulePlan(profile, jobs));
  return {
    profile,
    jobs,
    schedule: getSchedule(),
  };
}

async function refreshDerivedDataWithAI() {
  const profile = getProfile();
  const currentJobs = getJobs();
  const result = await regenerateAll(profile, currentJobs);
  saveJobs(result.jobs);
  saveSchedule(result.schedule);
  return {
    profile,
    jobs: result.jobs,
    schedule: result.schedule,
    source: result.source,
    fallbackReason: result.fallbackReason,
  };
}

module.exports = {
  addJob,
  getJobById,
  getJobs,
  getProfile,
  getSchedule,
  initializeMockData,
  refreshDerivedData,
  refreshDerivedDataWithAI,
  saveJobs,
  saveProfile,
  saveSchedule,
};
