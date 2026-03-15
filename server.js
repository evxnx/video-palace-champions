const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname), {
  maxAge: '1d'
}));

app.listen(PORT, () => {
  console.log('Video Palace Champions running on port ' + PORT);
});
