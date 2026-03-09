var express = require('express');
var router = express.Router();
let productModel = require('../schemas/products');
let { ConvertTitleToSlug } = require('../utils/titleHandler');

// Import middleware bảo mật (đường dẫn tùy vào cấu trúc folder của bạn)
const { verifyToken, checkRole } = require('../middlewares/auth');

/**
 * QUY ĐỊNH PHÂN QUYỀN:
 * 1. GET (tất cả): Không cần đăng nhập.
 * 2. POST/PUT: Mod hoặc Admin.
 * 3. DELETE: Chỉ Admin.
 */

// 1. GET ALL - Cho phép tất cả (Không dùng middleware)
router.get('/', async function (req, res, next) {
  let products = await productModel.find({ isDeleted: { $ne: true } }); 
  res.send(products);
});

// 2. GET BY ID - Cho phép tất cả
router.get('/:id', async function (req, res, next) {
  try {
    let result = await productModel.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "Sản phẩm không tồn tại hoặc đã bị xóa" });
    }
  } catch (error) {
    res.status(404).send({ message: "ID không hợp lệ" });
  }
});

// 3. CREATE PRODUCT - Cần đăng nhập & Role: Mod hoặc Admin
router.post('/', verifyToken, checkRole(['mod', 'admin']), async function (req, res, next) {
  try {
    let newItem = new productModel({
      title: req.body.title,
      slug: ConvertTitleToSlug(req.body.title),
      price: req.body.price,
      description: req.body.description,
      category: req.body.category
    });
    await newItem.save();
    res.status(201).send(newItem);
  } catch (error) {
    res.status(400).send({ message: "Lỗi khi tạo sản phẩm", error: error.message });
  }
});

// 4. UPDATE PRODUCT - Cần đăng nhập & Role: Mod hoặc Admin
router.put('/:id', verifyToken, checkRole(['mod', 'admin']), async function (req, res, next) {
  try {
    let id = req.params.id;
    // Nếu có đổi title thì nên cập nhật lại cả slug
    if (req.body.title) {
        req.body.slug = ConvertTitleToSlug(req.body.title);
    }
    
    let updatedItem = await productModel.findByIdAndUpdate(id, req.body, { new: true });
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: "Lỗi cập nhật" });
  }
});

// 5. DELETE (Soft Delete) - Chỉ Admin
router.delete('/:id', verifyToken, checkRole(['admin']), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await productModel.findByIdAndUpdate(
      id, 
      { isDeleted: true }, 
      { new: true }
    );
    res.send({ message: "Xóa thành công", data: updatedItem });
  } catch (error) {
    res.status(400).send({ message: "Lỗi khi xóa" });
  }
});

module.exports = router;