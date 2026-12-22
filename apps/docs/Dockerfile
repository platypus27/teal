# syntax=docker/dockerfile:1

FROM node:24-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/teal/package.json ./packages/teal/package.json
COPY apps/docs/package.json ./apps/docs/package.json
RUN npm ci

COPY packages/teal ./packages/teal
COPY apps/docs ./apps/docs

# Build the site under its version prefix so per-version paths resolve.
RUN npm run build --workspace @kryv/teal \
    && DOCS_VERSION="$(node -p "require('./packages/teal/package.json').version")" \
    && DOCS_BASE_PATH="/$DOCS_VERSION/" npm run build --workspace @kryv/teal-docs \
    && mkdir -p /opt/docs-dist/"$DOCS_VERSION" \
    && mv apps/docs/dist/* /opt/docs-dist/"$DOCS_VERSION"/ \
    && printf '%s' "$DOCS_VERSION" > /opt/docs-dist/version.txt

FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce AS serve
# Keep BusyBox and its companion packages at or above the reviewed Alpine
# revision. The live package index replaces superseded revisions.
RUN apk add --no-cache --upgrade \
    'busybox>=1.37.0-r35' 'busybox-binsh>=1.37.0-r35' 'ssl_client>=1.37.0-r35'
COPY --from=build /opt/docs-dist /opt/docs-dist
COPY apps/docs/nginx.conf /etc/nginx/conf.d/default.conf
COPY apps/docs/docker-entrypoint.sh /docker-entrypoint.d/40-sync-versions.sh
RUN chmod +x /docker-entrypoint.d/40-sync-versions.sh
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
