const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('./auth');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'ai_quiz_system.sqlite');
const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and foreign keys
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id INTEGER PRIMARY KEY,
      full_name TEXT NOT NULL,
      avatar_url TEXT DEFAULT '',
      bio TEXT DEFAULT 'Passionate lifelong learner exploring AI-powered education.',
      role_title TEXT DEFAULT 'Student & Quiz Creator',
      institution TEXT DEFAULT 'AI Academy',
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      topic TEXT DEFAULT '',
      difficulty TEXT DEFAULT 'Medium',
      question_type TEXT DEFAULT 'Multiple Choice',
      time_limit_seconds INTEGER DEFAULT 600,
      is_ai_generated INTEGER DEFAULT 0,
      is_public INTEGER DEFAULT 1,
      description TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL,
      question_index INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      question_type TEXT DEFAULT 'Multiple Choice',
      explanation TEXT DEFAULT '',
      FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS answer_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      option_index INTEGER NOT NULL,
      option_text TEXT NOT NULL,
      is_correct INTEGER DEFAULT 0,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER,
      user_id INTEGER NOT NULL,
      quiz_title TEXT NOT NULL,
      quiz_subject TEXT NOT NULL,
      quiz_difficulty TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      percentage REAL NOT NULL,
      correct_count INTEGER NOT NULL,
      incorrect_count INTEGER NOT NULL,
      time_taken_seconds INTEGER NOT NULL,
      attempted_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE SET NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS attempt_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL,
      question_index INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      selected_option_index INTEGER,
      selected_option_text TEXT DEFAULT '',
      correct_option_index INTEGER NOT NULL,
      correct_option_text TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      explanation TEXT DEFAULT '',
      options_json TEXT NOT NULL,
      FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE
    );
  `);
}

/**
 * Helper to create a quiz with its questions and answer options in a transaction
 */
function createQuizForUser(userId, quizData) {
  const title = (quizData.title || 'Untitled Quiz').trim();
  const subject = (quizData.subject || 'General Knowledge').trim();
  const topic = (quizData.topic || subject).trim();
  const difficulty = quizData.difficulty || 'Medium';
  const questionType = quizData.question_type || 'Multiple Choice';
  const timeLimitSeconds =
    typeof quizData.time_limit_seconds === 'number'
      ? quizData.time_limit_seconds
      : (quizData.questions?.length || 5) * 60;
  const isAiGenerated = quizData.is_ai_generated ? 1 : 0;
  const isPublic = quizData.is_public !== undefined ? (quizData.is_public ? 1 : 0) : 1;
  const description = (quizData.description || '').trim();
  const questions = Array.isArray(quizData.questions) ? quizData.questions : [];

  db.exec('BEGIN TRANSACTION');
  try {
    const insertQuiz = db.prepare(`
      INSERT INTO quizzes (
        user_id, title, subject, topic, difficulty, question_type,
        time_limit_seconds, is_ai_generated, is_public, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = insertQuiz.run(
      userId,
      title,
      subject,
      topic,
      difficulty,
      questionType,
      timeLimitSeconds,
      isAiGenerated,
      isPublic,
      description
    );
    const quizId = Number(result.lastInsertRowid);

    const insertQuestion = db.prepare(`
      INSERT INTO questions (quiz_id, question_index, question_text, question_type, explanation)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insertOption = db.prepare(`
      INSERT INTO answer_options (question_id, option_index, option_text, is_correct)
      VALUES (?, ?, ?, ?)
    `);

    questions.forEach((q, qIdx) => {
      const qText = (q.question_text || q.question || `Question ${qIdx + 1}`).trim();
      const qType = q.question_type || q.type || 'Multiple Choice';
      const explanation = (q.explanation || 'Review the core concept for this question.').trim();
      const qRes = insertQuestion.run(quizId, qIdx, qText, qType, explanation);
      const questionId = Number(qRes.lastInsertRowid);

      const options = Array.isArray(q.options) ? q.options : ['True', 'False'];
      const correctIdx =
        typeof q.correct_index === 'number'
          ? q.correct_index
          : typeof q.correctIndex === 'number'
            ? q.correctIndex
            : 0;

      options.forEach((opt, optIdx) => {
        const optText = typeof opt === 'string' ? opt : opt.option_text || String(opt);
        const isCorrect =
          typeof opt === 'object' && opt !== null && 'is_correct' in opt
            ? opt.is_correct ? 1 : 0
            : optIdx === correctIdx ? 1 : 0;
        insertOption.run(questionId, optIdx, optText.trim(), isCorrect);
      });
    });

    db.exec('COMMIT');
    return getQuizById(quizId, userId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Update an existing quiz owned by userId
 */
function updateQuizForUser(quizId, userId, quizData) {
  const existing = db.prepare('SELECT * FROM quizzes WHERE id = ? AND user_id = ?').get(quizId, userId);
  if (!existing) {
    return null;
  }

  const title = (quizData.title || existing.title).trim();
  const subject = (quizData.subject || existing.subject).trim();
  const topic = (quizData.topic !== undefined ? quizData.topic : existing.topic).trim();
  const difficulty = quizData.difficulty || existing.difficulty;
  const questionType = quizData.question_type || existing.question_type;
  const timeLimitSeconds =
    typeof quizData.time_limit_seconds === 'number'
      ? quizData.time_limit_seconds
      : existing.time_limit_seconds;
  const description =
    quizData.description !== undefined ? quizData.description.trim() : existing.description;
  const questions = Array.isArray(quizData.questions) ? quizData.questions : [];

  db.exec('BEGIN TRANSACTION');
  try {
    db.prepare(`
      UPDATE quizzes
      SET title = ?, subject = ?, topic = ?, difficulty = ?, question_type = ?,
          time_limit_seconds = ?, description = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(title, subject, topic, difficulty, questionType, timeLimitSeconds, description, quizId, userId);

    if (questions.length > 0) {
      db.prepare('DELETE FROM questions WHERE quiz_id = ?').run(quizId);

      const insertQuestion = db.prepare(`
        INSERT INTO questions (quiz_id, question_index, question_text, question_type, explanation)
        VALUES (?, ?, ?, ?, ?)
      `);
      const insertOption = db.prepare(`
        INSERT INTO answer_options (question_id, option_index, option_text, is_correct)
        VALUES (?, ?, ?, ?)
      `);

      questions.forEach((q, qIdx) => {
        const qText = (q.question_text || q.question || `Question ${qIdx + 1}`).trim();
        const qType = q.question_type || q.type || 'Multiple Choice';
        const explanation = (q.explanation || '').trim();
        const qRes = insertQuestion.run(quizId, qIdx, qText, qType, explanation);
        const questionId = Number(qRes.lastInsertRowid);

        const options = Array.isArray(q.options) ? q.options : [];
        const correctIdx =
          typeof q.correct_index === 'number'
            ? q.correct_index
            : typeof q.correctIndex === 'number'
              ? q.correctIndex
              : 0;

        options.forEach((opt, optIdx) => {
          const optText = typeof opt === 'string' ? opt : opt.option_text || String(opt);
          const isCorrect =
            typeof opt === 'object' && opt !== null && 'is_correct' in opt
              ? opt.is_correct ? 1 : 0
              : optIdx === correctIdx ? 1 : 0;
          insertOption.run(questionId, optIdx, optText.trim(), isCorrect);
        });
      });
    }

    db.exec('COMMIT');
    return getQuizById(quizId, userId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Fetch a full quiz with its questions and options
 */
function getQuizById(quizId, requestingUserId = null) {
  const quiz = db.prepare(`
    SELECT q.*, up.full_name AS author_name
    FROM quizzes q
    LEFT JOIN user_profiles up ON q.user_id = up.user_id
    WHERE q.id = ?
  `).get(quizId);

  if (!quiz) return null;

  const questions = db.prepare(`
    SELECT * FROM questions
    WHERE quiz_id = ?
    ORDER BY question_index ASC
  `).all(quizId);

  const getOptions = db.prepare(`
    SELECT * FROM answer_options
    WHERE question_id = ?
    ORDER BY option_index ASC
  `);

  const formattedQuestions = questions.map((q) => {
    const opts = getOptions.all(q.id);
    const correctOpt = opts.find((o) => o.is_correct === 1);
    return {
      id: q.id,
      question_index: q.question_index,
      question_text: q.question_text,
      question_type: q.question_type,
      explanation: q.explanation,
      options: opts.map((o) => o.option_text),
      option_objects: opts,
      correct_index: correctOpt ? correctOpt.option_index : 0
    };
  });

  return {
    ...quiz,
    question_count: formattedQuestions.length,
    is_owner: requestingUserId ? Number(quiz.user_id) === Number(requestingUserId) : false,
    questions: formattedQuestions
  };
}

/**
 * List quizzes created by a specific user ("My Quizzes")
 */
function getQuizzesByUser(userId) {
  const rows = db.prepare(`
    SELECT q.*,
           (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) AS question_count,
           up.full_name AS author_name
    FROM quizzes q
    LEFT JOIN user_profiles up ON q.user_id = up.user_id
    WHERE q.user_id = ?
    ORDER BY q.created_at DESC, q.id DESC
  `).all(userId);
  return rows.map((r) => ({ ...r, is_owner: true }));
}

/**
 * List all available quizzes for "Take a Quiz" (user's own quizzes + public starter quizzes)
 */
function getAvailableQuizzesForUser(userId) {
  const rows = db.prepare(`
    SELECT q.*,
           (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) AS question_count,
           up.full_name AS author_name
    FROM quizzes q
    LEFT JOIN user_profiles up ON q.user_id = up.user_id
    WHERE q.user_id = ? OR q.is_public = 1
    ORDER BY CASE WHEN q.user_id = ? THEN 0 ELSE 1 END, q.created_at DESC, q.id DESC
  `).all(userId, userId);

  return rows.map((r) => ({
    ...r,
    is_owner: Number(r.user_id) === Number(userId)
  }));
}

/**
 * Delete a quiz owned by userId
 */
function deleteQuizForUser(quizId, userId) {
  const res = db.prepare('DELETE FROM quizzes WHERE id = ? AND user_id = ?').run(quizId, userId);
  return res.changes > 0;
}

/**
 * Record a quiz attempt and calculate score & detailed breakdown
 */
function submitQuizAttempt(userId, quizId, submittedAnswers, timeTakenSeconds) {
  const quiz = getQuizById(quizId, userId);
  if (!quiz) {
    throw new Error('Quiz not found');
  }

  const totalQuestions = quiz.questions.length;
  let correctCount = 0;
  let incorrectCount = 0;

  const detailedAnswers = quiz.questions.map((q, idx) => {
    const rawSubmitted = submittedAnswers ? submittedAnswers[idx] : undefined;
    const selectedIdx =
      rawSubmitted !== undefined && rawSubmitted !== null && rawSubmitted !== ''
        ? Number(rawSubmitted)
        : -1;
    const selectedText =
      selectedIdx >= 0 && selectedIdx < q.options.length
        ? q.options[selectedIdx]
        : 'Not Answered';
    const correctIdx = q.correct_index;
    const correctText = q.options[correctIdx] || '';
    const isCorrect = selectedIdx === correctIdx ? 1 : 0;

    if (isCorrect) {
      correctCount++;
    } else {
      incorrectCount++;
    }

    return {
      question_index: idx,
      question_text: q.question_text,
      selected_option_index: selectedIdx,
      selected_option_text: selectedText,
      correct_option_index: correctIdx,
      correct_option_text: correctText,
      is_correct: isCorrect,
      explanation: q.explanation || 'Review the correct option above.',
      options: q.options
    };
  });

  const score = correctCount;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;
  const safeTime = Math.max(1, Number(timeTakenSeconds) || 0);

  db.exec('BEGIN TRANSACTION');
  try {
    const insertAttempt = db.prepare(`
      INSERT INTO quiz_attempts (
        quiz_id, user_id, quiz_title, quiz_subject, quiz_difficulty,
        score, total_questions, percentage, correct_count, incorrect_count, time_taken_seconds
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const res = insertAttempt.run(
      quiz.id,
      userId,
      quiz.title,
      quiz.subject,
      quiz.difficulty,
      score,
      totalQuestions,
      percentage,
      correctCount,
      incorrectCount,
      safeTime
    );
    const attemptId = Number(res.lastInsertRowid);

    const insertAns = db.prepare(`
      INSERT INTO attempt_answers (
        attempt_id, question_index, question_text,
        selected_option_index, selected_option_text,
        correct_option_index, correct_option_text,
        is_correct, explanation, options_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    detailedAnswers.forEach((ans) => {
      insertAns.run(
        attemptId,
        ans.question_index,
        ans.question_text,
        ans.selected_option_index,
        ans.selected_option_text,
        ans.correct_option_index,
        ans.correct_option_text,
        ans.is_correct,
        ans.explanation,
        JSON.stringify(ans.options)
      );
    });

    db.exec('COMMIT');
    return getAttemptById(attemptId, userId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Get a specific quiz attempt with full question-by-question breakdown
 */
function getAttemptById(attemptId, userId) {
  const attempt = db.prepare(`
    SELECT * FROM quiz_attempts
    WHERE id = ? AND user_id = ?
  `).get(attemptId, userId);

  if (!attempt) return null;

  const answers = db.prepare(`
    SELECT * FROM attempt_answers
    WHERE attempt_id = ?
    ORDER BY question_index ASC
  `).all(attemptId);

  return {
    ...attempt,
    answers: answers.map((a) => ({
      ...a,
      options: JSON.parse(a.options_json || '[]')
    }))
  };
}

/**
 * Get all quiz attempts for a user ("Quiz History")
 */
function getAttemptsByUser(userId) {
  return db.prepare(`
    SELECT * FROM quiz_attempts
    WHERE user_id = ?
    ORDER BY attempted_at DESC, id DESC
  `).all(userId);
}

/**
 * Get complete user account + profile + summary statistics
 */
function getUserWithProfile(userId) {
  const user = db.prepare(`
    SELECT u.id, u.email, u.created_at,
           up.full_name, up.avatar_url, up.bio, up.role_title, up.institution, up.updated_at
    FROM users u
    LEFT JOIN user_profiles up ON u.id = up.user_id
    WHERE u.id = ?
  `).get(userId);

  if (!user) return null;

  const quizStats = db.prepare(`
    SELECT COUNT(*) AS total_created,
           SUM(CASE WHEN is_ai_generated = 1 THEN 1 ELSE 0 END) AS ai_created
    FROM quizzes
    WHERE user_id = ?
  `).get(userId);

  const attemptStats = db.prepare(`
    SELECT COUNT(*) AS total_attempts,
           COALESCE(ROUND(AVG(percentage), 1), 0) AS avg_percentage,
           COALESCE(MAX(percentage), 0) AS best_percentage
    FROM quiz_attempts
    WHERE user_id = ?
  `).get(userId);

  return {
    ...user,
    stats: {
      total_created: Number(quizStats?.total_created || 0),
      ai_created: Number(quizStats?.ai_created || 0),
      total_attempts: Number(attemptStats?.total_attempts || 0),
      avg_percentage: Number(attemptStats?.avg_percentage || 0),
      best_percentage: Number(attemptStats?.best_percentage || 0)
    }
  };
}

/**
 * Seed starter quizzes for a newly created user so their dashboard, My Quizzes, and Take a Quiz have rich content immediately
 */
function seedStarterQuizzesForUser(userId, isDemoUser = false) {
  const starterQuizzes = [
    {
      title: 'Fundamentals of Artificial Intelligence & LLMs',
      subject: 'Artificial Intelligence',
      topic: 'Machine Learning & Transformers',
      difficulty: 'Medium',
      question_type: 'Multiple Choice',
      time_limit_seconds: 300,
      is_ai_generated: 1,
      is_public: 1,
      description: 'Explore core concepts of neural networks, supervised learning, self-attention in Transformers, and modern AI alignment.',
      questions: [
        {
          question_text: 'What is the primary mechanism that allows Transformer models to weigh the relevance of different words in a sentence simultaneously?',
          question_type: 'Multiple Choice',
          options: [
            'Self-Attention Mechanism',
            'Max-Pooling Convolution',
            'Sequential Recurrent Gate',
            'K-Nearest Neighbors Lookup'
          ],
          correct_index: 0,
          explanation: 'Self-attention computes attention weights across all token pairs in parallel, enabling long-range contextual understanding without sequential bottlenecks.'
        },
        {
          question_text: 'Which learning paradigm trains an AI agent using reward and penalty signals as it interacts with an environment?',
          question_type: 'Multiple Choice',
          options: [
            'Reinforcement Learning',
            'Unsupervised Clustering',
            'Principal Component Analysis',
            'Static Rule-Based Scripting'
          ],
          correct_index: 0,
          explanation: 'Reinforcement Learning optimizes a policy to maximize cumulative discounted reward through trial-and-error interaction with an environment.'
        },
        {
          question_text: 'When a deep neural network achieves 99.8% accuracy on training data but only 62% accuracy on unseen validation data, what is occurring?',
          question_type: 'Multiple Choice',
          options: [
            'Overfitting',
            'Underfitting',
            'Dropout Stabilization',
            'Zero-Shot Generalization'
          ],
          correct_index: 0,
          explanation: 'Overfitting happens when a model memorizes training set noise rather than learning generalizable patterns. Techniques like Dropout, L2 weight decay, and data augmentation mitigate overfitting.'
        },
        {
          question_text: 'In Retrieval-Augmented Generation (RAG), how does the system reduce hallucinations on domain-specific facts?',
          question_type: 'Multiple Choice',
          options: [
            'By retrieving relevant verified documents from an external knowledge index and injecting them into the prompt context',
            'By increasing the sampling temperature above 2.0 during token decoding',
            'By deleting half of the neural network layers at inference time',
            'By converting all text inputs into grayscale images'
          ],
          correct_index: 0,
          explanation: 'RAG grounds LLM responses in authoritative external data retrieved via semantic vector search or keyword search at query time.'
        },
        {
          question_text: 'Which activation function is defined as f(x) = max(0, x) and is widely used in hidden layers of modern neural networks?',
          question_type: 'Multiple Choice',
          options: [
            'ReLU (Rectified Linear Unit)',
            'Sigmoid',
            'Hyperbolic Tangent (tanh)',
            'Step Function'
          ],
          correct_index: 0,
          explanation: 'ReLU outputs x if x > 0 and 0 otherwise, offering fast computation and alleviating vanishing gradients for positive activations.'
        }
      ]
    },
    {
      title: 'Modern Web Architecture & JavaScript Mastery',
      subject: 'Computer Science',
      topic: 'Web Development & Algorithms',
      difficulty: 'Easy',
      question_type: 'Multiple Choice',
      time_limit_seconds: 300,
      is_ai_generated: 0,
      is_public: 1,
      description: 'Test your knowledge of asynchronous JavaScript, HTTP protocols, DOM performance, and core data structures.',
      questions: [
        {
          question_text: 'What does an async function in JavaScript always return by default?',
          question_type: 'Multiple Choice',
          options: [
            'A Promise object',
            'A synchronous callback string',
            'An ArrayBuffer',
            'A Web Worker instance'
          ],
          correct_index: 0,
          explanation: 'Every async function automatically wraps its return value in a resolved Promise (or returns a rejected Promise if an uncaught exception is thrown).'
        },
        {
          question_text: 'Which HTTP method is idempotent and typically used to completely replace or update an existing resource at a known URI?',
          question_type: 'Multiple Choice',
          options: ['PUT', 'POST', 'CONNECT', 'PATCH'],
          correct_index: 0,
          explanation: 'PUT is idempotent—calling it once or multiple times with the same payload produces the exact same resource state.'
        },
        {
          question_text: 'What is the average time complexity of searching for a key in a well-balanced Hash Table?',
          question_type: 'Multiple Choice',
          options: ['O(1)', 'O(n)', 'O(n log n)', 'O(2^n)'],
          correct_index: 0,
          explanation: 'A hash table computes the bucket index directly from the key hash, giving O(1) expected lookup time when load factor is bounded.'
        },
        {
          question_text: 'Which CSS layout module is specifically designed for two-dimensional layouts (both rows and columns simultaneously)?',
          question_type: 'Multiple Choice',
          options: ['CSS Grid Layout', 'CSS Flexbox', 'Float Layout', 'Inline-Block Positioning'],
          correct_index: 0,
          explanation: 'While Flexbox excels at one-dimensional flow along a main axis, CSS Grid provides explicit two-dimensional row and column track control.'
        },
        {
          question_text: 'In SQL, which constraint uniquely identifies each record in a database table and cannot contain NULL values?',
          question_type: 'Multiple Choice',
          options: ['PRIMARY KEY', 'FOREIGN KEY', 'INDEX', 'CHECK'],
          correct_index: 0,
          explanation: 'A PRIMARY KEY enforces both uniqueness and NOT NULL constraints on the identifying column(s) of a table.'
        }
      ]
    },
    {
      title: 'Space Exploration, Physics & Quantum Science',
      subject: 'Science',
      topic: 'Astrophysics & Quantum Mechanics',
      difficulty: 'Hard',
      question_type: 'Mixed',
      time_limit_seconds: 360,
      is_ai_generated: 1,
      is_public: 1,
      description: 'Challenge yourself with questions spanning black hole event horizons, relativistic physics, and cellular biochemistry.',
      questions: [
        {
          question_text: 'What is the name of the boundary around a black hole beyond which nothing—not even light—can escape its gravitational pull?',
          question_type: 'Multiple Choice',
          options: [
            'Event Horizon',
            'Lagrange Point',
            'Roche Limit',
            'Kuiper Belt'
          ],
          correct_index: 0,
          explanation: 'At the Event Horizon (Schwarzschild radius), the escape velocity equals the speed of light c.'
        },
        {
          question_text: 'According to Einstein’s Special Theory of Relativity, time passes slower for an observer moving at relativistic speeds relative to a stationary observer.',
          question_type: 'True/False',
          options: ['True', 'False'],
          correct_index: 0,
          explanation: 'True! This phenomenon is known as relativistic time dilation, experimentally verified using atomic clocks on aircraft and GPS satellites.'
        },
        {
          question_text: 'Which subatomic particle mediates the electromagnetic force between charged particles in Quantum Electrodynamics (QED)?',
          question_type: 'Multiple Choice',
          options: ['Photon', 'Gluon', 'Neutrino', 'Graviton'],
          correct_index: 0,
          explanation: 'Photons are the massless gauge bosons that carry the electromagnetic interaction.'
        },
        {
          question_text: 'Sound waves can propagate through the vacuum of interstellar space just like electromagnetic waves.',
          question_type: 'True/False',
          options: ['True', 'False'],
          correct_index: 1,
          explanation: 'False. Sound is a mechanical pressure wave that requires a material medium (solid, liquid, or gas) to propagate.'
        }
      ]
    }
  ];

  const createdQuizzes = starterQuizzes.map((q) => createQuizForUser(userId, q));

  // If this is the demo user, also seed 2 completed quiz attempts so Quiz History is immediately populated on demo login
  if (isDemoUser && createdQuizzes.length >= 2) {
    submitQuizAttempt(userId, createdQuizzes[0].id, [0, 0, 0, 0, 1], 118);
    submitQuizAttempt(userId, createdQuizzes[1].id, [0, 0, 0, 0, 0], 94);
  }
}

function seedInitialData() {
  initSchema();
  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existingUsers && existingUsers.count > 0) {
    return;
  }

  // Create default demo user account
  const email = 'ichchha@aiquiz.com';
  const passwordHash = hashPassword('Ichchha123');
  const res = db
    .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
    .run(email, passwordHash);
  const userId = Number(res.lastInsertRowid);

  db.prepare(`
    INSERT INTO user_profiles (user_id, full_name, avatar_url, bio, role_title, institution)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'Ichchha Singh',
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=IchchhaSingh',
    'AI enthusiast, computer science learner, and avid quiz creator.',
    'AI Researcher & Educator',
    'AI Quiz Academy'
  );

  seedStarterQuizzesForUser(userId, true);
}

seedInitialData();

module.exports = {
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
};

