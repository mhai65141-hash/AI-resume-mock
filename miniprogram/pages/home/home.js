const storage = require("../../utils/storage");
const { JOB_STATUS } = require("../../utils/constants");

Page({
  data: {
    profile: {},
    jobs: [],
    schedule: { dailyPlan: [] },
    priorityCount: 0,
    nextInterview: null,
    delayCount: 0,
  },

  onShow() {
    storage.initializeMockData();
    const { profile, jobs, schedule } = storage.refreshDerivedData();
    const nextInterview = jobs[0] || null;
    const priorityCount = jobs.filter((job) => job.status === JOB_STATUS.PRIORITY).length;
    const delayCount = jobs.filter((job) => job.status !== JOB_STATUS.PRIORITY && job.status !== JOB_STATUS.NORMAL).length;

    this.setData({
      profile,
      jobs: jobs.slice(0, 3),
      schedule,
      priorityCount,
      nextInterview,
      delayCount,
    });
  },

  goToAddJob() {
    wx.navigateTo({
      url: "/pages/add-job/add-job",
    });
  },

  goToJobDetail(event) {
    const { id } = event.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/job-detail/job-detail?id=${id}`,
    });
  },
});
