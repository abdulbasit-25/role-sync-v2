from pymongo import MongoClient
from .config import settings

client = MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=8000)
db = client[settings.mongodb_database]
