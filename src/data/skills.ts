export type SkillGroup = {
  id: string;
  name: string;
  items: string[];
  /** Wider tile in the grid. */
  wide?: boolean;
};

/**
 * The short list the page shows: the tools behind the work above, the ones
 * worth being asked about. Every name is in `skillGroups`.
 */
export const coreSkills: { id: string; name: string; items: string[] }[] = [
  {
    id: "llm",
    name: "LLM systems",
    items: [
      "LangGraph",
      "LangChain",
      "RAG Systems",
      "RAGAS Evaluation",
      "Multi-Agent Orchestration",
    ],
  },
  {
    id: "ml",
    name: "Machine learning",
    items: [
      "PyTorch",
      "Hugging Face Transformers",
      "LoRA Fine-Tuning",
      "Machine Unlearning",
      "Federated Learning",
    ],
  },
  {
    id: "twins",
    name: "Digital twins & geospatial",
    items: ["SWMM", "GeoPandas", "Rasterio", "React Three Fiber", "WebXR"],
  },
  {
    id: "backend",
    name: "Backend",
    items: [
      "Python",
      "Django REST Framework",
      "FastAPI",
      "PostgreSQL",
      "Multi-Tenant Architecture",
    ],
  },
  {
    id: "shipping",
    name: "Shipping",
    items: [
      "Docker",
      "GitHub Actions",
      "MLflow",
      "AWS App Runner",
      "GCP Cloud Run",
    ],
  },
];

/**
 * Models, by what was actually done with them. Each one is in a repository
 * or on the résumé.
 */
export const models: { id: string; did: string; items: string[]; note: string }[] = [
  {
    id: "trained",
    did: "Trained",
    items: ["51M-parameter GPT"],
    note: "From scratch, for the unlearning study",
  },
  {
    id: "tuned",
    did: "Fine-tuned",
    items: ["Mistral-7B", "Phi-3", "DeepSeek"],
    note: "LoRA and QLoRA",
  },
  {
    id: "benchmarked",
    did: "Benchmarked",
    items: ["GPT", "DeepSeek", "Phi-2", "Phi-3", "Gemma"],
    note: "Latency, throughput and consistency at Centific",
  },
  {
    id: "built",
    did: "Built with",
    items: ["Llama 3.3 70B", "Qwen3.8 27B", "DINOv3-S", "XGBoost", "LightGBM", "CatBoost"],
    note: "Agents, grading, aerial imagery and tabular risk",
  },
];

/** The complete list: the résumé's technical skills section, then the last
    group, which is newer than the résumé and comes from the repositories. */
export const skillGroups: SkillGroup[] = [
  {
    id: "llm",
    name: "LLM & Agentic Frameworks",
    wide: true,
    items: [
      "LangChain",
      "LangGraph",
      "LangSmith",
      "OpenAI API",
      "Groq API",
      "RAG Systems",
      "RAGAS Evaluation",
      "LLM Evaluation",
      "Multi-Agent Orchestration",
      "Prompt Engineering",
      "Function Calling",
      "Structured Outputs",
    ],
  },
  {
    id: "ml",
    name: "AI / Machine Learning",
    wide: true,
    items: [
      "PyTorch",
      "scikit-learn",
      "XGBoost",
      "pandas",
      "NumPy",
      "Deep Learning",
      "NLP",
      "Model Evaluation",
      "Hyperparameter Tuning",
      "Feature Engineering",
      "LoRA Fine-Tuning",
      "Hugging Face Transformers",
      "Machine Unlearning",
    ],
  },
  {
    id: "backend",
    name: "Backend Development",
    items: ["Django", "Django REST Framework", "FastAPI", "REST APIs"],
  },
  {
    id: "auth",
    name: "Auth & Architecture",
    items: [
      "Multi-Tenant Architecture",
      "RBAC",
      "JWT",
      "OTP",
      "API Key Authentication",
    ],
  },
  {
    id: "languages",
    name: "Languages",
    items: ["Python", "SQL", "Java", "JavaScript", "C/C++"],
  },
  {
    id: "data",
    name: "Databases",
    items: ["PostgreSQL", "Redis", "SQLite", "ChromaDB", "FAISS"],
  },
  {
    id: "mlops",
    name: "MLOps & DevOps",
    items: [
      "MLflow",
      "DVC",
      "Evidently AI",
      "Model Monitoring",
      "Docker",
      "GitHub Actions",
      "CI/CD",
      "Git",
    ],
  },
  {
    id: "cloud",
    name: "Cloud",
    items: [
      "AWS EC2",
      "AWS S3",
      "AWS App Runner",
      "GCP Cloud Build",
      "GCP Cloud Run",
    ],
  },
  {
    id: "new",
    name: "Newer than the résumé",
    items: [
      "Federated Learning",
      "QLoRA",
      "SWMM",
      "GeoPandas",
      "Rasterio",
      "React Three Fiber",
      "WebXR",
      "MQTT",
    ],
  },
];

/** The short list that runs across the page as a marquee. */
export const headlineSkills = [
  "Python",
  "PyTorch",
  "LangGraph",
  "LangChain",
  "RAG",
  "RAGAS",
  "LoRA",
  "Federated Learning",
  "Django",
  "FastAPI",
  "PostgreSQL",
  "Docker",
  "MLflow",
  "AWS",
  "GCP",
  "React Three Fiber",
];
