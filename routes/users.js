var express = require('express');
var router = express.Router();
let { users, roles } = require('../utils/data');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

// GET all users
// GET /api/v1/users
router.get('/', function (req, res, next) {
  let result = users.filter(function (e) {
    return !e.isDeleted;
  });
  // Populate role info
  result = result.map(function (user) {
    let role = roles.find(function (r) {
      return r.id == user.role;
    });
    return { ...user, role: role || user.role };
  });
  res.send(result);
});

// GET user by ID
// GET /api/v1/users/:id
router.get('/:id', function (req, res, next) {
  let result = users.find(function (e) {
    return !e.isDeleted && e.id == req.params.id;
  });
  if (result) {
    // Populate role info
    let role = roles.find(function (r) {
      return r.id == result.role;
    });
    res.status(200).send({ ...result, role: role || result.role });
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

// CREATE new user
// POST /api/v1/users
router.post('/', function (req, res, next) {
  // Validate required fields
  if (!req.body.username || !req.body.password || !req.body.email) {
    return res.status(400).send({
      message: "username, password, and email are required"
    });
  }

  // Check unique username
  let existingUsername = users.find(function (e) {
    return !e.isDeleted && e.username === req.body.username;
  });
  if (existingUsername) {
    return res.status(400).send({
      message: "Username already exists"
    });
  }

  // Check unique email
  let existingEmail = users.find(function (e) {
    return !e.isDeleted && e.email === req.body.email;
  });
  if (existingEmail) {
    return res.status(400).send({
      message: "Email already exists"
    });
  }

  let newObj = {
    id: IncrementalId(users),
    username: req.body.username,
    password: req.body.password,
    email: req.body.email,
    fullName: req.body.fullName || "",
    avatarUrl: req.body.avatarUrl || "https://i.sstatic.net/l60Hf.png",
    status: false,
    role: req.body.role || null,
    loginCount: 0,
    createdAt: new Date(Date.now()),
    updatedAt: new Date(Date.now())
  };
  users.push(newObj);
  res.status(201).send(newObj);
});

// UPDATE user
// PUT /api/v1/users/:id
router.put('/:id', function (req, res, next) {
  let result = users.find(function (e) {
    return !e.isDeleted && e.id == req.params.id;
  });
  if (result) {
    let body = req.body;
    let keys = Object.keys(body);
    for (const key of keys) {
      if (key === 'username') {
        // Check unique username
        let existing = users.find(function (e) {
          return !e.isDeleted && e.username === body.username && e.id != req.params.id;
        });
        if (existing) {
          return res.status(400).send({
            message: "Username already exists"
          });
        }
        result.username = body.username;
      } else if (key === 'email') {
        // Check unique email
        let existing = users.find(function (e) {
          return !e.isDeleted && e.email === body.email && e.id != req.params.id;
        });
        if (existing) {
          return res.status(400).send({
            message: "Email already exists"
          });
        }
        result.email = body.email;
      } else if (key === 'loginCount') {
        let val = parseInt(body.loginCount);
        if (isNaN(val) || val < 0) {
          return res.status(400).send({
            message: "loginCount must be >= 0"
          });
        }
        result.loginCount = val;
      } else if (key !== 'id' && key !== 'createdAt' && result[key] !== undefined) {
        result[key] = body[key];
      }
    }
    result.updatedAt = new Date(Date.now());
    res.send(result);
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

// SOFT DELETE user
// DELETE /api/v1/users/:id
router.delete('/:id', function (req, res, next) {
  let result = users.find(function (e) {
    return !e.isDeleted && e.id == req.params.id;
  });
  if (result) {
    result.isDeleted = true;
    result.updatedAt = new Date(Date.now());
    res.send(result);
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

// ENABLE user (set status = true)
// POST /api/v1/users/enable
router.post('/enable', function (req, res, next) {
  let { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).send({
      message: "email and username are required"
    });
  }

  let user = users.find(function (e) {
    return !e.isDeleted && e.email === email && e.username === username;
  });

  if (user) {
    user.status = true;
    user.updatedAt = new Date(Date.now());
    res.send({
      message: "User enabled successfully",
      user: user
    });
  } else {
    res.status(404).send({
      message: "User not found or email/username does not match"
    });
  }
});

// DISABLE user (set status = false)
// POST /api/v1/users/disable
router.post('/disable', function (req, res, next) {
  let { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).send({
      message: "email and username are required"
    });
  }

  let user = users.find(function (e) {
    return !e.isDeleted && e.email === email && e.username === username;
  });

  if (user) {
    user.status = false;
    user.updatedAt = new Date(Date.now());
    res.send({
      message: "User disabled successfully",
      user: user
    });
  } else {
    res.status(404).send({
      message: "User not found or email/username does not match"
    });
  }
});

module.exports = router;
