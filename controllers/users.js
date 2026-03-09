var express = require("express");
let userModel = require("../schemas/users");
module.exports = {
    CreateAnUser: async function (username, password,
        email, role, fullName, avatarUrl, status
    ) {
        let newItem = new userModel({
            username: username,
            password: password,
            email: email,
            role: role,
            fullName: fullName,
            avatarUrl: avatarUrl,
            status: status

        });
        await newItem.save();
        return newItem;
    },
    FindByID: async function (id) {
        return await userModel
            .findOne({
                _id: id,
                isDeleted: false 
            }).populate({
                path:'role', select:'name'
            });
    },
    FindByUsername: async function (username) {
        return await userModel.findOne(
            {
                username: username,
                isDeleted: false
            }
        )
    },
    getAllUser: async function () {
        let users = await userModel
            .find({ isDeleted: false }).
            populate({ path: 'role', select: 'name' })
        return users;
    }
    
}
const bcrypt = require('bcrypt');

module.exports = {
    CreateAnUser: async function (username, password, email, role, fullName, avatarUrl, status) {
        // Luôn hash mật khẩu khi tạo user mới
        const salt = bcrypt.genSaltSync(10);
        let hashPassword = bcrypt.hashSync(password, salt);

        let newItem = new userModel({
            username,
            password: hashPassword,
            email,
            role,
            fullName,
            avatarUrl,
            status
        });
        await newItem.save();
        return newItem;
    },

    FindByID: async function (id) {
        return await userModel.findOne({ _id: id, isDeleted: false })
            .populate({ path: 'role', select: 'name' });
    },

   
};