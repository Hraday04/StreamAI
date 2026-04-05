from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017/")
db = client["cineai"]

movies = [
    {"title": "Inception", "genres": ["Sci-Fi", "Thriller"], "overview": "Dream invasion"},
    {"title": "Interstellar", "genres": ["Sci-Fi", "Drama"], "overview": "Space exploration"},
    {"title": "The Dark Knight", "genres": ["Action", "Crime"], "overview": "Batman vs Joker"},
    {"title": "Avengers: Endgame", "genres": ["Action", "Sci-Fi"], "overview": "Final battle"},
    {"title": "Titanic", "genres": ["Romance", "Drama"], "overview": "Ship tragedy"},
    {"title": "Joker", "genres": ["Crime", "Drama"], "overview": "Origin story"},
]

db.movies.delete_many({})  # clean reset
db.movies.insert_many(movies)

print("✅ Movies seeded successfully")
