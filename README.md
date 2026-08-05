# AI-powered Content-Based Recommendation System

## RecomMind AI

RecomMind AI is a content-based learning resource recommendation system. A user selects at least three interests from a fixed taxonomy, and the backend uses TF-IDF vectorization and cosine similarity to rank a 45-resource catalog and return the closest matches, each with a human-readable explanation of why it was recommended.

---
## Dashboard Preview

![RecomMind AI](docs/frontend/public/images/recomid-ai.png)
---

## 📖 Overview

Learners are often faced with an overwhelming catalog of courses, books, tutorials, and documentation with no clear starting point. RecomMind AI addresses this by asking a user to pick a handful of topics they're interested in (e.g. Python, Machine Learning, Automation) and returning a small, ranked set of resources that best match that combination — along with a plain-language explanation of which shared topics drove the match.

From a user's perspective, the flow is: land on the homepage → select interests from grouped categories → view ranked recommendations with similarity scores and explanations → open any resource for full details and further "more like this" suggestions, or browse the full catalog directly.

---
## 🎯 Why RecomMind AI?

Finding the right learning resource can be overwhelming due to the vast amount of available content. Generic keyword searches often return long, unorganized lists without considering a learner's specific interests.

RecomMind AI improves this experience by recommending resources based on semantic similarity between user-selected interests and curated learning content. Every recommendation includes a clear explanation, making the recommendation process transparent and easy to understand.

---

## ✨ Features

- Interest selection UI backed by a fixed, grouped taxonomy
- Content-based recommendation engine using TF-IDF and cosine similarity
- Each resource is represented using information from its title, category, tags, and description before vectorization.
- Custom text preprocessing pipeline (stopword removal, lemmatization, and synonym/abbreviation expansion)
- Explainable recommendations: each result includes the matched interest terms and a generated sentence explaining the match
- Automatic fallback to popularity-based ranking when no resource is a strong topical match
- Deterministic tie-breaking on equal similarity scores
- "More like this" resource-to-resource recommendations
- Paginated, filterable resource catalog browsing by category, resource type, and difficulty
- Resource detail view showing full metadata plus related resources
- Backend unit tests covering the preprocessing pipeline and the recommendation engine

---

## 🛠️ Tech Stack

**Frontend**
- React 19 + TypeScript
- Vite
- React Router (`react-router-dom`)
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Framer Motion
- Lucide React (icons)

**Backend**
- FastAPI
- Pydantic
- Uvicorn

**Recommendation Engine**
- scikit-learn (`TfidfVectorizer`, `cosine_similarity`)
- NumPy
- Custom rule-based text preprocessing (no external NLP libraries)

**Development Tools**
- pytest + httpx (backend testing)
- oxlint (frontend linting)
- TypeScript compiler (`tsc -b`)

---


## 📁 Project Structure

```
AI-powered Content-Based Recommendation System/
├── backend/
│   ├── main.py            # FastAPI app entry point
│   ├── api/                # Route definitions
│   ├── engine/              # Preprocessing, vectorization, similarity, ranking, explanations
│   ├── schemas/             # Pydantic request/response models
│   ├── config/               # Threshold and ranking constants
│   └── tests/                # Backend unit tests
│
├── dataset/
│   └── seed/
│       └── resources.json   # Resource catalog
│
├── frontend/
│    ├── src/
│    │   ├── pages/            # Landing, Interest Selection, Results, Details, Catalog
│    │   ├── components/        # Reusable UI components
│    │   ├── services/           # API client
│    │   └── types/               # Shared TypeScript types
│    └── package.json
│
└── README.md
```

---

## 🔄 Recommendation Pipeline

1. **User Interests** — The user selects at least 3 interests from the taxonomy on the Interest Selection page.
2. **Text Preprocessing** — Selected interests are cleaned and normalized (stopword removal, lemmatization, and synonym expansion) so they can be compared against the catalog consistently.
3. **TF-IDF Vectorization** — The preprocessed interest text is transformed into a TF-IDF vector using the same vectorizer already fit on the resource catalog, so it can be directly compared against resource vectors.
4. **Cosine Similarity** — The user vector is compared against every resource's vector using cosine similarity.
5. **Ranking** — Resources below a minimum similarity threshold are dropped. If none clear the threshold, the engine falls back to ranking by rating and popularity instead. Remaining ties are broken by rating, then popularity, then recency, then resource ID.
6. **Explanation Generation** — For each ranked resource, the engine identifies which shared interests contributed most to its similarity score and generates a sentence such as *"Recommended because: Matches your interest in Machine Learning and Python (Similarity: 26%)."*
7. **Response** — The ranked, explained recommendations are returned as JSON to the frontend.

---

## 🔌 API Endpoints

All endpoints are served under the `/api/v1` prefix.

| Method | Route | Purpose |
|--------|-------|---------|
| `GET` | `/api/v1/categories` | Returns the interest taxonomy, grouped by category, for the interest selection UI |
| `GET` | `/api/v1/resources` | Returns a paginated, filterable list of catalog resources (filters: `category`, `resource_type`, `difficulty`; pagination: `page`, `page_size`) |
| `POST` | `/api/v1/recommend` | Generates recommendations from a list of selected interests (`selected_interests`, min. 3; `limit`, 1–20, default 3) |
| `GET` | `/api/v1/recommend/{id}` | Returns resources similar to a given resource ID ("more like this"), with explanations phrased relative to the source resource |

Interactive request/response schemas for all endpoints are available via Swagger at `/docs` once the backend is running.

---

## ⚙️ Installation

### Backend Setup

```bash
cd "AI-powered Content-Based Recommendation System"
pip install -r backend/requirements.txt
```

### Frontend Setup

```bash
cd "AI-powered Content-Based Recommendation System/frontend"
npm install
```

---

## ▶️ Running the Project

### Running the Backend

The backend uses package-relative imports (`from backend.api.routes import router`), so it must be run as a module from the **project root** — not from inside `backend/`.

```bash
cd "AI-powered Content-Based Recommendation System"
uvicorn backend.main:app --reload --port 8001
```

The API will be available at `http://127.0.0.1:8001`, and Swagger documentation at `http://127.0.0.1:8001/docs`.

### Running the Frontend

```bash
cd "AI-powered Content-Based Recommendation System/frontend"
npm install
npm run dev
```

The frontend runs on Vite's default port, `http://localhost:5173`, and is already configured to call the backend at `http://127.0.0.1:8001/api/v1`.

### Running Tests

```bash
cd "AI-powered Content-Based Recommendation System"
python -m pytest backend/tests/ -v
```

This runs 9 tests covering text preprocessing (`test_preprocess.py`) and the recommendation engine (`test_engine.py`), including validation errors, fallback ranking, tie-breaking order, and resource-to-resource similarity.

---

## 🚀 Usage

1. Open the frontend and land on the homepage.
2. Navigate to interest selection and choose at least 3 interests from the grouped taxonomy (e.g. Languages, AI/Data, Infrastructure, Web, Security, Foundations).
3. Submit the selection to view ranked recommendations, each showing a similarity score, matched interest terms, and an explanation sentence.
4. Adjust the result count via the limit control, or click into any recommendation to view its full resource details.
5. From a resource's detail page, view "more like this" recommendations generated from that specific resource.
6. Alternatively, browse the full catalog directly with category, type, and difficulty filters, independent of the interest-based flow.

---

## 🧮 Recommendation Methodology

RecomMind AI is a **content-based** recommender — it has no notion of other users or collaborative signals; recommendations are derived purely from text similarity between a user's stated interests and each resource's content.

- **Text preprocessing**: User interests and resource content are cleaned and normalized (stopword removal, lemmatization, and synonym expansion) before comparison.
- **TF-IDF vectorization**: Each resource is represented using a weighted combination of its title, category, tags, and description, then converted into a numeric vector with scikit-learn's `TfidfVectorizer`.
- **Cosine similarity**: The user's interest vector is compared against every resource vector using cosine similarity to produce a similarity score per resource.
- **Explainable recommendations**: Each recommendation includes the specific interests that drove its similarity score, translated into a plain-language explanation.

No deep learning, embeddings, or collaborative filtering are used anywhere in the pipeline.

---

## 🧪 Testing

The backend includes pytest tests across two files:

- **`test_preprocess.py`** — Verifies the text preprocessing pipeline, including normalization and synonym expansion.
- **`test_engine.py`** — Verifies the recommendation engine, including input validation, fallback ranking, tie-breaking order, and "more like this" recommendations.

Run them with:

```bash
python -m pytest backend/tests/ -v
```

---

## 🔮 Future Improvements

- Persist the resource catalog in a database instead of a static JSON seed file
- Add user accounts and interaction history for collaborative or hybrid filtering
- Support resource ingestion/admin endpoints instead of a fixed seed dataset
- Add caching for repeated recommendation queries
- Containerize the backend and frontend for deployment

---



## 👤 Author

Built by **Prince Chauhan**

- GitHub: [erprincechauhan](https://github.com/erprincechauhan)
- LinkedIn: [Prince Chauhan](https://www.linkedin.com/in/erprincechauhan)
- Portfolio: [princechauhan.vercel.app](https://princechauhan.vercel.app)
