"""
Service to fetch real transaction data from Elasticsearch
"""
import subprocess
import json
from typing import List, Dict, Any
from datetime import datetime


def query_es_transactions(entity_id: str, start_date: str, end_date: str, size: int = 50) -> List[Dict[str, Any]]:
    """
    Query Elasticsearch for transactions using the MCP server
    
    Args:
        entity_id: User's entity ID
        start_date: Start date in ISO 8601 format (e.g., '2025-11-01T00:00:00+05:30')
        end_date: End date in ISO 8601 format (e.g., '2025-11-30T23:59:59+05:30')
        size: Number of transactions to fetch
        
    Returns:
        List of transaction dictionaries from Elasticsearch
    """
    try:
        # First, get the dates formatted
        dates_cmd = [
            "npx",
            "-y",
            "@modelcontextprotocol/inspector",
            "node",
            "server/services/mcpServerManager.js",
            "es_dates",
            start_date,
            end_date
        ]
        
        # Get ES host
        host_cmd = [
            "npx",
            "-y",
            "@modelcontextprotocol/inspector",
            "node",
            "server/services/mcpServerManager.js",
            "es_host",
            start_date,
            end_date
        ]
        
        # Get indices
        indices_cmd = [
            "npx",
            "-y",
            "@modelcontextprotocol/inspector",
            "node",
            "server/services/mcpServerManager.js",
            "es_indices",
            start_date,
            end_date
        ]
        
        # Build the ES query
        query = {
            "query": {
                "bool": {
                    "filter": [
                        {"term": {"entityId": entity_id}},
                        {"term": {"showInListing": True}},
                        {"term": {"isVisible": True}},
                        {
                            "range": {
                                "txnDate": {
                                    "gte": start_date,
                                    "lte": end_date
                                }
                            }
                        }
                    ]
                }
            },
            "size": size,
            "sort": [{"txnDate": "desc"}]
        }
        
        # For now, hardcode the host and indices based on November 2025
        host_coverage = [{"host": "PRIMARY", "startDate": "2025-11-01T00:00:00", "endDate": "2025-11-19T17:49:58"}]
        indices = "payment-history-11-2025*"
        
        # Execute ES search (this would need to be implemented with actual MCP client)
        # For now, return empty list as this needs proper MCP integration
        print(f"Would query ES with: entity_id={entity_id}, dates={start_date} to {end_date}")
        
        return []
        
    except Exception as e:
        print(f"Error querying Elasticsearch: {e}")
        return []


def transform_es_to_backend_format(es_transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Transform Elasticsearch transaction format to backend format
    
    Args:
        es_transactions: List of transactions from Elasticsearch
        
    Returns:
        List of transactions in backend format
    """
    transformed = []
    
    for txn in es_transactions:
        try:
            # Get other party participant (not the main user)
            other_participant = None
            user_participant = None
            
            for participant in txn.get('participants', []):
                if participant.get('entityId') != txn.get('entityId'):
                    other_participant = participant
                else:
                    user_participant = participant
            
            # If no other participant found, use first participant
            if not other_participant and txn.get('participants'):
                other_participant = txn['participants'][0]
                
            if not user_participant and txn.get('participants'):
                user_participant = txn['participants'][-1]
            
            # Extract merchant name
            merchant_name = txn.get('searchFields', {}).get('searchOtherName', '')
            if not merchant_name and other_participant:
                merchant_name = other_participant.get('name', 'Unknown')
            
            # Map tags to category
            tag = txn.get('tags', {}).get('tag', '').replace('💵 ', '').replace('🥘 ', '').replace('✈️ ', '').replace('🛒 ', '').replace('🛍 ', '').replace('🔄 ', '')
            
            transformed_txn = {
                'txnId': txn.get('txnId', ''),
                'amount': txn.get('amount', 0),  # Already in paisa
                'txnIndicator': txn.get('txnIndicator', 2),  # 1=credit, 2=debit
                'txnDate': txn.get('txnDate', 0),  # Timestamp in milliseconds
                'status': txn.get('status', 2),  # 2=success
                'tags': {
                    'tag': tag or 'Other'
                },
                'participants': [
                    {
                        'name': merchant_name or 'Unknown',
                        'bankData': {
                            'bankName': user_participant.get('bankData', {}).get('bankName', 'Bank') if user_participant else 'Bank'
                        }
                    }
                ]
            }
            
            transformed.append(transformed_txn)
            
        except Exception as e:
            print(f"Error transforming transaction: {e}")
            continue
    
    return transformed

