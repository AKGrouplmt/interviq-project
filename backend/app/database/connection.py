
from pymongo import MongoClient
from app.core.config import settings


client = MongoClient(
    settings.MONGODB_URL,
    serverSelectionTimeoutMS=5000
)

database = client[settings.DATABASE_NAME]

users_collection = database["users"]
interviews_collection = database["interviews"]
questions_collection = database["questions"]


def connect_to_mongodb():
    client.admin.command("ping")

    users_collection.create_index(
        "email",
        unique=True
    )

    print("INTERVIQ MongoDB connected successfully.")


def close_mongodb_connection():
    client.close()
