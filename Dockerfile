FROM node:22-alpine

RUN addgroup app && adduser app -G app -D
WORKDIR /home/app
USER app

COPY --chown=app:app package*.json ./

# apify 4 needs Node >= 22.15 and impit ships a musl binary selected by npm's platform metadata.
RUN npm --quiet set progress=false \
    && npm ci --omit=dev \
    && node -e "import('impit').then(m => console.log('impit OK:', Object.keys(m)))" \
    && rm -rf ~/.npm

COPY --chown=app:app . ./

ENV APIFY_LOG_LEVEL=INFO

CMD npm start --silent
