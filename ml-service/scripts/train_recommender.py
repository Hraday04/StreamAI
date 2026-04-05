import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel
import joblib
from pymongo import MongoClient
from dotenv import load_dotenv

# Load Env for DB Connection
load_dotenv()
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def fetch_movie_data():
    """Fetches movie documents from MongoDB and converts to a Pandas DataFrame."""
    print("⏳ Connecting to MongoDB...")
    client = MongoClient(MONGO_URI)
    db = client.get_database()
#     db = client["cineai"]  # Explicitly select the database (if not specified in URI)
    
    movies_cursor = db.movies.find({}, {"_id": 1, "title": 1, "overview": 1, "genres": 1})
    movies_list = list(movies_cursor)
    
    if not movies_list:
        raise ValueError("No movies found in database. Please seed the database first.")
        
    print(f"✅ Fetched {len(movies_list)} movies from DB.")
    
    # Convert MongoDB ObjectIds to strings
    for movie in movies_list:
        movie['_id'] = str(movie['_id'])
        # Join genres into a single string
        movie['genres_str'] = " ".join(movie.get('genres', []))
        
    df = pd.DataFrame(movies_list)
    return df

def build_recommender_matrix():
    try:
        df = fetch_movie_data()
        
        # We will build recommendations based on a combination of overview and genres
        print("⏳ Processing Text Features...")
        df['combined_features'] = df['overview'].fillna('') + " " + df['genres_str']
        
        # Initialize TF-IDF Vectorizer
        tfidf = TfidfVectorizer(stop_words='english')
        
        # Construct the TF-IDF matrix
        tfidf_matrix = tfidf.fit_transform(df['combined_features'])
        
        print("⏳ Computing Cosine Similarity Matrix...")
        # Compute the cosine similarity matrix
        # linear_kernel is faster than cosine_similarity for TF-IDF
        cosine_sim = linear_kernel(tfidf_matrix, tfidf_matrix)
        
        # Create a reverse mapping of indices and movie IDs
        indices = pd.Series(df.index, index=df['_id']).drop_duplicates()
        
        print("⏳ Saving Similarity Matrix & Indices...")
        joblib.dump(cosine_sim, os.path.join(MODELS_DIR, "cosine_sim.pkl"))
        
        # Convert Series to dictionary for easier JSON serialization in FastAPI
        joblib.dump(indices.to_dict(), os.path.join(MODELS_DIR, "movie_indices.pkl"))
        
        print("🎉 Content-Based Recommender Matrix saved successfully!")
        
    except Exception as e:
        print(f"❌ Failed to build recommender: {e}")

if __name__ == "__main__":
    build_recommender_matrix()