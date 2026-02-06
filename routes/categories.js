var express = require('express');
var router = express.Router();
let { categories } = require('../utils/categories');
let { data } = require('../utils/data');
let slugify = require('slugify');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

/**
 * GET /api/v1/categories
 * Lấy tất cả categories, có thể truy vấn theo name
 * Query params: ?name=Electronics
 */
router.get('/', function (req, res, next) {
    let nameQuery = req.query.name ? req.query.name : '';

    let result = categories.filter(function (e) {
        return (!e.isDeleted) &&
            e.name.toLowerCase().includes(nameQuery.toLowerCase());
    });

    res.send(result);
});

/**
 * GET /api/v1/categories/slug/:slug
 * Lấy category theo slug
 */
router.get('/slug/:slug', function (req, res, next) {
    let slug = req.params.slug;

    let result = categories.find(function (e) {
        return (!e.isDeleted) && e.slug == slug;
    });

    if (result) {
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "SLUG NOT FOUND"
        });
    }
});

/**
 * GET /api/v1/categories/:id/products
 * Lấy tất cả products thuộc category có id tương ứng
 */
router.get('/:id/products', function (req, res, next) {
    let categoryId = parseInt(req.params.id);

    // Kiểm tra category có tồn tại không
    let category = categories.find(function (e) {
        return (!e.isDeleted) && e.id == categoryId;
    });

    if (!category) {
        return res.status(404).send({
            message: "CATEGORY ID NOT FOUND"
        });
    }

    // Lấy tất cả products có category.id tương ứng
    let products = data.filter(function (e) {
        return (!e.isDeleted) && e.category && e.category.id == categoryId;
    });

    res.status(200).send(products);
});

/**
 * GET /api/v1/categories/:id
 * Lấy category theo ID
 */
router.get('/:id', function (req, res, next) {
    let result = categories.find(function (e) {
        return (!e.isDeleted) && e.id == req.params.id;
    });

    if (result) {
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "ID NOT FOUND"
        });
    }
});

/**
 * POST /api/v1/categories
 * Tạo mới category
 * Body: { name, image }
 */
router.post('/', function (req, res, next) {
    let newCategory = {
        id: IncrementalId(categories),
        name: req.body.name,
        slug: slugify(req.body.name, {
            replacement: '-',
            lower: true,
            locale: 'vi'
        }),
        image: req.body.image,
        creationAt: new Date(Date.now()),
        updatedAt: new Date(Date.now())
    };

    categories.push(newCategory);
    res.status(201).send(newCategory);
});

/**
 * PUT /api/v1/categories/:id
 * Cập nhật category theo ID
 * Body: { name?, image? }
 */
router.put('/:id', function (req, res, next) {
    let result = categories.find(function (e) {
        return (!e.isDeleted) && e.id == req.params.id;
    });

    if (result) {
        let body = req.body;
        let keys = Object.keys(body);

        for (const key of keys) {
            if (result.hasOwnProperty(key)) {
                result[key] = body[key];
            }
        }

        // Cập nhật slug nếu name thay đổi
        if (body.name) {
            result.slug = slugify(body.name, {
                replacement: '-',
                lower: true,
                locale: 'vi'
            });
        }

        result.updatedAt = new Date(Date.now());
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "ID NOT FOUND"
        });
    }
});

/**
 * DELETE /api/v1/categories/:id
 * Xóa category theo ID (soft delete)
 */
router.delete('/:id', function (req, res, next) {
    let result = categories.find(function (e) {
        return e.id == req.params.id;
    });

    if (result) {
        result.isDeleted = true;
        res.status(200).send(result);
    } else {
        res.status(404).send({
            message: "ID NOT FOUND"
        });
    }
});

module.exports = router;
