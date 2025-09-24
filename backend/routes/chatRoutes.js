const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const Job = require('../models/Job');
const User = require('../models/User');

// Create or get existing chat room between client and freelancer for a job
router.post('/create', async (req, res) => {
  try {
    const { jobId, clientId, freelancerId } = req.body;

    if (!jobId || !clientId || !freelancerId) {
      return res.status(400).json({ message: 'Job ID, client ID, and freelancer ID are required' });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify client owns the job
    if (job.client.toString() !== clientId) {
      return res.status(403).json({ message: 'You can only create chats for your own jobs' });
    }

    // Verify freelancer applied for this job
    const application = job.applications.find(
      app => app.freelancer.toString() === freelancerId
    );

    if (!application) {
      return res.status(400).json({ message: 'This freelancer has not applied for this job' });
    }

    // Check if chat already exists
    const existingChat = await Chat.findOne({
      job: jobId,
      client: clientId,
      freelancer: freelancerId
    });

    if (existingChat) {
      // Return existing chat
      await existingChat.populate('job', 'title');
      await existingChat.populate('client', 'name email');
      await existingChat.populate('freelancer', 'name email');
      
      return res.status(200).json({
        message: 'Chat room already exists',
        chat: existingChat
      });
    }

    // Create new chat room
    const chat = new Chat({
      job: jobId,
      client: clientId,
      freelancer: freelancerId,
      messages: []
    });

    await chat.save();

    // Update freelancer's application status to "Chat"
    application.status = 'Chat';
    await job.save();

    // Populate the response
    await chat.populate('job', 'title');
    await chat.populate('client', 'name email');
    await chat.populate('freelancer', 'name email');

    res.status(201).json({
      message: 'Chat room created successfully',
      chat
    });
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get or create chat room for freelancer
router.post('/freelancer-access', async (req, res) => {
  try {
    const { jobId, freelancerId } = req.body;

    if (!jobId || !freelancerId) {
      return res.status(400).json({ message: 'Job ID and freelancer ID are required' });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify freelancer applied for this job
    const application = job.applications.find(
      app => app.freelancer.toString() === freelancerId
    );

    if (!application) {
      return res.status(400).json({ message: 'You have not applied for this job' });
    }

    // Check if chat already exists
    const existingChat = await Chat.findOne({
      job: jobId,
      client: job.client,
      freelancer: freelancerId
    });

    if (existingChat) {
      // Return existing chat
      await existingChat.populate('job', 'title');
      await existingChat.populate('client', 'name email');
      await existingChat.populate('freelancer', 'name email');
      
      return res.status(200).json({
        message: 'Chat room found',
        chat: existingChat
      });
    }

    // If no chat exists but freelancer has Chat status, create one
    if (application.status === 'Chat') {
      const chat = new Chat({
        job: jobId,
        client: job.client,
        freelancer: freelancerId,
        messages: []
      });

      await chat.save();

      // Populate the response
      await chat.populate('job', 'title');
      await chat.populate('client', 'name email');
      await chat.populate('freelancer', 'name email');

      return res.status(201).json({
        message: 'Chat room created for freelancer',
        chat
      });
    }

    return res.status(400).json({ 
      message: 'No chat room available. Client needs to start the chat first.' 
    });
  } catch (error) {
    console.error('Freelancer chat access error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all chats for a user (client or freelancer) with enhanced data
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const chats = await Chat.find({
      $or: [
        { client: userId },
        { freelancer: userId }
      ],
      isActive: true
    })
      .populate('job', 'title status budget category')
      .populate('client', 'name email')
      .populate('freelancer', 'name email skills bio rating')
      .sort({ lastMessageAt: -1 });

    // Transform the data to include last message and other user info
    const chatList = chats.map(chat => {
      const lastMessage = chat.messages.length > 0 
        ? chat.messages[chat.messages.length - 1] 
        : null;
      
      // Determine the other user (not the current user)
      const isClient = chat.client._id.toString() === userId;
      const otherUser = isClient ? chat.freelancer : chat.client;
      
      return {
        _id: chat._id,
        job: {
          _id: chat.job._id,
          title: chat.job.title,
          status: chat.job.status,
          budget: chat.job.budget,
          category: chat.job.category
        },
        otherUser: {
          _id: otherUser._id,
          name: otherUser.name,
          email: otherUser.email,
          skills: otherUser.skills || [],
          bio: otherUser.bio || '',
          rating: otherUser.rating || 0
        },
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          timestamp: lastMessage.timestamp,
          sender: lastMessage.sender,
          read: lastMessage.read
        } : null,
        lastMessageAt: chat.lastMessageAt,
        unreadCount: chat.messages.filter(msg => 
          msg.sender.toString() !== userId && !msg.read
        ).length,
        isClient: isClient
      };
    });

    res.json({ chats: chatList });
  } catch (error) {
    console.error('Get user chats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific chat room
router.get('/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId)
      .populate('job', 'title status')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .populate('messages.sender', 'name email');

    if (!chat) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    res.json({ chat });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send message in chat room
router.post('/:chatId/message', async (req, res) => {
  try {
    const { chatId } = req.params;
    const { senderId, content } = req.body;

    if (!senderId || !content) {
      return res.status(400).json({ message: 'Sender ID and content are required' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    // Verify sender is part of this chat
    if (chat.client.toString() !== senderId && chat.freelancer.toString() !== senderId) {
      return res.status(403).json({ message: 'You are not part of this chat room' });
    }

    // Add message
    const message = {
      sender: senderId,
      content: content.trim(),
      timestamp: new Date(),
      read: false
    };

    chat.messages.push(message);
    chat.lastMessageAt = new Date();
    await chat.save();

    // Populate the message sender
    await chat.populate('messages.sender', 'name email');

    res.status(201).json({
      message: 'Message sent successfully',
      newMessage: chat.messages[chat.messages.length - 1]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get messages for a chat room
router.get('/:chatId/messages', async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const chat = await Chat.findById(chatId)
      .populate('messages.sender', 'name email')
      .select('messages');

    if (!chat) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    // Paginate messages (most recent first)
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const messages = chat.messages
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(startIndex, endIndex)
      .reverse(); // Reverse to show oldest first

    res.json({
      messages,
      hasMore: chat.messages.length > endIndex
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark messages as read
router.patch('/:chatId/read', async (req, res) => {
  try {
    const { chatId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat room not found' });
    }

    // Mark messages as read for the other user
    chat.messages.forEach(message => {
      if (message.sender.toString() !== userId) {
        message.read = true;
      }
    });

    await chat.save();

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
