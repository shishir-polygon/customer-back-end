FROM node:12

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

RUN if [ -d "dist" ] ; then echo "Dist is exist." ; else npm run build ; fi

CMD ["node", "dist/main"]