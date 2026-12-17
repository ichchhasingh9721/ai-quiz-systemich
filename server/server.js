const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const {
  db,
  createQuizForUser,
  updateQuizForUser,
  getQuizById,
  getQuizzesByUser,
  getAvailableQuizzesForUser,
  deleteQuizForUser,
  submitQuizAttempt,
  getAttemptById,
  getAttemptsByUser,
  getUserWithProfile,
  seedStarterQuizzesForUser
} = require('./db');
const { hashPassword, verifyPassword, createToken, verifyToken } = require('./auth');
const { synthesizeTopicQuestions } = require('./aiGenerator');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthenticatedUser(req) {
  const authHeader = req.headers['authorization'] || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload || !payload.userId) return null;
  const user = getUserWithProfile(payload.userId);
  return user || null;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    // ================= AUTH ENDPOINTS =================
    if (pathname === '/api/auth/signup' && req.method === 'POST') {
      const body = await parseBody(req);
      const fullName = (body.fullName || '').trim();
      const email = (body.email || '').trim().toLowerCase();
      const password = body.password || '';
      const confirmPassword = body.confirmPassword || '';

      if (!fullName || fullName.length < 2) {
        return sendJson(res, 400, { error: 'Please enter your full name (at least 2 characters).' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' });
      }
      if (!password || password.length < 6) {
        return sendJson(res, 400, { error: 'Password must be at least 6 characters long.' });
      }
      if (confirmPassword && password !== confirmPassword) {
        return sendJson(res, 400, { error: 'Passwords do not match.' });
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return sendJson(res, 409, { error: 'An account with this email already exists. Please log in.' });
      }

      const passwordHash = hashPassword(password);
      const insertUser = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, passwordHash);
      const userId = Number(insertUser.lastInsertRowid);

      const avatarUrl = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(fullName)}`;
      db.prepare(`
        INSERT INTO user_profiles (user_id, full_name, avatar_url, bio, role_title, institution)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        userId,
        fullName,
        avatarUrl,
        'Passionate learner creating and taking quizzes with AI Quiz System.',
        'Student & Quiz Creator',
        'AI Quiz Academy'
      );

      // Seed starter quizzes for the new user so their account has rich initial quizzes
      seedStarterQuizzesForUser(userId, false);

      const user = getUserWithProfile(userId);
      const token = createToken({ userId: user.id, email: user.email });
      return sendJson(res, 201, { token, user });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await parseBody(req);
      const email = (body.email || '').trim().toLowerCase();
      const password = body.password || '';

      if (!email || !password) {
        return sendJson(res, 400, { error: 'Please enter both your email address and password.' });
      }

      const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!userRow || !verifyPassword(password, userRow.password_hash)) {
        return sendJson(res, 401, { error: 'Invalid email or password. Please check your credentials and try again.' });
      }

      const user = getUserWithProfile(userRow.id);
      const token = createToken({ userId: user.id, email: user.email });
      return sendJson(res, 200, { token, user });
    }

    if (pathname === '/api/auth/forgot-password' && req.method === 'POST') {
      const body = await parseBody(req);
      const email = (body.email || '').trim().toLowerCase();
      const newPassword = body.newPassword || '';
      const confirmPassword = body.confirmPassword || '';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid registered email address.' });
      }
      if (!newPassword || newPassword.length < 6) {
        return sendJson(res, 400, { error: 'New password must be at least 6 characters long.' });
      }
      if (newPassword !== confirmPassword) {
        return sendJson(res, 400, { error: 'New password and confirm password do not match.' });
      }

      const userRow = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (!userRow) {
        return sendJson(res, 404, { error: 'No account found with that email address.' });
      }

      const passwordHash = hashPassword(newPassword);
      db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        passwordHash,
        userRow.id
      );

      return sendJson(res, 200, {
        message: 'Password has been reset successfully! You can now log in with your new password.'
      });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const user = getAuthenticatedUser(req);
      if (!user) {
        return sendJson(res, 401, { error: 'Authentication required.' });
      }
      return sendJson(res, 200, { user });
    }

    // ================= PROTECTED ENDPOINTS =================
    if (pathname.startsWith('/api/')) {
      const user = getAuthenticatedUser(req);
      if (!user) {
        return sendJson(res, 401, { error: 'Unauthorized. Please log in to continue.' });
      }

      // Profile Update
      if (pathname === '/api/profile' && req.method === 'PUT') {
        const body = await parseBody(req);
        const fullName = (body.fullName || user.full_name || '').trim();
        const email = (body.email || user.email || '').trim().toLowerCase();
        const avatarUrl = body.avatarUrl !== undefined ? body.avatarUrl : user.avatar_url;
        const bio = body.bio !== undefined ? body.bio.trim() : user.bio;
        const roleTitle = body.roleTitle !== undefined ? body.roleTitle.trim() : user.role_title;
        const institution = body.institution !== undefined ? body.institution.trim() : user.institution;

        if (!fullName || fullName.length < 2) {
          return sendJson(res, 400, { error: 'Full name must be at least 2 characters.' });
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return sendJson(res, 400, { error: 'Please provide a valid email address.' });
        }

        if (email !== user.email) {
          const emailTaken = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(email, user.id);
          if (emailTaken) {
            return sendJson(res, 409, { error: 'That email address is already in use by another account.' });
          }
          db.prepare("UPDATE users SET email = ?, updated_at = datetime('now') WHERE id = ?").run(email, user.id);
        }

        db.prepare(`
          UPDATE user_profiles
          SET full_name = ?, avatar_url = ?, bio = ?, role_title = ?, institution = ?, updated_at = datetime('now')
          WHERE user_id = ?
        `).run(fullName, avatarUrl, bio, roleTitle, institution, user.id);

        const updatedUser = getUserWithProfile(user.id);
        return sendJson(res, 200, { user: updatedUser, message: 'Profile updated successfully.' });
      }

      // Password Update
      if (pathname === '/api/profile/password' && req.method === 'PUT') {
        const body = await parseBody(req);
        const currentPassword = body.currentPassword || '';
        const newPassword = body.newPassword || '';
        const confirmPassword = body.confirmPassword || '';

        if (!currentPassword || !newPassword) {
          return sendJson(res, 400, { error: 'Please provide both your current password and new password.' });
        }
        if (newPassword.length < 6) {
          return sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
        }
        if (confirmPassword && newPassword !== confirmPassword) {
          return sendJson(res, 400, { error: 'New passwords do not match.' });
        }

        const userRow = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
        if (!userRow || !verifyPassword(currentPassword, userRow.password_hash)) {
          return sendJson(res, 401, { error: 'Current password is incorrect.' });
        }

        const newHash = hashPassword(newPassword);
        db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
          newHash,
          user.id
        );
        return sendJson(res, 200, { message: 'Password updated successfully!' });
      }

      // AI Quiz Generation
      if (pathname === '/api/ai/generate' && req.method === 'POST') {
        const body = await parseBody(req);
        const topic = (body.topic || '').trim();
        const subject = (body.subject || 'General Knowledge').trim();
        const difficulty = body.difficulty || 'Medium';
        const questionCount = Math.min(25, Math.max(1, Number(body.questionCount) || 5));
        const questionType = body.questionType || 'Multiple Choice';

        if (!topic) {
          return sendJson(res, 400, { error: 'Please enter a topic for the AI Quiz Generator.' });
        }

        const generatedQuiz = synthesizeTopicQuestions(
          topic,
          subject,
          difficulty,
          questionType,
          questionCount
        );
        return sendJson(res, 200, { quiz: generatedQuiz });
      }

      // List Quizzes
      if (pathname === '/api/quizzes' && req.method === 'GET') {
        const myQuizzes = getQuizzesByUser(user.id);
        const availableQuizzes = getAvailableQuizzesForUser(user.id);
        return sendJson(res, 200, { myQuizzes, availableQuizzes });
      }

      // Create Quiz
      if (pathname === '/api/quizzes' && req.method === 'POST') {
        const body = await parseBody(req);
        if (!body.title || !body.title.trim()) {
          return sendJson(res, 400, { error: 'Quiz title is required.' });
        }
        if (!Array.isArray(body.questions) || body.questions.length === 0) {
          return sendJson(res, 400, { error: 'Please add at least one question to the quiz.' });
        }
        const created = createQuizForUser(user.id, body);
        return sendJson(res, 201, { quiz: created });
      }

      // Single Quiz operations: GET / PUT / DELETE /api/quizzes/:id
      const quizMatch = pathname.match(/^\/api\/quizzes\/(\d+)$/);
      if (quizMatch) {
        const quizId = Number(quizMatch[1]);

        if (req.method === 'GET') {
          const quiz = getQuizById(quizId, user.id);
          if (!quiz) {
            return sendJson(res, 404, { error: 'Quiz not found.' });
          }
          return sendJson(res, 200, { quiz });
        }

        if (req.method === 'PUT') {
          const body = await parseBody(req);
          const updated = updateQuizForUser(quizId, user.id, body);
          if (!updated) {
            return sendJson(res, 404, { error: 'Quiz not found or you do not have permission to edit it.' });
          }
          return sendJson(res, 200, { quiz: updated });
        }

        if (req.method === 'DELETE') {
          const deleted = deleteQuizForUser(quizId, user.id);
          if (!deleted) {
            return sendJson(res, 404, { error: 'Quiz not found or you do not have permission to delete it.' });
          }
          return sendJson(res, 200, { message: 'Quiz deleted successfully.' });
        }
      }

      // Quiz Attempts & History
      if (pathname === '/api/attempts' && req.method === 'GET') {
        const attempts = getAttemptsByUser(user.id);
        return sendJson(res, 200, { attempts });
      }

      if (pathname === '/api/attempts' && req.method === 'POST') {
        const body = await parseBody(req);
        const quizId = Number(body.quizId);
        const answers = body.answers || {};
        const timeTakenSeconds = Number(body.timeTakenSeconds) || 0;

        if (!quizId) {
          return sendJson(res, 400, { error: 'Quiz ID is required to submit an attempt.' });
        }

        const attempt = submitQuizAttempt(user.id, quizId, answers, timeTakenSeconds);
        return sendJson(res, 201, { attempt });
      }

      const attemptMatch = pathname.match(/^\/api\/attempts\/(\d+)$/);
      if (attemptMatch && req.method === 'GET') {
        const attemptId = Number(attemptMatch[1]);
        const attempt = getAttemptById(attemptId, user.id);
        if (!attempt) {
          return sendJson(res, 404, { error: 'Quiz attempt not found.' });
        }
        return sendJson(res, 200, { attempt });
      }

      return sendJson(res, 404, { error: 'API endpoint not found.' });
    }

    // ================= STATIC FILE SERVER =================
    let filePath = pathname === '/' ? '/index.html' : pathname;
    const safePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(PUBLIC_DIR, safePath);

    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      fs.createReadStream(fullPath).pipe(res);
    } else {
      // SPA fallback to index.html
      const indexPath = path.join(PUBLIC_DIR, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(indexPath).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      }
    }
  } catch (err) {
    console.error('Server error:', err);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log(`🚀 AI Quiz System server running at http://localhost:${PORT}`);
});

