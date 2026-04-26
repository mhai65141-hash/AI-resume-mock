const storage = require("../../utils/storage");

Page({
  data: {
    job: null,
  },

  onLoad(options) {
    storage.initializeMockData();
    storage.refreshDerivedData();
    const job = storage.getJobById(options.id);
    this.setData({
      job,
    });
  },
});
