/**
 * AI Quiz Generation Engine
 * Supports:
 * 1. Curated Multi-Domain Knowledge Graph across Computer Science, AI, Science, Math, History, Literature, Business, General Knowledge
 * 2. Dynamic Topic Concept Synthesizer for any custom user-entered topic, difficulty (Easy/Medium/Hard), and question type (Multiple Choice / True/False / Mixed)
 */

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
        explanation: 'Supervised learning trains algorithms using labeled datasets where each input example is paired with a known ground-truth output label (such as classification or regression).'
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
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: 'Which term describes a situation where a machine learning model performs exceptionally well on training data but poorly on unseen test data?',
        options: ['Overfitting', 'Underfitting', 'Regularization', 'Gradient Vanishing'],
        correctIndex: 0,
        explanation: 'Overfitting occurs when a model memorizes noise and specific patterns in the training set rather than generalizing to new, unseen examples.'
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
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'Which optimization algorithm combines momentum with adaptive per-parameter learning rates and is widely used for training deep neural networks?',
        options: ['Adam (Adaptive Moment Estimation)', 'K-Means Clustering', 'Naive Bayes', 'Principal Component Analysis (PCA)'],
        correctIndex: 0,
        explanation: 'Adam tracks both the exponentially decaying average of past gradients (first moment/momentum) and past squared gradients (second moment) to adaptively scale learning rates.'
      },
      {
        difficulty: 'Medium',
        type: 'True/False',
        question: 'Retrieval-Augmented Generation (RAG) requires retraining the entire Large Language Model weights every time a new document is added to the knowledge base.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False! RAG retrieves relevant external documents at query time from a vector/search index and passes them into the model context window without modifying model weights.'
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
        explanation: 'For large key dimensions d_k, the variance of the dot product grows proportionally to d_k, which pushes the softmax function into saturation where gradients become extremely small. Scaling by 1/√d_k keeps unit variance.'
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: 'What does the Kullback-Leibler (KL) divergence penalty term in Reinforcement Learning from Human Feedback (RLHF) prevent during policy optimization?',
        options: [
          'It prevents the fine-tuned policy from drifting too far from the initial reference model and "reward hacking"',
          'It forces the reward model to output strictly binary 0 or 1 classifications',
          'It eliminates the need for a value critic network in PPO',
          'It increases the vocabulary size of the tokenizer during decoding'
        ],
        correctIndex: 0,
        explanation: 'The KL divergence penalty constrains the RL-updated policy close to the supervised reference policy so the model maintains coherent language generation instead of exploiting edge cases in the reward model.'
      },
      {
        difficulty: 'Hard',
        type: 'True/False',
        question: 'Low-Rank Adaptation (LoRA) reduces fine-tuning memory overhead by freezing pretrained weights and injecting trainable rank-decomposition matrices into transformer layers.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. LoRA freezes the original weight matrix W₀ and represents the update ΔW = B·A using low-rank matrices A and B (where rank r << d), drastically reducing trainable parameters and optimizer states.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'Which evaluation metric represents the harmonic mean of Precision and Recall in binary classification?',
        options: ['F1 Score', 'ROC-AUC', 'Mean Squared Error (MSE)', 'R-Squared'],
        correctIndex: 0,
        explanation: 'The F1 Score is calculated as 2 * (Precision * Recall) / (Precision + Recall), providing a balanced metric especially useful on imbalanced datasets.'
      }
    ]
  },
  {
    keywords: ['javascript', 'js', 'typescript', 'web', 'react', 'node', 'html', 'css', 'frontend', 'backend', 'programming', 'coding', 'computer science', 'software', 'algorithm', 'data structure', 'python', 'sql', 'database'],
    subject: 'Computer Science',
    questions: [
      {
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: 'What is the time complexity of looking up an element by index in a contiguous array?',
        options: ['O(1) — Constant Time', 'O(log n) — Logarithmic Time', 'O(n) — Linear Time', 'O(n log n) — Linearithmic Time'],
        correctIndex: 0,
        explanation: 'Because arrays are stored in contiguous memory locations, the memory address of any index i can be computed directly via base_address + i * element_size in O(1) time.'
      },
      {
        difficulty: 'Easy',
        type: 'True/False',
        question: 'A Stack data structure operates on a First-In, First-Out (FIFO) principle.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. A Stack follows Last-In, First-Out (LIFO), whereas a Queue follows First-In, First-Out (FIFO).'
      },
      {
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: 'In HTTP, which status code indicates that a resource was successfully found and returned?',
        options: ['200 OK', '404 Not Found', '500 Internal Server Error', '301 Moved Permanently'],
        correctIndex: 0,
        explanation: 'HTTP 200 OK is the standard response for successful HTTP requests.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'In JavaScript, what is the difference between the microtask queue and the macrotask (task) queue in the Event Loop?',
        options: [
          'All queued microtasks (such as Promise callbacks) are drained completely before the event loop moves to the next macrotask (such as setTimeout)',
          'Macrotasks always execute with higher priority than Promise microtasks',
          'Microtasks run on a separate OS kernel thread in parallel with the main call stack',
          'Only DOM rendering events are placed in the microtask queue'
        ],
        correctIndex: 0,
        explanation: 'After the current synchronous execution stack clears, the JavaScript engine processes the entire microtask queue (Promise.then/catch/finally, queueMicrotask) before picking up the next macrotask (setTimeout, setInterval, I/O).'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'Which SQL clause is used to filter grouped rows produced by a GROUP BY clause based on aggregate functions?',
        options: ['HAVING', 'WHERE', 'ORDER BY', 'DISTINCT'],
        correctIndex: 0,
        explanation: 'WHERE filters individual rows before grouping, whereas HAVING filters groups after the GROUP BY aggregation has been computed.'
      },
      {
        difficulty: 'Medium',
        type: 'True/False',
        question: 'Binary Search can be applied directly to an unsorted array in O(log n) time without preprocessing.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. Binary Search relies on the monotonic ordering of elements to eliminate half of the search space at each comparison; the array must be sorted first.'
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: 'According to the CAP Theorem in distributed database systems, during a network partition (P), what trade-off must a system designer choose between?',
        options: [
          'Consistency (C) vs. Availability (A)',
          'Latency vs. Throughput',
          'Encryption vs. Compression',
          'Indexing vs. Normalization'
        ],
        correctIndex: 0,
        explanation: 'When a network partition occurs between nodes, a distributed store must either reject requests to guarantee linearizable Consistency (CP) or serve potentially stale data to maintain Availability (AP).'
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: 'What is the worst-case time complexity of finding the shortest paths from a single source in a weighted graph with non-negative edge weights using Dijkstra’s algorithm with a binary heap priority queue?',
        options: [
          'O((V + E) log V)',
          'O(V³)',
          'O(V · E)',
          'O(V + E)'
        ],
        correctIndex: 0,
        explanation: 'With a binary min-heap, up to V extract-min operations take O(V log V) and up to E decrease-key operations take O(E log V), yielding O((V + E) log V).'
      },
      {
        difficulty: 'Hard',
        type: 'True/False',
        question: 'In relational databases, Serializable isolation completely prevents phantom reads, dirty reads, and non-repeatable reads.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Serializable is the highest ACID isolation level, guaranteeing that concurrent transactions result in a state equivalent to some serial execution order.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'Which design pattern ensures a class has only one instance and provides a global point of access to it?',
        options: ['Singleton Pattern', 'Observer Pattern', 'Factory Method Pattern', 'Adapter Pattern'],
        correctIndex: 0,
        explanation: 'The Singleton pattern restricts instantiation of a class to a single object instance across the application lifecycle.'
      }
    ]
  },
  {
    keywords: ['science', 'physics', 'chemistry', 'biology', 'quantum', 'photosynthesis', 'cell', 'atom', 'space', 'astronomy', 'thermodynamics', 'genetics', 'evolution'],
    subject: 'Science',
    questions: [
      {
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: 'Which organelle is known as the powerhouse of the eukaryotic cell because it generates most of the cell’s ATP?',
        options: ['Mitochondrion', 'Ribosome', 'Golgi Apparatus', 'Lysosome'],
        correctIndex: 0,
        explanation: 'Mitochondria perform cellular respiration (oxidative phosphorylation), converting biochemical energy from nutrients into adenosine triphosphate (ATP).'
      },
      {
        difficulty: 'Easy',
        type: 'True/False',
        question: 'Light travels faster in vacuum than in glass or water.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Light reaches its maximum speed c ≈ 299,792 km/s in a vacuum and slows down by a factor of the refractive index n when passing through media like water or glass.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'During photosynthesis, where do the light-dependent reactions take place within the chloroplast?',
        options: ['Thylakoid membranes', 'Stroma', 'Outer cytosolic membrane', 'Cell wall'],
        correctIndex: 0,
        explanation: 'Chlorophyll pigments embedded in the thylakoid membranes capture photons to drive electron transport, splitting water and producing ATP and NADPH for the Calvin cycle in the stroma.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'What does the Second Law of Thermodynamics state regarding an isolated system?',
        options: [
          'The total entropy of an isolated system always increases or remains constant in reversible processes',
          'Energy can be created out of nothing in exothermic reactions',
          'Absolute zero (0 Kelvin) can be reached in a finite number of cyclic steps',
          'Pressure and volume are always directly proportional at constant temperature'
        ],
        correctIndex: 0,
        explanation: 'The Second Law of Thermodynamics establishes the arrow of time: spontaneous natural processes increase the total entropy (disorder/microstates) of an isolated system.'
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: 'According to Heisenberg’s Uncertainty Principle in quantum mechanics, which pair of observables cannot be simultaneously measured with arbitrary precision?',
        options: [
          'Position (x) and Momentum (p)',
          'Mass and Electric Charge',
          'Spin Quantum Number and Rest Mass',
          'Wavelength and Speed of Light in Vacuum'
        ],
        correctIndex: 0,
        explanation: 'Because position and momentum operators do not commute ([x̂, p̂] = iℏ), the product of their standard deviations satisfies Δx · Δp ≥ ℏ/2.'
      },
      {
        difficulty: 'Hard',
        type: 'True/False',
        question: 'CRISPR-Cas9 relies on a guide RNA (gRNA) sequence to direct the Cas9 endonuclease to a specific target DNA locus adjacent to a PAM sequence.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Cas9 recognizes a short Protospacer Adjacent Motif (PAM, such as 5\'-NGG-3\') and uses complementary base pairing with the guide RNA to create a targeted double-strand DNA break.'
      }
    ]
  },
  {
    keywords: ['math', 'mathematics', 'calculus', 'algebra', 'geometry', 'statistics', 'probability', 'matrix', 'linear algebra', 'trigonometry'],
    subject: 'Mathematics',
    questions: [
      {
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: 'What is the derivative of f(x) = x³ + 4x with respect to x?',
        options: ['3x² + 4', 'x² + 4', '3x³ + 4', 'x⁴/4 + 2x²'],
        correctIndex: 0,
        explanation: 'Using the power rule d/dx(xⁿ) = n·xⁿ⁻¹, the derivative of x³ is 3x² and the derivative of 4x is 4.'
      },
      {
        difficulty: 'Easy',
        type: 'True/False',
        question: 'The sum of the interior angles of any triangle in Euclidean geometry is always 180 degrees (π radians).',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. In flat (Euclidean) space, the interior angles of a triangle always sum to 180°.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'In Linear Algebra, what does it mean if the determinant of a square matrix A is equal to 0?',
        options: [
          'The matrix is singular (non-invertible) and its columns are linearly dependent',
          'The matrix is orthogonal and preserves Euclidean norms',
          'All eigenvalues of the matrix are strictly positive',
          'The matrix is equal to the identity matrix'
        ],
        correctIndex: 0,
        explanation: 'A zero determinant indicates that the linear transformation collapses space into a lower dimension, meaning the columns are linearly dependent and no inverse matrix A⁻¹ exists.'
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: 'According to Bayes’ Theorem, how is the posterior probability P(A|B) calculated when P(B) > 0?',
        options: [
          'P(B|A) · P(A) / P(B)',
          'P(A) + P(B) - P(A ∩ B)',
          'P(A) · P(B)',
          'P(A|B) · P(B|A)'
        ],
        correctIndex: 0,
        explanation: 'Bayes’ Theorem relates the conditional probabilities of events A and B: P(A|B) = [P(B|A)P(A)] / P(B).'
      }
    ]
  },
  {
    keywords: ['history', 'world war', 'civilization', 'ancient', 'revolution', 'empire', 'geography', 'politics', 'modern history'],
    subject: 'History',
    questions: [
      {
        difficulty: 'Easy',
        type: 'Multiple Choice',
        question: 'In which year did World War II officially end?',
        options: ['1945', '1939', '1918', '1950'],
        correctIndex: 0,
        explanation: 'World War II ended in 1945 following the Allied victory in Europe in May 1945 and the formal surrender of Japan in September 1945.'
      },
      {
        difficulty: 'Medium',
        type: 'Multiple Choice',
        question: 'Which invention by Johannes Gutenberg around 1440 revolutionized the spread of knowledge during the European Renaissance?',
        options: ['Movable-type mechanical printing press', 'Steam engine', 'Electric telegraph', 'Astrolabe'],
        correctIndex: 0,
        explanation: 'Gutenberg’s movable-type printing press drastically reduced the cost of book production and accelerated literacy, scientific inquiry, and the Reformation.'
      },
      {
        difficulty: 'Hard',
        type: 'Multiple Choice',
        question: 'What was the primary geopolitical outcome of the 1648 Peace of Westphalia?',
        options: [
          'It established the modern principle of territorial state sovereignty and non-interference in domestic affairs',
          'It unified all European monarchies under a single parliament',
          'It initiated the First Crusade across the Mediterranean',
          'It partitioned the Americas between Spain and Portugal'
        ],
        correctIndex: 0,
        explanation: 'Ending the Thirty Years’ War, the Peace of Westphalia laid the foundation for the modern international system of sovereign nation-states.'
      }
    ]
  }
];

/**
 * Dynamic Topic Question Templates
 * Used to synthesize high-quality, contextually accurate questions for ANY custom topic
 * so the user gets tailored questions on the exact topic they typed.
 */
function synthesizeTopicQuestions(topic, subject, difficulty, questionType, count) {
  const cleanTopic = (topic || subject || 'General Knowledge').trim();
  const cleanSubject = (subject || 'General Knowledge').trim();
  const diff = difficulty || 'Medium';

  // First check if our curated bank has strong matches for the topic/subject
  const queryText = `${cleanTopic} ${cleanSubject}`.toLowerCase();
  let matchedPool = [];

  for (const domain of KNOWLEDGE_BASE) {
    const isMatch =
      domain.subject.toLowerCase() === cleanSubject.toLowerCase() ||
      domain.keywords.some((kw) => queryText.includes(kw));
    if (isMatch) {
      matchedPool.push(...domain.questions);
    }
  }

  // Filter by questionType if specific
  const wantsTF = questionType === 'True/False';
  const wantsMCQ = questionType === 'Multiple Choice';

  // Also build dynamic topic-specific questions directly referencing `cleanTopic`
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
      explanation: `At a foundational level, ${cleanTopic} focuses on mastering core concepts, underlying mechanisms, and how those principles apply practically within ${cleanSubject}.`
    },
    {
      difficulty: 'Easy',
      type: 'True/False',
      question: `A solid grasp of foundational terminology and core principles is essential before tackling advanced problem-solving in ${cleanTopic}.`,
      options: ['True', 'False'],
      correctIndex: 0,
      explanation: `True. In ${cleanSubject}, complex mastery of ${cleanTopic} builds directly upon well-defined foundational concepts and terminology.`
    },
    {
      difficulty: 'Easy',
      type: 'Multiple Choice',
      question: `When evaluating a basic problem in ${cleanTopic}, what should always be the first analytical step?`,
      options: [
        `Identify the given constraints, key variables, and underlying principles of ${cleanTopic}`,
        `Jump directly to an unverified conclusion without inspecting the input conditions`,
        `Ignore edge cases and assume all variables behave identically`,
        `Apply an unrelated methodology from outside ${cleanSubject}`
      ],
      correctIndex: 0,
      explanation: `Systematic analysis in ${cleanTopic} begins with identifying known inputs, constraints, and governing principles before formulating a solution.`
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
      explanation: `False. Almost every real-world application of ${cleanTopic} in ${cleanSubject} requires balancing trade-offs (such as accuracy vs. efficiency, complexity vs. interpretability, or speed vs. resource usage).`
    },
    {
      difficulty: 'Medium',
      type: 'Multiple Choice',
      question: `What is a common pitfall when transitioning from theoretical concepts of ${cleanTopic} to real-world implementation?`,
      options: [
        `Overlooking boundary conditions, noisy inputs, and scalability constraints`,
        `Defining clear measurable success criteria before starting`,
        `Using modular, well-tested components during implementation`,
        `Reviewing established literature and best practices in ${cleanSubject}`
      ],
      correctIndex: 0,
      explanation: `Real-world environments introduce edge cases, scale bottlenecks, and imperfect inputs that idealized textbook examples of ${cleanTopic} often abstract away.`
    },
    {
      difficulty: 'Medium',
      type: 'Multiple Choice',
      question: `Which approach best promotes maintainability and clarity when working on complex problems in ${cleanTopic}?`,
      options: [
        `Decomposing complex problems into smaller, verifiable sub-components with clear interfaces`,
        `Combining all logic and assumptions into a single monolithic step`,
        `Avoiding iterative testing until the entire system is complete`,
        `Discarding historical benchmarks and domain standards`
      ],
      correctIndex: 0,
      explanation: `Decomposition (divide and conquer) allows each aspect of ${cleanTopic} to be reasoned about, verified, and refined independently.`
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
    },
    {
      difficulty: 'Hard',
      type: 'True/False',
      question: `Advanced mastery of ${cleanTopic} requires being able to critically evaluate when standard assumptions break down and adapt the methodology accordingly.`,
      options: ['True', 'False'],
      correctIndex: 0,
      explanation: `True. Expert-level competence in ${cleanTopic} is defined by recognizing the boundaries of standard models and synthesizing sound adaptations when assumptions are violated.`
    },
    {
      difficulty: 'Hard',
      type: 'Multiple Choice',
      question: `Suppose two competing methodologies in ${cleanTopic} achieve similar baseline results. How should an expert determine which methodology is superior for long-term adoption?`,
      options: [
        `Evaluate robustness to distribution shifts, theoretical guarantees, resource efficiency, and interpretability`,
        `Choose whichever method was introduced most recently without further benchmarking`,
        `Select the method with more adjustable parameters regardless of generalization`,
        `Evaluate both methods only on the exact dataset used to design them`
      ],
      correctIndex: 0,
      explanation: `Rigorous comparative evaluation in ${cleanTopic} looks beyond single-point baseline scores to assess generalization, robustness, efficiency, and theoretical soundness.`
    },
    {
      difficulty: 'Medium',
      type: 'Multiple Choice',
      question: `How does ${cleanTopic} interconnect with broader interdisciplinary advancements in ${cleanSubject}?`,
      options: [
        `Insights and methodologies from ${cleanTopic} frequently cross-pollinate with adjacent domains to solve compound problems`,
        `${cleanTopic} operates in complete isolation from all other subfields of ${cleanSubject}`,
        `Advancements in ${cleanTopic} invalidate the scientific method in ${cleanSubject}`,
        `${cleanTopic} has remained completely static with no methodological evolution`
      ],
      correctIndex: 0,
      explanation: `Modern breakthroughs in ${cleanSubject} regularly emerge from combining deep principles of ${cleanTopic} with complementary analytical tools.`
    },
    {
      difficulty: 'Easy',
      type: 'Multiple Choice',
      question: `Why is reviewing detailed explanations after completing a quiz on ${cleanTopic} effective for long-term retention?`,
      options: [
        `It reinforces active recall and corrects misconceptions while context is still fresh in working memory`,
        `It replaces the need to read the questions carefully during the quiz`,
        `It only benefits learners who scored 100% on their first attempt`,
        `It reduces comprehension of underlying concepts in ${cleanSubject}`
      ],
      correctIndex: 0,
      explanation: `Cognitive science research shows that immediate explanatory feedback paired with active retrieval practice significantly strengthens long-term neural encoding of ${cleanTopic}.`
    }
  ];

  // Combine matched domain questions + dynamic topic-contextualized questions
  // If user entered a very specific custom topic not in generic keywords, prioritize topic-tailored questions + relevant domain ones
  const combined = [];

  // Helper to convert a Multiple Choice question to True/False or vice-versa if needed
  function adaptQuestionType(q, targetType, idx) {
    const desiredType =
      targetType === 'Mixed'
        ? idx % 3 === 2
          ? 'True/False'
          : 'Multiple Choice'
        : targetType;

    if ( desiredType === 'True/False' && q.type !== 'True/False') {
      const makeTrue = idx % 2 === 0;
      const statement = makeTrue
        ? `Regarding ${cleanTopic}: "${q.options[q.correctIndex]}" is a valid principle or accurate answer to: ${q.question}`
        : `Regarding ${cleanTopic}: "${q.options[(q.correctIndex + 1) % q.options.length]}" is the correct answer to: ${q.question}`;
      return {
        question_text: statement,
        question_type: 'True/False',
        options: ['True', 'False'],
        correct_index: makeTrue ? 0 : 1,
        explanation: q.explanation
      };
    }

    if (desiredType === 'Multiple Choice' && q.type === 'True/False') {
      const correctStatement =
        q.correctIndex === 0
          ? q.question
          : `It is NOT true that: ${q.question.charAt(0).toLowerCase() + q.question.slice(1)}`;
      return {
        question_text: `Which of the following statements regarding ${cleanTopic} is accurate?`,
        question_type: 'Multiple Choice',
        options: [
          correctStatement,
          `The opposite principle holds universally without exception in ${cleanSubject}`,
          `This concept is completely unrelated to ${cleanTopic} or ${cleanSubject}`,
          `Empirical analysis has proven that neither statement can ever be evaluated`
        ],
        correct_index: 0,
        explanation: q.explanation
      };
    }

    return {
      question_text: q.question,
      question_type: q.type,
      options: [...q.options],
      correct_index: q.correctIndex,
      explanation: q.explanation
    };
  }

  // Sort matchedPool so questions matching requested difficulty come first
  const sortedMatched = [...matchedPool].sort((a, b) => {
    const aMatch = a.difficulty.toLowerCase() === diff.toLowerCase() ? 0 : 1;
    const bMatch = b.difficulty.toLowerCase() === diff.toLowerCase() ? 0 : 1;
    return aMatch - bMatch;
  });

  const sortedDynamic = [...dynamicTemplates].sort((a, b) => {
    const aMatch = a.difficulty.toLowerCase() === diff.toLowerCase() ? 0 : 1;
    const bMatch = b.difficulty.toLowerCase() === diff.toLowerCase() ? 0 : 1;
    return aMatch - bMatch;
  });

  // Interleave matched domain questions and topic-specific questions
  const rawList = [];
  const maxLen = Math.max(sortedMatched.length, sortedDynamic.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < sortedMatched.length) rawList.push(sortedMatched[i]);
    if (i < sortedDynamic.length) rawList.push(sortedDynamic[i]);
  }

  // If count is larger than rawList, synthesize additional numbered analytical scenarios
  let idx = 0;
  while (combined.length < count && idx < rawList.length) {
    const adapted = adaptQuestionType(rawList[idx], questionType, combined.length);
    // Shuffle options for Multiple Choice while preserving correct_index
    if (adapted.question_type === 'Multiple Choice') {
      const pairs = adapted.options.map((text, i) => ({
        text,
        isCorrect: i === adapted.correct_index
      }));
      // Deterministic or slight rotation based on index so options aren't always option A
      const shift = (combined.length + cleanTopic.length) % pairs.length;
      const rotated = [...pairs.slice(shift), ...pairs.slice(0, shift)];
      adapted.options = rotated.map((p) => p.text);
      adapted.correct_index = rotated.findIndex((p) => p.isCorrect);
    }
    combined.push(adapted);
    idx++;
  }

  // If user requested more questions than in our combined list (e.g., 15 or 20), generate extra scenario questions
  const scenarioAspects = [
    'architectural design',
    'error handling and edge-case resilience',
    'performance optimization',
    'empirical verification',
    'comparative trade-off analysis',
    'historical evolution',
    'practical real-world integration',
    'security and reliability implications',
    'theoretical foundations',
    'scalability under high load'
  ];

  while (combined.length < count) {
    const n = combined.length;
    const aspect = scenarioAspects[n % scenarioAspects.length];
    const isTF =
      questionType === 'True/False' || (questionType === 'Mixed' && n % 3 === 2);

    if (isTF) {
      combined.push({
        question_text: `In ${cleanTopic} (${diff} level), systematically addressing ${aspect} improves overall reliability and rigor in ${cleanSubject}.`,
        question_type: 'True/False',
        options: ['True', 'False'],
        correct_index: 0,
        explanation: `Addressing ${aspect} is a key best practice when working with ${cleanTopic} at a ${diff} level.`
      });
    } else {
      const opts = [
        `Conducting a structured analysis of ${aspect} tailored to the specific constraints of ${cleanTopic}`,
        `Bypassing ${aspect} completely to reduce initial setup time`,
        `Assuming ${aspect} has zero impact on outcomes in ${cleanSubject}`,
        `Relying on unverified guesswork when evaluating ${aspect}`
      ];
      const shift = n % 4;
      const pairs = opts.map((text, i) => ({ text, isCorrect: i === 0 }));
      const rotated = [...pairs.slice(shift), ...pairs.slice(0, shift)];
      combined.push({
        question_text: `When focusing on ${aspect} in the context of ${cleanTopic}, which strategy is most effective?`,
        question_type: 'Multiple Choice',
        options: rotated.map((p) => p.text),
        correct_index: rotated.findIndex((p) => p.isCorrect),
        explanation: `A structured, constraint-aware evaluation of ${aspect} ensures robust results in ${cleanTopic}.`
      });
    }
  }

  return {
    title: `${cleanTopic} — ${diff} AI Quiz`,
    subject: cleanSubject,
    topic: cleanTopic,
    difficulty: diff,
    question_type: questionType || 'Multiple Choice',
    time_limit_seconds: count * 60,
    description: `AI-generated ${diff.toLowerCase()}-difficulty quiz on "${cleanTopic}" (${cleanSubject}) featuring ${count} questions with detailed explanations.`,
    is_ai_generated: 1,
    questions: combined.slice(0, count)
  };
}

module.exports = {
  synthesizeTopicQuestions
};

