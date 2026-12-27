'use strict';

const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;
const { app } = createApp();

app.listen(port, () => {
  console.log(`India Small Savings Rates API listening on http://localhost:${port}`);
});
