# Project: Indigo HRMS (Flask + MySQL)
# Technologies: Flask (Backend), React.js (Frontend), MySQL (Database), JWT Auth

# --- Directory Structure ---
# /client           -> React Frontend
# /server           -> Flask Backend

# ---------------------------
# Part 1: Flask Server Setup (/server/app.py)

from flask import Flask, request, jsonify
from flask_cors import CORS
import jwt
import datetime

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'your_secret_key_here'

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    if data['email'] == 'admin@hrms.com' and data['password'] == 'admin123':
        token = jwt.encode({
            'email': data['email'],
            'role': 'Admin',
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        return jsonify({'token': token})
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/api/employees', methods=['GET'])
def get_employees():
    employees = [
        {'id': 1, 'name': 'John Doe', 'site': 'Mumbai', 'role': 'Employee'},
        {'id': 2, 'name': 'Priya Sharma', 'site': 'Ranchi', 'role': 'Site Manager'},
    ]
    return jsonify(employees)

if __name__ == '__main__':
    app.run(debug=True, port=5000)

# ---------------------------
# Part 2: React Frontend (/client/src/App.js)

import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);

  const login = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      setToken(res.data.token);
    } catch (err) {
      alert('Login failed');
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">HRMS Login</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border p-2 w-full mb-2"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border p-2 w-full mb-2"
      />
      <button onClick={login} className="bg-blue-500 text-white px-4 py-2">Login</button>

      {token && (
        <div className="mt-4">Token: <code>{token}</code></div>
      )}
    </div>
  );
}

export default App;

# ---------------------------
# Part 3: Docker Compose (docker-compose.yml)

version: '3.8'
services:
  backend:
    build: ./server
    ports:
      - '5000:5000'
  frontend:
    build: ./client
    ports:
      - '3000:3000'
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: hrms
    ports:
      - '3306:3306'
