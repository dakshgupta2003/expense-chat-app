#!/usr/bin/env python3
"""
Test script for Merchant Data Service
Run with: python3 test_merchant_service.py
"""

from backend.services.merchant_data import merchant_data_service

def test_load_data():
    """Test loading merchant data"""
    print("\n🧪 Test 1: Loading merchant data...")
    try:
        data = merchant_data_service.get_data()
        print(f"✅ Data loaded successfully!")
        print(f"   📊 Total transactions: {data.get('total_transactions_year')}")
        print(f"   💰 Total amount: ₹{data.get('total_amount_paid_year')}")
        print(f"   📅 Months available: {', '.join(data.get('months', {}).keys())}")
        return True
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_merchant_query_detection():
    """Test merchant query detection"""
    print("\n🧪 Test 2: Merchant query detection...")
    
    test_queries = [
        ("Show me my Uber transactions", True),
        ("How much did I spend this month?", False),
        ("Blinkit purchases", True),
        ("Tell me about investments", False),
        ("paid to metro", True)
    ]
    
    passed = 0
    for query, expected in test_queries:
        result = merchant_data_service.is_merchant_query(query)
        status = "✅" if result == expected else "❌"
        print(f"   {status} '{query}' -> {result} (expected: {expected})")
        if result == expected:
            passed += 1
    
    print(f"\n   Passed {passed}/{len(test_queries)} tests")
    return passed == len(test_queries)


def test_merchant_name_extraction():
    """Test merchant name extraction"""
    print("\n🧪 Test 3: Merchant name extraction...")
    
    test_queries = [
        ("Show me my Uber transactions", "uber"),
        ("How much did I spend on Blinkit?", "blinkit"),
        ("paid to metro", "metro"),
        ("List hungerbox payments", "hungerbox")
    ]
    
    passed = 0
    for query, expected in test_queries:
        result = merchant_data_service.extract_merchant_name(query)
        status = "✅" if result and expected in result.lower() else "❌"
        print(f"   {status} '{query}' -> '{result}' (expected: {expected})")
        if result and expected in result.lower():
            passed += 1
    
    print(f"\n   Passed {passed}/{len(test_queries)} tests")
    return passed == len(test_queries)


def test_month_extraction():
    """Test month extraction"""
    print("\n🧪 Test 4: Month extraction...")
    
    test_queries = [
        ("Show me October transactions", "october"),
        ("November spending", "november"),
        ("Show me my transactions", None),
        ("How much in Nov?", "november")
    ]
    
    passed = 0
    for query, expected in test_queries:
        result = merchant_data_service.extract_month(query)
        status = "✅" if result == expected else "❌"
        print(f"   {status} '{query}' -> '{result}' (expected: {expected})")
        if result == expected:
            passed += 1
    
    print(f"\n   Passed {passed}/{len(test_queries)} tests")
    return passed == len(test_queries)


def test_search_by_merchant():
    """Test searching by merchant"""
    print("\n🧪 Test 5: Search by merchant...")
    
    try:
        # Search for Uber transactions
        transactions = merchant_data_service.search_by_merchant("uber")
        print(f"✅ Found {len(transactions)} Uber transactions")
        
        if transactions:
            total = sum(txn.get('amount_paid_inr', 0) for txn in transactions)
            print(f"   💰 Total Uber spending: ₹{total:.2f}")
            print(f"   📅 Sample transaction: {transactions[0].get('transaction_date')}")
        
        return True
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_top_merchants():
    """Test getting top merchants"""
    print("\n🧪 Test 6: Get top merchants...")
    
    try:
        top_merchants = merchant_data_service.get_top_merchants(limit=5)
        print(f"✅ Found {len(top_merchants)} top merchants")
        
        print("\n   Top 5 Merchants:")
        for idx, merchant in enumerate(top_merchants, 1):
            print(f"   {idx}. {merchant.get('merchant_name')} - ₹{merchant.get('total_amount_inr', 0):.2f} ({merchant.get('total_transactions', 0)} txns)")
        
        return True
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_analyze_query():
    """Test query analysis"""
    print("\n🧪 Test 7: Analyze query...")
    
    test_queries = [
        "Show me my Uber transactions",
        "Top merchants in November",
        "Show me all merchant transactions"
    ]
    
    passed = 0
    for query in test_queries:
        try:
            result = merchant_data_service.analyze_query(query)
            print(f"✅ '{query}'")
            print(f"   Type: {result['type']}")
            print(f"   Context: {result['context']}")
            
            # Show data count
            if isinstance(result['data'], list):
                print(f"   Data: {len(result['data'])} items")
            elif isinstance(result['data'], dict):
                print(f"   Data: {result['data'].get('transaction_count', 'N/A')} transactions")
            
            passed += 1
        except Exception as e:
            print(f"❌ Error analyzing '{query}': {e}")
    
    print(f"\n   Passed {passed}/{len(test_queries)} tests")
    return passed == len(test_queries)


def main():
    """Run all tests"""
    print("=" * 60)
    print("🚀 MERCHANT DATA SERVICE TEST SUITE")
    print("=" * 60)
    
    tests = [
        test_load_data,
        test_merchant_query_detection,
        test_merchant_name_extraction,
        test_month_extraction,
        test_search_by_merchant,
        test_top_merchants,
        test_analyze_query
    ]
    
    results = []
    for test in tests:
        try:
            result = test()
            results.append(result)
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
            results.append(False)
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST SUMMARY")
    print("=" * 60)
    passed = sum(results)
    total = len(results)
    print(f"Passed: {passed}/{total} tests")
    
    if passed == total:
        print("✅ All tests passed! 🎉")
    else:
        print(f"⚠️  {total - passed} test(s) failed")
    
    print("=" * 60)


if __name__ == "__main__":
    main()

