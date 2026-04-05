import os
import joblib
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pymongo import MongoClient
from bson import ObjectId

router = APIRouter()

# ---------------------------------------------------------
# 1. DATABASE CONNECTION (To fetch real-time data for ML)
# ---------------------------------------------------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/streamai")
client = MongoClient(MONGO_URI)
# # db = client.get_database()
# DB_NAME = "streamai_db"
db = client["sample_mflix"]  # Explicitly select the database (if not specified in URI)

print("Databases:", client.list_database_names())
print("Using DB:", db.name)

MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb://localhost:27017/cineai"
)

print("URI:", MONGO_URI)

# ---------------------------------------------------------
# 2. LOAD ML MODELS (WITH GRACEFUL FALLBACKS)
# ---------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

# Try loading Sentiment Model
try:
    sentiment_model = joblib.load(os.path.join(MODELS_DIR, "sentiment_model.pkl"))
    tfidf_vectorizer = joblib.load(os.path.join(MODELS_DIR, "tfidf_vectorizer.pkl"))
    ML_READY = True
except Exception as e:
    print(f"⚠️ Warning: ML Models not found. Run training scripts first. {e}")
    ML_READY = False

# Try loading Content-Based Recommender Similarity Matrix
try:
    cosine_sim = joblib.load(os.path.join(MODELS_DIR, "cosine_sim.pkl"))
    indices = joblib.load(os.path.join(MODELS_DIR, "movie_indices.pkl"))
    REC_READY = True
except Exception as e:
    print(f"⚠️ Warning: Recommender Matrix not found. Run training script. {e}")
    REC_READY = False

# ---------------------------------------------------------
# 3. REQUEST SCHEMAS
# ---------------------------------------------------------
class ReviewRequest(BaseModel):
    text: str

# ---------------------------------------------------------
# 4. API ENDPOINTS
# ---------------------------------------------------------

@router.post("/sentiment")
def analyze_sentiment(request: ReviewRequest):
    """
    Predicts if a movie review is POSITIVE, NEGATIVE, or NEUTRAL.
    Returns a normalized sentiment score.
    """
    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Review text is empty")

    if not ML_READY:
        # Fallback pseudo-logic if model isn't trained yet (for demo safety)
        score = 0.5
        label = "NEUTRAL"
        if "good" in text.lower() or "great" in text.lower(): label, score = "POSITIVE", 0.8
        elif "bad" in text.lower() or "terrible" in text.lower(): label, score = "NEGATIVE", 0.2
        return {"score": score, "label": label}

    # Transform text using saved TF-IDF Vectorizer
    vectorized_text = tfidf_vectorizer.transform([text])
    
    # Predict probabilities [Negative_Prob, Positive_Prob]
    probabilities = sentiment_model.predict_proba(vectorized_text)[0]
    
    # Map to custom scoring logic (-1.0 to 1.0 mapping, or 0.0 to 1.0)
    pos_score = probabilities[1]
    
    if pos_score > 0.6:
        label = "POSITIVE"
    elif pos_score < 0.4:
        label = "NEGATIVE"
    else:
        label = "NEUTRAL"

    return {
        "score": round(pos_score, 4),
        "label": label
    }


@router.get("/recommend/{user_id}")
def get_recommendations(user_id: str):
    """
    Hybrid Recommendation Engine:
    1. Fetches the user's highest rated/most watched movie.
    2. Uses Content-Based filtering (Cosine Similarity) to find similar movies.
    3. Blends with trending movies (Cold Start handling).
    """
    try:
        # 1. Get user's watch history or highly rated reviews
        user_history = list(db.watchhistories.find({"user": ObjectId(user_id)}).sort("progress", -1).limit(3))
        user_reviews = list(db.reviews.find({"user": ObjectId(user_id), "rating": {"$gte": 4}}).limit(2))
        
        target_movie_ids = [str(h["movie"]) for h in user_history] + [str(r["movie"]) for r in user_reviews]

        # COLD START: If user is new and has no history, return top trending movies via Node.js fallback
        if not target_movie_ids or not REC_READY:
             raise HTTPException(status_code=404, detail="Not enough data for personalized ML recs")

        # 2. Apply Content-Based Filtering based on the last watched/liked movie
        last_movie_id = target_movie_ids[0]
        
        if last_movie_id not in indices:
            raise HTTPException(status_code=404, detail="Movie not in recommendation matrix")

        idx = indices[last_movie_id]
        
        # Get pairwise similarity scores
        sim_scores = list(enumerate(cosine_sim[idx]))
        
        # Sort movies based on similarity scores
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
        
        # Get top 10 similar movies (excluding itself)
        sim_scores = sim_scores[1:11]
        movie_indices = [i[0] for i in sim_scores]
        
        # Reverse map indices to MongoDB ObjectIDs
        reverse_indices = {v: k for k, v in indices.items()}
        recommended_ids = [reverse_indices[i] for i in movie_indices]

        return {"recommendations": recommended_ids}

    except Exception as e:
        print(f"ML Recommendation Error: {e}")
        # Return 404 to let Node.js safely fallback to Trending Algorithm
        raise HTTPException(status_code=404, detail="Fallback to trending")