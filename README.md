# Roadeo - India Roads Map 🛣️

An interactive web application that displays roads across India with builder details, construction dates, user ratings, and location search functionality.

![Roadeo Map](https://img.shields.io/badge/Made%20with-Node.js-green) ![License](https://img.shields.io/badge/license-ISC-blue)

## Features

- 🗺️ **Interactive Map** - Leaflet.js powered map with India's major highways and expressways
- 🏗️ **Road Details** - View builder company, construction date, and road length
- ⭐ **User Ratings** - Login to rate roads and share your experience
- 🔍 **Location Search** - Search for roads, cities, or states
- 🔐 **Authentication** - Register/login with email or phone number

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript, Leaflet.js
- **Backend**: Node.js, Express.js
- **Database**: SQLite
- **Authentication**: JWT (JSON Web Tokens)

## Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# Open in browser
http://localhost:3000
```

## Sample Data

The app comes preloaded with 10 major Indian highways:
- NH 44 (Delhi to Chennai)
- NH 48 (Delhi to Mumbai)
- Mumbai-Pune Expressway
- Yamuna Expressway
- And more...

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/roads` | Get all roads |
| GET | `/api/roads/:id` | Get road details |
| GET | `/api/roads/search?q=` | Search roads |
| POST | `/api/ratings` | Submit rating (auth required) |

## Future Enhancements

- Connect to real road data APIs (NHAI, OpenStreetMap)
- Add admin interface for road management
- Mobile app version
- Traffic data integration

## License

ISC
