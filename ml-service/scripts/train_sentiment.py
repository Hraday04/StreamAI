import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib

# Paths setup
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")
DATA_DIR = os.path.join(BASE_DIR, "data")

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

def load_data():
    """
    Loads training data. 
    In a real scenario, you'd download the IMDb dataset (e.g., IMDB Dataset.csv).
    For this script, we'll create a small synthetic dataset if the file doesn't exist
    to ensure the script runs immediately out of the box.
    """
    dataset_path = os.path.join(DATA_DIR, "movie_reviews.csv")
    
    if not os.path.exists(dataset_path):
        print("⚠️ Dataset not found. Creating a synthetic dataset for demonstration...")
        data = {
            'review': [
                "Absolutely fantastic movie, loved the acting!",
                "Terrible plot, worst movie I have ever seen.",
                "It was okay, nothing special but passably entertaining.",
                "A cinematic masterpiece, brilliant directing.",
                "Boring and too long. I fell asleep halfway through.",
                "Great visuals, but the story was lacking.",
                "I highly recommend this to everyone, a must-watch!",
                "Waste of time and money, do not watch this garbage."
            ],
            'sentiment': [1, 0, 1, 1, 0, 0, 1, 0] # 1: Positive, 0: Negative
        }
        df = pd.DataFrame(data)
        df.to_csv(dataset_path, index=False)
    
    return pd.read_csv(dataset_path)

def train_and_save_model():
    print("⏳ Loading data...")
    df = load_data()
    
    # Preprocessing
    X = df['review']
    y = df['sentiment']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("⏳ Vectorizing text (TF-IDF)...")
    # Initialize TF-IDF Vectorizer
    # We use unigrams and bigrams for better context capture
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2), stop_words='english')
    X_train_tfidf = vectorizer.fit_transform(X_train)
    X_test_tfidf = vectorizer.transform(X_test)
    
    print("⏳ Training Logistic Regression Model...")
    # Train Model (Logistic Regression works well for binary text classification)
    model = LogisticRegression(random_state=42, max_iter=1000)
    model.fit(X_train_tfidf, y_train)
    
    # Evaluate
    predictions = model.predict(X_test_tfidf)
    acc = accuracy_score(y_test, predictions)
    print(f"✅ Model trained successfully. Accuracy: {acc:.2f}")
    print("\nClassification Report:\n", classification_report(y_test, predictions))
    
    # Save the Model and the Vectorizer
    print("⏳ Saving models to disk...")
    joblib.dump(model, os.path.join(MODELS_DIR, "sentiment_model.pkl"))
    joblib.dump(vectorizer, os.path.join(MODELS_DIR, "tfidf_vectorizer.pkl"))
    print("🎉 Sentiment Analysis Model saved successfully!")

if __name__ == "__main__":
    train_and_save_model()