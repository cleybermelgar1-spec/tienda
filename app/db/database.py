import mysql.connector

def get_db_connection():
    config = {
        'user': 'CLEYBER',
        'password': '1234',
        'host': 'localhost',
        'database': 'TIENDA'
    }
    return mysql.connector.connect(**config)
