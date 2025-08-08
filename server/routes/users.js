const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  }
});

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user.getPublicProfile()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  authenticateToken,
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('phone').optional().trim(),
  body('skills').optional().isArray(),
  body('experience').optional().isIn(['entry', 'junior', 'mid', 'senior', 'executive']),
  body('education.degree').optional().trim(),
  body('education.field').optional().trim(),
  body('education.institution').optional().trim(),
  body('education.graduationYear').optional().isNumeric(),
  body('company.name').optional().trim(),
  body('company.website').optional().isURL(),
  body('company.description').optional().trim(),
  body('company.industry').optional().trim(),
  body('company.size').optional().isIn(['startup', 'small', 'medium', 'large', 'enterprise'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updateData = {};

    // Basic info
    if (req.body.firstName) updateData.firstName = req.body.firstName;
    if (req.body.lastName) updateData.lastName = req.body.lastName;
    if (req.body.phone) updateData.phone = req.body.phone;

    // Job seeker specific fields
    if (req.user.userType === 'jobseeker') {
      if (req.body.skills) updateData.skills = req.body.skills;
      if (req.body.experience) updateData.experience = req.body.experience;
      if (req.body.education) updateData.education = req.body.education;
    }

    // Employer specific fields
    if (req.user.userType === 'employer' && req.body.company) {
      updateData.company = { ...req.user.company, ...req.body.company };
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser.getPublicProfile()
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/upload-resume
// @desc    Upload resume for job seeker
// @access  Private (Job seeker only)
router.post('/upload-resume', [
  authenticateToken,
  upload.single('resume')
], async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({ message: 'Only job seekers can upload resumes' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Remove old resume file if exists
    if (req.user.resume && req.user.resume.path) {
      const oldFilePath = path.join(__dirname, '..', req.user.resume.path);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    // Update user with new resume info
    const resumeData = {
      filename: req.file.originalname,
      path: req.file.path.replace(path.join(__dirname, '..'), ''),
      uploadedAt: new Date()
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { resume: resumeData },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Resume uploaded successfully',
      resume: updatedUser.resume
    });

  } catch (error) {
    console.error('Upload resume error:', error);
    if (error.message.includes('Only PDF, DOC, and DOCX files are allowed')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/users/resume
// @desc    Delete user's resume
// @access  Private (Job seeker only)
router.delete('/resume', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({ message: 'Only job seekers can delete resumes' });
    }

    if (!req.user.resume) {
      return res.status(404).json({ message: 'No resume found' });
    }

    // Remove file from filesystem
    if (req.user.resume.path) {
      const filePath = path.join(__dirname, '..', req.user.resume.path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Update user to remove resume
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $unset: { resume: 1 } },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Resume deleted successfully',
      user: updatedUser.getPublicProfile()
    });

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/resume/:filename
// @desc    Download resume file
// @access  Private (Owner or employer)
router.get('/resume/:filename', authenticateToken, async (req, res) => {
  try {
    const { filename } = req.params;
    
    // Find user with this resume
    const user = await User.findOne({ 'resume.filename': filename });
    
    if (!user) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Check if user has access to this resume
    const isOwner = user._id.toString() === req.user._id.toString();
    const isEmployer = req.user.userType === 'employer';

    if (!isOwner && !isEmployer) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!user.resume || !user.resume.path) {
      return res.status(404).json({ message: 'Resume file not found' });
    }

    const filePath = path.join(__dirname, '..', user.resume.path);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Resume file not found' });
    }

    res.download(filePath, user.resume.filename);

  } catch (error) {
    console.error('Download resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/password
// @desc    Change user password
// @access  Private
router.put('/password', [
  authenticateToken,
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    // Verify current password
    const isPasswordValid = await req.user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Update password
    req.user.password = newPassword;
    await req.user.save();

    res.json({ message: 'Password changed successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', [
  authenticateToken,
  body('password').notEmpty().withMessage('Password is required for account deletion')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { password } = req.body;

    // Verify password
    const isPasswordValid = await req.user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Password is incorrect' });
    }

    // Delete resume file if exists
    if (req.user.resume && req.user.resume.path) {
      const filePath = path.join(__dirname, '..', req.user.resume.path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Delete user account
    await User.findByIdAndDelete(req.user._id);

    res.json({ message: 'Account deleted successfully' });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    let stats = {};

    if (req.user.userType === 'jobseeker') {
      // Get application statistics for job seeker
      const Application = require('../models/Application');
      
      const applicationStats = await Application.aggregate([
        { $match: { applicant: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const totalApplications = await Application.countDocuments({ applicant: req.user._id });

      stats = {
        totalApplications,
        applicationStatus: applicationStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      };
    } else if (req.user.userType === 'employer') {
      // Get job and application statistics for employer
      const Job = require('../models/Job');
      const Application = require('../models/Application');

      const jobStats = await Job.aggregate([
        { $match: { employer: req.user._id } },
        { $group: { _id: '$isActive', count: { $sum: 1 } } }
      ]);

      const applicationStats = await Application.aggregate([
        {
          $lookup: {
            from: 'jobs',
            localField: 'job',
            foreignField: '_id',
            as: 'job'
          }
        },
        { $unwind: '$job' },
        { $match: { 'job.employer': req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      const totalJobs = await Job.countDocuments({ employer: req.user._id });
      const totalApplications = await Application.aggregate([
        {
          $lookup: {
            from: 'jobs',
            localField: 'job',
            foreignField: '_id',
            as: 'job'
          }
        },
        { $unwind: '$job' },
        { $match: { 'job.employer': req.user._id } },
        { $count: 'total' }
      ]);

      stats = {
        totalJobs,
        totalApplications: totalApplications[0]?.total || 0,
        jobStatus: jobStats.reduce((acc, stat) => {
          acc[stat._id ? 'active' : 'inactive'] = stat.count;
          return acc;
        }, {}),
        applicationStatus: applicationStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      };
    }

    res.json({ stats });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
