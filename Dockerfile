# Description: Dockerfile for the Next.js application
FROM node:20.0.0-alpine AS build

# Set the working directory
WORKDIR /genuin-webapp-qa

# Copy package.json and package-lock.json first to leverage Docker cache
COPY package.json package-lock.json ./

RUN npm ci --frozen-lockfile --legacy-peer-deps


FROM node:20.0.0-alpine AS builder

WORKDIR /genuin-webapp-qa

COPY --from=build /genuin-webapp-qa/node_modules ./node_modules

# Copy the entire project
COPY . .

# Build the Next.js application
RUN npm run build

# -------------------------------
# Production image
FROM node:20.0.0-alpine AS production
WORKDIR /genuin-webapp-qa
# -------------------------------
COPY --from=builder /genuin-webapp-qa/.next/standalone ./
COPY --from=builder /genuin-webapp-qa/.next/static ./.next/static
COPY --from=builder /genuin-webapp-qa/public ./public   

ENV NODE_ENV=production
ENV PORT=4001

CMD [ "node", "server.js" ]
