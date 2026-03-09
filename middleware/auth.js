// middleware/auth.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Chưa đăng nhập!" });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified; // Lưu thông tin user (id, role) vào request
        next();
    } catch (err) {
        res.status(400).json({ message: "Token không hợp lệ!" });
    }
};

const checkRole = (roles) => {
    return (req, res, next) => {
        // admin có full quyền nên nếu role là admin thì pass luôn
        if (req.user.role === 'admin') return next();
        
        // Kiểm tra xem role của user có nằm trong danh sách cho phép không
        if (roles.includes(req.user.role)) {
            next();
        } else {
            res.status(403).json({ message: "Bạn không có quyền thực hiện hành động này!" });
        }
    };
};

module.exports = { verifyToken, checkRole };