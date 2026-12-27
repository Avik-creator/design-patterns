export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 🪶 Flyweight Pattern: 1 lakh ped, par heavy data sirf 3 baar
// Same data (intrinsic) → share karo | Alag data (extrinsic) → har object mein

// 1️⃣ Flyweight: heavy, SHARED data (intrinsic). Ise kabhi change mat karo!
class TreeType {
  private name: string;
  private color: string;
  private texture: string; // socho yeh 5 MB ki image hai

  constructor(name: string, color: string, texture: string) {
    this.name = name;
    this.color = color;
    this.texture = texture;
    console.log(`🏗️  Naya TreeType bana: ${name}`);
  }

  draw(x: number, y: number): string {
    // 👈 alag wala data (x, y) bahar se aata hai
    return `${this.color} ${this.name} at (${x}, ${y})`;
  }
}

// 2️⃣ Factory: pehle bana hai toh wahi do (Map wala cache, Proxy yaad hai?)
class TreeFactory {
  private static types: Map<string, TreeType> = new Map();

  static getType(name: string, color: string, texture: string): TreeType {
    const key = `${name}-${color}-${texture}`;
    let type = TreeFactory.types.get(key);
    if (type === undefined) {
      type = new TreeType(name, color, texture);
      TreeFactory.types.set(key, type);
    }
    return type;
  }

  static count(): number {
    return TreeFactory.types.size;
  }
}

// 3️⃣ Context: halka object, sirf ALAG wala data (extrinsic)
class Tree {
  private x: number;
  private y: number;
  private type: TreeType; // 👈 shared object ka reference, copy nahi

  constructor(x: number, y: number, type: TreeType) {
    this.x = x;
    this.y = y;
    this.type = type;
  }

  draw(): string {
    return this.type.draw(this.x, this.y);
  }
}

// ---------- 1 lakh ped lagao ----------
const forest: Tree[] = [];
const kinds = [
  ["Mango", "🟢", "mango-4k.png"],
  ["Neem", "🟩", "neem-4k.png"],
  ["Gulmohar", "🔴", "gulmohar-4k.png"],
];

for (let i = 0; i < 100000; i++) {
  const [name, color, texture] = kinds[i % 3];
  forest.push(new Tree(i, i * 2, TreeFactory.getType(name, color, texture)));
}

console.log(forest[0].draw());
console.log(forest[4].draw());
console.log(`\n🌳 Trees: ${forest.length}`);
console.log(`🎨 TreeType objects (heavy texture): ${TreeFactory.count()}`); // 3, 1 lakh nahi!
