# ACADEMIC PROJECT REPORT: AI QUIZ SYSTEM
**Tagline:** *"Learn. Create. Challenge Yourself."*  
**Degree:** Bachelor of Computer Applications (BCA) – 5th Semester  
**Subject:** Academic Mini Project Report / Dissertation Documentation  

---

# SECTION 1: FRONTEND ARCHITECTURE & DESIGN (4 PAGES)

---

## [FRONTEND – PAGE 1 of 4]
## Chapter 1: Frontend Overview, Design System & Layout Architecture

### 1.1 Architectural Overview
The user interface of the **AI Quiz System** is designed as a responsive, high-performance **Single Page Application (SPA)** utilizing vanilla web technologies: **HTML5, CSS3, and modern ECMAScript 6+ (Vanilla JavaScript)**. 

To satisfy academic project evaluation criteria and ensure lightning-fast execution, the project deliberately avoids heavy third-party UI frameworks (such as React, Angular, or Vue). This architectural decision eliminates virtual DOM overhead, reduces client-side bundle sizes to under 150 KB, and guarantees instant initial page loads with zero external npm dependencies.

```
+-------------------------------------------------------------------------+
|                         SINGLE PAGE APPLICATION                         |
+-------------------------------------------------------------------------+
|  [ View Routing & State Controller: app.js ]                            |
|  +-------------------+  +--------------------+  +--------------------+  |
|  | Auth Module       |  | Dashboard Module   |  | Quiz Builder       |  |
|  | (Login / Sign Up) |  | (Stats & Actions)  |  | (Manual CRUD)      |  |
|  +-------------------+  +--------------------+  +--------------------+  |
|  +-------------------+  +--------------------+  +--------------------+  |
|  | AI Generator      |  | Interactive Player |  | Results & History  |  |
|  | (Topic Synthesizer|  | (Timed Assessment) |  | (Visual Breakdown) |  |
|  +-------------------+  +--------------------+  +--------------------+  |
+-------------------------------------------------------------------------+
|  [ Modern CSS3 Design Engine: styles.css (Flexbox, Grid, Glassmorphism)] |
+-------------------------------------------------------------------------+
```

### 1.2 Design System & Visual Philosophy
The application combines an engaging, modern **EdTech SaaS interface** with warm, vibrant accents and a friendly brand mascot. The visual design adheres strictly to modern UI/UX principles:
- **Primary Color Palette:** Vibrant Fuchsia & Rose Pink (`#ec4899` to `#f43f5e`), symbolizing vitality, creativity, and modern digital education.
- **Supportive Accents:** Electric Violet (`#8b5cf6`), Ocean Cyan (`#06b6d4`), Sunny Amber (`#f59e0b`), and Fresh Emerald Green (`#10b981`) for distinct categorical visual feedback.
- **Surfaces & Glassmorphism:** Clean, crisp white cards (`#ffffff`) resting upon a soft ambient background with multi-point radial mesh gradients (`radial-gradient`), accompanied by semi-transparent blurred sticky headers (`backdrop-filter: blur(14px)`).
- **Typography:** The typography uses **Plus Jakarta Sans** and **Inter** from Google Fonts. These typefaces offer geometric clarity, open letterforms, and high legibility across mobile and desktop displays.
- **Elevation & Depth:** Eliminates harsh comic-book borders in favor of subtle, multi-layered box-shadows (`box-shadow: 0 4px 14px -2px rgba(236, 72, 153, 0.1)`) and 1px borders (`#f1dde5`), yielding an uncluttered, modern dashboard.

### 1.3 Layout Architecture (Flexbox & CSS Grid)
The CSS architecture uses a component-based layout model:
1. **12-Column Responsive CSS Grid:** Deployed across the dashboard navigation cards (`grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))`), quiz catalog view, and question builder option grids.
2. **Dynamic Flexbox Containers:** Employed for the sticky navigation bar, action toolbars, answer choice buttons, question status palettes, and modal dialogue action bars.
3. **Fluid Breakpoints:** Fluid scaling from high-resolution desktop monitors (1920px) down to tablet displays (1024px) and smartphones (<768px).

---

## [FRONTEND – PAGE 2 of 4]
## Chapter 2: Core User Interface Modules & Wireframes

### 2.1 Authentication & Onboarding Module
The entry point of the application is a dedicated, split-screen authentication portal that seamlessly manages user registration, credential verification, and password recovery.

```
+-------------------------------------------------------------------------+
|                           AUTHENTICATION PORTAL                         |
+------------------------------------+------------------------------------+
| BRAND & MASCOT SHOWCASE (LEFT)     | FORM INTERFACE (RIGHT)             |
|                                    |                                    |
| [Logo Badge: AI Quiz System]       |  [ Tabs: ( Login ) | ( Sign Up ) ] |
|                                    |                                    |
|         (\_/)                      |  Email Address:                    |
|        (•.•)   < Friendly Mascot > |  [ you@example.com               ] |
|        ( > <)                      |                                    |
|                                    |  Password:                         |
| "Learn. Create. Challenge"         |  [ ••••••••••••••••          (👁) ] |
|                                    |                                    |
| Feature Highlights:                |  [x] Keep me signed in             |
| - AI Quiz Generator (Instant)      |  Forgot Password?                  |
| - Custom Studio with Live Preview  |                                    |
| - Real-time Performance Analytics  |  [ ====== LOGIN BUTTON ====== ]    |
|                                    |                                    |
|                                    |  Demo Access: [ Ichchha Singh ]    |
+------------------------------------+------------------------------------+
```

#### Key Technical Capabilities:
- **Interactive Tab Controller:** Instantaneous toggle between Login and Sign-Up without DOM reloads.
- **Show/Hide Password Utility:** Password visibility toggle utilizing SVG state swapping.
- **Client-Side Form Validation:** Real-time email regular-expression validation (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`), password minimum-length verification (>= 6 characters), and password confirmation matching.
- **One-Click Academic Demo Login:** Allows academic viva evaluators to populate and test credentials (`ichchha@aiquiz.com` / `Ichchha123`) with a single click.

### 2.2 Dashboard Module (Central Command Hub)
Upon successful authentication, users are redirected to the main dashboard. It contains:
1. **Welcome Header & Hero Banner:** A personalized greeting displaying the user's name, accompanied by the brand mascot and high-priority action buttons (*"Create Your Own Quiz"* and *"Generate Quiz with AI"*).
2. **Real-Time KPI Metric Cards:** Four live metric widgets summarizing personal performance:
   - *My Quizzes Created* (Total manual decks)
   - *AI Generated Quizzes* (Automated synthesis count)
   - *Quizzes Taken* (Total completed attempts)
   - *Average Score* (Percentage gauge across all attempts)
3. **Interactive Navigation Grid:** Six categorized cards directing users to their respective functional views:
   - *Create Your Own Quiz* (Pink Accent)
   - *AI Quiz Generator* (Purple Accent)
   - *Take a Quiz* (Cyan Accent)
   - *My Quizzes* (Green Accent)
   - *Quiz History* (Amber Accent)
   - *My Profile* (Rose Accent)

### 2.3 Manual Quiz Studio & Question Editor
The Quiz Studio provides instructors and learners with a full-fledged assessment authoring environment:
- **Deck Parameters:** Inputs for Quiz Title, Subject, Topic, Difficulty (`Easy`, `Medium`, `Hard`), Time Limit (in minutes), and Quiz Description.
- **Dynamic Question Builder:** JavaScript dynamically constructs question containers, supporting additions, deletions, reordering, and type toggling between **Multiple Choice (MCQ)** and **True/False**.
- **Radio-Mapped Correct Answer Selector:** Radio buttons bound to choice input fields to ensure only one valid correct answer is stored per question.
- **Live Quiz Preview Modal:** An inspection modal allowing authors to review the entire quiz formatted exactly as a student would see it before committing the data to the SQLite database.

---

## [FRONTEND – PAGE 3 of 4]
## Chapter 3: Interactive Quiz Engine, AI Generator UI & Evaluation

### 3.1 AI Quiz Generator Interface
The AI Quiz Generator module enables users to synthesize full assessments on any subject in seconds:
- **Input Parameters:** Topic (Free text or quick-select chip), Subject Domain, Difficulty Tier, Question Count (3 to 20), and Question Format (Multiple Choice, True/False, or Mixed).
- **Popular Subject Chips:** One-click quick topic tags (e.g., *Neural Networks & LLMs, JavaScript & Web, Cell Biology, Quantum Physics, Linear Algebra*).
- **Asynchronous Feedback:** While communicating with the backend generation engine, the interface displays an animated CSS loader with encouraging status updates (*"Synthesizing questions...", "Structuring plausible distractors...", "Formulating explanations..."*).
- **Interactive Review Workspace:** Before saving, the generated questions appear in an editable staging view where the user can modify prompts, tweak distractors, regenerate questions, or immediately launch the quiz.

### 3.2 Interactive Quiz Player Engine
The player interface minimizes cognitive load during timed assessments through a focused layout:

```
+-------------------------------------------------------------------------+
|                           INTERACTIVE QUIZ PLAYER                       |
+---------------------------------------------------+---------------------+
| [ Subject Badge ]   Question 3 of 10              | TIMER REMAINING:    |
| Progress: [=====================>           ] 30% | [ ⏱ 04:32 ]        |
+---------------------------------------------------+---------------------+
| QUESTION CARD:                                    | QUESTION PALETTE:   |
| What is the primary role of an activation         | [ 1 ] [ 2 ] [ 3*]   |
| function in a Deep Neural Network?                | [ 4 ] [ 5 ] [ 6 ]   |
|                                                   | [ 7 ] [ 8 ] [ 9 ]   |
| (A) [   ] To sort input weights monotonically     | [ 10]               |
| (B) [ ✓ ] To introduce non-linearity into neurons |                     |
| (C) [   ] To prevent database schema migration    | Legend:             |
| (D) [   ] To convert text tokens into raw pixels  | [■] Answered        |
|                                                   | [■] Current         |
| ------------------------------------------------- | [ ] Not Answered    |
| [ < Previous ]                    [ Next > ]      | [ SUBMIT QUIZ ]     |
+---------------------------------------------------+---------------------+
```

#### Player Capabilities:
- **Single Question Focus:** Presents one question at a time to prevent sensory overload.
- **Real-Time Synchronized Countdown Timer:** Built using native `setInterval`, decrementing once per second. If time reaches `00:00`, the exam triggers an automated emergency submission.
- **Practice Mode (Untimed):** For learners seeking low-pressure self-study without countdown stress.
- **Question Navigation Palette:** A 5-column grid showing all question numbers. Completed questions highlight in pastel pink, the active question glows with a distinct border, and unvisited questions remain neutral.
- **Submission Confirmation Modal:** Displays a modal summarizing answered vs. unanswered questions before final evaluation.

### 3.3 Result & Performance Analytics Screen
Immediately after quiz submission, the client renders a comprehensive evaluation:
- **Radial Score Meter:** A circular SVG percentage gauge indicating overall accuracy.
- **Performance Metric Grid:** Highlights *Score / Total*, *Percentage*, *Correct Answers*, *Incorrect Answers*, and *Time Taken*.
- **Detailed Question Audit:** Lists every question with:
  - The student's chosen answer.
  - The verified correct answer.
  - A color-coded status badge (Green for Correct, Red for Incorrect).
  - An in-depth pedagogical explanation explaining why the correct choice is accurate.
- **Post-Quiz Actions:** Direct triggers for *"Retry Quiz"* and *"Return to Dashboard"*.

---

## [FRONTEND – PAGE 4 of 4]
## Chapter 4: Client-Side State Management, Storage & Optimization

### 4.1 State Management Architecture
The frontend architecture maintains a predictable, centralized state object inside `public/js/app.js`:

```javascript
const AppState = {
  currentUser: null,       // Authenticated user object & profile
  authToken: null,         // HMAC-SHA256 bearer token
  activeView: 'dashboard', // Currently mounted SPA view
  activeQuiz: null,        // Quiz deck loaded in player or editor
  playerState: {
    currentIndex: 0,
    answers: {},           // Maps question_index -> selected_option_index
    timeRemaining: 0,
    timerInterval: null,
    isTimed: true
  }
};
```

### 4.2 Client-Server Communication Layer (`api.js`)
All HTTP requests are routed through a standardized API client using the browser's native `fetch` API:
- Automatically injects the `Authorization: Bearer <token>` header into authenticated endpoints.
- Intercepts HTTP `401 Unauthorized` responses to clear invalid tokens and cleanly route the user back to the login screen.
- Formats payloads as `application/json` and parses standardized server responses.

### 4.3 Offline Fallback & LocalStorage Persistence
To guard against session drops and accidental browser refreshes:
1. **Token Persistence:** The authentication token is securely cached in `localStorage.getItem('ai_quiz_token')`. Upon page load, an automatic handshake verifies token validity with `/api/auth/me`.
2. **Local Assessment Auto-Save:** During a live quiz attempt, user answers are mirrored in `localStorage` under `quiz_active_answers`. If the browser tab is accidentally closed or refreshed, the state restores automatically without data loss.

### 4.4 DOM Optimization & Rendering Performance
- **Event Delegation:** High-frequency click listeners (e.g., question palette buttons and quiz action menus) are attached to parent containers rather than hundreds of individual nodes.
- **CSS Transitions:** Animations rely exclusively on hardware-accelerated CSS properties (`transform: translateY()`, `opacity`, `filter`), ensuring consistent 60 FPS transitions on low-spec hardware.

---
---

# SECTION 2: BACKEND ARCHITECTURE & DATABASE (8 PAGES)

---

## [BACKEND – PAGE 1 of 8]
## Chapter 5: Backend Architecture, Server Setup & Routing Pipeline

### 5.1 Backend Technology Selection
The backend of the **AI Quiz System** is built on **Node.js (v22+)** leveraging standard library modules:
- `node:http`: Low-overhead HTTP REST API and static web server.
- `node:sqlite`: The native synchronous SQLite database driver (`DatabaseSync`).
- `node:crypto`: Cryptographic hashing, salt generation, and token signatures.
- `node:path` & `node:fs`: Deterministic filesystem resolution.

By utilizing Node's built-in standard modules, the entire application runs without third-party dependencies (`npm install` is not required). This ensures rapid grading, cross-platform portability, and eliminates `node_modules` vulnerability risks during university project viva demonstrations.

### 5.2 Server Architecture & Request Life Cycle

```
[ Incoming HTTP Request (e.g., GET /api/quizzes) ]
                       │
                       ▼
            [ node:http createServer ]
                       │
        ┌──────────────┴──────────────┐
        ▼                             ▼
[ CORS Preflight OPTIONS ]    [ URL & Route Parser ]
  Responds with 204             Extracts Path & Query Params
                                      │
                       ┌──────────────┴──────────────┐
                       ▼                             ▼
            [ /api/* REST Endpoints ]     [ Static File Router ]
                       │                    Serves HTML, CSS, JS, Assets
                       │                    from frontend/ with MIME checks
        ┌──────────────┼──────────────┬──────────────┐
        ▼              ▼              ▼              ▼
  [auth-routes]  [quiz-routes]  [result-routes] [profile-routes]
        │              │              │              │
        └──────────────┴──────┬───────┴──────────────┘
                              ▼
            [ Authentication Middleware ]
              Validates HMAC-SHA256 Token
                              │
                              ▼
            [ Service / Database Operations ]
              Executes SQLite SQL Queries (WAL Mode)
                              │
                              ▼
            [ JSON Response: sendJson(res, status, payload) ]
```

### 5.3 Static Asset Router & MIME Resolution
The server inspects request pathnames. If a request does not match an `/api/` endpoint, it routes to `public/` (or `frontend/`), mapping extensions to strict MIME headers:

```javascript
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.svg':  'image/svg+xml'
};
```

### 5.4 Modular Directory Organization
```
backend/
├── server.js              # Server entry point, request dispatcher, static router
├── database.js            # SQLite database initialization, transactions, helpers
├── auth.js                # Scrypt hashing, password validation, HMAC tokens
├── routes/
│   ├── auth-routes.js     # Signup, Login, Password Reset, User Verification
│   ├── quiz-routes.js     # Quiz CRUD operations and AI trigger endpoints
│   ├── result-routes.js   # Quiz attempt submission, scoring, history
│   └── profile-routes.js  # Profile editing, avatar updates, password changes
└── services/
    └── ai-generator.js    # Gemini API caller & built-in topic concept synthesizer
```

---

## [BACKEND – PAGE 2 of 8]
## Chapter 6: Authentication, Security & Cryptographic Implementation

### 6.1 Cryptographic Password Hashing (Scrypt)
The system rejects plaintext password storage and insecure legacy algorithms (such as MD5 or SHA1). It employs Node.js's built-in **Scrypt** key derivation function (`crypto.scryptSync`), which provides memory-hard protection against hardware-accelerated GPU/ASIC brute-force dictionary attacks.

#### Algorithm Specification:
1. **Salt Generation:** A cryptographically secure random 16-byte (128-bit) salt is produced for each user registration using `crypto.randomBytes(16)`.
2. **Key Derivation:** Scrypt derives a 64-byte key using the password, salt, and standard memory/cost parameters.
3. **Storage Format:** Stored within the `users.password_hash` column as:
   $$\text{Stored Value} = \langle\text{salt}\rangle : \langle\text{derivedKey}\rangle$$

```javascript
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}
```

### 6.2 Timing-Safe Password Verification
To defend against **side-channel timing attacks**, password validation uses `crypto.timingSafeEqual`. This ensures verification takes constant time regardless of how many initial characters match:

```javascript
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedKey.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedKey);
}
```

### 6.3 Stateless Authentication Tokens (HMAC-SHA256)
User sessions are managed through compact, stateless, cryptographically signed tokens patterned after the JSON Web Token (JWT) standard:
- **Header:** `{"alg": "HS256", "typ": "JWT"}` base64url-encoded.
- **Payload:** `{"userId": 1, "email": "...", "exp": 1791550000}` base64url-encoded.
- **Signature:** Created by hashing Header and Payload using `crypto.createHmac('sha256', SECRET_KEY)`.

```javascript
function createToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60); // 7-day expiry
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}
```

---

## [BACKEND – PAGE 3 of 8]
## Chapter 7: Database Design, Schema & Relational Modeling (Part 1)

### 7.1 Database Engine Overview
The database layer uses the embedded **SQLite 3** relational database engine accessed via Node's native `DatabaseSync` class. 

#### Operational PRAGMA Settings:
- **WAL Mode (`PRAGMA journal_mode = WAL;`):** Write-Ahead Logging allows concurrent readers to access the database simultaneously while a write transaction is executing.
- **Foreign Key Integrity (`PRAGMA foreign_keys = ON;`):** Enforces referential integrity constraints and cascading deletions across child tables.

### 7.2 Entity-Relationship (ER) Overview
```
+------------------+         1 : 1 (CASCADE)        +-------------------+
|      users       | -----------------------------> |   user_profiles   |
+------------------+                                +-------------------+
         |
         | 1 : N (CASCADE)
         v
+------------------+         1 : N (CASCADE)        +-------------------+
|     quizzes      | -----------------------------> |     questions     |
+------------------+                                +-------------------+
         |                                                    |
         | 1 : N (SET NULL)                                   | 1 : N (CASCADE)
         v                                                    v
+------------------+         1 : N (CASCADE)        +-------------------+
|  quiz_attempts   | -----------------------------> |  answer_options   |
+------------------+                                +-------------------+
         |
         | 1 : N (CASCADE)
         v
+------------------+
| attempt_answers  |
+------------------+
```

### 7.3 Data Dictionary: Tables 1 to 3

#### Table 1: `users` (Core Account Credentials)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Autoincrement | Unique numeric account identifier |
| `email` | `TEXT` | Unique, Not Null, NOCASE | User login email address |
| `password_hash` | `TEXT` | Not Null | Scrypt salt:derivedKey hex string |
| `created_at` | `TEXT` | Default `datetime('now')` | Registration timestamp |
| `updated_at` | `TEXT` | Default `datetime('now')` | Last password/account change |

#### Table 2: `user_profiles` (Extended Personal Information)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `INTEGER` | Primary Key, FK &rarr; `users.id` | Cascades deletion if user is deleted |
| `full_name` | `TEXT` | Not Null | Student's full display name |
| `avatar_url` | `TEXT` | Default `''` | Profile picture or DiceBear SVG URL |
| `bio` | `TEXT` | Default string | Learning objective/bio summary |
| `role_title` | `TEXT` | Default `'Student & Quiz Creator'` | Role badge description |
| `institution`| `TEXT` | Default `'AI Quiz Academy'` | College/University/Organization |
| `updated_at` | `TEXT` | Default `datetime('now')` | Last profile update timestamp |

#### Table 3: `quizzes` (Quiz Deck Metadata)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Autoincrement | Unique quiz deck identifier |
| `user_id` | `INTEGER` | Not Null, FK &rarr; `users.id` | Author ID (Cascades on delete) |
| `title` | `TEXT` | Not Null | Descriptive quiz title |
| `subject` | `TEXT` | Not Null | Broad discipline (e.g., Computer Science) |
| `topic` | `TEXT` | Default `''` | Specific focus topic (e.g., Transformers) |
| `difficulty` | `TEXT` | Default `'Medium'` | `'Easy'`, `'Medium'`, or `'Hard'` |
| `question_type`| `TEXT` | Default `'Multiple Choice'` | `'Multiple Choice'`, `'True/False'`, `'Mixed'` |
| `time_limit_seconds`| `INTEGER` | Default `600` | Duration for timed player mode |
| `is_ai_generated` | `INTEGER`| Default `0` (Boolean 0/1) | Flag indicating if synthesized by AI |
| `is_public` | `INTEGER` | Default `1` (Boolean 0/1) | Determines public availability |
| `description`| `TEXT` | Default `''` | Learning syllabus overview |
| `created_at` | `TEXT` | Default `datetime('now')` | Creation timestamp |
| `updated_at` | `TEXT` | Default `datetime('now')` | Modification timestamp |

---

## [BACKEND – PAGE 4 of 8]
## Chapter 8: Relational Schema (Part 2), Integrity & Indexing

### 8.1 Data Dictionary: Tables 4 to 7

#### Table 4: `questions` (Individual Assessment Items)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Autoincrement | Question record primary key |
| `quiz_id` | `INTEGER` | Not Null, FK &rarr; `quizzes.id` | Parent quiz deck (Cascades on delete) |
| `question_index`| `INTEGER` | Not Null | Zero-based ordering within quiz |
| `question_text` | `TEXT` | Not Null | The question prompt text |
| `question_type` | `TEXT` | Default `'Multiple Choice'` | Format type selector |
| `explanation` | `TEXT` | Default `''` | Pedagogical rationale for correct answer |

#### Table 5: `answer_options` (Multiple Choice Options per Question)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Autoincrement | Option record primary key |
| `question_id`| `INTEGER` | Not Null, FK &rarr; `questions.id`| Parent question (Cascades on delete) |
| `option_index`| `INTEGER` | Not Null | Position index (0=A, 1=B, 2=C, 3=D) |
| `option_text`| `TEXT` | Not Null | Answer option label |
| `is_correct` | `INTEGER` | Default `0` (Boolean 0/1) | Flag: `1` if correct answer, `0` otherwise |

#### Table 6: `quiz_attempts` (Completed Assessment Sessions)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Autoincrement | Attempt identifier |
| `quiz_id` | `INTEGER` | Nullable, FK &rarr; `quizzes.id` | Sets NULL if quiz is later deleted |
| `user_id` | `INTEGER` | Not Null, FK &rarr; `users.id` | Student user ID (Cascades on delete) |
| `quiz_title`| `TEXT` | Not Null | Snapshotted quiz title at attempt time |
| `quiz_subject`| `TEXT` | Not Null | Snapshotted subject discipline |
| `quiz_difficulty`| `TEXT`| Not Null | Snapshotted difficulty tier |
| `score` | `INTEGER` | Not Null | Total correct answers scored |
| `total_questions`| `INTEGER`| Not Null | Total questions evaluated |
| `percentage`| `REAL` | Not Null | Percentage accuracy ($0.0$ to $100.0$) |
| `correct_count`| `INTEGER`| Not Null | Total correct answers |
| `incorrect_count`| `INTEGER`| Not Null | Total incorrect answers |
| `time_taken_seconds`| `INTEGER`| Not Null | Total elapsed test seconds |
| `attempted_at`| `TEXT` | Default `datetime('now')`| Timestamp attempt was submitted |

#### Table 7: `attempt_answers` (Per-Question Audit Trail)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Primary Key, Autoincrement | Response record identifier |
| `attempt_id`| `INTEGER` | Not Null, FK &rarr; `quiz_attempts.id`| Parent attempt record (Cascades) |
| `question_index`| `INTEGER`| Not Null | Ordering index |
| `question_text` | `TEXT` | Not Null | Prompt snapshot |
| `selected_option_index`| `INTEGER`| Nullable | Student's chosen option index |
| `selected_option_text` | `TEXT` | Default `''` | Student's chosen text label |
| `correct_option_index` | `INTEGER`| Not Null | True correct answer index |
| `correct_option_text` | `TEXT` | Not Null | True correct answer text |
| `is_correct` | `INTEGER` | Not Null (Boolean 0/1) | Whether answer scored a point |
| `explanation`| `TEXT` | Default `''` | Explanation snapshot |
| `options_json`| `TEXT` | Not Null | Full JSON array of options |

### 8.2 Database Indexing & Optimization Strategy
To ensure constant-time $O(1)$ and logarithmic $O(\log N)$ query performance, B-Tree indexes are defined:
```sql
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_quizzes_user_id ON quizzes(user_id);
CREATE INDEX IF NOT EXISTS idx_questions_quiz_id ON questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_options_question_id ON answer_options(question_id);
CREATE INDEX IF NOT EXISTS idx_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_attempt_answers_attempt_id ON attempt_answers(attempt_id);
```

---

## [BACKEND – PAGE 5 of 8]
## Chapter 9: AI Quiz Generation Service & Local Fallback Engine

### 9.1 Hybrid Architecture
The AI Quiz Generation Engine (`backend/services/ai-generator.js`) uses a hybrid architecture:
1. **Primary Cloud AI Integration:** Communicates with Google's **Gemini 1.5 Flash API** when an external `GEMINI_API_KEY` is present in the environment.
2. **Local Algorithmic Fallback Engine:** If no API key is configured or if internet access is interrupted, the system automatically falls back to an internal **Multi-Domain Knowledge Graph** and **Dynamic Topic Synthesizer**.

This design guarantees that during college viva assessments and offline laboratory evaluations, quiz generation works reliably without failure.

```
                           [ AI GENERATOR REQUEST ]
                                      │
                                      ▼
                        { Is GEMINI_API_KEY present? }
                                      │
                   ┌──────────────────┴──────────────────┐
                   │ YES                                 │ NO / TIMEOUT
                   ▼                                     ▼
         [ Gemini 1.5 Flash API ]              [ Local Knowledge Engine ]
         Queries via node:https REST           1. Scan Multi-Domain Graph
         Enforces JSON Schema Response         2. Keyword / Subject Match
                   │                                     │
                   └──────────────────┬──────────────────┘
                                      ▼
                     [ Dynamic Concept Synthesizer ]
                     Generates Scenario Questions,
                     Plausible Distractors & Explanations
                                      │
                                      ▼
                     [ Return Standardized Quiz Object ]
```

### 9.2 Built-In Curated Knowledge Base
The local engine contains hundreds of peer-reviewed questions across major academic disciplines:
- **Artificial Intelligence:** Machine learning, deep neural networks, transformers, self-attention mechanisms, supervised learning, and loss optimization.
- **Computer Science & Web:** Async JavaScript, Event Loop, HTTP idempotency, REST architecture, CSS Grid/Flexbox, SQL ACID properties, and relational constraints.
- **Data Structures & Algorithms:** Hash table time complexities, binary search conditions, Dijkstra's algorithm, and graph traversals.
- **Science & Physics:** Cellular respiration, mitochondrial ATP synthesis, thermodynamics, quantum electrodynamics, and relativity.
- **Mathematics & History:** Linear algebra, matrices, calculus limits, world history, and constitutional law.

### 9.3 Dynamic Algorithmic Topic Synthesizer
For niche or customized user-entered topics (e.g., *"Kubernetes Pod Orchestration"* or *"CRISPR Gene Editing"*), the system dynamically derives conceptual questions across 10 distinct analytical dimensions:
1. *Architectural Design Principles*
2. *Error Handling & Edge-Case Resilience*
3. *Performance & Optimization Trade-offs*
4. *Empirical Verification & Testing*
5. *Comparative Alternative Analysis*
6. *Historical Evolution & Foundational Origins*
7. *Real-World Production Integration*
8. *Security, Safety & Reliability Implications*
9. *Theoretical Foundations & Axioms*
10. *High-Load Scalability & Distributed Behavior*

This engine constructs plausible distractors, assigns deterministic correct indices, and generates detailed educational rationales.

---

## [BACKEND – PAGE 6 of 8]
## Chapter 10: RESTful API Specifications & Endpoints (Part 1)

### 10.1 Standard API Conventions
All backend endpoints communicate using **JSON (`Content-Type: application/json; charset=utf-8`)**. Requests to protected endpoints require an `Authorization` header containing the bearer token:
```http
Authorization: Bearer <HMAC-SHA256-TOKEN>
```

### 10.2 Authentication API Endpoints

#### 1. `POST /api/auth/signup`
- **Description:** Registers a new user account, creates default profile, and seeds starter quizzes.
- **Request Body:**
  ```json
  { "fullName": "Jane Doe", "email": "jane@example.com", "password": "securePassword123" }
  ```
- **Response (201 Created):**
  ```json
  { "message": "Account created successfully!", "token": "...", "user": { "id": 2, "email": "jane@example.com" } }
  ```
- **Error Responses:** `400 Bad Request` (Validation error), `409 Conflict` (Email already exists).

#### 2. `POST /api/auth/login`
- **Description:** Verifies user credentials using Scrypt and returns a signed token.
- **Request Body:**
  ```json
  { "email": "ichchha@aiquiz.com", "password": "Ichchha123" }
  ```
- **Response (200 OK):** Returns authentication token and full user profile with aggregated metrics.
- **Error Response:** `401 Unauthorized` (Invalid email or password).

#### 3. `POST /api/auth/forgot-password`
- **Description:** Verifies registered email and updates the password hash.
- **Request Body:**
  ```json
  { "email": "user@example.com", "newPassword": "newPassword456" }
  ```
- **Response (200 OK):** `{"message": "Password has been reset successfully."}`

#### 4. `GET /api/auth/me`
- **Description:** Validates bearer token and returns current user account and profile data.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Full user record and statistics.

### 10.3 Quiz Management API Endpoints

#### 1. `GET /api/quizzes`
- **Description:** Retrieves all public quizzes plus quizzes owned by the authenticated user.
- **Response (200 OK):** Array of quiz decks with author metadata and question counts.

#### 2. `GET /api/quizzes/my`
- **Description:** Retrieves only the quizzes authored by the requesting user.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** User-specific quiz decks.

#### 3. `GET /api/quizzes/:id`
- **Description:** Fetches complete quiz payload including all questions and options.
- **Response (200 OK):** Full quiz deck with nested questions and answers.

#### 4. `POST /api/quizzes`
- **Description:** Creates a new quiz deck along with its questions and answer options inside an atomic transaction.
- **Request Body:**
  ```json
  {
    "title": "Data Structures Mastery",
    "subject": "Computer Science",
    "difficulty": "Medium",
    "time_limit_seconds": 300,
    "questions": [
      {
        "question_text": "What is the search time of a balanced BST?",
        "question_type": "Multiple Choice",
        "options": ["O(log n)", "O(n)", "O(1)", "O(n^2)"],
        "correct_index": 0,
        "explanation": "Binary search trees divide the problem space in half at each node."
      }
    ]
  }
  ```
- **Response (201 Created):** Created quiz object with generated primary keys.

---

## [BACKEND – PAGE 7 of 8]
## Chapter 11: RESTful API Specifications (Part 2) & Evaluation Engine

### 11.1 AI & Evaluation Endpoints

#### 1. `POST /api/quizzes/generate-ai`
- **Description:** Triggers the AI generation pipeline (Gemini or Local Synthesizer) based on topic and constraints.
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "topic": "Quantum Computing",
    "subject": "Physics",
    "difficulty": "Hard",
    "count": 5,
    "questionType": "Multiple Choice"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "message": "Successfully synthesized 5 questions on 'Quantum Computing'.",
    "quiz": {
      "title": "Quantum Computing — Hard AI Quiz",
      "questions": [ ... ],
      "source": "local-knowledge-engine"
    }
  }
  ```

#### 2. `POST /api/quizzes/:id/submit` (Server-Side Evaluation)
- **Description:** Submits student answers, calculates score on the server, and persists full audit records.
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "answers": { "0": 1, "1": 0, "2": 3, "3": 0, "4": 2 },
    "timeTakenSeconds": 142
  }
  ```
- **Evaluation Logic:**
  1. Retrieves official question records and verified answer keys from SQLite.
  2. Compares student's submitted index against `is_correct = 1` option index.
  3. Increments `correct_count` or `incorrect_count`.
  4. Calculates percentage: $\text{Percentage} = \text{round}\left(\frac{\text{correctCount}}{\text{totalQuestions}} \times 100, 1\right)$.
  5. Inserts summary into `quiz_attempts` and each question's audit trail into `attempt_answers` within a single atomic database transaction.
- **Response (201 Created):** Returns full attempt breakdown with score, percentage, user answers, correct answers, and explanations.

#### 3. `GET /api/attempts/my`
- **Description:** Returns chronological list of all quiz attempts by the authenticated student.
- **Response (200 OK):** Array of completed attempts with scores, percentages, and timestamps.

#### 4. `GET /api/attempts/:id`
- **Description:** Fetches an individual past attempt with complete question-by-question audit details.
- **Response (200 OK):** Full attempt record including snapshotted answers and explanations.

### 11.2 User Profile API Endpoints

#### 1. `PUT /api/profile`
- **Description:** Updates user profile information (Name, Avatar URL, Institution, Bio).
- **Request Body:**
  ```json
  { "fullName": "Ichchha Singh", "institution": "Stanford Online Academy", "bio": "AI Researcher" }
  ```
- **Response (200 OK):** Updated user profile object.

#### 2. `PUT /api/profile/password`
- **Description:** Validates old password and updates to a newly hashed password.
- **Request Body:**
  ```json
  { "currentPassword": "OldPassword123", "newPassword": "NewPassword789" }
  ```
- **Response (200 OK):** `{"message": "Password changed successfully."}`

---

## [BACKEND – PAGE 8 of 8]
## Chapter 12: Transactions, Performance & Academic Viva Defense Guide

### 12.1 ACID Transaction Management
To maintain strict database consistency, multi-step write operations (e.g., creating a quiz deck with 10 child questions and 40 answer options) are wrapped in atomic database transactions:

```javascript
db.exec('BEGIN TRANSACTION');
try {
  const quizRes = insertQuizStmt.run(...);
  const quizId = Number(quizRes.lastInsertRowid);
  
  for (const q of questions) {
    const qRes = insertQuestionStmt.run(quizId, ...);
    const qId = Number(qRes.lastInsertRowid);
    for (const opt of q.options) {
      insertOptionStmt.run(qId, ...);
    }
  }
  db.exec('COMMIT');
  return getQuizById(quizId);
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}
```
If a single option insertion fails or data is corrupted midway, `ROLLBACK` reverts all partial writes, preventing orphan database records.

### 12.2 Defense Against Client-Side Score Tampering
A common flaw in novice web projects is computing scores inside client-side JavaScript and sending the final score over HTTP. In the **AI Quiz System**:
- The client sends **only** the user's selected option indices (`{ "0": 2, "1": 0 }`).
- The server retrieves the ground-truth answer keys from SQLite.
- Scoring and percentage calculation occur strictly inside the backend environment.
- It is impossible for a user to alter their score via browser DevTools.

### 12.3 Academic Project Viva Questions & High-Scoring Answers

| Viva Question | High-Scoring Technical Answer |
| :--- | :--- |
| **Q1: Why did you choose SQLite over MySQL or MongoDB?** | SQLite with Node's native `DatabaseSync` requires zero external database server setup, eliminates network socket latency, and supports ACID-compliant WAL mode. It makes the academic project completely portable and self-contained. |
| **Q2: Why use Scrypt instead of plain SHA-256 for passwords?** | SHA-256 is designed to be fast, making it vulnerable to GPU brute-force attacks (billions of hashes/sec). Scrypt is deliberately memory-hard and computationally intensive, neutralizing dictionary and rainbow-table attacks. |
| **Q3: How does your AI generator work without an internet connection?** | The system uses a hybrid architecture. If an external Gemini API is unreachable or key is missing, it automatically routes through an internal knowledge graph and a 10-dimension algorithmic topic concept synthesizer. |
| **Q4: How do you handle cascade deletes when a quiz is removed?** | Questions and answer options use `ON DELETE CASCADE`. However, student records in `quiz_attempts` use `ON DELETE SET NULL`, preserving student grade transcripts even if an instructor deletes the original quiz. |
| **Q5: Why build this as a Vanilla JS SPA instead of using React?** | Vanilla JS provides zero framework overhead, instant startup, tiny bundle sizes (<150 KB), direct DOM manipulation, and demonstrates a thorough understanding of foundational web APIs (Event Loop, Fetch, DOM). |

---
*End of Report Documentation — AI Quiz System (BCA 5th Semester Academic Project)*
