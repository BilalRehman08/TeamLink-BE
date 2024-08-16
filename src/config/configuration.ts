export default () => ({
   port: parseInt(process.env.PORT, 10) || 3000,
   database: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      username: process.env.DB_USERNAME || 'your_local_username',
      password: process.env.DB_PASSWORD || 'your_local_password',
      name: process.env.DB_NAME || 'your_local_db_name',
   },
   jwt: {
      secret: process.env.JWT_SECRET || 'your_default_secret',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
   },
   cors: {
      origin: process.env.CORS_ORIGIN || '*',
   },
});