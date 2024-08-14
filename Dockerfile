FROM node:14

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

RUN npm uninstall bcrypt
RUN npm install bcrypt

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]