const storage = require("../../utils/storage");

Page({
  data: {
    schedule: { dailyPlan: [] },
    jobs: [],
  },

  onShow() {
    storage.initializeMockData();
    const { schedule, jobs } = storage.refreshDerivedData();
    this.setData({
      schedule,
      jobs,
    });
  },

  goToJobDetail(event) {
    const { id } = event.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/job-detail/job-detail?id=${id}`,
    });
  },
});
