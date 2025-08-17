const User = require('../models/user');

module.exports.renderRegisterForm = (req, res) => {
    res.render('users/register')
};

module.exports.registerNewUser = async(req, res, next) => {
    try{
        const {email, username, password} = req.body;
        const newUser = new User({email, username});
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, err => {
            if(err){
            return next(err);
            }
            req.flash('success', 'Welcome to Yelp Camp');
            res.redirect('/campgrounds')     
        })
        
    } catch(e){
        req.flash('error', e.message);
        res.redirect('/register');
    }      
};

module.exports.renderLoginForm = (req, res)=> {
    res.render('users/login')
};

module.exports.login = async(req, res)=> {
 req.flash('success', 'Welcome back!');
 const redirectUrl = res.locals.returnTo || '/campgrounds';
 const statusCode = redirectUrl.includes('_method') ? 307 : 302;
 res.redirect(statusCode, redirectUrl)
};

module.exports.logout = (req, res, next) => {
    req.logOut((err) => {
        if(err){return next(err);}
            req.flash('success', 'Goodbye');
            req.session.destroy((err) => {
        if(err){return next(err);};
            res.clearCookie('session');
            res.redirect('/campgrounds')
        })
        
    });
    
};

