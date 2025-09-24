const express = require('express');
const Transaction = require('../models/Transaction');
const router = express.Router();

// Create a transaction
router.post('/create', async (req, res) => {
  try {
    const { client, freelancer, amount, description } = req.body;
    const transaction = await Transaction.create({ client, freelancer, amount, description });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all transactions
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find().populate('client freelancer', 'name email');
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
