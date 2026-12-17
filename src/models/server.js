import 'dotenv/config';
import app from './app.js';
import { sequelize } from './models/index.js';

const port = process.env.PORT || 3000;

try {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(port, () => {
    console.log(`Server được chạy ở http://localhost:${port}`);
  });
  
} catch (err) {
  console.error('Không thể kết nối đến server', err);
  process.exit(1);
}