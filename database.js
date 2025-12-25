const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'roadeo.db');
const db = new sqlite3.Database(dbPath);

// Promisify db methods
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
};

const dbAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const dbGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

// Sample road data for India (major highways)
const sampleRoads = [
    {
        name: "NH 44 - Delhi to Chennai",
        builder_company: "National Highways Authority of India (NHAI)",
        built_date: "2015-03-15",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [77.2090, 28.6139], // Delhi
                [77.4126, 27.1767], // Agra
                [78.0081, 26.2389], // Gwalior
                [78.4867, 25.4358], // Jhansi
                [79.9864, 23.1815], // Jabalpur
                [79.0882, 21.1458], // Nagpur
                [78.4744, 17.3850], // Hyderabad
                [80.2707, 13.0827]  // Chennai
            ]
        }),
        state: "Multi-State",
        district: "Multiple",
        highway_type: "NH",
        length_km: 2807
    },
    {
        name: "NH 48 - Delhi to Mumbai",
        builder_company: "Larsen & Toubro Ltd",
        built_date: "2012-07-22",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [77.2090, 28.6139], // Delhi
                [76.7794, 28.4595], // Gurugram
                [75.7873, 26.9124], // Jaipur
                [73.8567, 24.5926], // Udaipur
                [72.8311, 21.1702], // Ahmedabad
                [72.8777, 19.0760]  // Mumbai
            ]
        }),
        state: "Multi-State",
        district: "Multiple",
        highway_type: "NH",
        length_km: 1428
    },
    {
        name: "Mumbai-Pune Expressway",
        builder_company: "Maharashtra State Road Development Corporation",
        built_date: "2002-04-15",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [72.8777, 19.0760], // Mumbai
                [73.0169, 19.0330], // Navi Mumbai
                [73.3970, 18.7384], // Lonavala
                [73.8567, 18.5204]  // Pune
            ]
        }),
        state: "Maharashtra",
        district: "Mumbai-Pune",
        highway_type: "Expressway",
        length_km: 94.5
    },
    {
        name: "Yamuna Expressway",
        builder_company: "Jaypee Infratech Limited",
        built_date: "2012-08-09",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [77.3910, 28.5355], // Greater Noida
                [77.6033, 28.2096], // Jewar
                [77.6798, 27.8974], // Mathura
                [77.4126, 27.1767]  // Agra
            ]
        }),
        state: "Uttar Pradesh",
        district: "Gautam Buddha Nagar-Agra",
        highway_type: "Expressway",
        length_km: 165
    },
    {
        name: "Eastern Peripheral Expressway",
        builder_company: "NHAI & Sadbhav Engineering",
        built_date: "2018-05-27",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [77.0266, 28.4595], // Kundli
                [77.2885, 28.6692], // Ghaziabad
                [77.4538, 28.5275], // Greater Noida
                [77.3189, 28.3949], // Palwal
                [76.9366, 28.4089]  // Back to Kundli
            ]
        }),
        state: "Haryana-UP",
        district: "NCR Ring",
        highway_type: "Expressway",
        length_km: 135
    },
    {
        name: "Ahmedabad-Vadodara Expressway",
        builder_company: "Gujarat State Road Development Corporation",
        built_date: "2003-09-01",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [72.5714, 23.0225], // Ahmedabad
                [72.8397, 22.7196], // Anand
                [73.1812, 22.3072]  // Vadodara
            ]
        }),
        state: "Gujarat",
        district: "Ahmedabad-Vadodara",
        highway_type: "Expressway",
        length_km: 93
    },
    {
        name: "NH 66 - Mumbai to Kanyakumari",
        builder_company: "NHAI",
        built_date: "2018-12-01",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [72.8777, 19.0760], // Mumbai
                [73.0297, 18.9388], // Panvel
                [73.7898, 15.4909], // Goa
                [74.8560, 12.8700], // Mangalore
                [75.7804, 11.2588], // Calicut
                [76.2673, 9.9312],  // Kochi
                [76.9366, 8.5241],  // Trivandrum
                [77.5385, 8.0883]   // Kanyakumari
            ]
        }),
        state: "Multi-State (West Coast)",
        district: "Multiple",
        highway_type: "NH",
        length_km: 1622
    },
    {
        name: "Bangalore-Mysore Expressway",
        builder_company: "NHAI & Larsen & Toubro",
        built_date: "2023-03-11",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [77.5946, 12.9716], // Bangalore
                [76.9558, 12.4381], // Mandya
                [76.6394, 12.2958]  // Mysore
            ]
        }),
        state: "Karnataka",
        district: "Bangalore-Mysore",
        highway_type: "Expressway",
        length_km: 118
    },
    {
        name: "NH 2 - Delhi to Kolkata (Grand Trunk Road)",
        builder_company: "Border Roads Organisation",
        built_date: "2010-06-15",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [77.2090, 28.6139], // Delhi
                [80.9462, 26.8467], // Lucknow
                [82.9913, 25.3176], // Varanasi
                [84.9901, 25.5941], // Patna
                [88.3639, 22.5726]  // Kolkata
            ]
        }),
        state: "Multi-State",
        district: "Multiple",
        highway_type: "NH",
        length_km: 1465
    },
    {
        name: "Golden Quadrilateral - Kolkata to Chennai",
        builder_company: "NHAI",
        built_date: "2006-01-07",
        coordinates: JSON.stringify({
            type: "LineString",
            coordinates: [
                [88.3639, 22.5726], // Kolkata
                [85.8245, 20.2961], // Bhubaneswar
                [83.2185, 17.6868], // Visakhapatnam
                [80.2707, 13.0827]  // Chennai
            ]
        }),
        state: "Multi-State (East Coast)",
        district: "Multiple",
        highway_type: "NH",
        length_km: 1684
    }
];

async function initializeDatabase() {
    console.log('📦 Initializing database...');

    // Create users table
    await dbRun(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            phone TEXT UNIQUE,
            password_hash TEXT NOT NULL,
            name TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Create roads table
    await dbRun(`
        CREATE TABLE IF NOT EXISTS roads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            builder_company TEXT,
            built_date DATE,
            coordinates TEXT NOT NULL,
            state TEXT,
            district TEXT,
            highway_type TEXT,
            length_km REAL
        )
    `);

    // Create ratings table
    await dbRun(`
        CREATE TABLE IF NOT EXISTS ratings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            road_id INTEGER NOT NULL,
            rating INTEGER CHECK(rating >= 1 AND rating <= 5),
            comment TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (road_id) REFERENCES roads(id),
            UNIQUE(user_id, road_id)
        )
    `);

    // Check if roads table is empty and seed sample data
    const existingRoads = await dbGet('SELECT COUNT(*) as count FROM roads');
    if (existingRoads.count === 0) {
        console.log('🛣️ Seeding sample road data...');
        for (const road of sampleRoads) {
            await dbRun(`
                INSERT INTO roads (name, builder_company, built_date, coordinates, state, district, highway_type, length_km)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [road.name, road.builder_company, road.built_date, road.coordinates, road.state, road.district, road.highway_type, road.length_km]);
        }
        console.log(`✅ Inserted ${sampleRoads.length} sample roads`);
    }

    console.log('✅ Database initialized successfully');
}

module.exports = { db, dbRun, dbAll, dbGet, initializeDatabase };
