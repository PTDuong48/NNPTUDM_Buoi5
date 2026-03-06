var express = require('express');
var router = express.Router();
let { categories, data } = require('../utils/data')
let slugify = require('slugify')
let { IncrementalId } = require('../utils/IncrementalIdHandler')

// Get all categories or filter by name
router.get('/', function (req, res, next) {
  let nameQ = req.query.name ? req.query.name : '';
  let result = categories.filter(function (e) {
    return (!e.isDeleted) &&
      e.name.toLowerCase().includes(nameQ.toLowerCase())
  })
  res.send(result);
});

// Get category by ID
router.get('/:id', function (req, res, next) {
  let result = categories.find(
    function (e) {
      return (!e.isDeleted) && e.id == req.params.id
    }
  );
  if (result) {
    res.status(200).send(result)
  } else {
    res.status(404).send({
      message: "ID NOT FOUND"
    })
  }
});

// Get category by Slug
router.get('/slug/:slug', function (req, res, next) {
    let slug = req.params.slug;
    let result = categories.find(
      function (e) {
        return (!e.isDeleted) && e.slug == slug;
      }
    )
    if (result) {
      res.status(200).send(result)
    } else {
      res.status(404).send({
        message: "SLUG NOT FOUND"
      })
    }
});

// Get products by category ID
router.get('/:id/products', function (req, res, next) {
    let categoryId = parseInt(req.params.id);
    let category = categories.find(c => c.id === categoryId && !c.isDeleted);
    
    if (!category) {
        return res.status(404).send({
            message: "CATEGORY NOT FOUND"
        });
    }

    let result = data.filter(function (product) {
        return (!product.isDeleted) && product.category && product.category.id === categoryId;
    });
    
    res.send(result);
});

// Create new category
router.post('/', function (req, res, next) {
    let newObj = {
      id: IncrementalId(categories),
      name: req.body.name,
      slug: slugify(req.body.name, {
        replacement: '-', lower: true, locale: 'vi',
      }),
      image: req.body.image || "https://placeimg.com/640/480/any",
      creationAt: new Date(Date.now()),
      updatedAt: new Date(Date.now())
    }
    categories.push(newObj);
    res.send(newObj);
});

// Edit category
router.put('/:id', function (req, res, next) {
    let result = categories.find(
      function (e) {
        return e.id == req.params.id
      }
    );
    if (result) {
      let body = req.body;
      let keys = Object.keys(body);
      for (const key of keys) {
        if (key === 'name') {
             result.name = body.name;
             result.slug = slugify(body.name, {
                replacement: '-', lower: true, locale: 'vi',
              });
        }
        else if (result[key] !== undefined) {
          result[key] = body[key];
        }
      }
      result.updatedAt = new Date(Date.now());
      res.send(result)
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
});

// Delete category
router.delete('/:id', function (req, res, next) {
    let result = categories.find(
      function (e) {
        return e.id == req.params.id
      }
    );
    if (result) {
      result.isDeleted = true;
      res.send(result)
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
});

module.exports = router;
