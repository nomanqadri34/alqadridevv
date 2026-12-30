export const research = {
  slug: 'hybrid-ml-rag-github-issue-classification',
  title:
    'A Hybrid Machine Learning and Retrieval-Augmented Generation Framework for GitHub Issue Classification and Codebase Analysis',
  shortTitle: 'Hybrid ML + RAG for GitHub Issue Classification',
  author: 'Mr. Mohd Noman Qadri',
  journal: 'International Journal on Science and Technology (IJSAT)',
  journalShort: 'IJSAT',
  issn: '2229-7677',
  volume: '17',
  issue: '3',
  period: 'July–September 2026',
  datePublished: '2026-09-26',
  paperId: 'IJSAT11585',
  doi: '10.71097/IJSAT.v17.i3.11585',
  doiUrl: 'https://doi.org/10.71097/IJSAT.v17.i3.11585',
  url: 'https://www.ijsat.org/research-paper.php?id=11585',
  field: 'Computer › Artificial Intelligence / Simulation / Virtual Reality',
  license: 'CC BY-SA 4.0',
  certificate: '/assets/research/ijsat-11585-certificate.webp',
  certificateAlt:
    'IJSAT Certificate of Publication awarded to Mr. Mohd Noman Qadri, Volume 17 Issue 3 (July–September 2026), paper ID IJSAT11585',
  abstract:
    'Modern software engineering faces persistent challenges in issue classification and codebase comprehension at scale. While existing machine learning methods classify software issues, they typically operate in offline batch modes and lack interactive querying capabilities. This paper introduces a hybrid framework that integrates a machine learning pipeline with a Retrieval-Augmented Generation (RAG) prototype. The system uses a TF-IDF vectorizer and a Random Forest classifier trained on a balanced subset derived from 50,000 GitHub issue records. To address heuristic label leakage, a leakage-mitigated model was evaluated, achieving a cross-validated F1-score of 0.787 when label-generating keywords were removed from the training features. A dual-level risk scoring model is hypothesized to assess code quality by blending a file-level prediction with an empirical repository-level commit metric. To facilitate codebase comprehension, a prototype RAG engine using Qdrant vector storage allows natural-language querying, and implements parsing rules for 14 categories of static code vulnerabilities and code smells.',
  highlights: [
    { value: '50K', label: 'GitHub issues mined' },
    { value: '0.787', label: 'Cross-validated F1' },
    { value: '14', label: 'Vulnerability & smell rules' },
    { value: '9.88', label: 'Journal impact factor' },
  ],
  keywords: [
    'Software issue classification',
    'GitHub metadata mining',
    'Machine learning',
    'Retrieval-Augmented Generation',
    'Code intelligence',
    'Static analysis',
    'Large language models',
  ],
} as const;

