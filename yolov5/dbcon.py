import os
import pymongo
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

def updateRealtime(line):
    mongo_uri = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/parkit')
    client = pymongo.MongoClient(mongo_uri)

    #client.test.parkings.find_one({"name": "keels"})
    #result=client.test.parkings.update_one({"name":"keels"},{"$set":{"availableSlot":75}})


    empty =0


    #read_file = open(r'C:\\Users\Munaza\yolov5\runs\detect\\f_results.txt','r')
    #lines = read_file.readlines()

    #emp

#    for line in lines:
    line = line.replace(",", "")
    n = len(line.split())
    line = line.split()

    if n == 4:
        empty = int(line[0])
        occupied = int(line[2])
    elif ((line[1] == "space-emptys") or (line[1] == "space-empty")):
        empty = int(line[0])
    elif ((line[1] == "space-occupieds") or (line[1] == "space-occupied")):
        occupied = int(line[0])
    client.test.parkings.update_one({"name":"keels"},{"$set":{"availableSlot":empty}})

if __name__ == "__main__":
    updateRealtime()
