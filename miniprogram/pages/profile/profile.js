const storage = require("../../utils/storage");

Page({
  data: {
    profile: {
      name: "",
      education: "",
      targetRolesText: "",
      experiencesText: "",
      projectsText: "",
      skillsText: "",
      preferredIndustryText: "",
      preferredCityText: "",
      jobPriority: "",
    },
  },

  onShow() {
    const profile = storage.getProfile();
    this.setData({
      profile: this.mapProfileToForm(profile),
    });
  },

  mapProfileToForm(profile) {
    return {
      name: profile.name || "",
      education: profile.education || "",
      targetRolesText: (profile.targetRoles || []).join("、"),
      experiencesText: (profile.experiences || []).join("\n"),
      projectsText: (profile.projects || []).join("\n"),
      skillsText: (profile.skills || []).join("、"),
      preferredIndustryText: ((profile.preferences || {}).preferredIndustry || []).join("、"),
      preferredCityText: ((profile.preferences || {}).preferredCity || []).join("、"),
      jobPriority: ((profile.preferences || {}).jobPriority) || "",
    };
  },

  handleInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      [`profile.${field}`]: event.detail.value,
    });
  },

  saveProfile() {
    const { profile } = this.data;
    storage.saveProfile({
      name: profile.name,
      education: profile.education,
      targetRoles: profile.targetRolesText ? profile.targetRolesText.split("、") : [],
      experiences: profile.experiencesText ? profile.experiencesText.split("\n") : [],
      projects: profile.projectsText ? profile.projectsText.split("\n") : [],
      skills: profile.skillsText ? profile.skillsText.split("、") : [],
      preferences: {
        preferredIndustry: profile.preferredIndustryText ? profile.preferredIndustryText.split("、") : [],
        preferredCity: profile.preferredCityText ? profile.preferredCityText.split("、") : [],
        jobPriority: profile.jobPriority,
      },
    });
    storage.refreshDerivedData();

    wx.showToast({
      title: "已保存",
      icon: "success",
    });
  },
});
