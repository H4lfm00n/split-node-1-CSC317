const sqlite3 = require("sqlite3").verbose();

// Create or open the 'animals.db' database.
const db = new sqlite3.Database("animals.db", (err) => {
  if (err) {
    return console.error("Error opening database:", err.message);
  }
  console.log("Connected to the animals database.");
  
  // Use serialize to ensure operations run sequentially
  db.serialize(() => {
    // Create the Animals table
    db.run(`
      CREATE TABLE IF NOT EXISTS Animals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        habitat TEXT NOT NULL,
        life_expectancy INTEGER,
        in_danger INTEGER
      )
    `, (err) => {
      if (err) {
        return console.error("Error creating table:", err.message);
      }
      console.log("Animals table created (if it didn't already exist).");
    });

    // Populate the table with data
    const insertQuery = `
      INSERT INTO Animals (name, habitat, life_expectancy, in_danger)
      VALUES (?, ?, ?, ?)
    `;

    db.run(insertQuery, ["Elephant", "Savannah", 60, 1], function(err) {
      if (err) {
        return console.error("Error inserting Elephant:", err.message);
      }
      console.log(`A row has been inserted with rowid ${this.lastID}`);
    });

    db.run(insertQuery, ["Turtle", "Ocean", 100, 0], function(err) {
      if (err) {
        return console.error("Error inserting Turtle:", err.message);
      }
      console.log(`A row has been inserted with rowid ${this.lastID}`);
    });

    db.run(insertQuery, ["Dog", "Domestic", 13, 0], function(err) {
      if (err) {
        return console.error("Error inserting Dog:", err.message);
      }
      console.log(`A row has been inserted with rowid ${this.lastID}`);
    });

    // 5.1 Selecting Data - View all animals
    db.all("SELECT * FROM Animals", (err, rows) => {
      if (err) {
        return console.error("Error fetching data:", err.message);
      }
      console.log("\n=== All Animals ===");
      console.log(rows);
    });

    // 5.2 Selecting with Conditions - Animals with life expectancy > 50
    db.all("SELECT * FROM Animals WHERE life_expectancy > ?", [50], (err, rows) => {
      if (err) {
        return console.error("Error fetching data:", err.message);
      }
      console.log("\n=== Animals with life expectancy over 50 years ===");
      console.log(rows);
    });

    // 5.3 Updating Data - Mark Dog as in danger
    db.run("UPDATE Animals SET in_danger = ? WHERE name = ?", [1, "Dog"], function(err) {
      if (err) {
        return console.error("Error updating data:", err.message);
      }
      console.log(`\n=== Rows updated: ${this.changes} ===`);
      
      // Show updated data (nested query ensures it runs before DELETE)
      db.all("SELECT * FROM Animals WHERE name = ?", ["Dog"], (err, rows) => {
        if (err) {
          return console.error("Error fetching data:", err.message);
        }
        console.log("Updated Dog record:", rows);
        
        // 5.4 Deleting Data - Remove Dog record (after showing updated record)
        db.run("DELETE FROM Animals WHERE name = ?", ["Dog"], function(err) {
          if (err) {
            return console.error("Error deleting data:", err.message);
          }
          console.log(`\n=== Rows deleted: ${this.changes} ===`);
          
          // Show remaining animals
          db.all("SELECT * FROM Animals", (err, rows) => {
            if (err) {
              return console.error("Error fetching data:", err.message);
            }
            console.log("\n=== Remaining Animals after deletion ===");
            console.log(rows);
            
            // Close the database connection
            db.close((err) => {
              if (err) {
                return console.error("Error closing the database:", err.message);
              }
              console.log("\nDatabase connection closed.");
            });
          });
        });
      });
    });
  });
});

