import app from './app.js';
import connectDB from './config/database.js';
import config from './config/config.js';

const PORT = process.env.PORT || 3001;

async function start() {
  await connectDB(config.MONGO_URL);

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

start();
