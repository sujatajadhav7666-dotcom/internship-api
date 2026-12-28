# Internship Records REST API

A Node.js + Express REST API with SQLite persistence, input validation, and pagination.

## Setup & Run
1. Install dependencies:
   `npm install`
2. Seed sample data:
   `npm run seed`
3. Start the server:
   `npm start`

## API Endpoints

### List Internships (Paginated)
`GET /api/internships?page=1&limit=3`

### Get Single Internship
`GET /api/internships/1`

### Create Internship
`POST /api/internships`
```json
{
  "company": "Atlassian",
  "role": "Backend Intern",
  "location": "Remote",
  "stipend": 70000,
  "status": "open"
}
```

### Update Internship
`PUT /api/internships/1`
```json
{
  "company": "Atlassian",
  "role": "Backend Intern",
  "location": "Bengaluru",
  "stipend": 75000,
  "status": "applied"
}
```

### Delete Internship
`DELETE /api/internships/1`

https://sujatajadhav7666-dotcom.github.io/internship-api/
