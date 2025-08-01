import boto3
import json

s3_client = boto3.client('s3')

# Global variable for caching the dictionary
word_list_cache = None

def lambda_handler(event, context):
    global word_list_cache

    # Parse the JSON body to a Python dictionary
    body = json.loads(event['body'])

    # Access the word sent in the request
    word_to_check = body['word'].lower()  # Convert to lower case

    # Use cached word list if available
    if word_list_cache is None:
        bucket_name = 'scrabble-dictionary-cindy'
        file_key = 'dictionary.txt'
        try:
            file_obj = s3_client.get_object(Bucket=bucket_name, Key=file_key)  # Fetch the file from S3
            file_content = file_obj['Body'].read().decode('utf-8')  # Read the file
            word_list_cache = file_content.splitlines()  # Convert content to a list (one word per line)
        except Exception as e:
            print(f"Error fetching dictionary file: {e}")
            return {'statusCode': 500, 'body': json.dumps({'message': 'Internal server error'})}

    is_valid_word = word_to_check in word_list_cache

    return {
        'statusCode': 200,
        'headers': {
        'Access-Control-Allow-Origin': '*',  # Required for CORS support to work
        'Access-Control-Allow-Credentials': True  # Required for cookies, authorization headers with HTTPS
    },
        'body': json.dumps({'isValid': is_valid_word})
    }
