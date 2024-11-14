export default () => ({
   port: parseInt(process.env.PORT, 10) || 3000,
   databaseurl: process.env.DATABASE_URL,
   jwt: {
      secret: process.env.JWT_SECRET || 'your_default_secret',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
   },
   cors: {
      origin: process.env.CORS_ORIGIN || '*',
   },
});