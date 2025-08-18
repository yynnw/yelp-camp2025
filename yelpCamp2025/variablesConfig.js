
if (process.env.NODE_ENV !== 'production') {
  require('dotenv-safe').config({
    example: '.env.example'
  });
}

module.exports = {
  sessionSecret: process.env.SESSION_SECRET,
  dbUrl: process.env.REMOTE_DATABASE_URL, //REMOTE FOR PRODUCTION, LOCAL FOR TESTING
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryKey: process.env.CLOUDINARY_KEY,
  cloudinarySecret: process.env.CLOUDINARY_SECRET,
  mapToken: process.env.MAP_TOKEN
};
