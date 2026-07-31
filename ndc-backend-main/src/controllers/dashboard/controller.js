const ContactUsForm = require("../../models/contactUsForm/model");
const Blog = require("../../models/blog/model");
const Home = require("../../models/home/model");
const AuditLog = require("../../models/auditLog/model");

exports.getStats = async (req, res, next) => {
  try {
    const contactUsCount = await ContactUsForm.countDocuments();
    const blogsCount = await Blog.countDocuments();
    
    // Fetch notifications from Home model
    const homeDoc = await Home.findOne();
    let allNotifications = [];
    if (homeDoc && homeDoc.data && homeDoc.data.NotificationsData && homeDoc.data.NotificationsData.NotificationTabs) {
      homeDoc.data.NotificationsData.NotificationTabs.forEach(tab => {
        if (tab.Data && Array.isArray(tab.Data)) {
          allNotifications.push(...tab.Data);
        }
      });
    }
    
    const recentNotifications = allNotifications;
    
    // Get latest department logs
    const departmentLogs = await AuditLog.find({ resource: { $regex: "department", $options: "i" } })
      .sort({ createdAt: -1 })
      .limit(10);
      
    // Get latest other logs
    const otherLogs = await AuditLog.find({ resource: { $not: { $regex: "department", $options: "i" } } })
      .sort({ createdAt: -1 })
      .limit(10);
      
    res.json({
      contactUsCount,
      blogsCount,
      notificationsCount: recentNotifications.length,
      recentNotifications: recentNotifications.slice(0, 5),
      departmentLogs,
      otherLogs
    });
  } catch (error) {
    next(error);
  }
};
