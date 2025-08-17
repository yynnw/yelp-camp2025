const cloudinary = require('cloudinary').v2;
const {CloudinaryStorage} = require('multer-storage-cloudinary');
const variablesConfig = require('../variablesConfig.js')


cloudinary.config({
    cloud_name: variablesConfig.cloudinaryCloudName,
    api_key: variablesConfig.cloudinaryKey,
    api_secret: variablesConfig.cloudinarySecret
});

const storage = new CloudinaryStorage({
    cloudinary,
    params:{
        folder: 'YelpCamp2025',
        allowedFormats: ['jpeg', 'jpg', 'png']
    }   
});

module.exports = {
    cloudinary,
    storage
}