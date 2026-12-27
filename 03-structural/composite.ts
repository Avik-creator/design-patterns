export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 1️⃣ Component: file aur folder dono yahi bolenge
interface FileSystemItem {
  getName(): string;
  getSize(): number;
  print(indent: string): void;
  countFiles(): number; // 👈 Homework 1: contract mein naya method
}

// 2️⃣ Leaf: akeli file, andar kuch nahi
class FileItem implements FileSystemItem {
  private name: string;
  private size: number;

  constructor(name: string, size: number) {
    this.name = name;
    this.size = size;
  }

  getName(): string {
    return this.name;
  }

  getSize(): number {
    return this.size; // seedha apna size
  }

  print(indent: string): void {
    console.log(`${indent}📄 ${this.name} (${this.size} KB)`);
  }

  countFiles(): number {
    return 1; // base case: main khud ek file hoon
  }
}

// 3️⃣ Composite: folder, andar files BHI aur folders BHI
class Folder implements FileSystemItem {
  private name: string;
  private children: FileSystemItem[]; // 👈 FileItem[] nahi,FileSystemItem[]

  constructor(name: string) {
    this.name = name;
    this.children = [];
  }

  add(item: FileSystemItem): Folder {
    this.children.push(item);
    return this; // method chaining (Builder wala trick yaad hai?)
  }

  getName(): string {
    return this.name;
  }

  getSize(): number {
    let total = 0;
    for (const child of this.children) {
      total += child.getSize(); // 👈 child file ho ya folder, bas "size batao"
    }
    return total;
  }

  print(indent: string): void {
    console.log(`${indent}📁 ${this.name}/ (${this.getSize()} KB)`);
    for (const child of this.children) {
      child.print(indent + "   "); // har level pe thoda aur andar
    }
  }

  countFiles(): number {
    let count = 0;
    for (const child of this.children) {
      count += child.countFiles(); // file → 1, folder → uske andar ka count
    }
    return count;
  }
}

const photos = new Folder("Photos")
  .add(new FileItem("goa.jpg", 2000))
  .add(new FileItem("manali.jpg", 3000));

const code = new Folder("Code")
  .add(new FileItem("app.ts", 12))
  .add(
    new Folder("utils")
      .add(new FileItem("helper.ts", 4))
      .add(new FileItem("math.ts", 6)),
  );

const desktop = new Folder("Desktop")
  .add(new FileItem("resume.pdf", 300))
  .add(photos)
  .add(code);

desktop.print("");

// Client: isko farak nahi padta file hai ya 10 level gehra folder
function showSize(item: FileSystemItem): void {
  console.log(`\n📏 ${item.getName()} ka size: ${item.getSize()} KB`);
}

showSize(new FileItem("notes.txt", 5)); // leaf
showSize(code); // chhota folder
showSize(desktop); // poora tree

// ================= Homework 1: countFiles() =================
console.log(`\n🔢 Desktop mein total files: ${desktop.countFiles()}`); // 6
console.log(`🔢 Code mein total files: ${code.countFiles()}`); // 3

// ================= Homework 2: Amazon Gift Box 🎁 =================
console.log("\n===== Amazon Gift Box =====\n");

// 1️⃣ Component
interface OrderItem {
  getPrice(): number;
}

// 2️⃣ Leaf: ek product
class Product implements OrderItem {
  private name: string;
  private price: number;

  constructor(name: string, price: number) {
    this.name = name;
    this.price = price;
  }

  getPrice(): number {
    return this.price;
  }
}

// 3️⃣ Composite: box, andar products BHI aur boxes BHI
class Box implements OrderItem {
  private children: OrderItem[];
  private packingCharge: number;

  constructor() {
    this.children = [];
    this.packingCharge = 20;
  }

  add(item: OrderItem): Box {
    this.children.push(item);
    return this;
  }

  getPrice(): number {
    let total = this.packingCharge; // 👈 box ka apna ₹20, phir andar ka sab
    for (const child of this.children) {
      total += child.getPrice();
    }
    return total;
  }
}

const order = new Box()
  .add(new Product("Phone", 15000))
  .add(
    new Box()
      .add(new Product("Earphones", 1500))
      .add(new Product("Charger", 800)),
  );

console.log(`🎁 Order total: ₹${order.getPrice()}`);
// Hisaab: Phone 15000 + Earphones 1500 + Charger 800 = 17300
//         + 2 boxes × ₹20 = 40
//         = ₹17340
