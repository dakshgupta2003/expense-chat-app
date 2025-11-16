from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime


class GeoLocation(BaseModel):
    lat: float
    lon: float


class Location(BaseModel):
    geoLocation: Optional[GeoLocation] = None
    timeZone: Optional[str] = None


class UpiData(BaseModel):
    vpa: Optional[str] = None


class BankData(BaseModel):
    accNumber: Optional[str] = None
    bankName: Optional[str] = None
    ifsc: Optional[str] = None
    rrn: Optional[str] = None


class MobileData(BaseModel):
    mobileNumber: Optional[str] = None


class Participant(BaseModel):
    entityId: Optional[str] = None
    entityType: Optional[int] = None
    name: Optional[str] = None
    amount: int  # in paisa
    status: int
    txnIndicator: int  # 1 = CREDIT, 2 = DEBIT
    paymentSystem: Optional[int] = None
    txnDate: Optional[str] = None
    updatedDate: Optional[str] = None
    upiData: Optional[UpiData] = None
    bankData: Optional[BankData] = None
    mobileData: Optional[MobileData] = None


class Tags(BaseModel):
    tag: str  # Category tag like "Shopping", "Money Transfer", "Groceries"


class Transaction(BaseModel):
    entityId: str  # userId
    entityType: int  # 1 = USER
    showInListing: bool = True
    isVisible: bool = True
    amount: int  # in paisa
    txnType: int  # 1 = P2P, etc.
    txnIndicator: int  # 1 = CREDIT, 2 = DEBIT
    status: int  # 2 = SUCCESS
    txnId: str
    tags: Tags
    docCreatedDate: int  # timestamp in milliseconds
    docUpdatedDate: int  # timestamp in milliseconds
    txnDate: int  # timestamp in milliseconds
    updatedDate: int  # timestamp in milliseconds
    location: Optional[Location] = None
    participants: List[Participant] = []

    class Config:
        json_schema_extra = {
            "example": {
                "entityId": "14869243",
                "entityType": 1,
                "showInListing": True,
                "isVisible": True,
                "amount": 320000,
                "txnType": 1,
                "txnIndicator": 2,
                "status": 2,
                "txnId": "PTM5679ced3593158cn4hft5duen",
                "tags": {
                    "tag": "💰 Transfers"
                },
                "docCreatedDate": 1759321314482,
                "docUpdatedDate": 1759321315622,
                "txnDate": 175932131967,
                "updatedDate": 1759321315459,
                "location": {
                    "geoLocation": {
                        "lat": 30.714,
                        "lon": 76.462
                    },
                    "timeZone": "Indian Standard Time (GMT+5.30)"
                },
                "participants": []
            }
        }

