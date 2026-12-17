/**
 * Unified API Service Layer for AI Quiz System
 * Primary: Communicates with the Node.js + SQLite REST API (/api/...)
 * Fallback: Seamless LocalStorage relational database if opened directly via file://
 */
window.API = (function () {
  const TOKEN_KEY = 'ai_quiz_auth_token_v1';
  const LOCAL_DB_KEY = 'ai_quiz_local_sqlite_mirror_v1';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  // -------- Local Fallback Relational Store (used only if backend server is offline) --------
  function getLocalDB() {
    try {
      const raw = localStorage.getItem(LOCAL_DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const initial = {
      users: [
        {
          id: 1,
          email: 'ichchha@aiquiz.com',
          password: 'Ichchha123',
          created_at: new Date().toISOString(),
          full_name: 'Ichchha Singh',
          avatar_url: 'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=IchchhaSingh',
          bio: 'AI enthusiast, computer science learner, and avid quiz creator.',
          role_title: 'AI Researcher & Educator',
          institution: 'AI Quiz Academy'
        }
      ],
      quizzes: [
        {
          id: 101,
          user_id: 1,
          title: 'Fundamentals of Artificial Intelligence & LLMs',
          subject: 'Artificial Intelligence',
          topic: 'Machine Learning & Transformers',
          difficulty: 'Medium',
          question_type: 'Multiple Choice',
          time_limit_seconds: 300,
          is_ai_generated: 1,
          is_public: 1,
          description: 'Explore core concepts of neural networks, supervised learning, self-attention in Transformers, and modern AI alignment.',
          created_at: new Date().toISOString(),
          questions: [
            {
              question_index: 0,
              question_text: 'What is the primary mechanism that allows Transformer models to weigh the relevance of different words in a sentence simultaneously?',
              question_type: 'Multiple Choice',
              options: [
                'Self-Attention Mechanism',
                'Max-Pooling Convolution',
                'Sequential Recurrent Gate',
                'K-Nearest Neighbors Lookup'
              ],
              correct_index: 0,
              explanation: 'Self-attention computes attention weights across all token pairs in parallel, enabling long-range contextual understanding.'
            },
            {
              question_index: 1,
              question_text: 'Which learning paradigm trains an AI agent using reward and penalty signals as it interacts with an environment?',
              question_type: 'Multiple Choice',
              options: [
                'Reinforcement Learning',
                'Unsupervised Clustering',
                'Principal Component Analysis',
                'Static Rule-Based Scripting'
              ],
              correct_index: 0,
              explanation: 'Reinforcement Learning optimizes a policy to maximize cumulative reward through interaction with an environment.'
            },
            {
              question_index: 2,
              question_text: 'When a deep neural network achieves 99.8% accuracy on training data but only 62% accuracy on unseen validation data, what is occurring?',
              question_type: 'Multiple Choice',
              options: ['Overfitting', 'Underfitting', 'Dropout Stabilization', 'Zero-Shot Generalization'],
              correct_index: 0,
              explanation: 'Overfitting happens when a model memorizes training set noise rather than learning generalizable patterns.'
            }
          ]
        },
        {
          id: 102,
          user_id: 1,
          title: 'Modern Web Architecture & JavaScript Mastery',
          subject: 'Computer Science',
          topic: 'Web Development & Algorithms',
          difficulty: 'Easy',
          question_type: 'Multiple Choice',
          time_limit_seconds: 300,
          is_ai_generated: 0,
          is_public: 1,
          description: 'Test your knowledge of asynchronous JavaScript, HTTP protocols, DOM performance, and core data structures.',
          created_at: new Date().toISOString(),
          questions: [
            {
              question_index: 0,
              question_text: 'What does an async function in JavaScript always return by default?',
              question_type: 'Multiple Choice',
              options: ['A Promise object', 'A synchronous callback string', 'An ArrayBuffer', 'A Web Worker instance'],
              correct_index: 0,
              explanation: 'Every async function automatically wraps its return value in a resolved Promise.'
            },
            {
              question_index: 1,
              question_text: 'What is the average time complexity of searching for a key in a well-balanced Hash Table?',
              question_type: 'Multiple Choice',
              options: ['O(1)', 'O(n)', 'O(n log n)', 'O(2^n)'],
              correct_index: 0,
              explanation: 'A hash table computes the bucket index directly from the key hash, giving O(1) expected lookup time.'
            }
          ]
        }
      ],
      attempts: []
    };
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(initial));
    return initial;
  }

  function saveLocalDB(data) {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(data));
  }

  function computeLocalUserStats(db, userId) {
    const userQuizzes = db.quizzes.filter((q) => Number(q.user_id) === Number(userId));
    const userAttempts = db.attempts.filter((a) => Number(a.user_id) === Number(userId));
    const totalAttempts = userAttempts.length;
    const avgPercentage =
      totalAttempts > 0
        ? Math.round((userAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts) * 10) / 10
        : 0;
    const bestPercentage =
      totalAttempts > 0 ? Math.max(...userAttempts.map((a) => a.percentage)) : 0;

    return {
      total_created: userQuizzes.length,
      ai_created: userQuizzes.filter((q) => q.is_ai_generated).length,
      total_attempts: totalAttempts,
      avg_percentage: avgPercentage,
      best_percentage: bestPercentage
    };
  }

  async function request(endpoint, options = {}) {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    try {
      const response = await fetch(endpoint, {
        ...options,
        headers
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }
      return data;
    } catch (err) {
      // If it's a network error (e.g., opened via file:// without server), use local fallback
      if (err.name === 'TypeError' || err.message.includes('Failed to fetch') || window.location.protocol === 'file:') {
        return handleLocalFallback(endpoint, options);
      }
      throw err;
    }
  }

  function handleLocalFallback(endpoint, options) {
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const db = getLocalDB();
    const token = getToken();
    const activeUserId = token && token.startsWith('local-user-') ? Number(token.replace('local-user-', '')) : null;
    const activeUser = db.users.find((u) => u.id === activeUserId);

    if (endpoint === '/api/auth/signup' && method === 'POST') {
      const email = (body.email || '').trim().toLowerCase();
      if (db.users.some((u) => u.email === email)) {
        throw new Error('An account with this email already exists.');
      }
      const newUser = {
        id: Date.now(),
        email,
        password: body.password,
        created_at: new Date().toISOString(),
        full_name: (body.fullName || 'User').trim(),
        avatar_url: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(body.fullName || 'User')}`,
        bio: 'Passionate learner creating and taking quizzes with AI Quiz System.',
        role_title: 'Student & Quiz Creator',
        institution: 'AI Quiz Academy'
      };
      db.users.push(newUser);
      saveLocalDB(db);
      const localToken = `local-user-${newUser.id}`;
      return {
        token: localToken,
        user: { ...newUser, stats: computeLocalUserStats(db, newUser.id) }
      };
    }

    if (endpoint === '/api/auth/login' && method === 'POST') {
      const email = (body.email || '').trim().toLowerCase();
      const user = db.users.find((u) => u.email === email && u.password === body.password);
      if (!user) {
        throw new Error('Invalid email or password.');
      }
      const localToken = `local-user-${user.id}`;
      return {
        token: localToken,
        user: { ...user, stats: computeLocalUserStats(db, user.id) }
      };
    }

    if (endpoint === '/api/auth/forgot-password' && method === 'POST') {
      const email = (body.email || '').trim().toLowerCase();
      const user = db.users.find((u) => u.email === email);
      if (!user) throw new Error('No account found with that email address.');
      user.password = body.newPassword;
      saveLocalDB(db);
      return { message: 'Password has been reset successfully!' };
    }

    if (!activeUser) {
      throw new Error('Unauthorized. Please log in.');
    }

    if (endpoint === '/api/auth/me' && method === 'GET') {
      return { user: { ...activeUser, stats: computeLocalUserStats(db, activeUser.id) } };
    }

    if (endpoint === '/api/profile' && method === 'PUT') {
      activeUser.full_name = body.fullName || activeUser.full_name;
      activeUser.email = (body.email || activeUser.email).toLowerCase();
      if (body.avatarUrl !== undefined) activeUser.avatar_url = body.avatarUrl;
      if (body.bio !== undefined) activeUser.bio = body.bio;
      if (body.roleTitle !== undefined) activeUser.role_title = body.roleTitle;
      if (body.institution !== undefined) activeUser.institution = body.institution;
      saveLocalDB(db);
      return {
        user: { ...activeUser, stats: computeLocalUserStats(db, activeUser.id) },
        message: 'Profile updated successfully.'
      };
    }

    if (endpoint === '/api/profile/password' && method === 'PUT') {
      if (activeUser.password !== body.currentPassword) {
        throw new Error('Current password is incorrect.');
      }
      activeUser.password = body.newPassword;
      saveLocalDB(db);
      return { message: 'Password updated successfully!' };
    }

    if (endpoint === '/api/ai/generate' && method === 'POST') {
      const quiz = window.ClientAIEngine.generate(
        body.topic,
        body.subject,
        body.difficulty,
        body.questionType,
        body.questionCount
      );
      return { quiz };
    }

    if (endpoint === '/api/quizzes' && method === 'GET') {
      const myQuizzes = db.quizzes
        .filter((q) => Number(q.user_id) === Number(activeUser.id))
        .map((q) => ({ ...q, question_count: q.questions.length, is_owner: true }));
      const availableQuizzes = db.quizzes.map((q) => ({
        ...q,
        question_count: q.questions.length,
        is_owner: Number(q.user_id) === Number(activeUser.id)
      }));
      return { myQuizzes, availableQuizzes };
    }

    if (endpoint === '/api/quizzes' && method === 'POST') {
      const newQuiz = {
        id: Date.now(),
        user_id: activeUser.id,
        title: body.title,
        subject: body.subject || 'General Knowledge',
        topic: body.topic || body.subject || '',
        difficulty: body.difficulty || 'Medium',
        question_type: body.question_type || 'Multiple Choice',
        time_limit_seconds: body.time_limit_seconds || (body.questions?.length || 5) * 60,
        is_ai_generated: body.is_ai_generated ? 1 : 0,
        is_public: 1,
        description: body.description || '',
        created_at: new Date().toISOString(),
        questions: (body.questions || []).map((q, idx) => ({
          question_index: idx,
          question_text: q.question_text || q.question,
          question_type: q.question_type || 'Multiple Choice',
          options: q.options || [],
          correct_index: Number(q.correct_index ?? 0),
          explanation: q.explanation || ''
        }))
      };
      db.quizzes.unshift(newQuiz);
      saveLocalDB(db);
      return { quiz: { ...newQuiz, question_count: newQuiz.questions.length, is_owner: true } };
    }

    const quizMatch = endpoint.match(/^\/api\/quizzes\/(\d+)$/);
    if (quizMatch) {
      const qId = Number(quizMatch[1]);
      const idx = db.quizzes.findIndex((q) => Number(q.id) === qId);
      if (idx === -1) throw new Error('Quiz not found.');

      if (method === 'GET') {
        const q = db.quizzes[idx];
        return {
          quiz: {
            ...q,
            question_count: q.questions.length,
            is_owner: Number(q.user_id) === Number(activeUser.id)
          }
        };
      }
      if (method === 'PUT') {
        const existing = db.quizzes[idx];
        db.quizzes[idx] = {
          ...existing,
          ...body,
          questions: (body.questions || existing.questions).map((q, i) => ({
            question_index: i,
            question_text: q.question_text || q.question,
            question_type: q.question_type || 'Multiple Choice',
            options: q.options || [],
            correct_index: Number(q.correct_index ?? 0),
            explanation: q.explanation || ''
          }))
        };
        saveLocalDB(db);
        return { quiz: db.quizzes[idx] };
      }
      if (method === 'DELETE') {
        db.quizzes.splice(idx, 1);
        saveLocalDB(db);
        return { message: 'Quiz deleted.' };
      }
    }

    if (endpoint === '/api/attempts' && method === 'GET') {
      const attempts = db.attempts.filter((a) => Number(a.user_id) === Number(activeUser.id));
      return { attempts };
    }

    if (endpoint === '/api/attempts' && method === 'POST') {
      const quiz = db.quizzes.find((q) => Number(q.id) === Number(body.quizId));
      if (!quiz) throw new Error('Quiz not found.');
      let correctCount = 0;
      const answers = quiz.questions.map((q, idx) => {
        const sel = body.answers && body.answers[idx] !== undefined ? Number(body.answers[idx]) : -1;
        const isCorrect = sel === Number(q.correct_index) ? 1 : 0;
        if (isCorrect) correctCount++;
        return {
          question_index: idx,
          question_text: q.question_text,
          selected_option_index: sel,
          selected_option_text: sel >= 0 ? q.options[sel] : 'Not Answered',
          correct_option_index: q.correct_index,
          correct_option_text: q.options[q.correct_index],
          is_correct: isCorrect,
          explanation: q.explanation || '',
          options: q.options
        };
      });
      const total = quiz.questions.length;
      const percentage = total > 0 ? Math.round((correctCount / total) * 1000) / 10 : 0;
      const attempt = {
        id: Date.now(),
        quiz_id: quiz.id,
        user_id: activeUser.id,
        quiz_title: quiz.title,
        quiz_subject: quiz.subject,
        quiz_difficulty: quiz.difficulty,
        score: correctCount,
        total_questions: total,
        percentage,
        correct_count: correctCount,
        incorrect_count: total - correctCount,
        time_taken_seconds: Number(body.timeTakenSeconds) || 30,
        attempted_at: new Date().toISOString(),
        answers
      };
      db.attempts.unshift(attempt);
      saveLocalDB(db);
      return { attempt };
    }

    const attemptMatch = endpoint.match(/^\/api\/attempts\/(\d+)$/);
    if (attemptMatch && method === 'GET') {
      const aId = Number(attemptMatch[1]);
      const attempt = db.attempts.find((a) => Number(a.id) === aId);
      if (!attempt) throw new Error('Attempt not found');
      return { attempt };
    }

    throw new Error('Unknown endpoint');
  }

  return {
    getToken,
    setToken,
    signup: (payload) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    forgotPassword: (payload) =>
      request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
    getMe: () => request('/api/auth/me'),
    updateProfile: (payload) => request('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }),
    updatePassword: (payload) =>
      request('/api/profile/password', { method: 'PUT', body: JSON.stringify(payload) }),
    generateAIQuiz: (payload) =>
      request('/api/ai/generate', { method: 'POST', body: JSON.stringify(payload) }),
    getQuizzes: () => request('/api/quizzes'),
    getQuizById: (id) => request(`/api/quizzes/${id}`),
    createQuiz: (payload) => request('/api/quizzes', { method: 'POST', body: JSON.stringify(payload) }),
    updateQuiz: (id, payload) =>
      request(`/api/quizzes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteQuiz: (id) => request(`/api/quizzes/${id}`, { method: 'DELETE' }),
    getAttempts: () => request('/api/attempts'),
    getAttemptById: (id) => request(`/api/attempts/${id}`),
    submitAttempt: (payload) => request('/api/attempts', { method: 'POST', body: JSON.stringify(payload) })
  };
})();

