
const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// OTP expiry in minutes
const OTP_EXP_MINUTES = 10;

// Helper: shared mailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Helper: create OTP row and send mail
async function createAndSendOtp(user, role) {
  const otp = (Math.floor(100000 + Math.random() * 900000)).toString();
  const expiresAt = new Date(Date.now() + OTP_EXP_MINUTES * 60 * 1000);

  await db.query(
    `INSERT INTO PasswordResetOTPs (user_id, role, otp_code, expires_at, used)
     VALUES (?,?,?,?,0)`,
    [user.id, role, otp, expiresAt]
  );

  if (!user.email) {
    // nothing to send
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || `"E-Challan System" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: 'Password reset OTP',
    text: `Hi ${user.name || user.username},

Your password reset OTP is: ${otp}
It is valid for ${OTP_EXP_MINUTES} minutes.

If you did not request this, you can ignore this email.`,
  });
}

// 1) Driver registration
async function registerDriver(req, res) {
  const {
    name,
    email,
    username,
    password,
    licenseNumber,
    phone,
    address,
  } = req.body || {};

  if (!name || !email || !username || !password || !licenseNumber) {
    return res.status(400).json({
      message: 'name, email, username, password, licenseNumber are required',
    });
  }

  try {
    const [existing] = await db.query(
      `SELECT id FROM Drivers
       WHERE email = ? OR username = ? OR license_number = ?`,
      [email, username, licenseNumber]
    );
    if (existing.length) {
      return res
        .status(409)
        .json({ message: 'Driver with same email / username / license already exists' });
    }

    const hash = await bcrypt.hash(password, 10);

    await db.query(
      `INSERT INTO Drivers
       (name, license_number, username, password, phone, address, email)
       VALUES (?,?,?,?,?,?,?)`,
      [name, licenseNumber, username, hash, phone || null, address || null, email]
    );

    return res.status(201).json({ message: 'Driver registered successfully' });
  } catch (e) {
    return res.status(500).json({ message: 'Driver registration failed', error: e.message });
  }
}

// 2) Officer registration
// 2) Officer registration
async function registerOfficer(req, res) {
  console.log("--- Attempting to register officer ---"); // Log start
  const {
    name,
    email,
    username,
    password,
    badgeNumber,
  } = req.body || {};

  // Log what we received from frontend
  console.log("Received Data:", { name, email, username, badgeNumber });

  if (!name || !email || !username || !password || !badgeNumber) {
    console.log("Error: Missing fields");
    return res.status(400).json({
      message: 'name, email, username, password, badgeNumber are required',
    });
  }

  try {
    // Check if user exists
    const [existing] = await db.query(
      `SELECT id FROM Officers
       WHERE email = ? OR username = ? OR badge_number = ?`,
      [email, username, badgeNumber]
    );
    
    if (existing.length) {
      console.log("Error: User already exists");
      return res
        .status(409)
        .json({ message: 'Officer with same email / username / badge already exists' });
    }

    const hash = await bcrypt.hash(password, 10);

    // Attempt Insert
    console.log("Inserting into database...");
    await db.query(
      `INSERT INTO Officers
       (name, badge_number, username, password, email)
       VALUES (?,?,?,?,?)`,
      [name, badgeNumber, username, hash, email]
    );

    console.log("Success: Officer registered!");
    return res.status(201).json({ message: 'Officer registered successfully' });

  } catch (e) {
    // THIS IS THE MISSING PART!
    console.error("--------------------------------");
    console.error("❌ SQL ERROR:", e.sqlMessage || e.message); 
    console.error("--------------------------------");
    
    return res.status(500).json({ message: 'Officer registration failed', error: e.message });
  }
}

// 3) Login with email (Gmail) and password
async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' });
  }

  try {
    // Lookup email in Drivers first, then Officers
    let user = null;
    let role = null;

    const [dRows] = await db.query(
      'SELECT id, name, email, password, username FROM Drivers WHERE email = ?',
      [email]
    );
    if (dRows.length) {
      user = dRows[0];
      role = 'DRIVER';
    } else {
      const [oRows] = await db.query(
        'SELECT id, name, username as email, password FROM Officers WHERE username = ?',
        [email]
      );
      if (oRows.length) {
        user = oRows[0];
        role = 'OFFICER';
      }
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      // Incorrect password but email exists => trigger forgot password flow (OTP)
      try {
        await createAndSendOtp(user, role);
      } catch (otpErr) {
        // log-only in real app; here we just ignore
      }
      return res.status(401).json({
        message: 'Incorrect password. An OTP has been sent to your email to reset your password.',
        reason: 'WRONG_PASSWORD_OTP_SENT',
      });
    }

    const token = jwt.sign(
      { id: user.id, role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({ token, role, name: user.name });
  } catch (e) {
    return res.status(500).json({ message: 'Login failed', error: e.message });
  }
}

// 4) Forgot password - explicit trigger
async function forgotPassword(req, res) {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ message: 'email is required' });
  }

  try {
    let user = null;
    let role = null;

    const [dRows] = await db.query(
      'SELECT id, name, email, username FROM Drivers WHERE email = ?',
      [email]
    );
    if (dRows.length) {
      user = dRows[0];
      role = 'DRIVER';
    } else {
      const [oRows] = await db.query(
        'SELECT id, name, username as email FROM Officers WHERE username = ?',
        [email]
      );
      if (oRows.length) {
        user = oRows[0];
        role = 'OFFICER';
      }
    }

    // Do not reveal if email exists or not
    if (!user) {
      return res.json({
        message: 'If this email is registered, an OTP has been sent to it.',
      });
    }

    await createAndSendOtp(user, role);

    return res.json({
      message: 'If this email is registered, an OTP has been sent to it.',
    });
  } catch (e) {
    return res.status(500).json({ message: 'Failed to start forgot-password flow', error: e.message });
  }
}

// Helper to fetch user & role by email
async function findUserByEmail(email) {
  const [dRows] = await db.query(
    'SELECT id, name, email, username FROM Drivers WHERE email = ?',
    [email]
  );
  if (dRows.length) {
    return { user: dRows[0], role: 'DRIVER' };
  }
  const [oRows] = await db.query(
    'SELECT id, name, username as email FROM Officers WHERE username = ?',
    [email]
  );
  if (oRows.length) {
    return { user: oRows[0], role: 'OFFICER' };
  }
  return { user: null, role: null };
}

// 5) Verify OTP
async function verifyOtp(req, res) {
  const { email, otp } = req.body || {};
  if (!email || !otp) {
    return res.status(400).json({ message: 'email and otp are required' });
  }

  try {
    const { user, role } = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid OTP or email' });
    }

    const [rows] = await db.query(
      `SELECT id, expires_at, used
       FROM PasswordResetOTPs
       WHERE user_id = ? AND role = ? AND otp_code = ?
       ORDER BY id DESC
       LIMIT 1`,
      [user.id, role, otp]
    );

    if (!rows.length) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    const row = rows[0];

    if (row.used) {
      return res.status(400).json({ message: 'OTP already used' });
    }

    if (new Date(row.expires_at) < new Date()) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    return res.json({ message: 'OTP verified successfully' });
  } catch (e) {
    return res.status(500).json({ message: 'Failed to verify OTP', error: e.message });
  }
}

// 6) Reset password using OTP
async function resetPassword(req, res) {
  const { email, otp, newPassword } = req.body || {};
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: 'email, otp and newPassword are required' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const { user, role } = await findUserByEmail(email);
    if (!user || !role) {
      await conn.rollback();
      return res.status(400).json({ message: 'Invalid OTP or email' });
    }

    const [rows] = await conn.query(
      `SELECT id, expires_at, used
       FROM PasswordResetOTPs
       WHERE user_id = ? AND role = ? AND otp_code = ?
       ORDER BY id DESC
       LIMIT 1`,
      [user.id, role, otp]
    );

    if (!rows.length) {
      await conn.rollback();
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    const row = rows[0];

    if (row.used) {
      await conn.rollback();
      return res.status(400).json({ message: 'OTP already used' });
    }

    if (new Date(row.expires_at) < new Date()) {
      await conn.rollback();
      return res.status(400).json({ message: 'OTP expired' });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    const table = role === 'DRIVER' ? 'Drivers' : 'Officers';
    await conn.query(
      `UPDATE ${table} SET password = ? WHERE id = ?`,
      [hash, user.id]
    );
    await conn.query(
      'UPDATE PasswordResetOTPs SET used = 1 WHERE id = ?',
      [row.id]
    );

    await conn.commit();
    return res.json({ message: 'Password reset successful' });
  } catch (e) {
    await conn.rollback();
    return res.status(500).json({ message: 'Failed to reset password', error: e.message });
  } finally {
    conn.release();
  }
}

module.exports = {
  registerDriver,
  registerOfficer,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
};
