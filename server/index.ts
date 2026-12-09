import express, { urlencoded } from 'express';
import authRoutes from './routes/auth.route';
import userRoutes from './routes/user.route';
import postRoutes from './routes/post.route';
import searchRoutes from './routes/search.route';
import reportRoutes from './routes/report.route';
import notificationRoutes from './routes/notification.route';
import { ENV_VARS } from './lib/env/envVars.lib';
import cookieParser from 'cookie-parser';
// import cors from 'cors'; // development
import connectToMongoDB from './lib/db/connectToMongoDB.lib';
import protectRoute from './middlewares/protectRoute.middleware';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';

const app = express();
const { MONGO_URI } = ENV_VARS;

const __dirname = path.resolve();

cloudinary.config({
  cloud_name: ENV_VARS.CLOUDINARY_CLOUD_NAME,
  api_secret: ENV_VARS.CLOUDINARY_API_SECRET,
  api_key: ENV_VARS.CLOUDINARY_API_KEY,
});

app.use(urlencoded({ extended: true }));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
// Development
// app.use(
//   cors({
//     origin: 'http://localhost:3000',
//     methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
//     credentials: true,
//   })
// );

app.get('/.well-known/ard.json', (_req, res) => {
  res.json({
    entries: [
      {
        identifier: 'urn:air:noviagram.com:skill:public-discovery',
        displayName: 'Noviagram Public Discovery',
        type: 'application/agent-skills+md',
        url: 'https://noviagram.com/noviagram-agent-skill.md',
        description:
          'Instrukcja odkrywania publicznych treści na platformie Noviagram.',
        representativeQueries: ['Jak odkrywać publiczne treści na Noviagram?'],
      },
    ],
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', protectRoute, userRoutes);
app.use('/api/v1/posts', protectRoute, postRoutes);
app.use('/api/v1/notifications', protectRoute, notificationRoutes);
app.use('/api/v1/reports', protectRoute, reportRoutes);
app.use('/api/v1/search', protectRoute, searchRoutes);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '/client/dist')));
  app.get('/*splat', (_req, res) => {
    res.sendFile(`${__dirname}/client/dist/index.html`);
  });
}

app.listen(ENV_VARS.PORT, () => {
  connectToMongoDB(MONGO_URI);
  console.log(
    `Server running at: ${ENV_VARS.PROTOCOL}://${ENV_VARS.DOMAIN}:${ENV_VARS.PORT}`
  );
});
