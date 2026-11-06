
const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '4724',
    database: 'pet_care_db'
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err.message);
        return;
    }
    console.log('MySQL Database Connected Successfully!');
});

// HOME PAGE
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// TEST ROUTE
app.get('/hello', (req, res) => {
    res.send('Server is working!');
});

app.get('/pet-test', (req, res) => {
    res.send('PETS ROUTE IS WORKING!');
});

// ---------------- OWNERS ----------------

// Get all owners
app.get('/api/owners', (req, res) => {
    db.query('SELECT * FROM owners', (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// Add owner
app.post('/api/owners', (req, res) => {
    const { name, email, phone, address } = req.body;

    const sql = `
        INSERT INTO owners (name, email, phone, address)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, phone, address], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json({ message: 'Owner added successfully', owner_id: result.insertId });
    });
});

// Update owner
app.put('/api/owners/:id', (req, res) => {
    const { name, email, phone, address } = req.body;

    const sql = `
        UPDATE owners
        SET name = ?, email = ?, phone = ?, address = ?
        WHERE owner_id = ?
    `;

    db.query(sql, [name, email, phone, address, req.params.id], (err) => {
        if (err) return res.status(500).send(err.message);
        res.json({ message: 'Owner updated successfully' });
    });
});

// Delete owner
app.delete('/api/owners/:id', (req, res) => {
    db.query(
        'DELETE FROM owners WHERE owner_id = ?',
        [req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.json({ message: 'Owner deleted successfully' });
        }
    );
});

// ---------------- PETS ----------------

// Get all pets with owner names
app.get('/api/pets', (req, res) => {
    const sql = `
        SELECT pets.*, owners.name AS owner_name
        FROM pets
        INNER JOIN owners ON pets.owner_id = owners.owner_id
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// Add pet
app.post('/api/pets', (req, res) => {
    const { owner_id, pet_name, species, breed, age } = req.body;

    const sql = `
        INSERT INTO pets (owner_id, pet_name, species, breed, age)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [owner_id, pet_name, species, breed, age], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json({ message: 'Pet added successfully', pet_id: result.insertId });
    });
});

// Update pet
app.put('/api/pets/:id', (req, res) => {
    const { owner_id, pet_name, species, breed, age } = req.body;

    const sql = `
        UPDATE pets
        SET owner_id = ?, pet_name = ?, species = ?, breed = ?, age = ?
        WHERE pet_id = ?
    `;

    db.query(sql, [owner_id, pet_name, species, breed, age, req.params.id], (err) => {
        if (err) return res.status(500).send(err.message);
        res.json({ message: 'Pet updated successfully' });
    });
});

// Delete pet
app.delete('/api/pets/:id', (req, res) => {
    db.query(
        'DELETE FROM pets WHERE pet_id = ?',
        [req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.json({ message: 'Pet deleted successfully' });
        }
    );
});

// ---------------- APPOINTMENTS ----------------

// Get all appointments
app.get('/api/appointments', (req, res) => {
    const sql = `
        SELECT appointments.*, pets.pet_name
        FROM appointments
        INNER JOIN pets ON appointments.pet_id = pets.pet_id
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// Add appointment
app.post('/api/appointments', (req, res) => {
    const { pet_id, doctor_name, appointment_date, reason, status } = req.body;

    const sql = `
        INSERT INTO appointments
        (pet_id, doctor_name, appointment_date, reason, status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [pet_id, doctor_name, appointment_date, reason, status], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json({
            message: 'Appointment added successfully',
            appointment_id: result.insertId
        });
    });
});

// Update appointment
app.put('/api/appointments/:id', (req, res) => {
    const { pet_id, doctor_name, appointment_date, reason, status } = req.body;

    const sql = `
        UPDATE appointments
        SET pet_id = ?, doctor_name = ?, appointment_date = ?,
            reason = ?, status = ?
        WHERE appointment_id = ?
    `;

    db.query(
        sql,
        [pet_id, doctor_name, appointment_date, reason, status, req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.json({ message: 'Appointment updated successfully' });
        }
    );
});

// Delete appointment
app.delete('/api/appointments/:id', (req, res) => {
    db.query(
        'DELETE FROM appointments WHERE appointment_id = ?',
        [req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.json({ message: 'Appointment deleted successfully' });
        }
    );
});

// ---------------- MEDICAL RECORDS ----------------

// Get all medical records
app.get('/api/medical-records', (req, res) => {
    const sql = `
        SELECT medical_records.*, pets.pet_name
        FROM medical_records
        INNER JOIN pets ON medical_records.pet_id = pets.pet_id
    `;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// Add medical record
app.post('/api/medical-records', (req, res) => {
    const { pet_id, visit_date, diagnosis, treatment, notes } = req.body;

    const sql = `
        INSERT INTO medical_records
        (pet_id, visit_date, diagnosis, treatment, notes)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [pet_id, visit_date, diagnosis, treatment, notes], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.json({
            message: 'Medical record added successfully',
            record_id: result.insertId
        });
    });
});

// Update medical record
app.put('/api/medical-records/:id', (req, res) => {
    const { pet_id, visit_date, diagnosis, treatment, notes } = req.body;

    const sql = `
        UPDATE medical_records
        SET pet_id = ?, visit_date = ?, diagnosis = ?,
            treatment = ?, notes = ?
        WHERE record_id = ?
    `;

    db.query(
        sql,
        [pet_id, visit_date, diagnosis, treatment, notes, req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.json({ message: 'Medical record updated successfully' });
        }
    );
});

// Delete medical record
app.delete('/api/medical-records/:id', (req, res) => {
    db.query(
        'DELETE FROM medical_records WHERE record_id = ?',
        [req.params.id],
        (err) => {
            if (err) return res.status(500).send(err.message);
            res.json({ message: 'Medical record deleted successfully' });
        }
    );
});

// ---------------- START SERVER ----------------

// Express 5 route registration check
console.log('REGISTERED ROUTES:');

app.router.stack.forEach((layer) => {
    if (layer.route) {
        console.log(
            Object.keys(layer.route.methods).join(',').toUpperCase(),
            layer.route.path
        );
    }
});

app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});


