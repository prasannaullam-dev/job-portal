from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

def get_db():
    conn = sqlite3.connect('jobs.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''CREATE TABLE IF NOT EXISTS jobs
        (id INTEGER PRIMARY KEY AUTOINCREMENT,
         title TEXT, company TEXT, location TEXT, salary TEXT)''')
    count = conn.execute('SELECT COUNT(*) FROM jobs').fetchone()[0]
    if count == 0:
        sample = [
            ("Python Developer", "TCS", "Hyderabad", "6 LPA"),
            ("React Developer", "Infosys", "Bangalore", "7 LPA"),
            ("Java Developer", "Wipro", "Chennai", "5 LPA"),
            ("Data Analyst", "Amazon", "Hyderabad", "9 LPA"),
            ("UI Designer", "Google", "Bangalore", "12 LPA"),
            ("Full Stack Developer", "Microsoft", "Pune", "15 LPA"),
        ]
        conn.executemany('INSERT INTO jobs (title, company, location, salary) VALUES (?, ?, ?, ?)', sample)
    conn.commit()
    conn.close()

init_db()

@app.route('/jobs', methods=['GET'])
def get_jobs():
    conn = get_db()
    rows = conn.execute('SELECT * FROM jobs').fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])

@app.route('/jobs', methods=['POST'])
def add_job():
    data = request.get_json()
    conn = get_db()
    cursor = conn.execute(
        'INSERT INTO jobs (title, company, location, salary) VALUES (?, ?, ?, ?)',
        (data['title'], data['company'], data['location'], data.get('salary', 'Not disclosed'))
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return jsonify({"id": new_id, "title": data['title'], "company": data['company'],
                    "location": data['location'], "salary": data.get('salary', 'Not disclosed')}), 201

@app.route('/jobs/<int:job_id>', methods=['DELETE'])
def delete_job(job_id):
    conn = get_db()
    conn.execute('DELETE FROM jobs WHERE id = ?', (job_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Deleted"})
@app.route('/jobs/<int:job_id>', methods=['PUT'])
def update_job(job_id):
    data = request.get_json()
    conn = get_db()
    conn.execute('UPDATE jobs SET title=?, company=?, location=?, salary=? WHERE id=?',
                 (data['title'], data['company'], data['location'], data.get('salary', ''), job_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "Updated"})

if __name__ == '__main__':
        app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))