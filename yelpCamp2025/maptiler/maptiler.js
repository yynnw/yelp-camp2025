
//Force import for script that doesn't support commonJS

async function initMap() {
    return maptilerClient = await import('@maptiler/sdk');
};

module.exports = initMap()



// maptiler/maptiler.js (Async ESM loader for CommonJS)
// let maptilerClient;

// async function loadMaptiler() {
//   if (!maptilerClient) {
//     const maptiler = await import('@maptiler/sdk');
//     maptilerClient = maptiler.maptilerClient;
//     maptilerClient.config({
//       apiKey: process.env.MAP_TOKEN, // Ensure this is set in .env
//     });
//   }
//   return maptilerClient;
// }

// module.exports = loadMaptiler();
