# Personal Expense Tracker Backend

REST API built with Node.js, Express.js, MongoDB Atlas (Mongoose), bcryptjs and JWT.
Course: Backend Development Fundamentals (BDF) | Architecture: MVC

## Features
- User registration and login with password hashing (bcryptjs)
- JWT authentication and protected routes
- Expense CRUD with per-user ownership (403 for other users' data)
- Filter by category, case-insensitive title search, sorting
- Centralized error handling and error logging

## Tech Stack
Node.js, Express.js, MongoDB Atlas, Mongoose, bcryptjs, jsonwebtoken, dotenv, cors

## Setup
1. Clone the repo: `git clone https://github.com/buridipardhu7-hash/Expense-tracker-backend` and `cd expense-tracker-backend`
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in the values:
   ```
   PORT=5000
   MONGO_URI=<your MongoDB Atlas connection string>
   JWT_SECRET=<any long random string>
   ```
4. Start the server: `npm run dev` (or `npm start`)
5. Success looks like:
   ```
   Server running on port 5000
   MongoDB Connected: ...
   ```

## Folder Structure
```
config/       -> database connection ( B Pardhu 252U1R8012 )
models/       -> User and Expense schemas ( B Pardhu 252U1R8012 )
controllers/  -> authController (B Yashwanth 252U1R8011), expenseController (D Gowtham Yadav 252U1R8017)
routes/       -> authRoutes (B Yashwanth 252U1R8011), expenseRoutes (D Gowtham Yadav 252U1R8017)
middleware/   -> authMiddleware, errorMiddleware (C Radhika 252U1R8013)
postman/      -> Postman collection (Amitha Gajjela 252U1R8022)
server.js     -> app entry point ( B Pardhu 252U1R8012 )
```

## API Endpoints

### Auth (public)
| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | /api/auth/register | name, email, password | 201 | 400 (missing/invalid/duplicate) |
| POST | /api/auth/login | email, password | 200 + token | 400, 401 |

### Expenses (header required: `Authorization: Bearer <token>`)
| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| POST | /api/expenses | Create expense | 201 | 400, 401 |
| GET | /api/expenses | List own expenses | 200 | 400, 401 |
| PUT | /api/expenses/:id | Update own expense | 200 | 400, 401, 403, 404 |
| DELETE | /api/expenses/:id | Delete own expense | 200 | 400, 401, 403, 404 |

Expense fields: `title` (string), `amount` (number > 0), `category` (Food, Travel, Bills, Shopping, Other), `date` (optional, defaults to now).

### Query parameters for GET /api/expenses
| Param | Example | Meaning |
|---|---|---|
| category | `?category=Food` | Exact category filter |
| search | `?search=pizza` | Case-insensitive match on title |
| sortBy | `?sortBy=amount` | `amount` or `date` (default `date`) |
| order | `?order=asc` | `asc` or `desc` (default `desc`) |

Combined example: `GET /api/expenses?category=Food&search=pizza&sortBy=amount&order=desc`

### Sample requests and responses

Register:
```json
POST /api/auth/register
{ "name": "Gowtham", "email": "gowtham@test.com", "password": "123456" }
```
```json
201 { "success": true, "message": "User registered successfully",
      "user": { "id": "...", "name": "Gowtham", "email": "gowtham@test.com" } }
```

Create expense:
```json
POST /api/expenses   (Authorization: Bearer <token>)
{ "title": "Pizza Dinner", "amount": 450, "category": "Food", "date": "2026-12-10" }
```

Error format (all errors):
```json
{ "success": false, "message": "Expense not found" }
```

## HTTP Status Codes Used
| Code | Meaning | When |
|---|---|---|
| 200 | OK | Successful read, update, delete, login |
| 201 | Created | Successful register, create expense |
| 400 | Bad Request | Validation failure, duplicate email, invalid id |
| 401 | Unauthorized | Wrong credentials, missing/invalid/expired token |
| 403 | Forbidden | Accessing another user's expense |
| 404 | Not Found | Expense or route does not exist |
| 500 | Server Error | Unexpected error |

## Testing with Postman
1. Start the server (`npm run dev`).
2. In Postman: Import `postman/Expense_Tracker.postman_collection.json`.
3. Right click the collection, choose Run collection, then Run.
4. All requests should pass (green). Emails are generated automatically, so the collection can be re-run anytime.

Optional command line run:
```
npx newman run postman/Expense_Tracker.postman_collection.json
```

## Security
- Passwords are hashed with bcryptjs (salt rounds = 10), never stored in plain text
- JWT expires in 1 day
- Secrets are stored in `.env` (excluded by `.gitignore`)
- Every expense is linked to `userId` taken from the verified token, never from the request body

## Team
| Member | Responsibility |
|---|---|
|  B Pardhu 252U1R8012  | Setup, DB config, schemas, server.js |
| B Yashwanth 252U1R8011 | Authentication controller and routes |
| C Radhika 252U1R8013 | JWT middleware and error middleware |
| D Gowtham Yadav 252U1R8017 | Expense CRUD, query engine, ownership |
| Amitha Gajjela 252U1R8022 | Postman collection and documentation |
