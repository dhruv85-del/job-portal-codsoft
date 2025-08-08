const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Job = require('../models/Job');
const User = require('../models/User');
const { authenticateToken, requireEmployer, requireOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/jobs
// @desc    Get all jobs with search and filters
// @access  Public
router.get('/', [
  query('search').optional().trim(),
  query('location').optional().trim(),
  query('type').optional().isIn(['full-time', 'part-time', 'contract', 'internship', 'freelance']),
  query('experience').optional().isIn(['entry', 'junior', 'mid', 'senior', 'executive']),
  query('industry').optional().trim(),
  query('remote').optional().isBoolean(),
  query('minSalary').optional().isNumeric(),
  query('maxSalary').optional().isNumeric(),
  query('page').optional().isNumeric(),
  query('limit').optional().isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      search,
      location,
      type,
      experience,
      industry,
      remote,
      minSalary,
      maxSalary,
      page = 1,
      limit = 10
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    // Text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Location filter
    if (location) {
      filter['location.city'] = { $regex: location, $options: 'i' };
    }

    // Remote filter
    if (remote !== undefined) {
      filter['location.remote'] = remote === 'true';
    }

    // Other filters
    if (type) filter.type = type;
    if (experience) filter.experience = experience;
    if (industry) filter.industry = { $regex: industry, $options: 'i' };

    // Salary filter
    if (minSalary || maxSalary) {
      filter.salary = {};
      if (minSalary) filter.salary.$gte = parseInt(minSalary);
      if (maxSalary) filter.salary.$lte = parseInt(maxSalary);
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const jobs = await Job.find(filter)
      .populate('employer', 'firstName lastName company.name company.logo')
      .sort({ createdAt: -1, isFeatured: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Job.countDocuments(filter);

    res.json({
      jobs,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        hasNext: skip + jobs.length < total,
        hasPrev: parseInt(page) > 1
      },
      total
    });

  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/featured
// @desc    Get featured jobs
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const featuredJobs = await Job.find({ isActive: true, isFeatured: true })
      .populate('employer', 'firstName lastName company.name company.logo')
      .sort({ createdAt: -1 })
      .limit(6);

    res.json({ jobs: featuredJobs });
  } catch (error) {
    console.error('Get featured jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get specific job by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'firstName lastName company.name company.logo company.website company.description');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (!job.isActive) {
      return res.status(404).json({ message: 'Job is no longer active' });
    }

    // Increment views
    await job.incrementViews();

    res.json({ job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs
// @desc    Create a new job posting
// @access  Private (Employer only)
router.post('/', [
  authenticateToken,
  requireEmployer,
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('description').trim().notEmpty().withMessage('Job description is required'),
  body('location.city').trim().notEmpty().withMessage('City is required'),
  body('location.country').trim().notEmpty().withMessage('Country is required'),
  body('type').isIn(['full-time', 'part-time', 'contract', 'internship', 'freelance']),
  body('experience').isIn(['entry', 'junior', 'mid', 'senior', 'executive']),
  body('salary.min').isNumeric().withMessage('Minimum salary is required'),
  body('salary.max').isNumeric().withMessage('Maximum salary is required'),
  body('industry').trim().notEmpty().withMessage('Industry is required'),
  body('requirements').isArray().optional(),
  body('responsibilities').isArray().optional(),
  body('benefits').isArray().optional(),
  body('skills').isArray().optional(),
  body('applicationDeadline').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const jobData = {
      ...req.body,
      employer: req.user._id,
      company: {
        name: req.user.company.name,
        logo: req.user.company.logo,
        website: req.user.company.website
      }
    };

    const job = new Job(jobData);
    await job.save();

    // Populate employer info for response
    await job.populate('employer', 'firstName lastName company.name company.logo');

    res.status(201).json({
      message: 'Job posted successfully',
      job
    });

  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update a job posting
// @access  Private (Job owner only)
router.put('/:id', [
  authenticateToken,
  requireEmployer,
  requireOwnership(Job),
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('location.city').optional().trim().notEmpty(),
  body('location.country').optional().trim().notEmpty(),
  body('type').optional().isIn(['full-time', 'part-time', 'contract', 'internship', 'freelance']),
  body('experience').optional().isIn(['entry', 'junior', 'mid', 'senior', 'executive']),
  body('salary.min').optional().isNumeric(),
  body('salary.max').optional().isNumeric(),
  body('industry').optional().trim().notEmpty(),
  body('requirements').optional().isArray(),
  body('responsibilities').optional().isArray(),
  body('benefits').optional().isArray(),
  body('skills').optional().isArray(),
  body('applicationDeadline').optional().isISO8601(),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('employer', 'firstName lastName company.name company.logo');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({
      message: 'Job updated successfully',
      job
    });

  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job posting
// @access  Private (Job owner only)
router.delete('/:id', [
  authenticateToken,
  requireEmployer,
  requireOwnership(Job)
], async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ message: 'Job deleted successfully' });

  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/employer/my-jobs
// @desc    Get jobs posted by the current employer
// @access  Private (Employer only)
router.get('/employer/my-jobs', [
  authenticateToken,
  requireEmployer
], async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const jobs = await Job.find({ employer: req.user._id })
      .populate('employer', 'firstName lastName company.name company.logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments({ employer: req.user._id });

    res.json({
      jobs,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        hasNext: skip + jobs.length < total,
        hasPrev: parseInt(page) > 1
      },
      total
    });

  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/industries
// @desc    Get all unique industries
// @access  Public
router.get('/industries', async (req, res) => {
  try {
    const industries = await Job.distinct('industry', { isActive: true });
    res.json({ industries: industries.sort() });
  } catch (error) {
    console.error('Get industries error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
