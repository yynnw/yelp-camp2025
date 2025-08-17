const {campgroundSchema, reviewSchema} = require('./schemas.js');
const ExpressError = require('./utilities/ExpressError.js')
const Campground = require('./models/campground'); 
const Review = require('./models/review.js');

module.exports.isLoggedIn = (req, res, next) => {
if (!req.isAuthenticated()) {
     req.session.returnTo = req.originalUrl; 
        req.flash('error', 'You must be signed in');
        return res.redirect('/login')
    }
 next();
};


module.exports.storeReturnTo = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }
    next();
};

module.exports.validateCampground = (req, res, next) => {
    const campground = req.body;
     if (req.files && req.files.length > 0) {
    req.body.campground.images = req.files.map(f => ({
      url: f.path,
      filename: f.filename
    }));
  } else {
    req.body.campground.images = []; // Default to empty array if no files
  }
    const {error} = campgroundSchema.validate(campground || {});
    if (error) {
        const msg = error.details.map(el => el.message).join(', ');
        throw new ExpressError(msg, 400);
    } else {
        next();
    }
};

module.exports.isAuthor = async(req, res, next) => {
    const {id} = req.params;
    const campground = await Campground.findById(id);
    if(!campground.author.equals(req.user._id)) {
        req.flash('error', 'You do not have permission to do that');
    return res.redirect(`/campgrounds/${id}`)
    };
    next()
};

module.exports.validateReview = (req, res, next) => {
    const {error} = reviewSchema.validate(req.body || {});
    if (error) {
        const msg = error.details.map(el => el.message).join(', ');
        throw new ExpressError(msg, 400);
    } else {
        next();
    }
};

module.exports.isReviewAuthor = async(req, res, next) => {
    const {id, reviewId} = req.params;
    const review = await Review.findById(reviewId);
    if(!review.author.equals(req.user._id)) {
        req.flash('error', 'You do not have permission to do that');
    return res.redirect(`/campgrounds/${id}`)
    };
    next()
};

module.exports.currentURL = (req, res, next) => {
  res.locals.currentURL = req.originalUrl;
  next();
};



