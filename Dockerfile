
FROM node:22-alpine

WORKDIR /ai-software-engineer-assignment-ts

# Copy package.json only (no lockfile committed per assignment rules)
COPY package.json ./

# Install exact versions specified in package.json
RUN npm install

# Copy source and tests
COPY . .

# Run tests by default
CMD ["npm", "test"]