// services/admin.service.js
import Ticket from "../models/Tickets.js";
import WeeklyDraw from "../models/WeeklyDraw.js";
import User from "../models/User.js";
import WalletTransaction from "../models/WalletTransactions.js";

// Get week start and end dates
const getWeekRange = (date = new Date()) => {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  
  return { weekStart: start, weekEnd: end };
};

// Get week number
const getWeekNumber = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const week1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
};

// Get weekly revenue chart data
export const getWeeklyRevenueChartService = async (weeksCount = 6) => {
  const now = new Date();
  const weeklyData = [];
  
  for (let i = weeksCount - 1; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (now.getDay() + (i * 7)));
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    
    const weekNumber = getWeekNumber(weekStart);
    
    const revenueAgg = await Ticket.aggregate([
      {
        $match: {
          purchaseDate: {
            $gte: weekStart,
            $lt: weekEnd
          }
        }
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: "$price" },
          count: { $sum: 1 }
        }
      }
    ]);
    
    const drawAgg = await WeeklyDraw.aggregate([
      {
        $match: {
          startDate: { $gte: weekStart },
          endDate: { $lt: weekEnd }
        }
      },
      {
        $group: {
          _id: null,
          prizePool: { $sum: "$prizePool" },
          winners: { $sum: "$winnersCount" }
        }
      }
    ]);
    
    weeklyData.push({
      week: `Week ${weekNumber}`,
      weekStart: weekStart.toISOString().split('T')[0],
      weekEnd: weekEnd.toISOString().split('T')[0],
      revenue: revenueAgg[0]?.revenue || 0,
      ticketsSold: revenueAgg[0]?.count || 0,
      prizePool: drawAgg[0]?.prizePool || 0,
      winners: drawAgg[0]?.winners || 0
    });
  }
  
  return weeklyData;
};

// Get ticket package distribution
export const getTicketPackageDistributionService = async (weekStart, weekEnd) => {
  const distribution = await Ticket.aggregate([
    {
      $match: {
        purchaseDate: {
          $gte: weekStart,
          $lt: weekEnd
        }
      }
    },
    {
      $group: {
        _id: "$packageType",
        count: { $sum: 1 },
        revenue: { $sum: "$price" }
      }
    },
    {
      $project: {
        package: "$_id",
        count: 1,
        revenue: 1,
        percentage: {
          $multiply: [
            { $divide: ["$count", { $sum: "$count" }] },
            100
          ]
        }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
  
  if (distribution.length === 0) {
    return [
      { package: "Single", count: 0, revenue: 0, percentage: 0 },
      { package: "5-Pack", count: 0, revenue: 0, percentage: 0 },
      { package: "10-Pack", count: 0, revenue: 0, percentage: 0 },
    ];
  }
  
  return distribution;
};

// Get total revenue
export const getTotalRevenueService = async () => {
  const result = await Ticket.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: "$price" }
      }
    }
  ]);
  return result[0]?.total || 0;
};

// Get total wallet balance
export const getTotalWalletBalanceService = async () => {
  const result = await User.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: "$walletBalance" }
      }
    }
  ]);
  return result[0]?.total || 0;
};

// Get recent winners
export const getRecentWinnersService = async (limit = 10) => {
  const winners = await WeeklyDraw.find({
    status: "COMPLETED",
    winnerUserId: { $ne: null }
  })
  .sort({ endDate: -1 })
  .limit(limit)
  .populate("winnerUserId", "name email phone");
  
  return winners;
};

// Get all lottery stats
export const getLotteryStatsService = async () => {
  // Get current week range
  const { weekStart, weekEnd } = getWeekRange();

  // 1. TOTAL REGISTERED CUSTOMERS
  const totalUsers = await User.countDocuments();

  // 2. TOTAL TICKETS SOLD IN CURRENT WEEK
  const weeklyTicketsSold = await Ticket.countDocuments({
    purchaseDate: {
      $gte: weekStart,
      $lt: weekEnd
    }
  });

  // 3. TOTAL REVENUE FOR CURRENT WEEK
  const weeklyRevenueAgg = await Ticket.aggregate([
    {
      $match: {
        purchaseDate: {
          $gte: weekStart,
          $lt: weekEnd
        }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$price" }
      }
    }
  ]);
  const weeklyRevenue = weeklyRevenueAgg[0]?.totalRevenue || 0;

  // 4. CURRENT PRIZE POOL
  const activeDraw = await WeeklyDraw.findOne({
    status: "ACTIVE"
  });
  const currentPrizePool = activeDraw?.prizePool || 0;

  // 5. LAST COMPLETED DRAW
  const lastCompletedDraw = await WeeklyDraw.findOne({
    status: "COMPLETED"
  })
  .sort({ endDate: -1 })
  .populate("winnerUserId", "name email");
  
  const winnersFromLastDraw = lastCompletedDraw?.winnersCount || 0;
  const payoutFromLastDraw = lastCompletedDraw?.prizePool || 0;

  // 6. WEEKLY REVENUE CHART (Last 6 weeks)
  const weeklyRevenueChart = await getWeeklyRevenueChartService(6);

  // 7. TICKET PACKAGE DISTRIBUTION (Current week)
  const ticketDistribution = await getTicketPackageDistributionService(weekStart, weekEnd);

  // Additional metrics
  const totalRevenue = await getTotalRevenueService();
  const totalDraws = await WeeklyDraw.countDocuments();
  const completedDraws = await WeeklyDraw.countDocuments({ status: "COMPLETED" });
  const totalWalletBalance = await getTotalWalletBalanceService();
  const recentWinners = await getRecentWinnersService(10);

  return {
    // Core KPIs
    totalUsers,
    weeklyTicketsSold,
    weeklyRevenue,
    currentPrizePool,
    winnersFromLastDraw,
    payoutFromLastDraw,
    
    // Chart Data
    weeklyRevenueChart,
    ticketDistribution,
    
    // Additional Metrics
    totalRevenue,
    totalDraws,
    completedDraws,
    totalWalletBalance,
    activeDraw: activeDraw || null,
    lastCompletedDraw: lastCompletedDraw || null,
    recentWinners,
  };
};

// Get detailed draw information
export const getDrawDetailsService = async (drawId) => {
  const draw = await WeeklyDraw.findById(drawId)
    .populate("winnerUserId", "name email phone");
    
  if (!draw) {
    throw new Error('Draw not found');
  }
  
  const tickets = await Ticket.find({ drawId: drawId })
    .populate("userId", "name email");
    
  return {
    draw,
    tickets: {
      total: tickets.length,
      list: tickets
    }
  };
};

// Get revenue breakdown
export const getRevenueBreakdownService = async (period = 'month') => {
  let groupBy;
  
  switch(period) {
    case 'week':
      groupBy = { 
        year: { $year: "$purchaseDate" },
        week: { $week: "$purchaseDate" }
      };
      break;
    case 'month':
      groupBy = {
        year: { $year: "$purchaseDate" },
        month: { $month: "$purchaseDate" }
      };
      break;
    case 'year':
      groupBy = {
        year: { $year: "$purchaseDate" }
      };
      break;
    default:
      groupBy = {
        year: { $year: "$purchaseDate" },
        month: { $month: "$purchaseDate" }
      };
  }
  
  const breakdown = await Ticket.aggregate([
    {
      $group: {
        _id: groupBy,
        revenue: { $sum: "$price" },
        tickets: { $sum: 1 }
      }
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1, "_id.week": 1 }
    }
  ]);
  
  return breakdown;
};

// Get user growth over time
export const getUserGrowthService = async (period = 'month') => {
  let groupBy;
  
  switch(period) {
    case 'week':
      groupBy = { 
        year: { $year: "$createdAt" },
        week: { $week: "$createdAt" }
      };
      break;
    case 'month':
      groupBy = {
        year: { $year: "$createdAt" },
        month: { $month: "$createdAt" }
      };
      break;
    case 'year':
      groupBy = {
        year: { $year: "$createdAt" }
      };
      break;
    default:
      groupBy = {
        year: { $year: "$createdAt" },
        month: { $month: "$createdAt" }
      };
  }
  
  const growth = await User.aggregate([
    {
      $group: {
        _id: groupBy,
        newUsers: { $sum: 1 }
      }
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1, "_id.week": 1 }
    }
  ]);
  
  return growth;
};

// Get top spenders
export const getTopSpendersService = async (limit = 10) => {
  const topSpenders = await Ticket.aggregate([
    {
      $group: {
        _id: "$userId",
        totalSpent: { $sum: "$price" },
        ticketCount: { $sum: 1 }
      }
    },
    {
      $sort: { totalSpent: -1 }
    },
    {
      $limit: limit
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user"
      }
    },
    {
      $unwind: "$user"
    },
    {
      $project: {
        userId: "$_id",
        name: "$user.name",
        email: "$user.email",
        totalSpent: 1,
        ticketCount: 1
      }
    }
  ]);
  
  return topSpenders;
};

// Get wallet statistics
export const getWalletStatisticsService = async () => {
  const stats = await WalletTransaction.aggregate([
    {
      $group: {
        _id: "$type",
        totalAmount: { $sum: "$amount" },
        count: { $sum: 1 }
      }
    }
  ]);
  
  const totalDeposits = stats
    .filter(s => s._id === 'PAYMENT')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);
    
  const totalSpent = stats
    .filter(s => s._id === 'TICKET_PURCHASE')
    .reduce((acc, curr) => acc + Math.abs(curr.totalAmount), 0);
    
  const totalWon = stats
    .filter(s => s._id === 'WIN')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);
    
  return {
    totalDeposits,
    totalSpent,
    totalWon,
    byType: stats
  };
};