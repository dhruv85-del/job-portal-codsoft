const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { authenticateToken, requireJobSeeker, requireEmployer, requireOwnership } = require('../middleware/auth');
const { sendApplicationNotification, sendApplicationStatusUpdate, sendInterviewInvitation } = require('../services/emailService');

const router = express.Router();

// @route   POST /api/applications
// @desc    Submit a job application
// @access  Private (Job seeker only)
router.post('/', [
  authenticateToken,
  requireJobSeeker,
  body('jobId').isMongoId().withMessage('Valid job ID is required'),
  body('coverLetter').trim().notEmpty().withMessage('Cover letter is required'),
  body('expectedSalary').isNumeric().withMessage('Expected salary is required'),
  body('availability').optional().isIn(['immediate', '2-weeks', '1-month', '3-months', 'negotiable']),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { jobId, coverLetter, expectedSalary, availability, notes } = req.body;

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (!job.isActive) {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    // Check if user has already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

    // Create application
    const applicationData = {
      job: jobId,
      applicant: req.user._id,
      employer: job.employer,
      coverLetter,
      expectedSalary,
      availability: availability || 'negotiable',
      notes: {
        applicant: notes
      }
    };

    // Add resume if user has one
    if (req.user.resume) {
      applicationData.resume = req.user.resume;
    }

    const application = new Application(applicationData);
    await application.save();

    // Increment job applications count
    await job.incrementApplications();

    // Populate related data
    await application.populate([
      { path: 'job', select: 'title company.name' },
      { path: 'applicant', select: 'firstName lastName email' },
      { path: 'employer', select: 'firstName lastName email company.name' }
    ]);

    // Send notification email to employer
    try {
      await sendApplicationNotification(
        application.employer.email,
        application.job.title,
        `${application.applicant.firstName} ${application.applicant.lastName}`,
        application.job.company.name
      );
    } catch (emailError) {
      console.error('Application notification email failed:', emailError);
    }

    res.status(201).json({
      message: 'Application submitted successfully',
      application
    });

  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/user
// @desc    Get applications submitted by the current user
// @access  Private (Job seeker only)
router.get('/user', [
  authenticateToken,
  requireJobSeeker
], async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { applicant: req.user._id };
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate('job', 'title company.name location type experience salary')
      .populate('employer', 'firstName lastName company.name company.logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(filter);

    res.json({
      applications,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        hasNext: skip + applications.length < total,
        hasPrev: parseInt(page) > 1
      },
      total
    });

  } catch (error) {
    console.error('Get user applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get applications for a specific job (employer only)
// @access  Private (Job owner only)
router.get('/job/:jobId', [
  authenticateToken,
  requireEmployer
], async (req, res) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Verify job ownership
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const filter = { job: jobId };
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate('applicant', 'firstName lastName email phone skills experience education resume')
      .populate('job', 'title company.name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Application.countDocuments(filter);

    res.json({
      applications,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        hasNext: skip + applications.length < total,
        hasPrev: parseInt(page) > 1
      },
      total
    });

  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/:id
// @desc    Get specific application details
// @access  Private (Application owner or job owner)
router.get('/:id', [
  authenticateToken
], async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job', 'title company.name location type experience salary description')
      .populate('applicant', 'firstName lastName email phone skills experience education resume')
      .populate('employer', 'firstName lastName email company.name company.logo');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if user has access to this application
    const isApplicant = application.applicant._id.toString() === req.user._id.toString();
    const isEmployer = application.employer._id.toString() === req.user._id.toString();

    if (!isApplicant && !isEmployer) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ application });

  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status (employer only)
// @access  Private (Job owner only)
router.put('/:id/status', [
  authenticateToken,
  requireEmployer,
  body('status').isIn(['pending', 'reviewed', 'shortlisted', 'interviewed', 'accepted', 'rejected']),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, notes } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('job', 'title company.name')
      .populate('applicant', 'firstName lastName email')
      .populate('employer', 'firstName lastName email');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify job ownership
    if (application.employer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update application
    application.status = status;
    if (notes) {
      application.notes.employer = notes;
    }
    await application.save();

    // Send status update email to applicant
    try {
      await sendApplicationStatusUpdate(
        application.applicant.email,
        application.job.title,
        application.job.company.name,
        status
      );
    } catch (emailError) {
      console.error('Status update email failed:', emailError);
    }

    res.json({
      message: 'Application status updated successfully',
      application
    });

  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/applications/:id/interview
// @desc    Schedule an interview (employer only)
// @access  Private (Job owner only)
router.post('/:id/interview', [
  authenticateToken,
  requireEmployer,
  body('scheduled').isISO8601().withMessage('Valid interview date is required'),
  body('type').isIn(['phone', 'video', 'in-person']),
  body('location').optional().trim(),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { scheduled, type, location, notes } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('job', 'title company.name')
      .populate('applicant', 'firstName lastName email')
      .populate('employer', 'firstName lastName email');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify job ownership
    if (application.employer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Schedule interview
    await application.scheduleInterview(scheduled, type, location, notes);

    // Send interview invitation email
    try {
      await sendInterviewInvitation(
        application.applicant.email,
        application.job.title,
        application.job.company.name,
        { scheduled, type, location, notes }
      );
    } catch (emailError) {
      console.error('Interview invitation email failed:', emailError);
    }

    res.json({
      message: 'Interview scheduled successfully',
      application
    });

  } catch (error) {
    console.error('Schedule interview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/applications/:id/withdraw
// @desc    Withdraw application (applicant only)
// @access  Private (Application owner only)
router.post('/:id/withdraw', [
  authenticateToken,
  requireJobSeeker,
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const { reason } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify application ownership
    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if application can be withdrawn
    if (application.isWithdrawn) {
      return res.status(400).json({ message: 'Application has already been withdrawn' });
    }

    if (['accepted', 'rejected'].includes(application.status)) {
      return res.status(400).json({ message: 'Cannot withdraw application with current status' });
    }

    // Withdraw application
    await application.withdraw(reason);

    res.json({
      message: 'Application withdrawn successfully',
      application
    });

  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/stats/employer
// @desc    Get application statistics for employer
// @access  Private (Employer only)
router.get('/stats/employer', [
  authenticateToken,
  requireEmployer
], async (req, res) => {
  try {
    const stats = await Application.aggregate([
      {
        $lookup: {
          from: 'jobs',
          localField: 'job',
          foreignField: '_id',
          as: 'job'
        }
      },
      {
        $unwind: '$job'
      },
      {
        $match: {
          'job.employer': req.user._id
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalApplications = await Application.aggregate([
      {
        $lookup: {
          from: 'jobs',
          localField: 'job',
          foreignField: '_id',
          as: 'job'
        }
      },
      {
        $unwind: '$job'
      },
      {
        $match: {
          'job.employer': req.user._id
        }
      },
      {
        $count: 'total'
      }
    ]);

    const statsObject = stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    res.json({
      stats: statsObject,
      total: totalApplications[0]?.total || 0
    });

  } catch (error) {
    console.error('Get employer stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
