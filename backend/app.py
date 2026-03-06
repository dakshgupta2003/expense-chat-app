from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from .api import transactions, analytics, chatbot, investment, prod_transactions

# Load environment variables from .env file
load_dotenv()

app = FastAPI(
    title="Paytm Transaction Analytics Chatbot API",
    description="API for transaction analytics and chatbot interactions",
    version="1.0.0"
)

# Configure CORS - Allow all localhost origins
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://localhost:\d+",  # Allow any localhost port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(transactions.router)
app.include_router(analytics.router)
app.include_router(chatbot.router)
app.include_router(investment.router)
app.include_router(prod_transactions.router)


@app.get("/")
async def root():
    return {
        "message": "Paytm Transaction Analytics Chatbot API",
        "version": "1.0.0",
        "endpoints": {
            "transactions": "/api/transactions",
            "analytics": "/api/analytics",
            "chatbot": "/api/chatbot",
            "investment": "/api/investment"
        }
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}

