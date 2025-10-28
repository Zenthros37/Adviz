const Campaign = require('../models/Campaign');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Get business analytics
const getBusinessAnalytics = async (req, res) => {
  try {
    const { period = 'all' } = req.query;
    
    let dateFilter = {};
    if (period === 'week') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'month') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'year') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } };
    }

    // Get campaigns created by business
    const campaigns = await Campaign.find({
      brandId: req.user._id,
      ...dateFilter
    }).populate('participants', 'name email');

    // Calculate total metrics
    const totalCampaigns = campaigns.length;
    const totalBudget = campaigns.reduce((sum, campaign) => sum + campaign.budget, 0);
    const totalBudgetUsed = campaigns.reduce((sum, campaign) => sum + campaign.budgetUsed, 0);
    const totalViews = campaigns.reduce((sum, campaign) => sum + campaign.verifiedViews, 0);
    const totalParticipants = campaigns.reduce((sum, campaign) => sum + campaign.participants.length, 0);

    // Calculate ROI
    const totalROI = totalBudgetUsed > 0 ? (totalViews / 1000) / totalBudgetUsed * 100 : 0;

    // Get campaign performance data
    const campaignPerformance = campaigns.map(campaign => ({
      id: campaign._id,
      title: campaign.title,
      budget: campaign.budget,
      budgetUsed: campaign.budgetUsed,
      budgetRemaining: campaign.budget - campaign.budgetUsed,
      views: campaign.verifiedViews,
      participants: campaign.participants.length,
      roi: campaign.budgetUsed > 0 ? (campaign.views / 1000) / campaign.budgetUsed * 100 : 0,
      status: campaign.status,
      createdAt: campaign.createdAt
    }));

    // Get monthly performance data
    const monthlyData = await Campaign.aggregate([
      {
        $match: {
          brandId: req.user._id,
          ...dateFilter
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalBudget: { $sum: '$budget' },
          totalBudgetUsed: { $sum: '$budgetUsed' },
          totalViews: { $sum: '$views' },
          campaignCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get category performance
    const categoryPerformance = await Campaign.aggregate([
      {
        $match: {
          brandId: req.user._id,
          ...dateFilter
        }
      },
      {
        $group: {
          _id: '$category',
          totalBudget: { $sum: '$budget' },
          totalBudgetUsed: { $sum: '$budgetUsed' },
          totalViews: { $sum: '$views' },
          campaignCount: { $sum: 1 }
        }
      },
      {
        $sort: { totalBudget: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalCampaigns,
          totalBudget,
          totalBudgetUsed,
          totalViews,
          totalParticipants,
          totalROI,
          budgetRemaining: totalBudget - totalBudgetUsed
        },
        campaignPerformance,
        monthlyData,
        categoryPerformance,
        period
      }
    });
  } catch (error) {
    console.error('Get business analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
};

// Get creator analytics
const getCreatorAnalytics = async (req, res) => {
  try {
    const { period = 'all' } = req.query;
    
    let dateFilter = {};
    if (period === 'week') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'month') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'year') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } };
    }

    // Get joined campaigns
    const campaigns = await Campaign.find({
      participants: req.user._id,
      ...dateFilter
    }).populate('brandId', 'name email');

    // Get earnings transactions
    const earnings = await Transaction.find({
      userId: req.user._id,
      type: 'earning',
      ...dateFilter
    }).populate('campaignId', 'title brandName');

    // Calculate total metrics
    const totalEarnings = earnings.reduce((sum, transaction) => sum + transaction.amount, 0);
    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter(campaign => campaign.status === 'live').length;
    const completedCampaigns = campaigns.filter(campaign => campaign.status === 'completed').length;

    // Get earnings by campaign
    const earningsByCampaign = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'earning',
          ...dateFilter
        }
      },
      {
        $lookup: {
          from: 'campaigns',
          localField: 'campaignId',
          foreignField: '_id',
          as: 'campaign'
        }
      },
      {
        $unwind: '$campaign'
      },
      {
        $group: {
          _id: '$campaignId',
          campaignTitle: { $first: '$campaign.title' },
          brandName: { $first: '$campaign.brandName' },
          totalEarnings: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          avgEarningsPerTransaction: { $avg: '$amount' }
        }
      },
      {
        $sort: { totalEarnings: -1 }
      }
    ]);

    // Get monthly earnings data
    const monthlyEarnings = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'earning',
          ...dateFilter
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalEarnings: { $sum: '$amount' },
          transactionCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get platform performance
    const platformPerformance = await Campaign.aggregate([
      {
        $match: {
          participants: req.user._id,
          ...dateFilter
        }
      },
      {
        $lookup: {
          from: 'transactions',
          localField: '_id',
          foreignField: 'campaignId',
          as: 'transactions'
        }
      },
      {
        $unwind: '$transactions'
      },
      {
        $match: {
          'transactions.type': 'earning',
          'transactions.userId': req.user._id
        }
      },
      {
        $group: {
          _id: '$platform',
          totalEarnings: { $sum: '$transactions.amount' },
          campaignCount: { $sum: 1 },
          avgEarningsPerCampaign: { $avg: '$transactions.amount' }
        }
      },
      {
        $sort: { totalEarnings: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalEarnings,
          totalCampaigns,
          activeCampaigns,
          completedCampaigns,
          avgEarningsPerCampaign: totalCampaigns > 0 ? totalEarnings / totalCampaigns : 0
        },
        earningsByCampaign,
        monthlyEarnings,
        platformPerformance,
        period
      }
    });
  } catch (error) {
    console.error('Get creator analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
};

// Get dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (user.role === 'business') {
      const campaigns = await Campaign.find({ brandId: req.user._id });
      const totalBudget = campaigns.reduce((sum, campaign) => sum + campaign.budget, 0);
      const totalBudgetUsed = campaigns.reduce((sum, campaign) => sum + campaign.budgetUsed, 0);
      const totalViews = campaigns.reduce((sum, campaign) => sum + campaign.verifiedViews, 0);
      const activeCampaigns = campaigns.filter(campaign => campaign.status === 'live').length;

      res.status(200).json({
        success: true,
        data: {
          role: 'business',
          stats: {
            totalCampaigns: campaigns.length,
            activeCampaigns,
            totalBudget,
            totalBudgetUsed,
            totalViews,
            budgetRemaining: totalBudget - totalBudgetUsed
          }
        }
      });
    } else {
      const campaigns = await Campaign.find({ participants: req.user._id });
      const activeCampaigns = campaigns.filter(campaign => campaign.status === 'live').length;
      const completedCampaigns = campaigns.filter(campaign => campaign.status === 'completed').length;

      res.status(200).json({
        success: true,
        data: {
          role: 'creator',
          stats: {
            totalEarnings: user.earnings,
            totalCampaigns: campaigns.length,
            activeCampaigns,
            completedCampaigns
          }
        }
      });
    }
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard stats'
    });
  }
};

module.exports = {
  getBusinessAnalytics,
  getCreatorAnalytics,
  getDashboardStats
};

