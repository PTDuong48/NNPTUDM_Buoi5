var express = require('express');
var router = express.Router();
let { roles } = require('../utils/data');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

// GET all roles
// GET /api/v1/roles
router.get('/', function (req, res, next) {
  let result = roles.filter(function (e) {
    return !e.isDeleted;
  });
  res.send(result);
});

// GET role by ID
// GET /api/v1/roles/:id
router.get('/:id', function (req, res, next) {
  let result = roles.find(function (e) {
    return !e.isDeleted && e.id == req.params.id;
  });
  if (result) {
    res.status(200).send(result);
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

// CREATE new role
// POST /api/v1/roles
router.post('/', function (req, res, next) {
  // Validate required fields
  if (!req.body.name) {
    return res.status(400).send({
      message: "Name is required"
    });
  }

  // Check unique name
  let existing = roles.find(function (e) {
    return !e.isDeleted && e.name === req.body.name;
  });
  if (existing) {
    return res.status(400).send({
      message: "Role name already exists"
    });
  }

  let newObj = {
    id: IncrementalId(roles),
    name: req.body.name,
    description: req.body.description || "",
    createdAt: new Date(Date.now()),
    updatedAt: new Date(Date.now())
  };
  roles.push(newObj);
  res.status(201).send(newObj);
});

// UPDATE role
// PUT /api/v1/roles/:id
router.put('/:id', function (req, res, next) {
  let result = roles.find(function (e) {
    return !e.isDeleted && e.id == req.params.id;
  });
  if (result) {
    let body = req.body;
    let keys = Object.keys(body);
    for (const key of keys) {
      if (key === 'name') {
        // Check unique name
        let existing = roles.find(function (e) {
          return !e.isDeleted && e.name === body.name && e.id != req.params.id;
        });
        if (existing) {
          return res.status(400).send({
            message: "Role name already exists"
          });
        }
        result.name = body.name;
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

// SOFT DELETE role
// DELETE /api/v1/roles/:id
router.delete('/:id', function (req, res, next) {
  let result = roles.find(function (e) {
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

module.exports = router;
