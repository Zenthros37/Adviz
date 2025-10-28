const Campaign = require('../models/Campaign');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { validationResult } = require('express-validator');

// Create campaign
const createCampaign = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      platform,
      rewardRate,
      budget,
      category,
      endDate,
      description,
      requirements,
      maxParticipants,
      tags
    } = req.body;

    const campaign = new Campaign({
      brandId: req.user._id,
      brandName: req.user.name,
      title,
      platform,
      rewardRate,
      budget,
      category,
      endDate: new Date(endDate),
      description,
      requirements,
      maxParticipants,
      tags: tags || []
    });

    await campaign.save();

    // Add campaign to user's created campaigns
    await User.findByIdAndUpdate(req.user._id, {
      $push: { createdCampaigns: campaign._id }
    });

    res.status(201).json({
      success: true,
      message: 'Campaign created successfully',
      data: { campaign }
    });
  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating campaign'
    });
  }
};

// Get all campaigns (marketplace)
const getAllCampaigns = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      platform,
      minReward,
      maxReward,
      status = 'live',
      search
    } = req.query;

    const query = { status, isActive: true };

    // Apply filters
    if (category) query.category = category;
    if (platform) query.platform = platform;
    if (minReward) query.rewardRate = { ...query.rewardRate, $gte: parseInt(minReward) };
    if (maxReward) query.rewardRate = { ...query.rewardRate, $lte: parseInt(maxReward) };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brandName: { $regex: search, $options: 'i' } }
      ];
    }

    const campaigns = await Campaign.find(query)
      .populate('brandId', 'name email isVerified')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Campaign.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        campaigns,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching campaigns'
    });
  }
};

// Get single campaign
const getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('brandId', 'name email isVerified bio')
      .populate('participants', 'name email profileImage');

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { campaign }
    });
  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching campaign'
    });
  }
};

// Update campaign
const updateCampaign = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Check if user owns the campaign
    if (campaign.brandId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this campaign'
      });
    }

    const updateData = req.body;
    if (updateData.endDate) {
      updateData.endDate = new Date(updateData.endDate);
    }

    const updatedCampaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Campaign updated successfully',
      data: { campaign: updatedCampaign }
    });
  } catch (error) {
    console.error('Update campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating campaign'
    });
  }
};

// Delete campaign
const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Check if user owns the campaign
    if (campaign.brandId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this campaign'
      });
    }

    await Campaign.findByIdAndDelete(req.params.id);

    // Remove campaign from user's created campaigns
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { createdCampaigns: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Campaign deleted successfully'
    });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting campaign'
    });
  }
};

// Get user's campaigns (business dashboard)
const getUserCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ brandId: req.user._id })
      .populate('participants', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { campaigns }
    });
  } catch (error) {
    console.error('Get user campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching campaigns'
    });
  }
};

// Update campaign views (mock function for MVP)
const updateCampaignViews = async (req, res) => {
  try {
    const { campaignId, views } = req.body;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Update verified views
    campaign.verifiedViews += views;
    
    // Calculate earnings for participants
    const earningsPerParticipant = (views / 1000) * campaign.rewardRate;
    campaign.budgetUsed += earningsPerParticipant * campaign.participants.length;

    await campaign.save();

    // Update participant earnings
    for (const participantId of campaign.participants) {
      await User.findByIdAndUpdate(participantId, {
        $inc: { earnings: earningsPerParticipant }
      });

      // Create transaction record
      await Transaction.create({
        userId: participantId,
        campaignId: campaign._id,
        type: 'earning',
        amount: earningsPerParticipant,
        description: `Earnings from campaign: ${campaign.title}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Campaign views updated successfully',
      data: { campaign }
    });
  } catch (error) {
    console.error('Update campaign views error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating views'
    });
  }
};

module.exports = {
  createCampaign,
  getAllCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  getUserCampaigns,
  updateCampaignViews
};

