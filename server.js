const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const db = new sqlite3.Database('./countries.db');

app.use(express.static('public'));

db.serialize(async () => {
    db.run("CREATE TABLE IF NOT EXISTS countries (id INTEGER PRIMARY KEY, name TEXT, flag_url TEXT)");

    db.get("SELECT COUNT(*) as count FROM countries", async (err, row) => {
        if (row && row.count === 0) {
            console.log("Banco vazio! Buscando dados da API externa...");
            try {
                
                const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags');
                const data = await response.json();

                if (Array.isArray(data)) {
                    const stmt = db.prepare("INSERT INTO countries (name, flag_url) VALUES (?, ?)");
                    data.forEach(c => {
                        const name = c.name?.common || "Unknown";
                        const flag = c.flags?.svg || c.flags?.png || "";
                        stmt.run(name, flag);
                    });
                    stmt.finalize();
                    console.log(`Sucesso! ${data.length} países importados.`);
                } else {
                    console.error("A API retornou um formato inesperado:", data);
                }
            } catch (error) {
                console.error("Erro no processo de importação:", error);
            }
        }
    });
});

app.get('/api/paises', (req, res) => {
    db.all("SELECT * FROM countries ORDER BY name ASC", [], (err, rows) => {
        if (err) return res.status(500).send(err.message);
        res.json(rows);
    });
});

app.listen(3000, () => console.log('Servidor ON: http://localhost:3000'));