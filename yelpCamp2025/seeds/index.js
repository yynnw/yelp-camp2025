const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');

async function main() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/yelp-camp2025");
    return "DB connected";
  } catch (err) {
    throw new Error(`connection failed: ${err}`);
  }
}
// mongoose.connect('mongodb://127.0.0.1:27017/yelp-camp2025');

// const db = mongoose.connection;

// db.on("error", console.error.bind(console, "connection error:"));
// db.once("open", () => {
//     console.log("Database connected");
// });

const sample = array => array[Math.floor(Math.random() * array.length)];

const seedDB = async () => {
    await Campground.deleteMany({});
    for (let i = 0; i < 500; i++) {
        const random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;

        const camp = new Campground({
            author: '687c5e33f33fae190a6423fa',
            location: `${cities[random1000].city}, ${cities[random1000].state}`,
            title: `${sample(descriptors)} ${sample(places)}`,
            description: "Lorem ipsum odor amet, consectetuer adipiscing elit." +             
            "Class laoreet magnis habitasse dui tristique fusce. Sagittis placerat montes curabitur; lorem montes turpis purus ridiculus." +
              "Dictumst posuere nulla sapien sed nulla penatibus. Fusce hac libero nibh duis erat velit tristique." +
               "Hac bibendum magnis torquent laoreet ante nascetur. Justo commodo interdum arcu porta aptent fringilla." +
             "Molestie sed sagittis dignissim ultricies pharetra dictum finibus a. Ultricies pellentesque pretium quam per id purus fusce." +
              "Nostra massa accumsan habitant; pharetra fringilla faucibus. Senectus rutrum sociosqu; viverra litora rutrum parturient tempus.",
              price: price,
              geometry: {
                type: 'Point',
                coordinates: [
                            cities[random1000].longitude,
                            cities[random1000].latitude
                            ]
              },
              images:[
                {url:`https://picsum.photos/200?random=${Math.random()}`,
                filename: "picsum"},
                {url:`https://picsum.photos/200?random=${Math.random()}`,
                filename: "picsum1"}
            ]  
        })
        await camp.save();
    }
}

main()
  .then((resolvedMsg) => {
    console.log(resolvedMsg);
    return seedDB();
  })
  .then(() => mongoose.connection.close())
  .then(() => console.log("Finished. \nDB connection closed"))
  .catch((err) => console.log(err));
