export default () => ({
   port: parseInt(process.env.PORT, 10) || 3000,
   database: {
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT, 10),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
   },
   jwt: {
      secret: process.env.JWT_SECRET || 'your_default_secret',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
   },
   cors: {
      origin: process.env.CORS_ORIGIN || '*',
   },
});