
const variablesConfig = require('./variablesConfig.js')
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const ejsMate = require('ejs-mate');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const ExpressError = require('./utilities/ExpressError')
const sanitizeV5 = require('./utilities/mongoSanitizeV5.js');
const methodOverride = require('method-override');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');
const {currentURL} = require('./middleware.js')
const helmet = require('helmet');

const userRoutes = require('./routes/users.js');
const campgroundsRoutes = require('./routes/campgrounds.js');
const reviewsRoutes = require('./routes/reviews.js')



mongoose.connect(variablesConfig.dbUrl)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(`ERROR: ${err}`))


const app = express();
app.set('query parser', 'extended');

app.engine('ejs', ejsMate); 
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(sanitizeV5({ replaceWith: '_' }));

app.set('trust proxy', 1);
const sessionConfig = {
  name: 'session', // cookie name
  secret: variablesConfig.sessionSecret, // should be long and secure
  resave: false, // don’t save session if unmodified
  saveUninitialized: false, // don’t create empty sessions
  store: MongoStore.create({
    mongoUrl: variablesConfig.dbUrl,
    crypto: { secret: variablesConfig.sessionSecret },
    touchAfter: 24 * 3600 // seconds; reduces writes to DB
  }),
  cookie: {
    httpOnly: true, // not accessible via client-side JS
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days in milliseconds
  },
};

app.use(session(sessionConfig));
app.use(flash());

// app.use(session({
//   secret: variablesConfig.sessionSecret,
//   saveUninitialized: false, // don't create session until something stored
//   resave: false, //don't save session if unmodified
//   store: MongoStore.create({
//     mongoUrl: variablesConfig.dbUrl,
//     touchAfter: 24 * 3600 // time period in seconds
//   })
// }));

const scriptSrcUrls = [
    "https://stackpath.bootstrapcdn.com/",
    "https://api.tiles.mapbox.com/",
    "https://api.mapbox.com/",
    "https://kit.fontawesome.com/",
    "https://cdnjs.cloudflare.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com",
    "https://api.maptiler.com/",
];
const styleSrcUrls = [
    "https://kit-free.fontawesome.com/",
    "https://stackpath.bootstrapcdn.com/",
    "https://api.mapbox.com/",
    "https://api.tiles.mapbox.com/",
    "https://fonts.googleapis.com/",
    "https://use.fontawesome.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com",
];
const connectSrcUrls = [
    "https://api.mapbox.com/",
    "https://a.tiles.mapbox.com/",
    "https://b.tiles.mapbox.com/",
    "https://events.mapbox.com/",
    "https://api.maptiler.com/",
];
const fontSrcUrls = [];
app.use(
    helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: [],
            connectSrc: ["'self'", ...connectSrcUrls],
            scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            workerSrc: ["'self'", "blob:"],
            objectSrc: [],
            imgSrc: [
                "'self'",
                "blob:",
                "data:",
                `https://res.cloudinary.com/${variablesConfig.cloudinaryCloudName}/`, //SHOULD MATCH YOUR CLOUDINARY ACCOUNT! 
                "https://images.unsplash.com/",
                "https://picsum.photos/",
                "https://fastly.picsum.photos/",
                "https://api.maptiler.com/",
            ],
            fontSrc: ["'self'", ...fontSrcUrls],
        },
    })
);


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser())

app.use(currentURL)
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
})

app.use('/', userRoutes)
app.use('/campgrounds', campgroundsRoutes);
app.use('/campgrounds/:id/reviews', reviewsRoutes);

app.get('/fakeuser', async(req, res)=> {
    console.log(req.query)
    const user = new User({email:'abc@gmail.com', username:'ABC123' });
    const newUser = await User.register(user, 'cool');
    res.send(newUser)

})

app.get('/', (req, res) => {
    res.render('home')
});

app.all(/(.*)/, (req, res, next) => {
    next(new ExpressError('Page not found', 404));
});

app.use((err, req, res, next) => {
    const {statusCode = 500 } = err;
    if(!err.message) err.message = 'Something went wrong';
    res.status(statusCode).render('error', {err});
})

const port = process.env.PORT || 3000; 
app.listen(port, () => {
  console.log(`Serving on port ${port}`);
});