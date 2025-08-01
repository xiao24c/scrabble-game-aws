import json
import boto3
from datetime import datetime

def lambda_handler(event, context):
    # Parse the incoming JSON data
    body = json.loads(event['body'])
    player_name = body['name']
    score = body['score']

    # Get the current time in a specific format
    current_time = datetime.now().isoformat()

    # DynamoDB setup
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table('ScrabbleScores')

    # Insert data into DynamoDB
    response = table.put_item(
        Item={
            'PlayerName': player_name,
            'Score': score,
            'RecordedTime': current_time  # Added time attribute
        }
    )

    return {
        'statusCode': 200,
        'headers': {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
        },
        'body': json.dumps('Score submitted successfully!')
    }
    