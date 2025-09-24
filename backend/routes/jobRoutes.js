const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const User = require('../models/User');

// Create a new job
router.post('/create', async (req, res) => {
  try {
    const { title, description, clientId, budget, category, skills, deadline } = req.body;
    
    if (!title || !description || !clientId) {
      return res.status(400).json({ 
        message: 'Title, description, and client ID are required' 
      });
    }

    // Verify client exists
    const client = await User.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    if (client.role !== 'Client') {
      return res.status(400).json({ message: 'Only clients can post jobs' });
    }

    const job = new Job({
      title,
      description,
      client: clientId,
      budget,
      category,
      skills,
      deadline
    });

    await job.save();
    
    // Populate client details for response
    await job.populate('client', 'name email');
    
    res.status(201).json({
      message: 'Job created successfully',
      job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all jobs (for freelancers to browse)
router.get('/all', async (req, res) => {
  try {
    const { status = 'Open', page = 1, limit = 10, freelancerId } = req.query;
    
    const jobs = await Job.find({ status })
      .populate('client', 'name email')
      .populate('applications.freelancer', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments({ status });

    // Add application status for each job if freelancerId is provided
    const jobsWithApplicationStatus = jobs.map(job => {
      const jobObj = job.toObject();
      
      if (freelancerId) {
        const application = job.applications.find(
          app => app.freelancer._id.toString() === freelancerId
        );
        
        jobObj.hasApplied = !!application;
        jobObj.applicationStatus = application ? application.status : null;
        jobObj.applicationDate = application ? application.appliedAt : null;
      } else {
        jobObj.hasApplied = false;
        jobObj.applicationStatus = null;
        jobObj.applicationDate = null;
      }
      
      return jobObj;
    });

    res.json({
      jobs: jobsWithApplicationStatus,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get jobs posted by a specific client
router.get('/client/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    const { status } = req.query;

    let query = { client: clientId };
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .populate('client', 'name email')
      .populate('assignedFreelancer', 'name email skills bio experience hourlyRate rating totalJobs completedJobs')
      .populate('applications.freelancer', 'name email skills bio experience hourlyRate rating totalJobs completedJobs')
      .sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (error) {
    console.error('Get client jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get jobs applied by a specific freelancer
router.get('/freelancer/:freelancerId', async (req, res) => {
  try {
    const { freelancerId } = req.params;

    // Find jobs where the freelancer has applied
    const jobs = await Job.find({
      'applications.freelancer': freelancerId
    })
      .populate('client', 'name email')
      .populate('assignedFreelancer', 'name email skills bio experience hourlyRate rating totalJobs completedJobs')
      .populate('applications.freelancer', 'name email skills bio experience hourlyRate rating totalJobs completedJobs')
      .sort({ createdAt: -1 });

    // Filter and format applications for this freelancer
    const freelancerApplications = jobs.map(job => {
      const application = job.applications.find(
        app => app.freelancer._id.toString() === freelancerId
      );
      
      return {
        jobId: job._id,
        jobTitle: job.title,
        jobDescription: job.description,
        jobBudget: job.budget,
        jobCategory: job.category,
        jobSkills: job.skills,
        jobDeadline: job.deadline,
        jobStatus: job.status,
        jobCreatedAt: job.createdAt,
        client: job.client,
        assignedFreelancer: job.assignedFreelancer,
        application: {
          message: application.message,
          appliedAt: application.appliedAt,
          status: application.status
        }
      };
    });

    res.json({ applications: freelancerApplications });
  } catch (error) {
    console.error('Get freelancer applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific job by ID
router.get('/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId)
      .populate('client', 'name email')
      .populate('assignedFreelancer', 'name email skills bio experience hourlyRate rating totalJobs completedJobs')
      .populate('applications.freelancer', 'name email skills bio experience hourlyRate rating totalJobs completedJobs');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Apply for a job
router.post('/:jobId/apply', async (req, res) => {
  try {
    const { jobId } = req.params;
    const { freelancerId, message } = req.body;

    if (!freelancerId) {
      return res.status(400).json({ message: 'Freelancer ID is required' });
    }

    // Verify freelancer exists
    const freelancer = await User.findById(freelancerId);
    if (!freelancer) {
      return res.status(404).json({ message: 'Freelancer not found' });
    }

    if (freelancer.role !== 'Freelancer') {
      return res.status(400).json({ message: 'Only freelancers can apply for jobs' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if freelancer already applied
    const existingApplication = job.applications.find(
      app => app.freelancer.toString() === freelancerId
    );

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // Add application
    job.applications.push({
      freelancer: freelancerId,
      message: message || ''
    });

    await job.save();

    res.json({ message: 'Application submitted successfully' });
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update job status (for clients)
router.patch('/:jobId/status', async (req, res) => {
  try {
    const { jobId } = req.params;
    const { status, clientId } = req.body;

    if (!status || !clientId) {
      return res.status(400).json({ message: 'Status and client ID are required' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify client owns this job
    if (job.client.toString() !== clientId) {
      return res.status(403).json({ message: 'You can only update your own jobs' });
    }

    job.status = status;
    await job.save();

    res.json({ message: 'Job status updated successfully', job });
  } catch (error) {
    console.error('Update job status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign freelancer to job (for clients)
router.patch('/:jobId/assign', async (req, res) => {
  try {
    const { jobId } = req.params;
    const { freelancerId, clientId } = req.body;

    if (!freelancerId || !clientId) {
      return res.status(400).json({ message: 'Freelancer ID and client ID are required' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify client owns this job
    if (job.client.toString() !== clientId) {
      return res.status(403).json({ message: 'You can only assign freelancers to your own jobs' });
    }

    // Verify freelancer applied for this job
    const application = job.applications.find(
      app => app.freelancer.toString() === freelancerId
    );

    if (!application) {
      return res.status(400).json({ message: 'This freelancer has not applied for this job' });
    }

    job.assignedFreelancer = freelancerId;
    job.status = 'In Progress';
    application.status = 'Accepted';

    await job.save();

    res.json({ message: 'Freelancer assigned successfully', job });
  } catch (error) {
    console.error('Assign freelancer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a job (for clients)
router.delete('/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    const { clientId } = req.body;

    if (!clientId) {
      return res.status(400).json({ message: 'Client ID is required' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify client owns this job
    if (job.client.toString() !== clientId) {
      return res.status(403).json({ message: 'You can only delete your own jobs' });
    }

    // Only allow deletion of Open jobs (not in progress or completed)
    if (job.status !== 'Open') {
      return res.status(400).json({ 
        message: 'You can only delete jobs that are still open. Jobs in progress or completed cannot be deleted.' 
      });
    }

    await Job.findByIdAndDelete(jobId);

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
