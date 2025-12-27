# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./

# Install ALL dependencies (including dev for ts-node)
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma client
RUN yarn prisma generate

# Build the application
RUN yarn build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package.json yarn.lock ./

# Install ALL dependencies (need ts-node for seeding)
RUN yarn install --frozen-lockfile

# Copy Prisma schema for migrations
COPY prisma ./prisma

# Copy source code (needed for ts-node seeder)
COPY src ./src
COPY tsconfig.json ./

# Generate Prisma client
RUN yarn prisma generate

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "dist/main.js"]
