import random
import time
from datetime import datetime, timedelta
from typing import List
from ..models.transaction import Transaction, Tags, Participant, Location, GeoLocation, UpiData, BankData, MobileData

# Common transaction categories as seen in Paytm UI
CATEGORIES = [
    "Shopping",
    "Money Transfer",
    "Groceries",
    "Food",
    "Transport",
    "Bills & Recharges",
    "Entertainment",
    "Healthcare",
    "Education",
    "Travel",
    "Investment",
    "Recharge"
]

# Common merchant/recipient names
MERCHANT_NAMES = {
    "Shopping": ["Surfboats Solutions Private Limited", "Amazon", "Flipkart", "Myntra", "Zomato"],
    "Money Transfer": ["Braj Nandan Singh", "Tejinder Kaur Tp", "Rajendra Kumar", "Umesh Kumar Sahu"],
    "Groceries": ["Rajendra Kumar", "Mr Umesh Kumar Sahu", "Big Bazaar", "Reliance Fresh"],
    "Food": ["Zomato", "Swiggy", "McDonald's", "Domino's", "KFC"],
    "Transport": ["Uber", "Ola", "Rapido", "Metro"],
    "Bills & Recharges": ["Airtel", "Jio", "Vodafone", "BSNL"],
    "Entertainment": ["Netflix", "Amazon Prime", "Hotstar", "Spotify"],
    "Healthcare": ["Apollo Pharmacy", "1mg", "Netmeds"],
    "Education": ["Byju's", "Unacademy", "Coursera"],
    "Travel": ["MakeMyTrip", "Goibibo", "IRCTC"],
    "Investment": ["Paytm Money", "Groww", "Zerodha"],
    "Recharge": ["Icici Fastag", "Airtel Recharge", "Jio Recharge"]
}

BANK_NAMES = [
    "State Bank Of India",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Capital Small Finance Bank",
    "Punjab National Bank"
]


def generate_ifsc(bank_name: str, seed: int = 0) -> str:
    """Generate a mock IFSC code based on bank name"""
    bank_codes = {
        "State Bank Of India": "SBIN",
        "HDFC Bank": "HDFC",
        "ICICI Bank": "ICIC",
        "Axis Bank": "UTIB",
        "Kotak Mahindra Bank": "KKBK",
        "Capital Small Finance Bank": "CLBL",
        "Punjab National Bank": "PUNB"
    }
    code = bank_codes.get(bank_name, "SBIN")
    ifsc_seed = seed % 9000
    return f"{code}000{ifsc_seed + 1000}"


def generate_transaction_id(user_id: str, txn_index: int) -> str:
    """Generate a deterministic Paytm-style transaction ID"""
    chars = '0123456789abcdef'
    txn_id_parts = []
    for i in range(24):
        char_seed = hash(f"{user_id}_{txn_index}_txnid_{i}") % len(chars)
        txn_id_parts.append(chars[char_seed])
    return f"PTM{''.join(txn_id_parts)}"


def generate_vpa() -> str:
    """Generate a mock VPA"""
    return f"{random.randint(9000000000, 9999999999)}@{random.choice(['ptyes', 'ibl', 'paytm'])}"


def generate_mobile() -> str:
    """Generate a mock mobile number"""
    return f"91{random.randint(9000000000, 9999999999)}"


def generate_vpa_deterministic(user_id: str, txn_index: int) -> str:
    """Generate a deterministic VPA"""
    vpa_seed = hash(f"{user_id}_{txn_index}_vpa") % 100000000
    return f"{vpa_seed}@ptyes"

def generate_mobile_deterministic(user_id: str, txn_index: int) -> str:
    """Generate a deterministic mobile number"""
    mobile_seed = hash(f"{user_id}_{txn_index}_mobile") % 10000000000
    return f"91{9000000000 + mobile_seed}"

def generate_transaction(
    user_id: str,
    base_date: datetime,
    category: str = None,
    amount_range: tuple = (10000, 500000),  # 100 to 5000 rupees in paisa
    txn_index: int = 0  # Index for deterministic generation
) -> Transaction:
    """Generate a single transaction"""
    if category is None:
        category_seed = hash(f"{user_id}_{txn_index}") % len(CATEGORIES)
        category = CATEGORIES[category_seed]
    
    # Generate amount in paisa (deterministic based on index)
    amount_seed = hash(f"{user_id}_{txn_index}_amount") % (amount_range[1] - amount_range[0] + 1)
    amount = amount_range[0] + amount_seed
    
    # Random date within the month (deterministic)
    days_seed = hash(f"{user_id}_{txn_index}_day") % 28
    hours_seed = hash(f"{user_id}_{txn_index}_hour") % 24
    minutes_seed = hash(f"{user_id}_{txn_index}_min") % 60
    txn_date = base_date + timedelta(days=days_seed, hours=hours_seed, minutes=minutes_seed)
    
    # Convert to milliseconds timestamp
    txn_timestamp = int(txn_date.timestamp() * 1000)
    
    # Transaction type: 1 = P2P, 2 = P2M (merchant)
    txn_type = 1 if category == "Money Transfer" else 2
    
    # Transaction indicator: 2 = DEBIT (most transactions are debits)
    txn_indicator = 2
    
    # Generate merchant/recipient name (deterministic)
    merchant_list = MERCHANT_NAMES.get(category, ["Merchant"])
    merchant_seed = hash(f"{user_id}_{txn_index}_merchant") % len(merchant_list)
    merchant_name = merchant_list[merchant_seed]
    
    # Generate participants
    participants = []
    
    # Sender (user) - deterministic bank selection
    bank_seed = hash(f"{user_id}_{txn_index}_sender_bank") % len(BANK_NAMES)
    sender_bank = BANK_NAMES[bank_seed]
    participants.append(Participant(
        entityId=user_id,
        entityType=1,
        name="User",
        amount=amount,
        status=2,
        txnIndicator=2,  # DEBIT
        paymentSystem=3,  # UPI
        txnDate=str(txn_timestamp),
        updatedDate=str(txn_timestamp),
        upiData=UpiData(vpa=generate_vpa_deterministic(user_id, txn_index)),
        bankData=BankData(
            accNumber=f"- {(hash(f"{user_id}_{txn_index}_acc1") % 9000) + 1000}",
            bankName=sender_bank,
            ifsc=generate_ifsc(sender_bank, hash(f"{user_id}_{txn_index}_ifsc1")),
            rrn=str((hash(f"{user_id}_{txn_index}_rrn") % 10000000000) + 60000000000)
        ),
        mobileData=MobileData(mobileNumber=generate_mobile_deterministic(user_id, txn_index))
    ))
    
    # Receiver (for P2P) or Merchant (for P2M) - deterministic bank selection
    receiver_bank_seed = hash(f"{user_id}_{txn_index}_receiver_bank") % len(BANK_NAMES)
    receiver_bank = BANK_NAMES[receiver_bank_seed]
    participants.append(Participant(
        name=merchant_name,
        amount=amount,
        status=2,
        txnIndicator=1,  # CREDIT
        paymentSystem=3,  # UPI
        txnDate=str(txn_timestamp),
        updatedDate=str(txn_timestamp),
        upiData=UpiData(vpa=generate_vpa_deterministic(user_id, txn_index)),
        bankData=BankData(
            accNumber=f"- {(hash(f"{user_id}_{txn_index}_acc2") % 9000) + 1000}",
            bankName=receiver_bank,
            ifsc=generate_ifsc(receiver_bank, hash(f"{user_id}_{txn_index}_ifsc2")),
            rrn=participants[0].bankData.rrn if participants[0].bankData else str((hash(f"{user_id}_{txn_index}_rrn2") % 10000000000) + 60000000000)
        ),
        mobileData=MobileData()
    ))
    
    # Generate location (India coordinates) - deterministic
    lat_seed = hash(f"{user_id}_{txn_index}_lat") % 29000  # 0-29000 for 8.0-37.0 range
    lon_seed = hash(f"{user_id}_{txn_index}_lon") % 29000  # 0-29000 for 68.0-97.0 range
    location = Location(
        geoLocation=GeoLocation(
            lat=round(8.0 + (lat_seed / 1000.0), 3),
            lon=round(68.0 + (lon_seed / 1000.0), 3)
        ),
        timeZone="Indian Standard Time (GMT+5.30)"
    )
    
    # Deterministic offsets for doc dates
    doc_offset = (hash(f"{user_id}_{txn_index}_doc") % 1900) + 100
    
    return Transaction(
        entityId=user_id,
        entityType=1,
        showInListing=True,
        isVisible=True,
        amount=amount,
        txnType=txn_type,
        txnIndicator=txn_indicator,
        status=2,  # SUCCESS
        txnId=generate_transaction_id(user_id, txn_index),
        tags=Tags(tag=category),
        docCreatedDate=txn_timestamp,
        docUpdatedDate=txn_timestamp + doc_offset,
        txnDate=txn_timestamp,
        updatedDate=txn_timestamp + doc_offset,
        location=location,
        participants=participants
    )


def generate_user_transactions(
    user_id: str,
    months_back: int = 3,
    transactions_per_month: int = 20
) -> List[Transaction]:
    """Generate transactions for a user across multiple months"""
    # Seed random generator with user_id hash to ensure consistent data for same user
    print("generating transactions for user:", user_id)
    random.seed(hash(user_id) % (2**32))
    
    transactions = []
    now = datetime.now()
    
    for month_offset in range(months_back):
        # Calculate base date for this month
        month_date = now.replace(day=1) - timedelta(days=30 * month_offset)
        
        # Determine number of transactions for current month (deterministic based on user_id)
        if month_offset == 0:  # Current month - more transactions
            # Use hash of user_id + month_offset to get consistent "random" number
            seed_value = hash(f"{user_id}_{month_offset}") % 11  # 0-10
            num_txns = transactions_per_month + seed_value
        else:
            num_txns = transactions_per_month
        
        # Generate transactions for this month
        for txn_idx in range(num_txns):
            # Generate transaction with varied categories (deterministic based on index)
            category_seed = hash(f"{user_id}_{month_offset}_{txn_idx}") % len(CATEGORIES)
            category = CATEGORIES[category_seed]
            
            # Vary amount ranges by category
            amount_ranges = {
                "Shopping": (50000, 1000000),  # 500-10000 rupees
                "Money Transfer": (10000, 500000),  # 100-5000 rupees
                "Groceries": (20000, 300000),  # 200-3000 rupees
                "Food": (15000, 200000),  # 150-2000 rupees
                "Transport": (5000, 100000),  # 50-1000 rupees
                "Bills & Recharges": (10000, 50000),  # 100-500 rupees
                "Entertainment": (10000, 200000),  # 100-2000 rupees
                "Healthcare": (50000, 500000),  # 500-5000 rupees
                "Education": (100000, 2000000),  # 1000-20000 rupees
                "Travel": (200000, 5000000),  # 2000-50000 rupees
                "Investment": (100000, 10000000),  # 1000-100000 rupees
                "Recharge": (10000, 100000)  # 100-1000 rupees
            }
            
            amount_range = amount_ranges.get(category, (10000, 500000))
            
            # Create unique index for this transaction
            txn_index = month_offset * 1000 + txn_idx
            
            txn = generate_transaction(
                user_id=user_id,
                base_date=month_date,
                category=category,
                amount_range=amount_range,
                txn_index=txn_index
            )
            transactions.append(txn)
    
    # Sort by transaction date (newest first)
    transactions.sort(key=lambda x: x.txnDate, reverse=True)
    
    return transactions


def generate_multiple_users(num_users: int = 5, months_back: int = 3) -> dict:
    """Generate transactions for multiple users"""
    users_data = {}
    
    for i in range(num_users):
        user_id = str(10000000 + i)
        transactions = generate_user_transactions(
            user_id=user_id,
            months_back=months_back,
            transactions_per_month=random.randint(15, 30)
        )
        users_data[user_id] = transactions
    
    return users_data

