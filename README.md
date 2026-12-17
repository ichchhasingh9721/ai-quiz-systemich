<<<<<<< HEAD
# AI-Quiz-System
This is my project on AI quiz system.
=======
# AI Quiz System

**“Learn. Create. Challenge Yourself.”**

A modern, responsive, full-stack web application for creating custom quizzes, generating complete quizzes with AI, attempting timed or untimed assessments, and tracking detailed performance history.

---

## ✨ Key Features

1. **Authentication & Security (First Page)**
   - Clean, modern **Login / Sign Up** interface with instant tab switching.
   - **Show / Hide Password** eye icon toggles on all password inputs.
   - Full form validation, **Forgot Password** reset workflow, and one-click **Demo Account** access.
   - Protected routes: unauthenticated users cannot access the dashboard or internal features.
   - Passwords hashed with `crypto.scryptSync` and authenticated via signed HMAC-SHA256 tokens.

2. **Homepage / Dashboard**
   - Top welcome header: *“Welcome to AI Quiz System — Create, generate, and take quizzes with the power of AI.”*
   - Prominent Hero banner: *“Test Your Knowledge. Create Your Quiz. Let AI Do the Rest.”* with **Create Your Own Quiz** and **Generate Quiz with AI** actions.
   - Live user statistics (My Quizzes, AI Generated, Quizzes Taken, Average Score) and interactive Feature Cards.

3. **Create Your Own Quiz (Manual Studio & Editor)**
   - Set quiz title, subject/category, difficulty (`Easy`, `Medium`, `Hard`), timer duration, and description.
   - Add unlimited Multiple-Choice or True/False questions, mark the correct answer, and provide explanations.
   - **Live Quiz Preview Modal** before publishing/saving.
   - Full support for editing and deleting existing quizzes.

4. **AI Quiz Generator**
   - Generate complete quizzes by specifying **Topic**, **Subject**, **Difficulty Level** (`Easy`, `Medium`, `Hard`), **Number of Questions**, and **Question Type** (`Multiple Choice`, `True/False`, `Mixed`).
   - Automatically synthesizes questions, answer options, correct answers, and detailed explanations.
   - Interactive **Review & Edit Workspace** to tweak generated questions before saving or starting immediately.

5. **Take a Quiz & Results Analytics**
   - Filter available quizzes by search query, subject, or difficulty, and select **Timer Mode** (Countdown or Untimed).
   - Question-by-question interface with progress bar, question navigator palette, live timer, Previous/Next navigation, and Submit confirmation.
   - Comprehensive **Results Page** showing Total Score, Percentage gauge, Correct/Incorrect counts, Time Taken, per-question correct answer & explanation breakdown, and a **Retry Quiz** button.

6. **My Quizzes, Quiz History & User Profile**
   - **My Quizzes**: View created/saved quizzes with Start, Preview, Edit, and Delete actions.
   - **Quiz History**: View all past attempts with Quiz Name, Score, Percentage, Date Attempted, Time Taken, and **View Results**.
   - **User Profile**: View and update Name, Email, Profile Picture (upload custom image, choose AI avatar preset, or paste URL), Password, and Account Information.

---

## 🗄️ Database Structure (SQLite)

Stored automatically in `data/ai_quiz_system.sqlite` via Node's built-in `node:sqlite`:
- `users`: `id`, `email`, `password_hash`, `created_at`, `updated_at`
- `user_profiles`: `user_id`, `full_name`, `avatar_url`, `bio`, `role_title`, `institution`, `updated_at`
- `quizzes`: `id`, `user_id`, `title`, `subject`, `topic`, `difficulty`, `question_type`, `time_limit_seconds`, `is_ai_generated`, `is_public`, `description`, `created_at`, `updated_at`
- `questions`: `id`, `quiz_id`, `question_index`, `question_text`, `question_type`, `explanation`
- `answer_options`: `id`, `question_id`, `option_index`, `option_text`, `is_correct`
- `quiz_attempts`: `id`, `quiz_id`, `user_id`, `quiz_title`, `quiz_subject`, `quiz_difficulty`, `score`, `total_questions`, `percentage`, `correct_count`, `incorrect_count`, `time_taken_seconds`, `attempted_at`
- `attempt_answers`: `id`, `attempt_id`, `question_index`, `question_text`, `selected_option_index`, `selected_option_text`, `correct_option_index`, `correct_option_text`, `is_correct`, `explanation`, `options_json`

---

## 🚀 Quick Start

```bash
npm start
```

Then open **http://localhost:3000** in your browser.

### Demo Credentials
- **Name**: `Ichchha Singh`
- **Email**: `ichchha@aiquiz.com`
- **Password**: `Ichchha123`
*(Or click the **"Try Demo Account"** button on the Login page, or create a new account via **Sign Up**!)*

>>>>>>> a8082bd (BCA 5 Mini Project)
