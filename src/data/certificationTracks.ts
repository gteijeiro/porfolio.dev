// Current public curricula; only link courses with certificates in the portfolio.
export const certificationTracks: Record<string, { url: string; courseIds: string[] }> = {
  'datacamp-fundamentos-de-programacion-en-python': {
    url: 'https://www.datacamp.com/tracks/python-programming-fundamentals',
    courseIds: [
      'datacamp-introduction-to-python-for-developers',
      'datacamp-intermediate-python-for-developers',
      'datacamp-python-toolbox',
      'datacamp-data-types-in-python',
    ],
  },
  'datacamp-fundamentos-de-ia': {
    url: 'https://www.datacamp.com/tracks/ai-fundamentals',
    courseIds: [
      'datacamp-introduction-to-ai-for-work',
      'understanding-machine-learning-3c85b1d8',
      'conceptos-de-grandes-modelos-linguisticos-llm-d3d2f0c2',
      'conceptos-de-la-ia-generativa-f74cdc1c',
      'etica-de-la-ia-6152d617',
    ],
  },
  'datacamp-profesional-en-alfabetizacion-de-datos': {
    url: 'https://www.datacamp.com/tracks/data-literacy-professional',
    courseIds: [
      'datacamp-introduction-to-data',
      'datacamp-communicating-data-insights',
      'datacamp-introduction-to-data-literacy',
      'datacamp-introduction-to-statistics',
      'datacamp-introduction-to-data-culture',
      'datacamp-forming-analytical-questions',
      'datacamp-data-storytelling-concepts',
      'datacamp-data-literacy-case-study-remote-working-analysis',
    ],
  },
  'datacamp-ingeniero-asociado-de-ia-para-desarrolladores': {
    url: 'https://www.datacamp.com/tracks/associate-ai-engineer-for-developers',
    courseIds: [
      'datacamp-working-with-the-openai-api',
      'datacamp-prompt-engineering-with-the-openai-api',
      'datacamp-working-with-hugging-face',
      'datacamp-llmops-concepts',
      'datacamp-working-with-the-openai-responses-api',
      'datacamp-introduction-to-embeddings-with-the-openai-api',
      'datacamp-building-ai-applications-with-pinecone',
      'datacamp-software-engineering-principles-in-python',
      'datacamp-developing-llm-applications-with-langchain',
      'datacamp-introduction-to-model-context-protocol-mcp',
    ],
  },
  'datacamp-fundamentos-de-github-copilot-gh-300': {
    url: 'https://www.datacamp.com/tracks/github-copilot-fundamentals-gh-300',
    courseIds: [
      'datacamp-ai-assisted-coding-for-developers',
      'desarrollo-de-software-con-github-copilot-3d3701bb',
      'datacamp-advanced-ai-assisted-coding-for-developers',
      'etica-de-la-ia-6152d617',
    ],
  },
}
