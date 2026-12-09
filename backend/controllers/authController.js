
import db from "../config/database.js";
import bcrypt from "bcryptjs";
import {
  getTrimmedString,
  isValidEmail,
  normalizeEmail,
  validatePassword,
} from "../validators/authValidator.js";
import {
  generateSecureToken,
  hashToken,
  isJwtSecretConfigured,
  signAccessToken,
} from "../utils/generateToken.js";

const PASSWORD_RESET_MINUTES = 30;
const EMAIL_VERIFICATION_HOURS = 24;
const genericResetMessage = "If an account matches this address, password reset instructions can be sent after email delivery is configured. This server did not send an email.";
const genericVerificationMessage = "If this address belongs to an account that needs verification, instructions can be sent after email delivery is configured. This server did not send an email.";

async function withTransaction(work) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const value = await work(connection);
    await connection.commit();
    return value;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function logAuthFailure(operation, error) {
  // Avoid logging request bodies, credentials, tokens, or SQL parameter values.
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
}

// REGISTER USER
export const register = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const full_name = getTrimmedString(body.full_name, 120);
    const email = normalizeEmail(body.email);
    const password = body.password;
    const phone = body.phone == null || body.phone === "" ? null : getTrimmedString(body.phone, 20);

    if (!full_name || !isValidEmail(email) || !password || (body.phone && !phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid name, email, optional phone number and password",
      });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({
        success: false,
        message: passwordError,
      });
    }
    const normalizedEmail = email;

    const [existing] = await db.execute(
      "SELECT id FROM users WHERE email = ? OR (phone = ? AND ? IS NOT NULL)",
      [normalizedEmail, phone, phone]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
      `INSERT INTO users
       (full_name, email, phone, password_hash, role, status)
       VALUES (?, ?, ?, ?, 'customer', 'active')`,
      [
        full_name.trim(),
        normalizedEmail,
        phone,
        passwordHash,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: result.insertId,
        full_name: full_name.trim(),
        email: normalizedEmail,
        role: "customer",
      },
    });
  } catch (error) {
    logAuthFailure("Registration", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// LOGIN USER
export const login = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const email = normalizeEmail(body.email);
    const password = body.password;

    if (!isValidEmail(email) || typeof password !== "string" || !password || Buffer.byteLength(password, "utf8") > 1024) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email and password",
      });
    }

    const normalizedEmail = email;

    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, password_hash,
              role, status, email_verified
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [normalizedEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = users[0];

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!isJwtSecretConfigured()) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is not configured securely",
      });
    }

    const token = signAccessToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        email_verified: Boolean(user.email_verified),
      },
    });
  } catch (error) {
    logAuthFailure("Login", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// GET CURRENT USER
export const getMe = async (req, res) => {
  try {
    const [users] = await db.execute(
      `SELECT id, full_name, email, phone, profile_image,
              role, status, email_verified, created_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: users[0],
    });
  } catch (error) {
    logAuthFailure("Get current user", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user",
    });
  }
};

// CHANGE PASSWORD — requires a valid access token; stateless access JWTs remain valid to expiry.
export const changePassword = async (req, res) => {
  const currentPassword = req.body?.current_password;
  const newPassword = req.body?.new_password;
  const passwordError = validatePassword(newPassword);

  if (typeof currentPassword !== "string" || !currentPassword || Buffer.byteLength(currentPassword, "utf8") > 1024) {
    return res.status(400).json({ success: false, message: "Current password is required" });
  }
  if (passwordError) return res.status(400).json({ success: false, message: passwordError });

  try {
    const updated = await withTransaction(async (connection) => {
      const [users] = await connection.execute(
        "SELECT id, password_hash FROM users WHERE id = ? AND status = 'active' LIMIT 1 FOR UPDATE",
        [req.user.id]
      );
      if (!users.length) return "user_missing";
      const user = users[0];
      if (!(await bcrypt.compare(currentPassword, user.password_hash))) return "password_mismatch";
      if (await bcrypt.compare(newPassword, user.password_hash)) return "same_password";

      const passwordHash = await bcrypt.hash(newPassword, 12);
      await connection.execute(
        "UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [passwordHash, user.id]
      );
      await connection.execute(
        `UPDATE user_tokens SET used_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND purpose = 'password_reset' AND used_at IS NULL`,
        [user.id]
      );
      return "updated";
    });

    if (updated === "user_missing") return res.status(401).json({ success: false, message: "Account is not available" });
    if (updated === "password_mismatch") return res.status(400).json({ success: false, message: "Current password is incorrect" });
    if (updated === "same_password") return res.status(400).json({ success: false, message: "Choose a password different from your current password" });

    return res.status(200).json({
      success: true,
      message: "Password updated. Outstanding password reset tokens were invalidated. Existing access tokens remain valid until expiry because this server does not persist sessions.",
    });
  } catch (error) {
    logAuthFailure("Change password", error);
    return res.status(500).json({ success: false, message: "Unable to change password" });
  }
};

// FORGOT PASSWORD — stores only a SHA-256 token hash; mail delivery is not configured here.
export const forgotPassword = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) return res.status(400).json({ success: false, message: "Enter a valid email address" });

  try {
    const [users] = await db.execute(
      "SELECT id FROM users WHERE email = ? AND status = 'active' LIMIT 1",
      [email]
    );
    if (users.length) {
      const rawToken = generateSecureToken();
      const tokenHash = hashToken(rawToken);
      await withTransaction(async (connection) => {
        await connection.execute(
          `UPDATE user_tokens SET used_at = CURRENT_TIMESTAMP
           WHERE user_id = ? AND purpose = 'password_reset' AND used_at IS NULL`,
          [users[0].id]
        );
        await connection.execute(
          `INSERT INTO user_tokens (user_id, token_hash, purpose, expires_at)
           VALUES (?, ?, 'password_reset', DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ? MINUTE))`,
          [users[0].id, tokenHash, PASSWORD_RESET_MINUTES]
        );
      });
      // Never return or log rawToken; it can only be delivered through a configured mail service.
    }
    return res.status(202).json({ success: true, message: genericResetMessage });
  } catch (error) {
    logAuthFailure("Password reset request", error);
    return res.status(500).json({ success: false, message: "Unable to process the password reset request" });
  }
};

// RESET PASSWORD — consumes a valid, unexpired password_reset token once.
export const resetPassword = async (req, res) => {
  const token = req.body?.token;
  const newPassword = req.body?.new_password;
  if (typeof token !== "string" || token.length < 32 || token.length > 256) {
    return res.status(400).json({ success: false, message: "Reset token is invalid or expired" });
  }
  const passwordError = validatePassword(newPassword);
  if (passwordError) return res.status(400).json({ success: false, message: passwordError });

  try {
    const result = await withTransaction(async (connection) => {
      const tokenHash = hashToken(token);
      const [tokens] = await connection.execute(
        `SELECT id, user_id FROM user_tokens
         WHERE token_hash = ? AND purpose = 'password_reset'
           AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP
         LIMIT 1 FOR UPDATE`,
        [tokenHash]
      );
      if (!tokens.length) return "invalid";
      const userId = tokens[0].user_id;
      const passwordHash = await bcrypt.hash(newPassword, 12);
      const [updated] = await connection.execute(
        "UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [passwordHash, userId]
      );
      if (!updated.affectedRows) return "invalid";
      await connection.execute(
        `UPDATE user_tokens SET used_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND purpose = 'password_reset' AND used_at IS NULL`,
        [userId]
      );
      return "updated";
    });
    if (result !== "updated") return res.status(400).json({ success: false, message: "Reset token is invalid or expired" });
    return res.status(200).json({ success: true, message: "Password reset successfully. Other password reset tokens were invalidated." });
  } catch (error) {
    logAuthFailure("Password reset", error);
    return res.status(500).json({ success: false, message: "Unable to reset password" });
  }
};

// VERIFY EMAIL — uses only the email_verification purpose in user_tokens.
export const verifyEmail = async (req, res) => {
  const token = req.body?.token;
  if (typeof token !== "string" || token.length < 32 || token.length > 256) {
    return res.status(400).json({ success: false, message: "Verification token is invalid or expired" });
  }

  try {
    const result = await withTransaction(async (connection) => {
      const tokenHash = hashToken(token);
      const [tokens] = await connection.execute(
        `SELECT id, user_id FROM user_tokens
         WHERE token_hash = ? AND purpose = 'email_verification'
           AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP
         LIMIT 1 FOR UPDATE`,
        [tokenHash]
      );
      if (!tokens.length) return "invalid";
      const userId = tokens[0].user_id;
      const [updated] = await connection.execute(
        "UPDATE users SET email_verified = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [userId]
      );
      if (!updated.affectedRows) return "invalid";
      await connection.execute(
        `UPDATE user_tokens SET used_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND purpose = 'email_verification' AND used_at IS NULL`,
        [userId]
      );
      return "verified";
    });
    if (result !== "verified") return res.status(400).json({ success: false, message: "Verification token is invalid or expired" });
    return res.status(200).json({ success: true, message: "Email address verified successfully" });
  } catch (error) {
    logAuthFailure("Email verification", error);
    return res.status(500).json({ success: false, message: "Unable to verify email address" });
  }
};

// RESEND VERIFICATION — generic response prevents account and verification-state discovery.
export const resendVerification = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) return res.status(400).json({ success: false, message: "Enter a valid email address" });

  try {
    const [users] = await db.execute(
      "SELECT id FROM users WHERE email = ? AND status = 'active' AND email_verified = 0 LIMIT 1",
      [email]
    );
    if (users.length) {
      const rawToken = generateSecureToken();
      const tokenHash = hashToken(rawToken);
      await withTransaction(async (connection) => {
        await connection.execute(
          `UPDATE user_tokens SET used_at = CURRENT_TIMESTAMP
           WHERE user_id = ? AND purpose = 'email_verification' AND used_at IS NULL`,
          [users[0].id]
        );
        await connection.execute(
          `INSERT INTO user_tokens (user_id, token_hash, purpose, expires_at)
           VALUES (?, ?, 'email_verification', DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ? HOUR))`,
          [users[0].id, tokenHash, EMAIL_VERIFICATION_HOURS]
        );
      });
      // Never return or log rawToken; it can only be delivered through a configured mail service.
    }
    return res.status(202).json({ success: true, message: genericVerificationMessage });
  } catch (error) {
    logAuthFailure("Resend verification", error);
    return res.status(500).json({ success: false, message: "Unable to process the verification request" });
  }
};

// LOGOUT — JWTs are stateless here; acknowledge client logout without claiming revocation.
export const logout = async (_req, res) => res.status(200).json({
  success: true,
  revoked: false,
  message: "Logout acknowledged. Remove the access token from the client; it remains valid until its expiration because server-side sessions are not stored.",
});
