import Ticket from "../../models/Tickets.js";
import WeeklyDraw from "../../models/WeeklyDraw.js";
import User from "../../models/User.js";

/**
 * Returns the Monday 00:00:00 and Sunday 23:59:59 of the current ISO week.
 */
const getCurrentWeekRange = () => {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  // Shift so week starts on Monday
  const diffToMonday = (dayOfWeek + 6) % 7;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - diffToMonday);
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  return { weekStart, weekEnd };
};

/**
 * Build a short label like "Jun 9" for a given date.
 */
const shortDateLabel = (date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

// ADMIN DASHBOARD STATS
export const getLotteryStats = async (req, res) => {
  try {
    const { weekStart, weekEnd } = getCurrentWeekRange();

    // ── 1. Total registered customers ─────────────────────────────────────
    const totalUsers = await User.countDocuments();

    // ── 2. Tickets sold in current week ───────────────────────────────────
    const weeklyTicketsSold = await Ticket.countDocuments({
      purchaseDate: { $gte: weekStart, $lt: weekEnd },
    });

    // ── 3. Revenue for current week (sum of ticket prices) ────────────────
    const weeklyRevenueAgg = await Ticket.aggregate([
      { $match: { purchaseDate: { $gte: weekStart, $lt: weekEnd } } },
      { $group: { _id: null, total: { $sum: "$price" } } },
    ]);
    const weeklyRevenue = weeklyRevenueAgg[0]?.total || 0;

    // ── 4. Current prize pool (active draw) ───────────────────────────────
    const activeDraw = await WeeklyDraw.findOne({ status: "ACTIVE" });
    const currentPrizePool = activeDraw?.prizePool || 0;

    // ── 5 & 6. Last completed draw: winners count + total payout ──────────
    const lastCompletedDraw = await WeeklyDraw.findOne({ status: "COMPLETED" })
      .sort({ endDate: -1 })
      .populate("winnerUserId", "email");

    const winnersFromLastDraw = lastCompletedDraw?.winnersCount || 0;
    // Total payout = prize pool paid out in the last draw
    const payoutFromLastDraw = lastCompletedDraw?.prizePool || 0;

    // ── 7. Weekly revenue chart — last 6 calendar weeks ───────────────────
    const weeklyRevenueChart = [];
    for (let i = 5; i >= 0; i--) {
      const wStart = new Date(weekStart);
      wStart.setDate(weekStart.getDate() - i * 7);
      const wEnd = new Date(wStart);
      wEnd.setDate(wStart.getDate() + 7);

      const agg = await Ticket.aggregate([
        { $match: { purchaseDate: { $gte: wStart, $lt: wEnd } } },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$price" },
            tickets: { $sum: 1 },
          },
        },
      ]);

      weeklyRevenueChart.push({
        week: shortDateLabel(wStart),
        revenue: agg[0]?.revenue || 0,
        tickets: agg[0]?.tickets || 0,
      });
    }

    // ── 8. Ticket package distribution for current week ───────────────────
    // Group by price tier since there is no packageType field on Ticket model.
    // Adjust the price brackets to match your actual ticket prices.
    const distAgg = await Ticket.aggregate([
      { $match: { purchaseDate: { $gte: weekStart, $lt: weekEnd } } },
      {
        $group: {
          _id: "$price",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const totalDistTickets = distAgg.reduce((s, d) => s + d.count, 0);
    const ticketDistribution = distAgg.map((d) => ({
      package: `$${d._id}`,
      count: d.count,
      percentage:
        totalDistTickets > 0
          ? Math.round((d.count / totalDistTickets) * 100)
          : 0,
    }));

    // ── Extra aggregate fields kept for backwards compatibility ───────────
    const totalDraws = await WeeklyDraw.countDocuments();
    const completedDraws = await WeeklyDraw.countDocuments({ status: "COMPLETED" });

    const allTimeRevenueAgg = await WeeklyDraw.aggregate([
      { $group: { _id: null, total: { $sum: "$totalRevenue" } } },
    ]);
    const totalRevenue = allTimeRevenueAgg[0]?.total || 0;

    const recentWinners = await WeeklyDraw.find({ status: "COMPLETED" })
      .sort({ endDate: -1 })
      .limit(5)
      .populate("winnerUserId", "email");

    const stats = {
      // ── Required KPIs ──────────────────────────────────────────────────
      totalUsers,
      weeklyTicketsSold,
      weeklyRevenue,
      currentPrizePool,
      winnersFromLastDraw,
      payoutFromLastDraw,

      // ── Chart data ─────────────────────────────────────────────────────
      weeklyRevenueChart,   // array of { week, revenue, tickets }
      ticketDistribution,   // array of { package, count, percentage }

      // ── Extra / legacy fields ──────────────────────────────────────────
      totalRevenue,
      totalDraws,
      completedDraws,
      activeDraw: activeDraw || null,
      lastCompletedDraw: lastCompletedDraw || null,
      recent: { winners: recentWinners },
    };

    return res.json({ success: true, stats });
  } catch (error) {
    console.error("ADMIN STATS ERROR:", error);
    return res.status(500).json({ message: "Failed to fetch admin stats" });
  }
};

export const getRecentWinners = async (req, res) => {
  try {
    const winners = await WeeklyDraw.find({ status: "COMPLETED" })
      .sort({ endDate: -1 })
      .limit(10)
      .populate("winnerUserId", "email");
    res.json({ success: true, winners });
  } catch (error) {
    console.error("GET WINNERS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch winners" });
  }
};

// ── User Management ──────────────────────────────────────────────────────────

export const getUsers = async (req, res) => {
  try {
    const page     = Math.max(1, parseInt(req.query.page)  || 1);
    const limit    = Math.min(100, parseInt(req.query.limit) || 20);
    const search   = (req.query.search || "").trim();
    const role     = req.query.role   || "";   // "Customer" | "Admin" | ""
    const status   = req.query.status || "";   // "ACTIVE" | "SUSPENDED" | "INACTIVE" | ""

    const filter = {};
    if (search)  filter.email  = { $regex: search, $options: "i" };
    if (role)    filter.role   = role;
    if (status)  filter.status = status;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("email role status walletBalance emailVerified loginCount lastLogin createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    // Per-user ticket counts in one aggregation
    const userIds = users.map((u) => u._id);
    const ticketCounts = await Ticket.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]);
    const ticketMap = Object.fromEntries(ticketCounts.map((t) => [t._id.toString(), t.count]));

    const payload = users.map((u) => ({
      id:            u._id,
      email:         u.email,
      role:          u.role,
      status:        u.status,
      walletBalance: u.walletBalance,
      emailVerified: u.emailVerified,
      loginCount:    u.loginCount,
      lastLogin:     u.lastLogin,
      createdAt:     u.createdAt,
      ticketCount:   ticketMap[u._id.toString()] || 0,
    }));

    // Summary stats (unfiltered)
    const [totalAll, totalActive, totalAdmins, newThisWeek] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: "ACTIVE" }),
      User.countDocuments({ role: "Admin" }),
      User.countDocuments({
        createdAt: {
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    return res.json({
      success: true,
      users: payload,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
      stats: { totalAll, totalActive, totalAdmins, newThisWeek },
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["ACTIVE", "SUSPENDED", "INACTIVE"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    // Prevent admin from suspending themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot change your own status" });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { status },
      { new: true, select: "email role status walletBalance createdAt" }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, user, message: `User ${status.toLowerCase()} successfully` });
  } catch (error) {
    console.error("UPDATE USER STATUS ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to update user status" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot delete your own account" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.role === "Admin") {
      return res.status(400).json({ success: false, message: "Cannot delete an admin account" });
    }

    await User.findByIdAndDelete(id);

    return res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);
    return res.status(500).json({ success: false, message: "Failed to delete user" });
  }
};