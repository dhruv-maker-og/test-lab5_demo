// =============================================================
// sample-app/auth.js  —  User Authentication Module
// =============================================================
// WARNING: This file contains INTENTIONAL security vulnerabilities
// and code quality issues for workshop exercises (Lab 5, Step 4).
// DO NOT use this code in production.
// =============================================================

const crypto = require('crypto');
const Database = require('better-sqlite3');

// ---------------------------------------------------------------
// VULNERABILITY 1: Hardcoded credentials
// Severity: HIGH — CWE-798 (Use of Hard-coded Credentials)
// ---------------------------------------------------------------
const JWT_SECRET = 'super-secret-jwt-key-do-not-share';
const ADMIN_PASSWORD = 'admin123!';

var db = new Database(':memory:');

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    token TEXT,
    created_at TEXT
  )
`);

// ---------------------------------------------------------------
// VULNERABILITY 2: SQL Injection via string concatenation
// Severity: CRITICAL — CWE-89 (SQL Injection)
// ---------------------------------------------------------------
function getUserByUsername(username) {
  console.log('DEBUG: looking up user: ' + username);
  // BAD: user input directly interpolated into SQL
  const query = `SELECT * FROM sessions WHERE user_id = '${username}'`;
  try {
    return db.prepare(query).all();
  } catch (e) {}  // CODE QUALITY: empty catch block — CWE-390
}

// ---------------------------------------------------------------
// VULNERABILITY 3: Weak password hashing (MD5)
// Severity: HIGH — CWE-328 (Use of Weak Hash)
// ---------------------------------------------------------------
function hashPassword(password) {
  // BAD: MD5 is cryptographically broken for password storage
  return crypto.createHash('md5').update(password).digest('hex');
}

// ---------------------------------------------------------------
// VULNERABILITY 4: eval() for expression parsing
// Severity: CRITICAL — CWE-95 (Code Injection)
// ---------------------------------------------------------------
function evaluatePermission(rule, userContext) {
  console.log('DEBUG: evaluating rule', rule);
  // BAD: eval() executes arbitrary code from user-controlled input
  return eval(rule);
}

// ---------------------------------------------------------------
// CODE QUALITY: var, magic numbers, TODO
// ---------------------------------------------------------------
function buildUserProfile(userId, role) {
  // TODO: add input validation before querying
  var profile = {};
  if (role === 'admin') {
    profile.accessLevel = 99;   // magic number
    profile.quota = 10000;      // magic number
  } else {
    profile.accessLevel = 1;
    profile.quota = 250;        // magic number
  }
  console.log('DEBUG: profile built for user ' + userId);
  return profile;
}

module.exports = { getUserByUsername, hashPassword, evaluatePermission, buildUserProfile };
