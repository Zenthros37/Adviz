const Campaign = require('../models/Campaign');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { validationResult } = require('express-validator');

// Join campaign
const joinCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Check if campaign is active
    if (campaign.status !== 'live' || !campaign.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Campaign is not active'
      });
    }

    // Check if user already joined
    if (campaign.participants.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You have already joined this campaign'
      });
    }

    // Check if campaign has space
    if (campaign.participants.length >= campaign.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: 'Campaign is full'
      });
    }

    // Add user to campaign participants
    campaign.participants.push(req.user._id);
    await campaign.save();

    // Add campaign to user's joined campaigns
    await User.findByIdAndUpdate(req.user._id, {
      $push: { joinedCampaigns: campaignId }
    });

    res.status(200).json({
      success: true,
      message: 'Successfully joined campaign',
      data: { campaign }
    });
  } catch (error) {
    console.error('Join campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while joining campaign'
    });
  }
};

// Leave campaign
const leaveCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Check if user is a participant
    if (!campaign.participants.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are not a participant of this campaign'
      });
    }

    // Remove user from campaign participants
    campaign.participants = campaign.participants.filter(
      participant => participant.toString() !== req.user._id.toString()
    );
    await campaign.save();

    // Remove campaign from user's joined campaigns
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { joinedCampaigns: campaignId }
    });

    res.status(200).json({
      success: true,
      message: 'Successfully left campaign'
    });
  } catch (error) {
    console.error('Leave campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while leaving campaign'
    });
  }
};

// Get creator's joined campaigns
const getMyCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ participants: req.user._id })
      .populate('brandId', 'name email isVerified')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { campaigns }
    });
  } catch (error) {
    console.error('Get my campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching campaigns'
    });
  }
};

// Get creator's earnings
const getEarnings = async (req, res) => {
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

    const transactions = await Transaction.find({
      userId: req.user._id,
      type: 'earning',
      ...dateFilter
    })
      .populate('campaignId', 'title brandName')
      .sort({ createdAt: -1 });

    const totalEarnings = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);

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
          transactionCount: { $sum: 1 }
        }
      },
      {
        $sort: { totalEarnings: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalEarnings,
        transactions,
        earningsByCampaign,
        period
      }
    });
  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching earnings'
    });
  }
};

// Request withdrawal
const requestWithdrawal = async (req, res) => {
  try {
    const { amount, paymentMethod, paymentDetails } = req.body;

    if (amount > req.user.earnings) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient earnings'
      });
    }

    if (amount < 100) {
      return res.status(400).json({
        success: false,
        message: 'Minimum withdrawal amount is ₹100'
      });
    }

    // Create withdrawal transaction
    const transaction = await Transaction.create({
      userId: req.user._id,
      type: 'withdrawal',
      amount,
      status: 'pending',
      paymentMethod,
      paymentDetails,
      description: 'Withdrawal request'
    });

    // Update user earnings (subtract withdrawal amount)
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { earnings: -amount }
    });

    res.status(200).json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      data: { transaction }
    });
  } catch (error) {
    console.error('Request withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing withdrawal'
    });
  }
};

// Get withdrawal history
const getWithdrawalHistory = async (req, res) => {
  try {
    const withdrawals = await Transaction.find({
      userId: req.user._id,
      type: 'withdrawal'
    })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { withdrawals }
    });
  } catch (error) {
    console.error('Get withdrawal history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching withdrawal history'
    });
  }
};

module.exports = {
  joinCampaign,
  leaveCampaign,
  getMyCampaigns,
  getEarnings,
  requestWithdrawal,
  getWithdrawalHistory
};

