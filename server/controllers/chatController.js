const ChatHistory = require('../models/ChatHistory');
const { chatWithStylistAI } = require('../services/ollamaService');

/**
 * @desc    Send a message to the AI Stylist
 * @route   POST /api/chat/message
 * @access  Private
 */
const sendMessage = async (req, res) => {
  const { content } = req.body;

  if (!content || content.trim() === '') {
    return res.status(400).json({ success: false, message: 'Please provide message content' });
  }

  try {
    // Find or create chat history for this user
    let chat = await ChatHistory.findOne({ userId: req.user._id });
    
    if (!chat) {
      chat = new ChatHistory({
        userId: req.user._id,
        messages: [],
      });
    }

    // Append user message
    chat.messages.push({
      role: 'user',
      content: content.trim(),
      createdAt: new Date(),
    });

    // Save user message first to guarantee it is written
    await chat.save();

    // Get last N messages to keep the context size reasonable for the local LLM (e.g. last 10 messages)
    const contextMessages = chat.messages.slice(-10);

    // Call Ollama chat service
    const replyContent = await chatWithStylistAI(contextMessages);

    // Append assistant response
    chat.messages.push({
      role: 'assistant',
      content: replyContent,
      createdAt: new Date(),
    });

    await chat.save();

    res.json({
      success: true,
      data: chat,
    });
  } catch (error) {
    console.error('Chat Service Error:', error);
    res.status(500).json({ success: false, message: 'Error communicating with AI Stylist' });
  }
};

/**
 * @desc    Get user's chat history
 * @route   GET /api/chat/history
 * @access  Private
 */
const getChatHistory = async (req, res) => {
  try {
    let chat = await ChatHistory.findOne({ userId: req.user._id });

    // If no chat history exists, seed a welcome message from the Stylist
    if (!chat) {
      chat = await ChatHistory.create({
        userId: req.user._id,
        messages: [
          {
            role: 'assistant',
            content: `Hello! I'm StyleGen AI, your personal wardrobe consultant. How can I help you elevate your look today? Ask me things like:\n\n- "What should I wear to a semi-formal summer beach wedding?"\n- "What are some key pieces for a minimalist wardrobe?"\n- "How do I layer outfits for cold winter days?"`,
            createdAt: new Date(),
          }
        ],
      });
    }

    res.json({
      success: true,
      data: chat,
    });
  } catch (error) {
    console.error('Get Chat History Error:', error);
    res.status(500).json({ success: false, message: 'Error fetching chat history' });
  }
};

/**
 * @desc    Clear chat history
 * @route   DELETE /api/chat/clear
 * @access  Private
 */
const clearChatHistory = async (req, res) => {
  try {
    let chat = await ChatHistory.findOne({ userId: req.user._id });

    if (chat) {
      // Keep only a welcome message
      chat.messages = [
        {
          role: 'assistant',
          content: `Chat history cleared. I'm ready for new fashion inquiries! What can I style for you today?`,
          createdAt: new Date(),
        }
      ];
      await chat.save();
    }

    res.json({
      success: true,
      message: 'Chat history cleared successfully',
      data: chat,
    });
  } catch (error) {
    console.error('Clear Chat History Error:', error);
    res.status(500).json({ success: false, message: 'Error clearing chat history' });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  clearChatHistory,
};
