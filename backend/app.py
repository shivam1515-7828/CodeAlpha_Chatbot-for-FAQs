from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
import string
import nltk
from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer

app = FastAPI(title="FAQ Chatbot API")

# Setup CORS to allow React frontend (default typical ports and setup)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initial sample database of FAQs
faq_data = [
    {"question": "What is AI?", "answer": "AI, or Artificial Intelligence, is the simulation of human intelligence by software-coded heuristics. Nowadays this code is prevalent in everything from cloud-based, enterprise applications to consumer apps and even embedded firmware."},
    {"question": "What is Machine Learning?", "answer": "Machine learning is a subset of artificial intelligence that focuses on building systems that learn—or improve performance—based on the data they consume."},
    {"question": "What is Python?", "answer": "Python is a high-level, interpreted programming language with dynamic semantics. Its high-level built in data structures, combined with dynamic typing and dynamic binding, make it very attractive for Rapid Application Development."},
    {"question": "What is Deep Learning?", "answer": "Deep learning is a machine learning technique that teaches computers to do what comes naturally to humans: learn by example. It is a key technology behind driverless cars, enabling them to recognize a stop sign, or to distinguish a pedestrian from a lamppost."},
    {"question": "Who created you? (Tell me about yourself)", "answer": "I was created as part of an AI internship submission to help answer your frequently asked questions."},
    {"question": "How do you work? (What do you do?)", "answer": "I use Natural Language Processing techniques, specifically TF-IDF vectorization and cosine similarity, to find the closest matching answer to your question."}
]

# State variables for the TF-IDF components
vectorizer = None
faq_questions = []
tfidf_matrix = None

stemmer = PorterStemmer()

def preprocess_text(text: str) -> str:
    """Preprocess text using NLTK: tokenization, punctuation removal, and stemming."""
    # tokenize
    tokens = word_tokenize(text.lower())
    # remove punctuation
    tokens = [t for t in tokens if t not in string.punctuation]
    # stem
    tokens = [stemmer.stem(t) for t in tokens]
    return " ".join(tokens)

def init_nlp():
    global vectorizer, faq_questions, tfidf_matrix
    if not faq_data:
        return
    faq_questions = [preprocess_text(item["question"]) for item in faq_data]
    vectorizer = TfidfVectorizer(token_pattern=r"(?u)\b\w+\b") # Custom regex to catch everything, even short words
    tfidf_matrix = vectorizer.fit_transform(faq_questions)

# Initialize on startup
init_nlp()

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    answer: str
    confidence: float
    matched_question: str

class FAQItem(BaseModel):
    question: str
    answer: str

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    if not req.message.strip():
        return ChatResponse(
            answer="Please ask a valid question.",
            confidence=0.0,
            matched_question=""
        )
        
    if tfidf_matrix is None or len(faq_questions) == 0:
        return ChatResponse(
            answer="My knowledge base is currently empty. Please add some FAQs first.",
            confidence=0.0,
            matched_question=""
        )

    # Transform user question
    # We apply NLTK preprocessing to normalize the user string
    user_input = preprocess_text(req.message)
    user_vec = vectorizer.transform([user_input])
    
    # Calculate cosine similarities against all FAQ questions (vector distance)
    similarities = cosine_similarity(user_vec, tfidf_matrix).flatten()
    
    # Simple word overlap count as a secondary heuristic
    # Sometimes short 1 or 2 word queries fail TF-IDF thresholds on small sets
    user_words = set(user_input.split())
    overlap_scores = []
    for q in faq_questions:
        q_words = set(q.split()) # Already preprocessed by init_nlp during startup
        # number of shared words
        overlap = len(user_words.intersection(q_words))
        overlap_scores.append(overlap)
        
    overlap_np = np.array(overlap_scores)
    
    best_tfidf_idx = int(np.argmax(similarities))
    best_tfidf_score = float(similarities[best_tfidf_idx])
    
    best_overlap_idx = int(np.argmax(overlap_np))
    best_overlap_score = float(overlap_np[best_overlap_idx])
    
    # Rule engine: 
    # 1. High vector similarity gets priority (threshold 0.15 is safe)
    # 2. If vector fails but there is an exact word overlap > 0 (e.g. someone just types "AI" or "Python"), we return that
    
    if best_tfidf_score > 0.15:
        best_match_idx = best_tfidf_idx
        best_score = best_tfidf_score
    elif best_overlap_score > 0:
        best_match_idx = best_overlap_idx
        # Assign an artificial low confidence showing we matched by simple word overlap fallback
        best_score = 0.10 
    else:
        # Fails both match conditions
        return ChatResponse(
            answer="Sorry, I don’t understand your question. Please try asking something else.",
            confidence=0.0,
            matched_question=""
        )
        
    return ChatResponse(
        answer=faq_data[best_match_idx]["answer"],
        confidence=best_score,
        matched_question=faq_data[best_match_idx]["question"]
    )

@app.get("/api/faqs")
async def get_faqs():
    return faq_data

@app.post("/api/faqs")
async def add_faq(faq: FAQItem):
    faq_data.append({"question": faq.question, "answer": faq.answer})
    init_nlp() # Re-initialize the model to include the new data
    return {"message": "FAQ added successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
