# TextGuard – Plagiarism Similarity Scanner

A Data Structures and Algorithms III academic project that compares two plain-text documents and identifies shared substrings, exact character positions, longest matching sections, and an educational similarity percentage using **from-scratch Suffix Arrays (Prefix Doubling)** and **Kasai's Longest Common Prefix (LCP) algorithm**.

---

Project Live Link - https://text-guard-phi.vercel.app

---

## 1. Project Introduction

**TextGuard** is a full-stack web application built with **Python Flask** (deployed as a Vercel Python Serverless Function) on the backend and **React.js + Vite + Tailwind CSS** on the frontend, featuring a frosted-glass UI layered over an interactive WebGL2 `GradientASCII` background. All core string-matching algorithms are implemented manually in `api/_core/algorithms.py` without using any third-party suffix array, LCP, or plagiarism detection libraries.

---

## 2. Problem Statement

Given two text documents $D_1$ and $D_2$, efficiently determine:
1. All meaningful common substrings shared between $D_1$ and $D_2$.
2. Exact zero-based starting positions of every matched section in both documents.
3. The longest matching substring across the two documents.
4. Repeated substrings within each document.
5. An understandable educational similarity percentage based on matched character coverage.

A naive character-by-character substring comparison takes $O(n^3)$ or $O(n^2)$ time, which becomes slow on larger documents. By using a **Generalized Suffix Array** and **Kasai's LCP Array**, TextGuard performs full cross-document matching in $O(n \log n)$ time and $O(n)$ space.

---

## 3. Objectives

- Implement **Suffix Array construction** manually using the **Prefix Doubling** algorithm in $O(n \log n)$ time.
- Implement **Kasai's LCP algorithm** manually in $O(n)$ time.
- Detect **Longest Repeated Substrings** within a document.
- Detect **Cross-Document Matches** across $D_1$ and $D_2$ using a unique separator without crossing document boundaries.
- Present results clearly in a clean web dashboard with highlighted matching text and educational DSA explanations.

---

## 4. Algorithm Selection Justification

| Approach | Build Time | Space | Why Chosen / Not Chosen |
| --- | --- | --- | --- |
| Brute-force substring comparison | $O(n^2 \text{ to } n^3)$ | $O(1)$–$O(n^2)$ | Too slow for large inputs. |
| Suffix Tree (Ukkonen's) | $O(n)$ | $O(n)$ (high constant) | Complex pointer structures, high memory overhead, harder to debug and explain in viva. |
| **Suffix Array (Prefix Doubling) + Kasai LCP** | **$O(n \log n)$ + $O(n)$** | **$O(n)$ (compact integer arrays)** | **Simple array-based structure, fast $O(n \log n)$ construction, linear LCP calculation, ideal for exact substring & cross-document analysis.** |

---

## 5. How Suffix Arrays Work

A **suffix** of a string $T$ of length $n$ starting at index $i$ is $T[i : n]$.  
A **Suffix Array (`SA`)** is a list of all starting indices $0, 1, \dots, n - 1$ sorted so that the corresponding suffixes appear in lexicographical order.

### Example: `T = "banana"` ($n = 6$)

| Rank | `SA[i]` | Suffix | `LCP[i]` |
| --- | --- | --- | --- |
| 0 | 5 | `"a"` | 0 |
| 1 | 3 | `"ana"` | 1 |
| 2 | 1 | `"anana"` | 3 |
| 3 | 0 | `"banana"` | 0 |
| 4 | 4 | `"na"` | 0 |
| 5 | 2 | `"nana"` | 2 |

### Prefix Doubling Construction (`build_suffix_array`)

1. Assign initial integer ranks based on single characters ($k = 1$).
2. In each doubling round ($k = 1, 2, 4, 8, \dots$):
   - Every suffix $i$ is represented by the rank pair $(\text{rank}[i], \text{rank}[i + k])$ (using $-1$ when $i + k \ge n$).
   - Sort suffix indices in $O(n)$ using two passes of stable Counting Sort (first on second key, then on first key).
   - Recompute compressed ranks in a single linear pass.
   - Stop early if all $n$ ranks become distinct.

Because $k$ doubles every iteration, there are at most $\lceil \log_2 n \rceil$ rounds, giving **$O(n \log n)$** total time.

---

## 6. Kasai's LCP Algorithm (`build_lcp_array`)

The **LCP Array** stores at `lcp[i]` the length of the longest common prefix between adjacent sorted suffixes `SA[i - 1]` and `SA[i]` (with `lcp[0] = 0`).

Kasai's algorithm scans suffixes in **original string order** ($i = 0, 1, \dots, n - 1$):
- Look up suffix $i$'s position in `SA` via an inverse array `rank[i]`.
- Compare `T[i + k]` and `T[prev + k]` with `prev = SA[rank[i] - 1]`.
- Key insight: After computing LCP $k$ for suffix $i$, the next suffix $i + 1$ shares **at least $k - 1$** characters with its predecessor in `SA`. Therefore we set `k = max(0, k - 1)` instead of resetting to 0.
- Since `k` increases at most $n$ times and decreases at most $n$ times, the entire LCP array is built in **$O(n)$** time.

---

## 7. Algorithm Workflow in TextGuard

1. **Combine Documents**: Select a unique Unicode character `SEP` guaranteed not to appear in `doc1` or `doc2` (starting at `U+E000`), and form:
   $$\text{combined} = \text{doc1} + \text{SEP} + \text{doc2}$$
2. **Build Suffix Array & LCP Array**: Run `build_suffix_array(combined)` and `build_lcp_array(combined, sa)`.
3. **Identify Cross-Document Matches**:
   - Scan `SA` while tracking the most recent suffix from `doc1` and `doc2` and the minimum LCP across the interval.
   - Clamp any match length strictly within `[0, len(doc1))` and `[0, len(doc2))` so matches never include or cross `SEP`.
   - Filter out suffixes shorter than `min_match_length` and subsume shorter matches completely covered by longer matches.
4. **Compute Educational Similarity Indicator**:
   - Merge overlapping matched intervals in `doc1` and `doc2` so no character is counted twice.
   - Compute:
     $$\text{Similarity (\%)} = \frac{\text{matched\_chars\_doc1} + \text{matched\_chars\_doc2}}{\text{len(doc1)} + \text{len(doc2)}} \times 100$$

---

## 8. Time and Space Complexity

Let $N = |\text{doc1}| + |\text{doc2}| + 1$.

| Component | Time Complexity | Space Complexity |
| --- | --- | --- |
| `build_suffix_array` (Prefix Doubling + Counting Sort) | $O(N \log N)$ | $O(N)$ |
| `build_lcp_array` (Kasai's Algorithm) | $O(N)$ | $O(N)$ |
| `find_longest_repeated_substring` | $O(N)$ | $O(N)$ |
| `find_cross_document_matches` | $O(N \log N)$ | $O(N)$ |

---

## 9. Test Cases and Expected Outputs

Automated tests are located in `tests/test_algorithms.py` and cover all 10 required scenarios:

| # | Test Case | Expected Behavior |
| --- | --- | --- |
| 1 | Two identical documents | Similarity = `100.0%`, longest match equals entire document |
| 2 | Partial matching text | Similarity between `0%` and `100%`, exact shared phrase & positions |
| 3 | Completely different text | `0` matches (for `min_length=4`), Similarity = `0.0%` |
| 4 | Repeated words (`"banana banana"`) | Detects `"banana"` repeated at `[0, 7]` and cross-doc positions |
| 5 | Both documents empty | `0` matches, empty arrays, Similarity = `0.0%` |
| 6 | One empty document | `0` matches, Similarity = `0.0%` |
| 7 | Single-character documents | `"x"` vs `"x"` → `100.0%`; `"x"` vs `"y"` → `0.0%` |
| 8 | Punctuation, spaces & newlines | Exact punctuation/newline substrings matched accurately |
| 9 | Multiple repeated sections | All repeated shared sections and their indices returned |
| 10 | Large text inputs (~10,000 chars) | Completes in under 3 seconds with exact longest match |

Run tests from the repository root with:
```bash
python3 -m unittest discover -s tests -v
```

---

## 10. Installation & Running Locally

### Prerequisites
- Python 3.9+
- Node.js 18+ and npm

### Backend Setup (Flask)
```bash
python3 -m pip install -r requirements.txt
python3 api/index.py
```
The Flask API runs at `http://127.0.0.1:5001`:
- `GET /api/health` – Backend status check
- `POST /api/analyze` – Compare `doc1` and `doc2`

### Frontend Setup (React + Vite)
Open a second terminal at the repository root:
```bash
npm install
npm run dev
```
Open the URL printed by Vite (typically `http://localhost:5173`). The frontend communicates with `/api/*` using relative URLs, which Vite proxies to `http://127.0.0.1:5001` during local development.

---

## 11. Deploying to Vercel (Single Project)

This repository is structured so Vercel detects **one** Vite + Python Serverless application and deploys both frontend and backend from a single URL:

- **Frontend (`/` and `/dist`)**: Vite app at the repository root (`package.json`, `vite.config.js`, `index.html`, `src/`).
- **Backend (`/api/*`)**: Single Flask Serverless Function at `api/index.py`, with algorithm modules inside `api/_core/` (prefixed with `_` so Vercel treats them as internal modules rather than extra serverless endpoints).
- **Dependencies**: `requirements.txt` at the repository root installs `Flask>=2.3.0` for the Python runtime; `package.json` installs React/Vite dependencies.
- **Routing (`vercel.json`)**: Builds `dist/` via `npm run build`, routes `/api/(.*)` to `/api/index.py`, and falls back non-API paths to `/index.html`.

### Steps to Deploy
1. Open the [Vercel Dashboard](https://vercel.com/new) and import `VAIBHAV-ops2077/TextGuard`.
2. Keep the **Root Directory** as `./` and **Framework Preset** as `Vite`.
3. No environment variables or API keys are required.
4. Click **Deploy** — both the React UI and `/api/health` / `/api/analyze` will be live on the same Vercel domain.

---

## 12. Project Structure

```
TextGuard/
├── api/
│   ├── _core/
│   │   ├── __init__.py
│   │   ├── algorithms.py       # Suffix Array (Prefix Doubling) & Kasai LCP
│   │   └── similarity.py       # Cross-document similarity pipeline
│   └── index.py                # Single Flask WSGI serverless entrypoint
├── src/
│   ├── api/
│   │   └── client.js           # Relative /api/* fetch client
│   ├── components/
│   │   ├── DocumentInputCard.jsx
│   │   ├── GradientASCII.css
│   │   ├── GradientASCII.jsx
│   │   ├── HighlightedDocument.jsx
│   │   ├── Sidebar.jsx
│   │   └── SimilarityGauge.jsx
│   ├── pages/
│   │   ├── AlgorithmsPage.jsx
│   │   ├── DashboardPage.jsx
│   │   └── ResultsPage.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── __init__.py
│   └── test_algorithms.py      # 20 unit & Flask API integration tests
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── requirements.txt            # Python dependencies for Vercel & local dev
├── tailwind.config.js
├── vercel.json                 # Single-deployment build & /api rewrites
├── vite.config.js
├── README.md
└── .gitignore
```

---

## 13. Project Limitations

- **Exact Substring Matching Only**: Suffix arrays detect exact character-level matches; paraphrased text, synonyms, or reordered words without shared substrings are not treated as matches.
- **Case & Whitespace Sensitivity**: `"Suffix"` and `"suffix"` differ at the first character, so matching starts at `"uffix"` unless normalized beforehand.
- **Educational Similarity Metric**: The similarity percentage is an educational character-coverage indicator designed for DSA demonstration rather than an industry-standard academic integrity or citation-aware plagiarism score.
- **Plain-Text Scope**: Supports pasted text and `.txt` file uploads (no PDF/DOCX parsing or persistent database).
