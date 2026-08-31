const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "eventarc-dev-secret";

function validateUniversityIdentity({ campus_id, email }) {
  const campus = String(campus_id || "").trim();
  const mail = String(email || "")
    .trim()
    .toLowerCase();

  if (!/^[0-9]{11}$/.test(campus)) {
    throw new Error("Campus ID must be exactly 11 digits.");
  }

  if (!mail || !mail.endsWith("@nub.ac.bd")) {
    throw new Error("Email must use the @nub.ac.bd university domain.");
  }

  return { campus_id: campus, email: mail };
}

function validateLoginIdentity({ campus_id, email }) {
  const campus = campus_id ? String(campus_id).trim() : "";
  const mail = email ? String(email).trim().toLowerCase() : "";

  if (!campus && !mail) {
    throw new Error("campus_id or email is required");
  }

  if (campus && !/^[0-9]{11}$/.test(campus)) {
    throw new Error("Campus ID must be exactly 11 digits.");
  }

  if (mail && !mail.endsWith("@nub.ac.bd")) {
    throw new Error("Email must use the @nub.ac.bd university domain.");
  }

  return {
    campus_id: campus,
    email: mail,
  };
}

function authorizeRole(requiredRole, user) {
  if (!user || !user.role) {
    throw new Error("Authentication required.");
  }

  if (user.role !== requiredRole) {
    throw new Error(
      `Access denied: ${requiredRole.toUpperCase()} role required.`,
    );
  }

  return true;
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.user_id,
      user_id: user.user_id,
      role: user.role,
      campus_id: user.campus_id,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
}

async function getUserById(userId) {
  const [rows] = await db.query(
    "SELECT user_id, campus_id, email, name, department, role, password_hash FROM users WHERE user_id = ?",
    [userId],
  );
  return rows[0] || null;
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return res
        .status(401)
        .json({ error: "Authentication required: missing bearer token." });
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res
        .status(401)
        .json({ error: "Authentication failed: invalid or expired token." });
    }

    const user = await getUserById(payload.user_id || payload.sub);
    if (!user) {
      return res
        .status(401)
        .json({ error: "Authentication failed: user not found." });
    }

    req.user = {
      user_id: user.user_id,
      campus_id: user.campus_id,
      email: user.email,
      name: user.name,
      department: user.department,
      role: user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      req.user = null;
      return next();
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      req.user = null;
      return next();
    }

    const user = await getUserById(payload.user_id || payload.sub);
    if (user) {
      req.user = {
        user_id: user.user_id,
        campus_id: user.campus_id,
        email: user.email,
        name: user.name,
        department: user.department,
        role: user.role,
      };
    } else {
      req.user = null;
    }

    next();
  } catch (err) {
    req.user = null;
    next();
  }
}

function getMe(req, res) {
  res.json({
    user: req.user,
  });
}

function authorizeRoleMiddleware(requiredRole) {
  return (req, res, next) => {
    try {
      authorizeRole(requiredRole, req.user);
      next();
    } catch (err) {
      return res.status(403).json({ error: err.message });
    }
  };
}

async function registerUser(req, res, next) {
  try {
    const payload = req.body || {};
    const {
      campus_id,
      email,
      name,
      department,
      role = "student",
      password,
    } = payload;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "name is required" });
    }
    if (!department || !String(department).trim()) {
      return res.status(400).json({ error: "department is required" });
    }
    if (!password || String(password).length < 6) {
      return res
        .status(400)
        .json({ error: "password must be at least 6 characters" });
    }

    let validated;
    try {
      validated = validateUniversityIdentity({ campus_id, email });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!["student", "cr"].includes(role)) {
      return res
        .status(400)
        .json({ error: "role must be either student or cr" });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const sql = `
      INSERT INTO users (campus_id, email, name, department, role, password_hash)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      validated.campus_id,
      validated.email,
      String(name).trim(),
      String(department).trim(),
      role,
      passwordHash,
    ]);

    const [rows] = await db.query(
      "SELECT user_id, campus_id, email, name, department, role FROM users WHERE user_id = ?",
      [result.insertId],
    );
    const user = rows[0];

    res.status(201).json({
      message: "User registered successfully",
      user,
      token: signToken(user),
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "A user with this campus ID or email already exists." });
    }
    next(err);
  }
}

async function loginUser(req, res, next) {
  try {
    const payload = req.body || {};
    const { campus_id, email, password } = payload;

    let userEmail = "";
    let userCampusId = "";

    if (email) {
      userEmail = String(email).trim().toLowerCase();
    }
    if (campus_id) {
      userCampusId = String(campus_id).trim();
    }

    if (!password || !String(password).trim()) {
      return res.status(400).json({ error: "password is required" });
    }

    if (!userCampusId && !userEmail) {
      return res.status(400).json({ error: "campus_id or email is required" });
    }

    if (userCampusId) {
      if (!/^[0-9]{11}$/.test(userCampusId)) {
        return res
          .status(400)
          .json({ error: "Campus ID must be exactly 11 digits." });
      }
    }

    if (userEmail) {
      if (!userEmail.endsWith("@nub.ac.bd")) {
        return res
          .status(400)
          .json({ error: "Email must use the @nub.ac.bd university domain." });
      }
    }

    const [rows] = await db.query(
      `SELECT user_id, campus_id, email, name, department, role, password_hash
       FROM users
       WHERE campus_id = ? OR email = ?`,
      [userCampusId || "", userEmail || ""],
    );

    const user =
      rows.find(
        (row) => row.email === userEmail || row.campus_id === userCampusId,
      ) || rows[0];
    if (!user) {
      return res.status(401).json({ error: "Invalid campus ID or email." });
    }

    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid password." });
    }

    const safeUser = {
      user_id: user.user_id,
      campus_id: user.campus_id,
      email: user.email,
      name: user.name,
      department: user.department,
      role: user.role,
    };

    res.json({
      message: "Login successful",
      user: safeUser,
      token: signToken(safeUser),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  validateUniversityIdentity,
  validateLoginIdentity,
  authorizeRole,
  authorizeRoleMiddleware,
  requireAuth,
  optionalAuth,
  getMe,
  signToken,
  registerUser,
  loginUser,
  getUserById,
};

