/**
 * AI Quiz System — Main Frontend Application Controller
 */
(function () {
  const state = {
    currentUser: null,
    currentView: 'home',
    myQuizzes: [],
    availableQuizzes: [],
    quizHistory: [],

    // Manual Quiz Builder / Editor State
    editingQuizId: null,
    builderIsAI: false,
    builderQuestions: [],

    // AI Quiz Generator Draft State
    aiGeneratedDraft: null,

    // Active Quiz Player State
    activeQuiz: null,
    activeQuestionIndex: 0,
    userAnswers: {}, // { questionIndex: selectedOptionIndex }
    timerMode: 'quiz_default',
    timerInterval: null,
    remainingSeconds: 0,
    elapsedSeconds: 0,

    // Last Viewed Attempt / Result
    activeResultAttempt: null,

    // Preview Modal Context
    previewCallback: null
  };

  const AVATAR_PRESETS = [
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=IchchhaSingh',
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=NovaAI',
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=QuantumMind',
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=CyberScholar',
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=AthenaSpark',
    'https://api.dicebear.com/7.x/bottts-neutral/svg?seed=OrionPulse'
  ];

  // =========================================================================
  // INITIALIZATION & ICON HYDRATION
  // =========================================================================

  function hydrateIcons(root = document) {
    const authLogoSlot = document.getElementById('auth-brand-logo-slot');
    if (authLogoSlot && !authLogoSlot.innerHTML) {
      authLogoSlot.innerHTML = window.Icons.logo;
    }

    root.querySelectorAll('[data-icon]').forEach((el) => {
      const iconName = el.getAttribute('data-icon');
      if (window.Icons[iconName]) {
        el.innerHTML = window.Icons[iconName];
      }
    });

    root.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      if (!btn.innerHTML.trim()) {
        btn.innerHTML = window.Icons.eye;
      }
    });
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const iconHtml =
      type === 'success'
        ? window.Icons.checkCircle
        : type === 'error'
          ? window.Icons.xCircle
          : window.Icons.sparkles;
    toast.innerHTML = `<span>${iconHtml}</span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3600);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDuration(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  }

  function formatClock(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function formatDate(dateStr) {
    if (!dateStr) return 'Recently';
    const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}Z`);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function getDifficultyBadgeClass(difficulty) {
    const d = (difficulty || 'Medium').toLowerCase();
    if (d === 'easy') return 'badge-easy';
    if (d === 'hard') return 'badge-hard';
    return 'badge-medium';
  }

  // =========================================================================
  // PASSWORD SHOW / HIDE EYE ICON TOGGLES
  // =========================================================================

  function initPasswordToggles() {
    document.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-toggle-password]');
      if (!toggleBtn) return;
      const inputId = toggleBtn.getAttribute('data-toggle-password');
      const input = document.getElementById(inputId);
      if (!input) return;

      if (input.type === 'password') {
        input.type = 'text';
        toggleBtn.innerHTML = window.Icons.eyeOff;
        toggleBtn.setAttribute('title', 'Hide Password');
      } else {
        input.type = 'password';
        toggleBtn.innerHTML = window.Icons.eye;
        toggleBtn.setAttribute('title', 'Show Password');
      }
    });
  }

  // =========================================================================
  // 1. AUTHENTICATION & AUTHORIZATION GUARD
  // =========================================================================

  function switchAuthTab(mode) {
    const loginTab = document.getElementById('tab-login-btn');
    const signupTab = document.getElementById('tab-signup-btn');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    clearAuthErrors();

    if (mode === 'signup') {
      loginTab.classList.remove('active');
      loginTab.setAttribute('aria-selected', 'false');
      signupTab.classList.add('active');
      signupTab.setAttribute('aria-selected', 'true');
      loginForm.classList.add('hidden');
      signupForm.classList.remove('hidden');
    } else {
      signupTab.classList.remove('active');
      signupTab.setAttribute('aria-selected', 'false');
      loginTab.classList.add('active');
      loginTab.setAttribute('aria-selected', 'true');
      signupForm.classList.add('hidden');
      loginForm.classList.remove('hidden');
    }
  }

  function clearAuthErrors() {
    document.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
      el.classList.add('hidden');
    });
    document.querySelectorAll('.form-input.input-error').forEach((el) => {
      el.classList.remove('input-error');
    });
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(errorId);
    if (input) input.classList.add('input-error');
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.remove('hidden');
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    clearAuthErrors();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    let valid = true;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError('login-email', 'login-email-error', 'Please enter a valid email address.');
      valid = false;
    }
    if (!password) {
      setFieldError('login-password', 'login-password-error', 'Please enter your password.');
      valid = false;
    }
    if (!valid) return;

    const submitBtn = document.getElementById('login-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
      const res = await window.API.login({ email, password });
      window.API.setToken(res.token);
      state.currentUser = res.user;
      await enterAuthenticatedApp();
      showToast(`Welcome back, ${res.user.full_name}!`, 'success');
    } catch (err) {
      setFieldError('login-password', 'login-password-error', err.message || 'Login failed.');
      showToast(err.message || 'Invalid login credentials', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Login';
    }
  }

  async function handleSignupSubmit(e) {
    e.preventDefault();
    clearAuthErrors();

    const fullName = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;

    let valid = true;
    if (!fullName || fullName.length < 2) {
      setFieldError('signup-name', 'signup-name-error', 'Please enter your full name (at least 2 characters).');
      valid = false;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError('signup-email', 'signup-email-error', 'Please enter a valid email address.');
      valid = false;
    }
    if (!password || password.length < 6) {
      setFieldError('signup-password', 'signup-password-error', 'Password must be at least 6 characters long.');
      valid = false;
    }
    if (password !== confirmPassword) {
      setFieldError('signup-confirm', 'signup-confirm-error', 'Passwords do not match.');
      valid = false;
    }
    if (!valid) return;

    const submitBtn = document.getElementById('signup-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    try {
      const res = await window.API.signup({ fullName, email, password, confirmPassword });
      window.API.setToken(res.token);
      state.currentUser = res.user;
      await enterAuthenticatedApp();
      showToast(`Account created! Welcome to AI Quiz System, ${res.user.full_name}!`, 'success');
    } catch (err) {
      setFieldError('signup-email', 'signup-email-error', err.message || 'Sign up failed.');
      showToast(err.message || 'Could not create account', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  }

  async function handleDemoLogin() {
    document.getElementById('login-email').value = 'ichchha@aiquiz.com';
    document.getElementById('login-password').value = 'Ichchha123';
    const fakeEvent = { preventDefault: () => {} };
    await handleLoginSubmit(fakeEvent);
  }

  function handleLogout() {
    stopQuizTimer();
    window.API.setToken('');
    state.currentUser = null;
    state.myQuizzes = [];
    state.availableQuizzes = [];
    state.quizHistory = [];

    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('auth-view').classList.remove('hidden');
    document.getElementById('login-password').value = '';
    switchAuthTab('login');
    showToast('You have been logged out safely.', 'info');
  }

  async function enterAuthenticatedApp() {
    if (!state.currentUser) {
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('auth-view').classList.remove('hidden');
      return;
    }

    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');

    updateUserHeaderUI();
    resetQuizBuilderForm();
    await refreshAllUserData();
    navigateTo('home');
  }

  async function refreshAllUserData() {
    if (!state.currentUser) return;
    try {
      const [meRes, quizzesRes, attemptsRes] = await Promise.all([
        window.API.getMe(),
        window.API.getQuizzes(),
        window.API.getAttempts()
      ]);
      state.currentUser = meRes.user;
      state.myQuizzes = quizzesRes.myQuizzes || [];
      state.availableQuizzes = quizzesRes.availableQuizzes || [];
      state.quizHistory = attemptsRes.attempts || [];

      updateUserHeaderUI();
      renderDashboard();
      renderTakeQuizCatalog();
      renderMyQuizzes();
      renderQuizHistory();
      renderProfileView();
    } catch (err) {
      console.error('Failed to refresh user data:', err);
    }
  }

  function updateUserHeaderUI() {
    if (!state.currentUser) return;
    const nameEl = document.getElementById('nav-user-name');
    const avatarEl = document.getElementById('nav-user-avatar');
    const greetingEl = document.getElementById('dashboard-user-greeting');

    const fullName = state.currentUser.full_name || 'Learner';
    if (nameEl) nameEl.textContent = fullName.split(' ')[0];
    if (avatarEl) {
      avatarEl.src =
        state.currentUser.avatar_url ||
        `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(fullName)}`;
    }
    if (greetingEl) {
      greetingEl.textContent = `Welcome back, ${fullName} — Learn. Create. Challenge Yourself.`;
    }
  }

  // =========================================================================
  // NAVIGATION & ROUTING (Strict Auth Guard)
  // =========================================================================

  function navigateTo(viewName, options = {}) {
    if (!state.currentUser) {
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('auth-view').classList.remove('hidden');
      showToast('Please log in to access the dashboard.', 'error');
      return;
    }

    // If navigating away from active quiz player, stop timer
    if (viewName !== 'take-quiz') {
      stopQuizTimer();
    }

    state.currentView = viewName;

    // Close mobile menu if open
    const navList = document.getElementById('nav-links-list');
    if (navList) navList.classList.remove('mobile-open');

    // Update active state on nav buttons
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const target = btn.getAttribute('data-nav');
      btn.classList.toggle('active', target === viewName);
    });
    const profilePill = document.getElementById('nav-profile-btn');
    if (profilePill) {
      profilePill.classList.toggle('active', viewName === 'profile');
    }

    // Hide all view sections
    const allViews = [
      'view-home',
      'view-create-quiz',
      'view-ai-generator',
      'view-take-quiz',
      'view-quiz-results',
      'view-my-quizzes',
      'view-quiz-history',
      'view-profile'
    ];
    allViews.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });

    const targetEl = document.getElementById(`view-${viewName}`);
    if (targetEl) {
      targetEl.classList.remove('hidden');
    }

    if (viewName === 'home') {
      renderDashboard();
    } else if (viewName === 'create-quiz') {
      if (!options.keepEditingState) {
        resetQuizBuilderForm();
      }
    } else if (viewName === 'take-quiz') {
      if (!options.keepActiveQuiz) {
        stopQuizTimer();
        document.getElementById('active-quiz-player').classList.add('hidden');
        document.getElementById('take-quiz-catalog').classList.remove('hidden');
        renderTakeQuizCatalog();
      }
    } else if (viewName === 'my-quizzes') {
      renderMyQuizzes();
    } else if (viewName === 'quiz-history') {
      renderQuizHistory();
    } else if (viewName === 'profile') {
      renderProfileView();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // 2. HOMEPAGE / DASHBOARD RENDERING
  // =========================================================================

  function renderDashboard() {
    if (!state.currentUser) return;
    const stats = state.currentUser.stats || {
      total_created: state.myQuizzes.length,
      ai_created: state.myQuizzes.filter((q) => q.is_ai_generated).length,
      total_attempts: state.quizHistory.length,
      avg_percentage: 0
    };

    document.getElementById('stat-quizzes-created').textContent = stats.total_created;
    document.getElementById('stat-ai-generated').textContent = stats.ai_created;
    document.getElementById('stat-attempts-count').textContent = stats.total_attempts;
    document.getElementById('stat-avg-score').textContent = `${stats.avg_percentage}%`;
  }

  function renderQuizCardHTML(quiz, showOwnerManagement = false) {
    const diffBadge = getDifficultyBadgeClass(quiz.difficulty);
    const isAI = Number(quiz.is_ai_generated) === 1;
    const qCount = quiz.question_count ?? (quiz.questions ? quiz.questions.length : 0);
    const createdDate = formatDate(quiz.created_at);

    return `
      <article class="quiz-card">
        <div>
          <div class="quiz-card-badges">
            <span class="badge badge-subject">${escapeHtml(quiz.subject)}</span>
            <span class="badge ${diffBadge}">${escapeHtml(quiz.difficulty || 'Medium')}</span>
            ${
              isAI
                ? `<span class="badge badge-ai"><span data-icon="sparkles"></span> AI Generated</span>`
                : `<span class="badge badge-manual">Custom Quiz</span>`
            }
          </div>
          <h4 class="quiz-card-title">${escapeHtml(quiz.title)}</h4>
          <p class="quiz-card-desc">
            ${escapeHtml(quiz.description || `Interactive ${quiz.difficulty || 'Medium'} quiz on ${quiz.subject} with ${qCount} questions.`)}
          </p>
        </div>

        <div>
          <div class="quiz-card-meta">
            <span><strong>${qCount}</strong> Questions</span>
            <span>•</span>
            <span>${formatDuration(quiz.time_limit_seconds || qCount * 60)}</span>
            <span>•</span>
            <span>Created ${escapeHtml(createdDate)}</span>
          </div>

          <div class="quiz-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-start-quiz="${quiz.id}">
              <span data-icon="play"></span>
              <span>Start Quiz</span>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-preview-quiz="${quiz.id}">
              <span data-icon="eye"></span>
              <span>Preview</span>
            </button>
            ${
              showOwnerManagement || quiz.is_owner
                ? `
              <button type="button" class="btn btn-secondary btn-sm" data-edit-quiz="${quiz.id}" title="Edit Quiz">
                <span data-icon="edit"></span>
                <span>Edit</span>
              </button>
              <button type="button" class="btn btn-danger btn-sm" data-delete-quiz="${quiz.id}" title="Delete Quiz">
                <span data-icon="trash"></span>
                <span>Delete</span>
              </button>
            `
                : ''
            }
          </div>
        </div>
      </article>
    `;
  }

  // =========================================================================
  // FEATURE 1: CREATE YOUR OWN QUIZ (AND EDIT EXISTING QUIZ)
  // =========================================================================

  function createEmptyQuestion(index) {
    return {
      question_text: '',
      question_type: 'Multiple Choice',
      options: ['', '', '', ''],
      correct_index: 0,
      explanation: ''
    };
  }

  function resetQuizBuilderForm() {
    state.editingQuizId = null;
    state.builderIsAI = false;
    state.builderQuestions = [createEmptyQuestion(0), createEmptyQuestion(1)];

    document.getElementById('builder-page-title').textContent = 'Create Your Own Quiz';
    document.getElementById('builder-page-sub').textContent =
      'Design your custom quiz, add questions and multiple-choice options, preview, and save to your library.';
    document.getElementById('builder-save-btn-text').textContent = 'Save Quiz';

    document.getElementById('quiz-title-input').value = '';
    document.getElementById('quiz-subject-select').value = 'Computer Science';
    document.getElementById('quiz-difficulty-select').value = 'Medium';
    document.getElementById('quiz-timer-select').value = '300';
    document.getElementById('quiz-topic-input').value = '';
    document.getElementById('quiz-desc-input').value = '';

    renderBuilderQuestions();
  }

  async function loadQuizIntoEditor(quizId) {
    try {
      const res = await window.API.getQuizById(quizId);
      const quiz = res.quiz;
      if (!quiz) return;

      state.editingQuizId = quiz.id;
      state.builderIsAI = Boolean(quiz.is_ai_generated);
      state.builderQuestions = (quiz.questions || []).map((q) => ({
        question_text: q.question_text || '',
        question_type: q.question_type || 'Multiple Choice',
        options: Array.isArray(q.options) && q.options.length >= 2 ? [...q.options] : ['', '', '', ''],
        correct_index: Number(q.correct_index ?? 0),
        explanation: q.explanation || ''
      }));

      if (state.builderQuestions.length === 0) {
        state.builderQuestions = [createEmptyQuestion(0)];
      }

      document.getElementById('builder-page-title').textContent = `Edit Quiz: ${quiz.title}`;
      document.getElementById('builder-page-sub').textContent =
        'Modify your quiz title, subject, questions, answer options, or correct answers below.';
      document.getElementById('builder-save-btn-text').textContent = 'Update Quiz';

      document.getElementById('quiz-title-input').value = quiz.title || '';
      document.getElementById('quiz-subject-select').value = quiz.subject || 'General Knowledge';
      document.getElementById('quiz-difficulty-select').value = quiz.difficulty || 'Medium';
      document.getElementById('quiz-timer-select').value = String(quiz.time_limit_seconds || 300);
      document.getElementById('quiz-topic-input').value = quiz.topic || '';
      document.getElementById('quiz-desc-input').value = quiz.description || '';

      renderBuilderQuestions();
      navigateTo('create-quiz', { keepEditingState: true });
    } catch (err) {
      showToast(err.message || 'Could not load quiz for editing.', 'error');
    }
  }

  function syncBuilderDOMToState() {
    const cards = document.querySelectorAll('#builder-questions-container .question-builder-card');
    cards.forEach((card, qIdx) => {
      if (!state.builderQuestions[qIdx]) return;
      const qTextEl = card.querySelector('.builder-q-text');
      const qExpEl = card.querySelector('.builder-q-explanation');
      if (qTextEl) state.builderQuestions[qIdx].question_text = qTextEl.value;
      if (qExpEl) state.builderQuestions[qIdx].explanation = qExpEl.value;

      const optInputs = card.querySelectorAll('.builder-opt-input');
      optInputs.forEach((inp, optIdx) => {
        state.builderQuestions[qIdx].options[optIdx] = inp.value;
      });
    });
  }

  function renderBuilderQuestions() {
    const container = document.getElementById('builder-questions-container');
    const countSpan = document.getElementById('builder-question-count');
    if (!container) return;

    if (countSpan) countSpan.textContent = String(state.builderQuestions.length);

    container.innerHTML = state.builderQuestions
      .map((q, qIdx) => {
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        return `
        <div class="question-builder-card" data-q-index="${qIdx}">
          <div class="question-builder-header">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <span class="question-number-pill">Question ${qIdx + 1}</span>
              <select class="form-select builder-q-type-select" data-q-index="${qIdx}" style="width: auto; padding: 0.3rem 0.7rem; font-size: 0.84rem;">
                <option value="Multiple Choice" ${q.question_type !== 'True/False' ? 'selected' : ''}>Multiple Choice (4 Options)</option>
                <option value="True/False" ${q.question_type === 'True/False' ? 'selected' : ''}>True / False</option>
              </select>
            </div>
            <button
              type="button"
              class="btn btn-danger btn-sm builder-remove-q-btn"
              data-q-index="${qIdx}"
              ${state.builderQuestions.length <= 1 ? 'disabled' : ''}
              title="Remove Question"
            >
              <span data-icon="trash"></span>
              <span>Remove</span>
            </button>
          </div>

          <div class="form-group">
            <label class="form-label">Question Prompt *</label>
            <input
              type="text"
              class="form-input builder-q-text"
              data-q-index="${qIdx}"
              value="${escapeHtml(q.question_text)}"
              placeholder="Enter question ${qIdx + 1} here..."
            />
          </div>

          <div class="form-group">
            <label class="form-label">
              Answer Options * <span style="font-weight: 500; color: var(--text-muted); font-size: 0.8rem;">(Select the radio button next to the correct answer)</span>
            </label>
            <div class="options-builder-grid">
              ${q.options
                .map(
                  (opt, optIdx) => `
                <div class="option-builder-row ${Number(q.correct_index) === optIdx ? 'is-correct-row' : ''}">
                  <label class="option-radio-label">
                    <input
                      type="radio"
                      name="correct_option_q_${qIdx}"
                      class="builder-correct-radio"
                      data-q-index="${qIdx}"
                      data-opt-index="${optIdx}"
                      ${Number(q.correct_index) === optIdx ? 'checked' : ''}
                    />
                    <span>${letters[optIdx] || optIdx + 1}</span>
                  </label>
                  <input
                    type="text"
                    class="option-builder-input builder-opt-input"
                    data-q-index="${qIdx}"
                    data-opt-index="${optIdx}"
                    value="${escapeHtml(opt)}"
                    placeholder="Option ${letters[optIdx] || optIdx + 1}"
                    ${q.question_type === 'True/False' ? 'readonly' : ''}
                  />
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="form-group" style="margin-bottom: 0; margin-top: 0.9rem;">
            <label class="form-label" style="font-size: 0.82rem; color: var(--text-secondary);">
              Answer Explanation (Shown on Results Page)
            </label>
            <input
              type="text"
              class="form-input builder-q-explanation"
              data-q-index="${qIdx}"
              value="${escapeHtml(q.explanation)}"
              placeholder="Explain why the correct answer is right (optional)..."
            />
          </div>
        </div>
      `;
      })
      .join('');

    hydrateIcons(container);
  }

  function collectAndValidateBuilderQuiz() {
    syncBuilderDOMToState();

    const title = document.getElementById('quiz-title-input').value.trim();
    const subject = document.getElementById('quiz-subject-select').value;
    const difficulty = document.getElementById('quiz-difficulty-select').value;
    const timeLimitSeconds = Number(document.getElementById('quiz-timer-select').value) || 300;
    const topic = document.getElementById('quiz-topic-input').value.trim() || subject;
    const description = document.getElementById('quiz-desc-input').value.trim();

    if (!title) {
      showToast('Please enter a Quiz Title.', 'error');
      document.getElementById('quiz-title-input').focus();
      return null;
    }

    if (state.builderQuestions.length === 0) {
      showToast('Please add at least one question.', 'error');
      return null;
    }

    for (let i = 0; i < state.builderQuestions.length; i++) {
      const q = state.builderQuestions[i];
      if (!q.question_text || !q.question_text.trim()) {
        showToast(`Please enter the question text for Question ${i + 1}.`, 'error');
        return null;
      }
      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j] || !String(q.options[j]).trim()) {
          showToast(`Please fill in all answer options for Question ${i + 1}.`, 'error');
          return null;
        }
      }
    }

    return {
      title,
      subject,
      topic,
      difficulty,
      question_type: 'Multiple Choice',
      time_limit_seconds: timeLimitSeconds,
      is_ai_generated: state.builderIsAI ? 1 : 0,
      description,
      questions: state.builderQuestions.map((q, idx) => ({
        question_index: idx,
        question_text: q.question_text.trim(),
        question_type: q.question_type || 'Multiple Choice',
        options: q.options.map((o) => String(o).trim()),
        correct_index: Number(q.correct_index) || 0,
        explanation:
          (q.explanation || '').trim() ||
          `The correct answer is "${q.options[Number(q.correct_index) || 0]}".`
      }))
    };
  }

  async function saveBuilderQuiz(startImmediately = false) {
    const payload = collectAndValidateBuilderQuiz();
    if (!payload) return;

    try {
      let savedQuiz;
      if (state.editingQuizId) {
        const res = await window.API.updateQuiz(state.editingQuizId, payload);
        savedQuiz = res.quiz;
        showToast(`Quiz "${savedQuiz.title}" updated successfully!`, 'success');
      } else {
        const res = await window.API.createQuiz(payload);
        savedQuiz = res.quiz;
        showToast(`Quiz "${savedQuiz.title}" saved to My Quizzes!`, 'success');
      }

      await refreshAllUserData();
      resetQuizBuilderForm();

      if (startImmediately && savedQuiz) {
        await startQuizSession(savedQuiz.id);
      } else {
        navigateTo('my-quizzes');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save quiz.', 'error');
    }
  }

  function openQuizPreviewModal(quizData, onPublish) {
    const modal = document.getElementById('quiz-preview-modal');
    if (!modal || !quizData) return;

    document.getElementById('preview-modal-title').textContent = quizData.title || 'Untitled Quiz';
    document.getElementById('preview-modal-subject').textContent = quizData.subject || 'General';
    const diffEl = document.getElementById('preview-modal-difficulty');
    diffEl.textContent = quizData.difficulty || 'Medium';
    diffEl.className = `badge ${getDifficultyBadgeClass(quizData.difficulty)}`;

    const publishBtn = document.getElementById('preview-modal-publish-btn');
    state.previewCallback = onPublish || null;
    if (onPublish) {
      publishBtn.classList.remove('hidden');
    } else {
      publishBtn.classList.add('hidden');
    }

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const bodyEl = document.getElementById('preview-modal-body');
    bodyEl.innerHTML = `
      <p style="font-size: 0.92rem; color: var(--text-secondary); margin-bottom: 1.25rem;">
        ${escapeHtml(quizData.description || `${quizData.questions.length} questions • Recommended time: ${formatDuration(quizData.time_limit_seconds || quizData.questions.length * 60)}`)}
      </p>
      ${quizData.questions
        .map(
          (q, idx) => `
        <div class="review-question-card review-correct" style="margin-bottom: 1rem;">
          <div style="font-size: 0.78rem; font-weight: 700; color: var(--brand-purple); text-transform: uppercase;">
            Question ${idx + 1} of ${quizData.questions.length} (${escapeHtml(q.question_type || 'Multiple Choice')})
          </div>
          <h4 style="font-size: 1.05rem; font-weight: 700; margin: 0.35rem 0 0.85rem;">
            ${escapeHtml(q.question_text)}
          </h4>
          <div style="display: grid; gap: 0.5rem;">
            ${(q.options || [])
              .map(
                (opt, oIdx) => `
              <div style="padding: 0.55rem 0.85rem; border-radius: 8px; border: 1px solid ${
                Number(q.correct_index) === oIdx ? 'var(--success)' : 'var(--border-color)'
              }; background: ${
                  Number(q.correct_index) === oIdx ? 'var(--success-bg)' : 'var(--bg-page)'
                }; display: flex; justify-content: space-between; align-items: center; font-size: 0.9rem;">
                <span><strong>${letters[oIdx] || oIdx + 1}.</strong> ${escapeHtml(opt)}</span>
                ${
                  Number(q.correct_index) === oIdx
                    ? `<span class="badge badge-easy">✓ Correct Answer</span>`
                    : ''
                }
              </div>
            `
              )
              .join('')}
          </div>
          ${
            q.explanation
              ? `<div class="review-explanation-box"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</div>`
              : ''
          }
        </div>
      `
        )
        .join('')}
    `;

    modal.classList.remove('hidden');
  }

  // =========================================================================
  // FEATURE 2: AI QUIZ GENERATOR
  // =========================================================================

  async function handleAIGenerateSubmit(e) {
    e.preventDefault();
    const topicInput = document.getElementById('ai-topic-input');
    const topic = topicInput.value.trim();
    const subject = document.getElementById('ai-subject-select').value;
    const difficulty = document.getElementById('ai-difficulty-select').value;
    const questionCount = Number(document.getElementById('ai-count-select').value) || 5;
    const questionType = document.getElementById('ai-type-select').value;

    if (!topic) {
      showToast('Please enter a topic for the AI to generate your quiz.', 'error');
      topicInput.focus();
      return;
    }

    const generateBtn = document.getElementById('ai-generate-btn');
    const loadingBox = document.getElementById('ai-loading-state');
    const stepText = document.getElementById('ai-loading-step-text');
    const workspace = document.getElementById('ai-result-workspace');

    generateBtn.disabled = true;
    workspace.classList.add('hidden');
    loadingBox.classList.remove('hidden');

    stepText.textContent = `Analyzing "${topic}" (${subject} • ${difficulty})...`;

    try {
      await new Promise((r) => setTimeout(r, 450));
      stepText.textContent = `Drafting ${questionCount} ${questionType} questions and verifying explanations...`;
      const res = await window.API.generateAIQuiz({
        topic,
        subject,
        difficulty,
        questionCount,
        questionType
      });
      await new Promise((r) => setTimeout(r, 300));

      state.aiGeneratedDraft = res.quiz;
      renderAIGeneratedWorkspace();
      loadingBox.classList.add('hidden');
      workspace.classList.remove('hidden');
      showToast(`AI generated a ${questionCount}-question quiz on "${topic}"!`, 'success');
    } catch (err) {
      loadingBox.classList.add('hidden');
      showToast(err.message || 'AI generation failed.', 'error');
    } finally {
      generateBtn.disabled = false;
    }
  }

  function renderAIGeneratedWorkspace() {
    const draft = state.aiGeneratedDraft;
    if (!draft) return;

    document.getElementById('ai-review-heading').textContent = draft.title;
    const subEl = document.getElementById('ai-review-sub');
    if (subEl) {
      const qCount = draft.questions ? draft.questions.length : 0;
      subEl.textContent = `${qCount} ${draft.question_type || 'Multiple Choice'} Questions • Subject: ${draft.subject} • Difficulty: ${draft.difficulty}. Ready to start or save!`;
    }
  }

  async function saveAIGeneratedQuiz(startImmediately = false) {
    const draft = state.aiGeneratedDraft;
    if (!draft) return;

    try {
      const res = await window.API.createQuiz({
        ...draft,
        is_ai_generated: 1
      });
      const savedQuiz = res.quiz;
      await refreshAllUserData();
      showToast(`AI Quiz "${savedQuiz.title}" saved to your library!`, 'success');

      if (startImmediately) {
        await startQuizSession(savedQuiz.id);
      } else {
        navigateTo('my-quizzes');
      }
    } catch (err) {
      showToast(err.message || 'Could not save AI quiz.', 'error');
    }
  }

  // =========================================================================
  // FEATURE 3: TAKE A QUIZ (CATALOG + ACTIVE QUIZ PLAYER + RESULTS)
  // =========================================================================

  function renderTakeQuizCatalog() {
    const grid = document.getElementById('catalog-quizzes-grid');
    if (!grid) return;

    const search = (document.getElementById('catalog-search-input')?.value || '').trim().toLowerCase();
    const subjectFilter = document.getElementById('catalog-subject-filter')?.value || 'ALL';
    const diffFilter = document.getElementById('catalog-difficulty-filter')?.value || 'ALL';

    const filtered = state.availableQuizzes.filter((q) => {
      const matchSearch =
        !search ||
        (q.title || '').toLowerCase().includes(search) ||
        (q.subject || '').toLowerCase().includes(search) ||
        (q.topic || '').toLowerCase().includes(search) ||
        (q.description || '').toLowerCase().includes(search);
      const matchSub = subjectFilter === 'ALL' || q.subject === subjectFilter;
      const matchDiff = diffFilter === 'ALL' || q.difficulty === diffFilter;
      return matchSearch && matchSub && matchDiff;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="card-panel" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
          <h4 style="font-size: 1.15rem; margin-bottom: 0.4rem;">No matching quizzes found</h4>
          <p style="color: var(--text-secondary); margin-bottom: 1.2rem;">Try clearing your search filters or generate a brand-new quiz on this topic with AI!</p>
          <button type="button" class="btn btn-primary" data-goto="ai-generator">Generate Quiz with AI</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map((q) => renderQuizCardHTML(q, false)).join('');
    hydrateIcons(grid);
  }

  async function startQuizSession(quizId) {
    try {
      const res = await window.API.getQuizById(quizId);
      const quiz = res.quiz;
      if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
        showToast('This quiz has no questions to attempt.', 'error');
        return;
      }

      stopQuizTimer();

      state.activeQuiz = quiz;
      state.activeQuestionIndex = 0;
      state.userAnswers = {};
      state.elapsedSeconds = 0;

      const timerModeSelect = document.getElementById('take-quiz-timer-mode');
      const timerSetting = timerModeSelect ? timerModeSelect.value : 'quiz_default';
      state.timerMode = timerSetting;

      if (timerSetting === 'untimed') {
        state.remainingSeconds = 0;
      } else if (timerSetting === 'quiz_default') {
        state.remainingSeconds = Number(quiz.time_limit_seconds) || quiz.questions.length * 60;
      } else {
        state.remainingSeconds = Number(timerSetting) || 300;
      }

      navigateTo('take-quiz', { keepActiveQuiz: true });
      document.getElementById('take-quiz-catalog').classList.add('hidden');
      document.getElementById('active-quiz-player').classList.remove('hidden');

      document.getElementById('player-quiz-title').textContent = quiz.title;
      document.getElementById('player-subject-badge').textContent = quiz.subject;
      const diffBadge = document.getElementById('player-difficulty-badge');
      diffBadge.textContent = quiz.difficulty || 'Medium';
      diffBadge.className = `badge ${getDifficultyBadgeClass(quiz.difficulty)}`;

      renderActiveQuestionStage();
      startQuizTimer();
    } catch (err) {
      showToast(err.message || 'Could not start quiz.', 'error');
    }
  }

  function startQuizTimer() {
    stopQuizTimer();
    updateTimerDisplay();

    state.timerInterval = setInterval(() => {
      state.elapsedSeconds++;
      if (state.timerMode !== 'untimed') {
        state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
        updateTimerDisplay();
        if (state.remainingSeconds <= 0) {
          stopQuizTimer();
          showToast('Time is up! Submitting your quiz automatically...', 'info');
          submitActiveQuiz(true);
        }
      } else {
        updateTimerDisplay();
      }
    }, 1000);
  }

  function stopQuizTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    const timerBadge = document.getElementById('player-timer-badge');
    const timerText = document.getElementById('player-timer-text');
    if (!timerBadge || !timerText) return;

    if (state.timerMode === 'untimed') {
      timerBadge.classList.remove('timer-warning');
      timerText.textContent = `Elapsed: ${formatClock(state.elapsedSeconds)}`;
    } else {
      timerText.textContent = formatClock(state.remainingSeconds);
      timerBadge.classList.toggle('timer-warning', state.remainingSeconds <= 30);
    }
  }

  function renderActiveQuestionStage() {
    const quiz = state.activeQuiz;
    if (!quiz) return;

    const total = quiz.questions.length;
    const idx = state.activeQuestionIndex;
    const question = quiz.questions[idx];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    // Progress Bar & Counter
    const pct = Math.round(((idx + 1) / total) * 100);
    document.getElementById('player-progress-bar').style.width = `${pct}%`;
    document.getElementById('player-question-counter').textContent = `Question ${idx + 1} of ${total}`;
    document.getElementById('player-question-text').textContent = question.question_text;

    // Options List
    const selectedOpt = state.userAnswers[idx];
    const optionsEl = document.getElementById('player-options-list');
    optionsEl.innerHTML = (question.options || [])
      .map(
        (optText, oIdx) => `
      <button
        type="button"
        class="answer-choice-btn ${selectedOpt === oIdx ? 'selected' : ''}"
        data-choose-option="${oIdx}"
      >
        <span class="option-letter-badge">${letters[oIdx] || oIdx + 1}</span>
        <span>${escapeHtml(optText)}</span>
      </button>
    `
      )
      .join('');

    // Prev / Next / Submit button visibility
    const prevBtn = document.getElementById('player-prev-btn');
    const nextBtn = document.getElementById('player-next-btn');
    const submitBtn = document.getElementById('player-submit-btn');

    prevBtn.disabled = idx === 0;
    if (idx === total - 1) {
      nextBtn.classList.add('hidden');
      submitBtn.classList.remove('hidden');
    } else {
      nextBtn.classList.remove('hidden');
      submitBtn.classList.add('hidden');
    }

    // Question Palette
    const answeredCount = Object.keys(state.userAnswers).length;
    document.getElementById('player-answered-summary').textContent = `${answeredCount} of ${total} answered`;

    const paletteEl = document.getElementById('player-palette-grid');
    paletteEl.innerHTML = quiz.questions
      .map((_, qIndex) => {
        const isCurrent = qIndex === idx;
        const isAnswered = state.userAnswers[qIndex] !== undefined;
        return `
        <button
          type="button"
          class="palette-dot ${isCurrent ? 'current' : isAnswered ? 'answered' : ''}"
          data-jump-question="${qIndex}"
        >
          ${qIndex + 1}
        </button>
      `;
      })
      .join('');
  }

  async function submitActiveQuiz(forcedByTimer = false) {
    const quiz = state.activeQuiz;
    if (!quiz) return;

    const total = quiz.questions.length;
    const answeredCount = Object.keys(state.userAnswers).length;

    if (!forcedByTimer && answeredCount < total) {
      const unanswered = total - answeredCount;
      const proceed = window.confirm(
        `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Are you sure you want to submit your quiz now?`
      );
      if (!proceed) return;
    }

    stopQuizTimer();

    try {
      const res = await window.API.submitAttempt({
        quizId: quiz.id,
        answers: state.userAnswers,
        timeTakenSeconds: Math.max(1, state.elapsedSeconds)
      });

      state.activeResultAttempt = res.attempt;
      await refreshAllUserData();
      renderQuizResultsView(res.attempt);
      navigateTo('quiz-results');
      showToast(`Quiz submitted! You scored ${res.attempt.percentage}%!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to submit quiz attempt.', 'error');
    }
  }

  function renderQuizResultsView(attempt) {
    if (!attempt) return;
    state.activeResultAttempt = attempt;

    const pct = Math.round(attempt.percentage);
    document.getElementById('result-percentage-val').textContent = `${pct}%`;
    document.getElementById('result-quiz-title').textContent = attempt.quiz_title;
    document.getElementById('result-total-score').textContent = `${attempt.score} / ${attempt.total_questions}`;
    document.getElementById('result-correct-count').textContent = String(attempt.correct_count);
    document.getElementById('result-incorrect-count').textContent = String(attempt.incorrect_count);
    document.getElementById('result-time-taken').textContent = formatDuration(attempt.time_taken_seconds);

    const badgeEl = document.getElementById('result-badge-grade');
    const msgEl = document.getElementById('result-subtitle-msg');
    if (pct >= 80) {
      badgeEl.textContent = '🌟 Outstanding Mastery!';
      msgEl.textContent = 'Excellent performance! Review the detailed explanations below to solidify your knowledge.';
    } else if (pct >= 50) {
      badgeEl.textContent = '👍 Good Progress!';
      msgEl.textContent = 'Great effort! Check the explanations for the questions you missed and retry anytime.';
    } else {
      badgeEl.textContent = '💡 Keep Practicing!';
      msgEl.textContent = 'Every attempt builds mastery. Read the explanations below and retry the quiz to boost your score!';
    }

    const retryBtn = document.getElementById('result-retry-btn');
    if (attempt.quiz_id) {
      retryBtn.classList.remove('hidden');
      retryBtn.setAttribute('data-retry-quiz', attempt.quiz_id);
    } else {
      retryBtn.classList.add('hidden');
    }

    const breakdownEl = document.getElementById('result-questions-breakdown');
    const answers = attempt.answers || [];
    breakdownEl.innerHTML = answers
      .map((ans, idx) => {
        const isCorrect = Number(ans.is_correct) === 1;
        return `
        <div class="review-question-card ${isCorrect ? 'review-correct' : 'review-incorrect'}">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.45rem;">
            <span style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">
              Question ${idx + 1} of ${attempt.total_questions}
            </span>
            <span class="badge ${isCorrect ? 'badge-easy' : 'badge-hard'}">
              ${isCorrect ? '✓ Correct (+1)' : '✗ Incorrect (0)'}
            </span>
          </div>

          <h4 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.75rem;">
            ${escapeHtml(ans.question_text)}
          </h4>

          <div class="review-answer-box ${isCorrect ? 'review-user-correct' : 'review-user-wrong'}">
            <div>
              <strong>Your Answer:</strong> ${escapeHtml(ans.selected_option_text || 'Not Answered')}
            </div>
            <span>${isCorrect ? '✓' : '✗'}</span>
          </div>

          ${
            !isCorrect
              ? `
            <div class="review-answer-box review-user-correct" style="margin-top: 0.5rem;">
              <div>
                <strong>Correct Answer:</strong> ${escapeHtml(ans.correct_option_text)}
              </div>
              <span>✓</span>
            </div>
          `
              : ''
          }

          <div class="review-explanation-box">
            <strong><span data-icon="lightbulb" style="vertical-align: middle;"></span> Explanation:</strong>
            ${escapeHtml(ans.explanation || 'The correct answer is highlighted above.')}
          </div>
        </div>
      `;
      })
      .join('');

    hydrateIcons(breakdownEl);
  }

  // =========================================================================
  // FEATURE 4: MY QUIZZES
  // =========================================================================

  function renderMyQuizzes() {
    const grid = document.getElementById('my-quizzes-grid');
    if (!grid) return;

    if (state.myQuizzes.length === 0) {
      grid.innerHTML = `
        <div class="card-panel" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
          <h3 style="font-size: 1.2rem; margin-bottom: 0.5rem;">You haven't created or saved any quizzes yet</h3>
          <p style="color: var(--text-secondary); margin-bottom: 1.35rem;">
            Create a custom quiz manually or generate one automatically using our AI Quiz Generator.
          </p>
          <div style="display: inline-flex; gap: 0.75rem;">
            <button type="button" class="btn btn-secondary" data-goto="create-quiz">Create Your Own Quiz</button>
            <button type="button" class="btn btn-primary" data-goto="ai-generator">Generate Quiz with AI</button>
          </div>
        </div>
      `;
      return;
    }

    grid.innerHTML = state.myQuizzes.map((q) => renderQuizCardHTML(q, true)).join('');
    hydrateIcons(grid);
  }

  async function handleDeleteQuiz(quizId) {
    const quiz = state.myQuizzes.find((q) => Number(q.id) === Number(quizId));
    const title = quiz ? quiz.title : 'this quiz';
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      await window.API.deleteQuiz(quizId);
      await refreshAllUserData();
      showToast(`Deleted "${title}".`, 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete quiz.', 'error');
    }
  }

  // =========================================================================
  // FEATURE 5: QUIZ HISTORY
  // =========================================================================

  function renderQuizHistory() {
    const tbody = document.getElementById('quiz-history-tbody');
    if (!tbody) return;

    if (state.quizHistory.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
            No completed quizzes in your history yet. Take a quiz to see your score and detailed analytics here!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = state.quizHistory
      .map((att) => {
        const pct = Math.round(att.percentage);
        const pctBadge = pct >= 80 ? 'badge-easy' : pct >= 50 ? 'badge-medium' : 'badge-hard';
        const diffBadge = getDifficultyBadgeClass(att.quiz_difficulty);

        return `
        <tr>
          <td>
            <strong style="color: var(--text-primary); font-weight: 700;">${escapeHtml(att.quiz_title)}</strong>
          </td>
          <td>
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              <span class="badge badge-subject">${escapeHtml(att.quiz_subject)}</span>
              <span class="badge ${diffBadge}">${escapeHtml(att.quiz_difficulty)}</span>
            </div>
          </td>
          <td>
            <strong>${att.score} / ${att.total_questions}</strong>
          </td>
          <td>
            <span class="badge ${pctBadge}" style="font-size: 0.84rem;">${pct}%</span>
          </td>
          <td>${formatDuration(att.time_taken_seconds)}</td>
          <td>${escapeHtml(formatDate(att.attempted_at))}</td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 0.45rem;">
              <button type="button" class="btn btn-secondary btn-sm" data-view-attempt="${att.id}">
                <span data-icon="eye"></span>
                <span>View Results</span>
              </button>
              ${
                att.quiz_id
                  ? `<button type="button" class="btn btn-primary btn-sm" data-start-quiz="${att.quiz_id}">Retry</button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `;
      })
      .join('');

    hydrateIcons(tbody);
  }

  async function handleViewAttemptDetails(attemptId) {
    try {
      const res = await window.API.getAttemptById(attemptId);
      if (res.attempt) {
        renderQuizResultsView(res.attempt);
        navigateTo('quiz-results');
      }
    } catch (err) {
      showToast(err.message || 'Could not load quiz attempt results.', 'error');
    }
  }

  // =========================================================================
  // 5. USER PROFILE VIEW & HANDLERS
  // =========================================================================

  function renderProfileView() {
    const user = state.currentUser;
    if (!user) return;

    const avatarUrl =
      user.avatar_url ||
      `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(user.full_name || 'User')}`;

    document.getElementById('profile-avatar-preview').src = avatarUrl;
    document.getElementById('profile-card-name').textContent = user.full_name;
    document.getElementById('profile-card-email').textContent = user.email;
    document.getElementById('profile-member-since').textContent = formatDate(user.created_at);

    const stats = user.stats || { total_created: 0, total_attempts: 0, best_percentage: 0 };
    document.getElementById('profile-stat-created').textContent = String(stats.total_created);
    document.getElementById('profile-stat-attempts').textContent = String(stats.total_attempts);
    document.getElementById('profile-stat-best').textContent = `${stats.best_percentage}%`;

    document.getElementById('profile-name-input').value = user.full_name || '';
    document.getElementById('profile-email-input').value = user.email || '';
    document.getElementById('profile-avatar-url-input').value = user.avatar_url || '';

    const presetsEl = document.getElementById('profile-avatar-presets');
    if (presetsEl) {
      presetsEl.innerHTML = AVATAR_PRESETS.map(
        (url) => `
        <button
          type="button"
          class="avatar-preset-btn ${user.avatar_url === url ? 'selected' : ''}"
          data-select-avatar="${url}"
          title="Select Avatar"
        >
          <img src="${url}" alt="Avatar Preset" />
        </button>
      `
      ).join('');
    }
  }

  async function handleProfileInfoSubmit(e) {
    e.preventDefault();
    const fullName = document.getElementById('profile-name-input').value.trim();
    const email = document.getElementById('profile-email-input').value.trim();
    const avatarUrl = document.getElementById('profile-avatar-url-input').value.trim();

    if (!fullName || !email) {
      showToast('Name and Email are required.', 'error');
      return;
    }

    try {
      const res = await window.API.updateProfile({
        fullName,
        email,
        avatarUrl
      });
      state.currentUser = res.user;
      updateUserHeaderUI();
      renderProfileView();
      showToast('Profile information updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    }
  }

  async function handleProfilePasswordSubmit(e) {
    e.preventDefault();
    const currentPassword = document.getElementById('profile-current-password').value;
    const newPassword = document.getElementById('profile-new-password').value;
    const confirmPassword = document.getElementById('profile-confirm-password').value;

    if (!currentPassword || !newPassword) {
      showToast('Please enter your current password and a new password.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters long.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.', 'error');
      return;
    }

    try {
      const res = await window.API.updatePassword({
        currentPassword,
        newPassword,
        confirmPassword
      });
      document.getElementById('profile-current-password').value = '';
      document.getElementById('profile-new-password').value = '';
      document.getElementById('profile-confirm-password').value = '';
      showToast(res.message || 'Password updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update password.', 'error');
    }
  }

  // =========================================================================
  // EVENT LISTENERS & DELEGATION
  // =========================================================================

  function bindEvents() {
    initPasswordToggles();

    // Auth Tabs & Forms
    document.getElementById('tab-login-btn')?.addEventListener('click', () => switchAuthTab('login'));
    document.getElementById('tab-signup-btn')?.addEventListener('click', () => switchAuthTab('signup'));
    document.getElementById('switch-to-signup-link')?.addEventListener('click', () => switchAuthTab('signup'));
    document.getElementById('switch-to-login-link')?.addEventListener('click', () => switchAuthTab('login'));

    document.getElementById('login-form')?.addEventListener('submit', handleLoginSubmit);
    document.getElementById('signup-form')?.addEventListener('submit', handleSignupSubmit);
    document.getElementById('demo-login-btn')?.addEventListener('click', handleDemoLogin);
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);

    // Forgot Password Modal
    const forgotModal = document.getElementById('forgot-password-modal');
    document.getElementById('forgot-password-link')?.addEventListener('click', () => {
      const loginEmail = document.getElementById('login-email').value.trim();
      if (loginEmail) document.getElementById('forgot-email-input').value = loginEmail;
      forgotModal.classList.remove('hidden');
    });
    document.getElementById('close-forgot-modal-btn')?.addEventListener('click', () => forgotModal.classList.add('hidden'));
    document.getElementById('cancel-forgot-modal-btn')?.addEventListener('click', () => forgotModal.classList.add('hidden'));
    document.getElementById('forgot-password-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email-input').value.trim();
      const newPassword = document.getElementById('forgot-new-password').value;
      const confirmPassword = document.getElementById('forgot-confirm-password').value;
      try {
        const res = await window.API.forgotPassword({ email, newPassword, confirmPassword });
        forgotModal.classList.add('hidden');
        document.getElementById('login-email').value = email;
        showToast(res.message || 'Password reset! You can now log in.', 'success');
      } catch (err) {
        showToast(err.message || 'Could not reset password.', 'error');
      }
    });

    // Navbar & Mobile Menu
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      document.getElementById('nav-links-list')?.classList.toggle('mobile-open');
    });
    document.getElementById('nav-logo-home')?.addEventListener('click', () => navigateTo('home'));
    document.getElementById('nav-profile-btn')?.addEventListener('click', () => navigateTo('profile'));

    // Global delegated clicks for navigation, quiz cards, builder, player
    document.addEventListener('click', async (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        navigateTo(navBtn.getAttribute('data-nav'));
        return;
      }

      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        navigateTo(gotoBtn.getAttribute('data-goto'));
        return;
      }

      const sampleTopicBtn = e.target.closest('[data-sample-topic]');
      if (sampleTopicBtn) {
        document.getElementById('ai-topic-input').value = sampleTopicBtn.getAttribute('data-sample-topic');
        const subj = sampleTopicBtn.getAttribute('data-sample-subject');
        if (subj) document.getElementById('ai-subject-select').value = subj;
        return;
      }

      const startQuizBtn = e.target.closest('[data-start-quiz]');
      if (startQuizBtn) {
        const qId = Number(startQuizBtn.getAttribute('data-start-quiz'));
        await startQuizSession(qId);
        return;
      }

      const retryQuizBtn = e.target.closest('[data-retry-quiz]');
      if (retryQuizBtn) {
        const qId = Number(retryQuizBtn.getAttribute('data-retry-quiz'));
        await startQuizSession(qId);
        return;
      }

      const previewQuizBtn = e.target.closest('[data-preview-quiz]');
      if (previewQuizBtn) {
        const qId = Number(previewQuizBtn.getAttribute('data-preview-quiz'));
        try {
          const res = await window.API.getQuizById(qId);
          if (res.quiz) openQuizPreviewModal(res.quiz, null);
        } catch (err) {
          showToast(err.message || 'Could not preview quiz.', 'error');
        }
        return;
      }

      const editQuizBtn = e.target.closest('[data-edit-quiz]');
      if (editQuizBtn) {
        const qId = Number(editQuizBtn.getAttribute('data-edit-quiz'));
        await loadQuizIntoEditor(qId);
        return;
      }

      const deleteQuizBtn = e.target.closest('[data-delete-quiz]');
      if (deleteQuizBtn) {
        const qId = Number(deleteQuizBtn.getAttribute('data-delete-quiz'));
        await handleDeleteQuiz(qId);
        return;
      }

      const viewAttemptBtn = e.target.closest('[data-view-attempt]');
      if (viewAttemptBtn) {
        const aId = Number(viewAttemptBtn.getAttribute('data-view-attempt'));
        await handleViewAttemptDetails(aId);
        return;
      }

      // Builder Remove Question
      const removeQBtn = e.target.closest('.builder-remove-q-btn');
      if (removeQBtn) {
        syncBuilderDOMToState();
        const qIdx = Number(removeQBtn.getAttribute('data-q-index'));
        if (state.builderQuestions.length > 1) {
          state.builderQuestions.splice(qIdx, 1);
          renderBuilderQuestions();
        }
        return;
      }

      // Active Quiz Player Option Selection
      const chooseOptBtn = e.target.closest('[data-choose-option]');
      if (chooseOptBtn) {
        const optIdx = Number(chooseOptBtn.getAttribute('data-choose-option'));
        state.userAnswers[state.activeQuestionIndex] = optIdx;
        renderActiveQuestionStage();
        return;
      }

      // Active Quiz Player Palette Jump
      const jumpBtn = e.target.closest('[data-jump-question]');
      if (jumpBtn) {
        state.activeQuestionIndex = Number(jumpBtn.getAttribute('data-jump-question'));
        renderActiveQuestionStage();
        return;
      }

      // Profile Avatar Preset Selection
      const avatarPresetBtn = e.target.closest('[data-select-avatar]');
      if (avatarPresetBtn) {
        const url = avatarPresetBtn.getAttribute('data-select-avatar');
        document.getElementById('profile-avatar-url-input').value = url;
        document.getElementById('profile-avatar-preview').src = url;
        document.querySelectorAll('.avatar-preset-btn').forEach((b) => b.classList.remove('selected'));
        avatarPresetBtn.classList.add('selected');
        return;
      }
    });

    // Builder Radio & Type Change Delegation
    document.addEventListener('change', (e) => {
      if (e.target.classList.contains('builder-correct-radio')) {
        syncBuilderDOMToState();
        const qIdx = Number(e.target.getAttribute('data-q-index'));
        const optIdx = Number(e.target.getAttribute('data-opt-index'));
        state.builderQuestions[qIdx].correct_index = optIdx;
        renderBuilderQuestions();
      } else if (e.target.classList.contains('builder-q-type-select')) {
        syncBuilderDOMToState();
        const qIdx = Number(e.target.getAttribute('data-q-index'));
        const newType = e.target.value;
        state.builderQuestions[qIdx].question_type = newType;
        if (newType === 'True/False') {
          state.builderQuestions[qIdx].options = ['True', 'False'];
          state.builderQuestions[qIdx].correct_index = 0;
        } else if (state.builderQuestions[qIdx].options.length < 4) {
          state.builderQuestions[qIdx].options = ['', '', '', ''];
          state.builderQuestions[qIdx].correct_index = 0;
        }
        renderBuilderQuestions();
      }
    });

    // Builder Buttons
    const addQuestionHandler = () => {
      syncBuilderDOMToState();
      state.builderQuestions.push(createEmptyQuestion(state.builderQuestions.length));
      renderBuilderQuestions();
    };
    document.getElementById('builder-add-question-btn')?.addEventListener('click', addQuestionHandler);
    document.getElementById('builder-add-question-bottom-btn')?.addEventListener('click', addQuestionHandler);
    document.getElementById('builder-reset-btn')?.addEventListener('click', resetQuizBuilderForm);

    const previewBuilderHandler = () => {
      const payload = collectAndValidateBuilderQuiz();
      if (!payload) return;
      openQuizPreviewModal(payload, () => {
        document.getElementById('quiz-preview-modal').classList.add('hidden');
        saveBuilderQuiz(false);
      });
    };
    document.getElementById('builder-preview-btn')?.addEventListener('click', previewBuilderHandler);
    document.getElementById('builder-preview-bottom-btn')?.addEventListener('click', previewBuilderHandler);

    document.getElementById('builder-save-btn')?.addEventListener('click', () => saveBuilderQuiz(false));
    document.getElementById('builder-save-bottom-btn')?.addEventListener('click', () => saveBuilderQuiz(false));
    document.getElementById('builder-save-and-start-btn')?.addEventListener('click', () => saveBuilderQuiz(true));

    // Preview Modal Close / Publish
    const previewModal = document.getElementById('quiz-preview-modal');
    document.getElementById('close-preview-modal-btn')?.addEventListener('click', () => previewModal.classList.add('hidden'));
    document.getElementById('close-preview-footer-btn')?.addEventListener('click', () => previewModal.classList.add('hidden'));
    document.getElementById('preview-modal-publish-btn')?.addEventListener('click', () => {
      if (typeof state.previewCallback === 'function') {
        state.previewCallback();
      }
    });

    // AI Quiz Generator Form & Actions
    document.getElementById('ai-generator-form')?.addEventListener('submit', handleAIGenerateSubmit);
    document.getElementById('ai-save-quiz-btn')?.addEventListener('click', () => saveAIGeneratedQuiz(false));
    document.getElementById('ai-save-and-start-btn')?.addEventListener('click', () => saveAIGeneratedQuiz(true));
    document.getElementById('ai-open-in-full-editor-btn')?.addEventListener('click', () => {
      const draft = state.aiGeneratedDraft;
      if (!draft) return;
      state.editingQuizId = null;
      state.builderIsAI = true;
      state.builderQuestions = draft.questions.map((q) => ({ ...q, options: [...q.options] }));
      document.getElementById('quiz-title-input').value = draft.title;
      document.getElementById('quiz-subject-select').value = draft.subject;
      document.getElementById('quiz-difficulty-select').value = draft.difficulty;
      document.getElementById('quiz-topic-input').value = draft.topic || '';
      document.getElementById('quiz-desc-input').value = draft.description || '';
      renderBuilderQuestions();
      navigateTo('create-quiz', { keepEditingState: true });
      showToast('Loaded AI quiz into the Quiz Builder.', 'info');
    });

    // Take Quiz Catalog Filters
    document.getElementById('catalog-search-input')?.addEventListener('input', renderTakeQuizCatalog);
    document.getElementById('catalog-subject-filter')?.addEventListener('change', renderTakeQuizCatalog);
    document.getElementById('catalog-difficulty-filter')?.addEventListener('change', renderTakeQuizCatalog);

    // Active Quiz Player Controls
    document.getElementById('player-prev-btn')?.addEventListener('click', () => {
      if (state.activeQuestionIndex > 0) {
        state.activeQuestionIndex--;
        renderActiveQuestionStage();
      }
    });
    document.getElementById('player-next-btn')?.addEventListener('click', () => {
      if (state.activeQuiz && state.activeQuestionIndex < state.activeQuiz.questions.length - 1) {
        state.activeQuestionIndex++;
        renderActiveQuestionStage();
      }
    });
    document.getElementById('player-submit-btn')?.addEventListener('click', () => submitActiveQuiz(false));
    document.getElementById('player-sidebar-submit-btn')?.addEventListener('click', () => submitActiveQuiz(false));
    document.getElementById('player-quit-btn')?.addEventListener('click', () => {
      stopQuizTimer();
      document.getElementById('active-quiz-player').classList.add('hidden');
      document.getElementById('take-quiz-catalog').classList.remove('hidden');
    });

    // Profile Forms & Custom File Upload
    document.getElementById('profile-info-form')?.addEventListener('submit', handleProfileInfoSubmit);
    document.getElementById('profile-password-form')?.addEventListener('submit', handleProfilePasswordSubmit);
    document.getElementById('profile-avatar-file')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result);
        document.getElementById('profile-avatar-preview').src = dataUrl;
        document.getElementById('profile-avatar-url-input').value = dataUrl;
        showToast('Photo loaded! Click "Save Profile Changes" to apply.', 'info');
      };
      reader.readAsDataURL(file);
    });
  }

  // =========================================================================
  // BOOTSTRAP APPLICATION
  // =========================================================================

  async function initApp() {
    hydrateIcons();
    bindEvents();

    const existingToken = window.API.getToken();
    if (existingToken) {
      try {
        const res = await window.API.getMe();
        if (res && res.user) {
          state.currentUser = res.user;
          await enterAuthenticatedApp();
          return;
        }
      } catch {
        window.API.setToken('');
      }
    }

    // Default to First Page: Login / Sign Up
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('auth-view').classList.remove('hidden');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();

