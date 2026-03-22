const db = require('../config/db');

// Record a new payment in the database
async function recordPayment(violationId, amount, method = 'UPI', transactionId = null) {
  try {
    // Start transaction
    await db.query('START TRANSACTION');

    // Get fine details
    const [fineRows] = await db.query(
      'SELECT f.id as fine_id, f.amount as fine_amount FROM Fines f WHERE f.violation_id = ?',
      [violationId]
    );

    if (fineRows.length === 0) {
      throw new Error('Fine not found for this violation');
    }

    const fine = fineRows[0];
    const fineId = fine.fine_id;
    const paymentAmount = parseFloat(amount);

    // Verify amount matches
    if (Math.abs(paymentAmount - parseFloat(fine.fine_amount)) > 0.01) {
      throw new Error('Payment amount does not match fine amount');
    }

    // Check if payment already exists
    const [existingPayments] = await db.query(
      'SELECT id FROM Payments WHERE fine_id = ?',
      [fineId]
    );

    if (existingPayments.length > 0) {
      throw new Error('Payment already recorded for this fine');
    }

    // Insert payment record
    const [result] = await db.query(
      'INSERT INTO Payments (fine_id, amount, method, transaction_id) VALUES (?, ?, ?, ?)',
      [fineId, paymentAmount, method, transactionId]
    );

    console.log('Payment inserted:', result.insertId);

    // Update the fine status
    const [fineUpdate] = await db.query(
      'UPDATE Fines SET status = "Paid" WHERE id = ?',
      [fineId]
    );
    console.log('Fine updated:', fineUpdate.affectedRows, 'rows affected');

    // Update the violation status
    const [violationUpdate] = await db.query(
      'UPDATE Violations SET status = "Paid" WHERE id = ?',
      [violationId]
    );
    console.log('Violation updated:', violationUpdate.affectedRows, 'rows affected');

    // Commit the transaction
    await db.query('COMMIT');
    console.log('Transaction committed successfully');

    return {
      success: true,
      paymentId: result.insertId,
      fineId,
      violationId,
      amount: paymentAmount,
      status: 'completed',
      transactionId: transactionId
    };
  } catch (error) {
    // Rollback in case of error
    await db.query('ROLLBACK');
    throw error;
  }
}

// Verify payment status
async function verifyPayment(req, res) {
  try {
    console.log('=== PAYMENT VERIFICATION START ===');
    const { violationId, amount, transactionId } = req.body;
    
    console.log('Received payment data:', { violationId, amount, transactionId });
    
    if (!violationId || !amount || !transactionId) {
      console.log('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Violation ID, amount, and transaction ID are required'
      });
    }

    // Record the payment in the database
    console.log('Calling recordPayment...');
    const result = await recordPayment(
      violationId,
      amount,
      'UPI',
      transactionId
    );
    
    console.log('recordPayment result:', result);

    res.status(200).json({
      success: true,
      message: 'Payment recorded successfully',
      payment: {
        id: result.paymentId,
        amount: amount,
        status: 'completed',
        transactionId: transactionId,
        timestamp: new Date().toISOString()
      }
    });
    
    console.log('=== PAYMENT VERIFICATION SUCCESS ===');
  } catch (error) {
    console.error('=== PAYMENT VERIFICATION ERROR ===');
    console.error('Error details:', error.message);
    console.error('Stack trace:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Error recording payment',
      error: error.message
    });
  }
}

module.exports = {
  verifyPayment,
  recordPayment
};
