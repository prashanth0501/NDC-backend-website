require("dotenv").config();
const express = require('express');
const app = express();
const globalRoutes = require('./src/routes/globalRoutes');
app.use('/api', globalRoutes);

function printRoutes(route, basePath = '') {
  if (route.route) {
    const methods = Object.keys(route.route.methods).join(', ').toUpperCase();
    console.log(`${methods} ${basePath}${route.route.path}`);
  } else if (route.name === 'router' && route.handle.stack) {
    route.handle.stack.forEach(handler => {
      let path = route.regexp.source.replace('^\\/', '/').replace('\\/?(?=\\/|$)', '').replace('^', '').replace('(?=\\/|$)', '');
      if (path === '/\\/?$/') path = '/';
      printRoutes(handler, basePath + path);
    });
  }
}

app._router.stack.forEach(layer => {
  if (layer.name === 'router') {
    printRoutes(layer, '/api'); // Simplification for our app
  }
});
