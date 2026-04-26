const storage = require("../../utils/storage");
const { analyzeJob } = require("../../services/ai");

Page({
  data: {
    form: {
      company: "",
      title: "",
      jdText: "",
      interviewDate: "",
      interviewRound: "一面",
      interestLevel: "3",
    },
    submitting: false,
  },

  handleInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      [`form.${field}`]: event.detail.value,
    });
  },

  async submitJob() {
    const { form } = this.data;

    if (!form.company || !form.title || !form.jdText || !form.interviewDate) {
      wx.showToast({
        title: "请先填写完整信息",
        icon: "none",
      });
      return;
    }

    this.setData({ submitting: true });
    const profile = storage.getProfile();
    const analysis = await analyzeJob(profile, form);
    const job = {
      id: `job-${Date.now()}`,
      company: form.company,
      title: form.title,
      jdText: form.jdText,
      interviewDate: form.interviewDate,
      interviewRound: form.interviewRound,
      interestLevel: Number(form.interestLevel),
      ...analysis,
    };

    storage.addJob(job);
    this.setData({ submitting: false });
    wx.showToast({
      title: analysis.source === "openai" ? "AI 分析已生成" : "已回退本地分析",
      icon: "success",
    });

    setTimeout(() => {
      wx.redirectTo({
        url: `/pages/job-detail/job-detail?id=${job.id}`,
      });
    }, 500);
  },
});
