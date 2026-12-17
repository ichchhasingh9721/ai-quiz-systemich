/**
 * Client-side AI Quiz Synthesis Engine (Mirrors server/aiGenerator.js for instant/offline support)
 */
window.ClientAIEngine = (function () {
  const KNOWLEDGE_BASE = [
    {
      keywords: ['ai', 'artificial intelligence', 'machine learning', 'deep learning', 'neural', 'llm', 'nlp', 'transformer', 'gpt', 'data science'],
      subject: 'Artificial Intelligence',
      questions: [
        {
          difficulty: 'Easy',
          type: 'Multiple Choice',
          question: 'What is the primary goal of Supervised Learning in Machine Learning?',
          options: [
            'Learning a mapping from labeled input data to known output targets',
            'Grouping unlabeled data points based solely on similarity metrics',
            'Learning through trial-and-error interactions with a dynamic environment',
            'Compressing high-dimensional features without any target labels'
          ],
          correctIndex: 0,
          explanation: 'Supervised learning trains algorithms using labeled datasets where each input example is paired with a known ground-truth output label.'
        },
        {
          difficulty: 'Easy',
          type: 'True/False',
          question: 'In a neural network, an activation function introduces non-linearity, enabling the network to learn complex patterns.',
          options: ['True', 'False'],
          correctIndex: 0,
          explanation: 'Without non-linear activation functions (such as ReLU, Sigmoid, or GELU), a multi-layer neural network would mathematically collapse into a single linear transformation.'
        },
        {
          difficulty: 'Medium',
          type: 'Multiple Choice',
          question: 'In the Transformer architecture, what is the core purpose of the Self-Attention mechanism?',
          options: [
            'To dynamically weight the relevance of all tokens in a sequence relative to one another',
            'To process tokens strictly sequentially one step at a time like an RNN',
            'To reduce image spatial dimensions using sliding convolutional filters',
            'To prune inactive neurons during inference time'
          ],
          correctIndex: 0,
          explanation: 'Self-attention computes query, key, and value projections so every token in a sequence can attend to and contextualize information from any other token regardless of distance.'
        },
        {
          difficulty: 'Hard',
          type: 'Multiple Choice',
          question: 'In Scaled Dot-Product Attention, why is the dot product of Queries (Q) and Keys (K) divided by √d_k before applying the softmax function?',
          options: [
            'To prevent large dot-product magnitudes from pushing softmax into regions with vanishingly small gradients',
            'To normalize the output vectors to unit Euclidean length',
            'To reduce the computational complexity from quadratic O(N²) to linear O(N)',
            'To enforce causal masking for autoregressive token generation'
          ],
          correctIndex: 0,
          explanation: 'For large key dimensions d_k, the dot product grows large in magnitude, pushing the softmax function into saturation where gradients vanish. Scaling by 1/√d_k stabilizes variance.'
        }
      ]
    },
    {
      keywords: ['javascript', 'js', 'typescript', 'web', 'react', 'node', 'html', 'css', 'programming', 'coding', 'computer science', 'software', 'algorithm', 'data structure', 'python', 'sql', 'database'],
      subject: 'Computer Science',
      questions: [
        {
          difficulty: 'Easy',
          type: 'Multiple Choice',
          question: 'What is the time complexity of looking up an element by index in a contiguous array?',
          options: ['O(1) — Constant Time', 'O(log n) — Logarithmic Time', 'O(n) — Linear Time', 'O(n log n) — Linearithmic Time'],
          correctIndex: 0,
          explanation: 'Arrays are stored in contiguous memory locations, so any index address can be computed in O(1) constant time.'
        },
        {
          difficulty: 'Medium',
          type: 'Multiple Choice',
          question: 'In JavaScript, what is the difference between the microtask queue and the macrotask queue in the Event Loop?',
          options: [
            'All queued microtasks (such as Promise callbacks) are drained completely before moving to the next macrotask (such as setTimeout)',
            'Macrotasks always execute with higher priority than Promise microtasks',
            'Microtasks run on a separate OS kernel thread in parallel with the main call stack',
            'Only DOM rendering events are placed in the microtask queue'
          ],
          correctIndex: 0,
          explanation: 'After the synchronous call stack clears, the JS runtime drains all microtasks before executing the next macrotask.'
        },
        {
          difficulty: 'Hard',
          type: 'Multiple Choice',
          question: 'According to the CAP Theorem in distributed systems, during a network partition (P), what trade-off must a system designer choose between?',
          options: [
            'Consistency (C) vs. Availability (A)',
            'Latency vs. Throughput',
            'Encryption vs. Compression',
            'Indexing vs. Normalization'
          ],
          correctIndex: 0,
          explanation: 'During a network partition, a distributed data store must choose between rejecting writes/reads to guarantee linearizable Consistency (CP) or serving potentially stale data for Availability (AP).'
        }
      ]
    }
  ];

  function generate(topic, subject, difficulty, questionType, count) {
    const cleanTopic = (topic || subject || 'General Knowledge').trim();
    const cleanSubject = (subject || 'General Knowledge').trim();
    const diff = difficulty || 'Medium';
    const numQuestions = Math.min(25, Math.max(1, Number(count) || 5));

    const queryText = `${cleanTopic} ${cleanSubject}`.toLowerCase();
    const matchedPool = [];
    for (const domain of KNOWLEDGE_BASE) {
      if (
        domain.subject.toLowerCase() === cleanSubject.toLowerCase() ||
        domain.keywords.some((kw) => queryText.includes(kw))
      ) {
        matchedPool.push(...domain.questions);
      }
    }

    const dynamicTemplates = [
      {
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: `Which of the following best describes the foundational objective of studying ${cleanTopic} within ${cleanSubject}?`,
        options: [
          `Understanding the core principles, structural frameworks, and practical applications of ${cleanTopic}`,
          `Eliminating the need for empirical verification or systematic analysis in ${cleanSubject}`,
          `Restricting ${cleanTopic} exclusively to theoretical definitions without real-world context`,
          `Replacing all foundational axioms of ${cleanSubject} with arbitrary heuristics`
        ],
        correctIndex: 0,
        explanation: `At a foundational level, ${cleanTopic} focuses on mastering core concepts, underlying mechanisms, and practical applications within ${cleanSubject}.`
      },
      {
        difficulty: 'Easy',
        type: 'True/False',
        question: `A solid grasp of foundational terminology and core principles is essential before tackling advanced problem-solving in ${cleanTopic}.`,
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: `True. In ${cleanSubject}, complex mastery of ${cleanTopic} builds directly upon well-defined foundational concepts.`
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: `In an applied scenario involving ${cleanTopic}, how do practitioners validate that a proposed model or approach is effective?`,
        options: [
          `By benchmarking outcomes against established evaluation metrics, edge cases, and domain constraints in ${cleanSubject}`,
          `By relying solely on initial assumptions without testing against real-world data`,
          `By minimizing documentation and skipping peer validation`,
          `By selecting whichever approach has the highest complexity regardless of accuracy`
        ],
        correctIndex: 0,
        explanation: `In ${cleanSubject}, any solution involving ${cleanTopic} is validated through rigorous testing, objective metrics, and analysis of boundary conditions.`
      },
      {
        difficulty: 'Medium',
        type: 'True/False',
        question: `In ${cleanTopic}, optimizing for one performance dimension never involves trade-offs with other system or conceptual constraints.`,
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: `False. Almost every real-world application of ${cleanTopic} requires balancing trade-offs (such as accuracy vs. efficiency or complexity vs. interpretability).`
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: `When scaling or generalizing an advanced framework in ${cleanTopic} under strict constraints, which factor is most critical to analyze?`,
        options: [
          `Asymptotic behavior, sensitivity to perturbations, and failure modes under extreme boundary conditions`,
          `Only the average-case behavior on small, synthetic examples`,
          `Superficial formatting of intermediate outputs without verifying correctness`,
          `Assuming linear scaling holds indefinitely without empirical verification`
        ],
        correctIndex: 0,
        explanation: `At an advanced (${diff}) level in ${cleanTopic}, rigorous analysis requires examining limiting behavior, stability under perturbation, and worst-case bottlenecks.`
      }
    ];

    const rawList = [...matchedPool, ...dynamicTemplates];
    const combined = [];

    for (let i = 0; i < numQuestions; i++) {
      const base = rawList[i % rawList.length];
      const wantsTF =
        questionType === 'True/False' || (questionType === 'Mixed' && i % 3 === 2);

      if (wantsTF) {
        if (base.type === 'True/False') {
          combined.push({
            question_text: base.question,
            question_type: 'True/False',
            options: ['True', 'False'],
            correct_index: base.correctIndex,
            explanation: base.explanation
          });
        } else {
          combined.push({
            question_text: `Regarding ${cleanTopic}: "${base.options[base.correctIndex]}" is an accurate principle for: ${base.question}`,
            question_type: 'True/False',
            options: ['True', 'False'],
            correct_index: 0,
            explanation: base.explanation
          });
        }
      } else {
        const opts =
          base.type === 'Multiple Choice'
            ? [...base.options]
            : [
                base.question,
                `The opposite principle holds universally in ${cleanSubject}`,
                `This concept is unrelated to ${cleanTopic}`,
                `Neither statement can be evaluated empirically`
              ];
        const pairs = opts.map((text, idx) => ({
          text,
          isCorrect: idx === (base.type === 'Multiple Choice' ? base.correctIndex : 0)
        }));
        const shift = i % pairs.length;
        const rotated = [...pairs.slice(shift), ...pairs.slice(0, shift)];
        combined.push({
          question_text:
            base.type === 'Multiple Choice'
              ? base.question
              : `Which statement regarding ${cleanTopic} is accurate?`,
          question_type: 'Multiple Choice',
          options: rotated.map((p) => p.text),
          correct_index: rotated.findIndex((p) => p.isCorrect),
          explanation: base.explanation
        });
      }
    }

    return {
      title: `${cleanTopic} — ${diff} AI Quiz`,
      subject: cleanSubject,
      topic: cleanTopic,
      difficulty: diff,
      question_type: questionType || 'Multiple Choice',
      time_limit_seconds: numQuestions * 60,
      description: `AI-generated ${diff.toLowerCase()}-difficulty quiz on "${cleanTopic}" (${cleanSubject}) featuring ${numQuestions} questions with detailed explanations.`,
      is_ai_generated: 1,
      questions: combined
    };
  }

  return { generate };
})();

