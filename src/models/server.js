import 'dotenv/config';
import app from './app.js';
import { sequelize } from './models/index.js';

const port = process.env.PORT || 3000;

try {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(port, () => {
    console.log(`The server is running on http://localhost:${port}`);
  });
  
} catch (err) {
  console.error('Unable to connect to the server', err);
  process.exit(1);
}