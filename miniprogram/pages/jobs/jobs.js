const storage = require("../../utils/storage");

Page({
  data: {
    filter: "全部",
    jobs: [],
    filters: ["全部", "优先准备", "正常推进", "建议延期", "建议放弃"],
  },

  onShow() {
    storage.initializeMockData();
    storage.refreshDerivedData();
    this.loadJobs();
  },

  loadJobs() {
    const allJobs = storage.getJobs();
    const jobs = this.data.filter === "全部"
      ? allJobs
      : allJobs.filter((job) => job.status === this.data.filter);

    this.setData({
      jobs,
    });
  },

  changeFilter(event) {
    this.setData({
      filter: event.currentTarget.dataset.filter,
    });
    this.loadJobs();
  },

  goToJobDetail(event) {
    const { id } = event.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/job-detail/job-detail?id=${id}`,
    });
  },

  goToAddJob() {
    wx.navigateTo({
      url: "/pages/add-job/add-job",
    });
  },
});
