from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URL = os.getenv("MONGO_URL")

client = AsyncIOMotorClient(MONGO_URL)
db = client.jobhunter

@app.get("/")
async def root():
    return {"message": "Backend + MongoDB Connected Successfully"}
from pydantic import BaseModel

class Job(BaseModel):
    title: str
    company: str
    status: str
    resume: str = ""

@app.post("/add-job")
async def add_job(job: Job):
    await db.jobs.insert_one(job.dict())
    return {"message": "Job Added Successfully"}
class User(BaseModel):
    email: str
    password: str


@app.post("/login")
async def login(user: User):
    existing_user = await db.users.find_one({"email": user.email})

    if not existing_user:
        return {"message": "User not found"}

    if existing_user["password"] != user.password:
        return {"message": "Wrong password"}

    return {"message": "Login Successful"}
@app.post("/signup")
async def signup(user: User):
    existing_user = await db.users.find_one({"email": user.email})

    if existing_user:
        return {"message": "User already exists"}

    await db.users.insert_one({
        "email": user.email,
        "password": user.password
    })

    return {"message": "Signup Successful"}

@app.get("/jobs")
async def get_jobs():
    jobs = await db.jobs.find().to_list(100)
    
    for job in jobs:
        job["_id"] = str(job["_id"])
    
    return jobs

@app.delete("/delete-job/{title}")
async def delete_job(title: str):
    await db.jobs.delete_one({"title": title})
    return {"message": "Job Deleted Successfully"}