export interface Config {
   port: number;
   databaseurl: string;
   jwt: {
      secret: string;
      expiresIn: string;
   };
   cors: {
      origin: string;
   };
}