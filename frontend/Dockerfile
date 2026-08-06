FROM node:20-alpine

WORKDIR /app

# Install dependencies first (leverage Docker caching)
COPY package.json package-lock.json* ./
RUN npm ci

# Copy the rest of the application
COPY . .

# Build the Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Expose port and run production start
EXPOSE 3000
CMD ["npm", "run", "start"]
