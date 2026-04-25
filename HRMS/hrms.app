// Project: Indigo HRMS
// Technologies: React.js (Frontend), Node.js + Express (Backend), PostgreSQL (DB), JWT Auth

// --- Directory Structure ---
// /client           -> React Frontend
// /server           -> Node.js Backend

// ---------------------------
// Part 1: Server Setup (/server/index.js)

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employee');

const app = express();
dotenv.config();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// ---------------------------
// Part 2: Authentication (/server/routes/auth.js)

const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  // Fake login for now
  if (email === 'admin@hrms.com' && password === 'admin123') {
    const token = jwt.sign({ role: 'Admin', email }, 'secret123', { expiresIn: '1d' });
    return res.json({ token });
  }
  return res.status(401).json({ message: 'Invalid credentials' });
});

module.exports = router;

// ---------------------------
// Part 3: Sample Employee Route (/server/routes/employee.js)

const express = require('express');
const router = express.Router();

const employees = [
  { id: 1, name: 'John Doe', site: 'Mumbai', role: 'Employee' },
  { id: 2, name: 'Priya Sharma', site: 'Ranchi', role: 'Site Manager' },
];

router.get('/', (req, res) => {
  res.json(employees);
});

module.exports = router;

// ---------------------------
// Part 4: Frontend Setup (/client/src/App.js)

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

// ---------------------------
// Part 5: Basic Docker Setup (docker-compose.yml)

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
