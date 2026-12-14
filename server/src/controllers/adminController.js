const adminService = require('../services/adminService');

async function getStats(_req, res, next) {
  try {
    const stats = await adminService.getDashboardStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

async function listUsers(_req, res, next) {
  try {
    const users = await adminService.listUsers();
    res.json({
      success: true,
      data: { users },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStats,
  listUsers,
};
