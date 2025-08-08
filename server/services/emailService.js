const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send welcome email
const sendWelcomeEmail = async (email, firstName, userType) => {
  try {
    const transporter = createTransporter();
    
    const subject = userType === 'employer' 
      ? 'Welcome to Job Board - Start Posting Jobs!' 
      : 'Welcome to Job Board - Find Your Dream Job!';
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to Job Board, ${firstName}!</h2>
        <p>Thank you for joining our platform. We're excited to have you on board!</p>
        
        ${userType === 'employer' ? `
          <h3>As an employer, you can:</h3>
          <ul>
            <li>Post job openings with detailed descriptions</li>
            <li>Manage applications and candidate profiles</li>
            <li>Schedule interviews and track hiring progress</li>
            <li>Access analytics and insights</li>
          </ul>
          <p><strong>Get started by posting your first job!</strong></p>
        ` : `
          <h3>As a job seeker, you can:</h3>
          <ul>
            <li>Browse thousands of job opportunities</li>
            <li>Apply to jobs with your resume</li>
            <li>Track your application status</li>
            <li>Receive notifications for new opportunities</li>
          </ul>
          <p><strong>Start exploring jobs that match your skills!</strong></p>
        `}
        
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>The Job Board Team</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: subject,
      html: html
    });

    console.log(`Welcome email sent to ${email}`);
  } catch (error) {
    console.error('Welcome email error:', error);
    throw error;
  }
};

// Send job application notification to employer
const sendApplicationNotification = async (employerEmail, jobTitle, applicantName, companyName) => {
  try {
    const transporter = createTransporter();
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">New Job Application Received</h2>
        <p>You have received a new application for the position of <strong>${jobTitle}</strong> at ${companyName}.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Application Details:</h3>
          <p><strong>Applicant:</strong> ${applicantName}</p>
          <p><strong>Position:</strong> ${jobTitle}</p>
          <p><strong>Company:</strong> ${companyName}</p>
          <p><strong>Date Applied:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        
        <p>Please log in to your dashboard to review this application and take appropriate action.</p>
        <p>Best regards,<br>The Job Board Team</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: employerEmail,
      subject: `New Application: ${jobTitle}`,
      html: html
    });

    console.log(`Application notification sent to ${employerEmail}`);
  } catch (error) {
    console.error('Application notification error:', error);
    throw error;
  }
};

// Send application status update to job seeker
const sendApplicationStatusUpdate = async (applicantEmail, jobTitle, companyName, status) => {
  try {
    const transporter = createTransporter();
    
    const statusMessages = {
      'reviewed': 'Your application has been reviewed',
      'shortlisted': 'Congratulations! You have been shortlisted',
      'interviewed': 'Your interview has been scheduled',
      'accepted': 'Congratulations! Your application has been accepted',
      'rejected': 'Your application status has been updated'
    };
    
    const statusColors = {
      'reviewed': '#3b82f6',
      'shortlisted': '#10b981',
      'interviewed': '#f59e0b',
      'accepted': '#059669',
      'rejected': '#dc2626'
    };
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${statusColors[status] || '#2563eb'};">Application Status Update</h2>
        <p>${statusMessages[status]} for the position of <strong>${jobTitle}</strong> at ${companyName}.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Application Details:</h3>
          <p><strong>Position:</strong> ${jobTitle}</p>
          <p><strong>Company:</strong> ${companyName}</p>
          <p><strong>Status:</strong> <span style="color: ${statusColors[status] || '#2563eb'}; font-weight: bold;">${status.charAt(0).toUpperCase() + status.slice(1)}</span></p>
          <p><strong>Date Updated:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        
        <p>Please log in to your dashboard for more details and next steps.</p>
        <p>Best regards,<br>The Job Board Team</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: applicantEmail,
      subject: `Application Update: ${jobTitle}`,
      html: html
    });

    console.log(`Status update email sent to ${applicantEmail}`);
  } catch (error) {
    console.error('Status update email error:', error);
    throw error;
  }
};

// Send interview invitation
const sendInterviewInvitation = async (applicantEmail, jobTitle, companyName, interviewDetails) => {
  try {
    const transporter = createTransporter();
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f59e0b;">Interview Invitation</h2>
        <p>Congratulations! You have been invited for an interview for the position of <strong>${jobTitle}</strong> at ${companyName}.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Interview Details:</h3>
          <p><strong>Position:</strong> ${jobTitle}</p>
          <p><strong>Company:</strong> ${companyName}</p>
          <p><strong>Date & Time:</strong> ${new Date(interviewDetails.scheduled).toLocaleString()}</p>
          <p><strong>Type:</strong> ${interviewDetails.type}</p>
          ${interviewDetails.location ? `<p><strong>Location:</strong> ${interviewDetails.location}</p>` : ''}
          ${interviewDetails.notes ? `<p><strong>Notes:</strong> ${interviewDetails.notes}</p>` : ''}
        </div>
        
        <p>Please log in to your dashboard to confirm or reschedule the interview.</p>
        <p>Best regards,<br>The Job Board Team</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: applicantEmail,
      subject: `Interview Invitation: ${jobTitle}`,
      html: html
    });

    console.log(`Interview invitation sent to ${applicantEmail}`);
  } catch (error) {
    console.error('Interview invitation error:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken) => {
  try {
    const transporter = createTransporter();
    
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Password Reset Request</h2>
        <p>You have requested to reset your password for your Job Board account.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p>Click the button below to reset your password:</p>
          <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
        </div>
        
        <p>If you didn't request this password reset, please ignore this email.</p>
        <p>This link will expire in 1 hour.</p>
        <p>Best regards,<br>The Job Board Team</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset Request - Job Board',
      html: html
    });

    console.log(`Password reset email sent to ${email}`);
  } catch (error) {
    console.error('Password reset email error:', error);
    throw error;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendApplicationNotification,
  sendApplicationStatusUpdate,
  sendInterviewInvitation,
  sendPasswordResetEmail
};
