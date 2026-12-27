export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

class Database {
  private static instance: Database | null = null;

  connectionID: number;

  private constructor() {
    this.connectionID = Math.floor(Math.random() * 10000);
    console.log(`Connection Created, id=${this.connectionID}`);
  }

  static getInstance(): Database {
    if (Database.instance === null) {
      // Pehli baar call hone par hi banega ("lazy initialization")
      Database.instance = new Database();
    }
    return Database.instance;
  }

  query(sql: string): void {
    console.log(`[DB #${this.connectionID}] ${sql}`);
  }
}

const db1 = Database.getInstance();
const db2 = Database.getInstance();

db1.query("Select * from users");
db2.query("Select * from orders");

console.log("Same Object?", db1 === db2);
