const express = require('express');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'users.json');

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname)));

function readUsers(){
  try{
    const raw = fs.readFileSync(DATA_FILE,'utf8');
    return JSON.parse(raw || '[]');
  } catch(err){
    return [];
  }
}
function writeUsers(users){
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), 'utf8');
}

// Admin: get list (for admin panel after unlocking)
app.get('/api/users', (req,res)=>{
  const users = readUsers();
  // don't send passwords
  res.json(users.map(u=>({username:u.username})));
});

app.post('/api/users', (req,res)=>{
  const {username,password,adminKey} = req.body;
  // simple adminKey check for demo
  if(adminKey !== 'admin123') return res.status(403).json({error:'forbidden'});
  if(!username || !password) return res.status(400).json({error:'bad request'});
  const users = readUsers();
  if(users.find(u=>u.username===username)) return res.status(409).json({error:'exists'});
  users.push({username,password});
  writeUsers(users);
  res.status(201).json({ok:true});
});

app.delete('/api/users/:username', (req,res)=>{
  const adminKey = req.query.adminKey;
  if(adminKey !== 'admin123') return res.status(403).json({error:'forbidden'});
  const username = req.params.username;
  let users = readUsers();
  users = users.filter(u=>u.username!==username);
  writeUsers(users);
  res.json({ok:true});
});

// Login
app.post('/api/login', (req,res)=>{
  const {username,password} = req.body;
  const users = readUsers();
  const found = users.find(u=>u.username===username && u.password===password);
  if(!found) return res.status(401).json({error:'invalid'});
  // set a simple cookie
  res.cookie('merch_user', username, {httpOnly:true});
  res.json({ok:true});
});

// Session check
app.get('/api/session', (req,res)=>{
  const user = req.cookies['merch_user'];
  if(!user) return res.json({user:null});
  res.json({user});
});

// Logout
app.post('/api/logout', (req,res)=>{
  res.clearCookie('merch_user');
  res.json({ok:true});
});

app.listen(PORT, ()=>console.log(`Merch demo server running on http://localhost:${PORT}`));
