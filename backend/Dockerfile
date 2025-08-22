# Use the official Node.js runtime as the base image
FROM node:20-slim

# Set metadata
LABEL maintainer="BriefGen AI Team"
LABEL description="Backend API for BriefGen AI - PDF Analysis Service"
LABEL version="1.0.0"

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package files first for better Docker layer caching
COPY package*.json ./

# Install dependencies
# Using npm ci for faster, reliable, reproducible builds
RUN npm ci --only=production && npm cache clean --force

# Copy the rest of the application code
COPY . .

# Create a non-root user for security
RUN groupadd -r appgroup && useradd -r -g appgroup appuser

# Change ownership of the app directory to the new user
RUN chown -R appuser:appgroup /usr/src/app

# Switch to the non-root user
USER appuser

# Expose the port that the app runs on
EXPOSE 8080

# Add health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/health', (res) => { \
    process.exit(res.statusCode === 200 ? 0 : 1) \
  }).on('error', () => process.exit(1))"

# Define the command to run the application
CMD ["node", "server.js"]
