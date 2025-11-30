# Blockchain API - NestJS Implementation

A simple blockchain implementation built with **NestJS**, **TypeScript**, and **Express**. This blockchain uses an array to store blocks and implements a simple Proof of Work mechanism to secure the network.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run start:dev

# Build for production
npm run build
npm run start:prod
```

Visit:

- Application: <http://localhost:3000>
- API Documentation: <http://localhost:3000/api>

## 📚 API Endpoints

- `GET /chain` - Get the entire blockchain
- `POST /chain/mine` - Mine a new block
- `GET /chain/transactions` - Get pending transactions
- `POST /chain/transactions/new` - Create a new transaction
- `POST /chain/nodes/add` - Add new nodes to network
- `GET /chain/nodes/conflicts/resolve` - Resolve conflicts

## 🧪 Testing

```bash
npm run test              # Run tests
npm run test:cov          # With coverage
npm run test:watch        # Watch mode
```

## 📖 Full Documentation

See the complete README with examples, architecture details, and more!
