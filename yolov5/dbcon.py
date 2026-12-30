import os
import pymongo
from dotenv import load_dotenv

load_dotenv()

_client = None


def get_client():
    """Open the MongoDB connection once and reuse it for every frame."""
    global _client
    if _client is None:
        mongo_uri = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/parkit')
        _client = pymongo.MongoClient(mongo_uri)
    return _client


def count_empty(line):
    """Get the empty-space count from text like '12 space-emptys, 3 space-occupieds, '."""
    for part in line.split(','):
        words = part.split()
        if len(words) == 2 and words[1] in ('space-empty', 'space-emptys'):
            return int(words[0])
    return 0


def updateRealtime(line):
    empty = count_empty(line)
    get_client().test.parkings.update_one({"name": "keels"}, {"$set": {"availableSlot": empty}})
