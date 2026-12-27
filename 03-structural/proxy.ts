export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 1️⃣ Subject: common interface
interface VideoService {
  getVideo(id: string): string;
}

// 2️⃣ Real Subject: asli kaam, par slow aur mehenga
class YouTubeService implements VideoService {
  private callCount: number;

  constructor() {
    this.callCount = 0;
  }

  getVideo(id: string): string {
    this.callCount++;
    console.log(
      `  🌐 Server call #${this.callCount}: "${id}" download ho raha hai... (slow 🐢)`,
    );
    return `🎞️ [${id}]`;
  }
}

// 3️⃣ Caching Proxy: pehle cache dekho, nahi mila toh hi asli ke paas jao
class CachedVideoProxy implements VideoService {
  private real: VideoService;
  private cache: Map<string, string>; // id → video

  constructor(real: VideoService) {
    this.real = real;
    this.cache = new Map();
  }

  getVideo(id: string): string {
    const cached = this.cache.get(id);
    if (cached !== undefined) {
      console.log(`  ⚡ Cache se: "${id}"`);
      return cached; // 👈 asli object tak call GAYI HI NAHI
    }
    const video = this.real.getVideo(id);
    this.cache.set(id, video);
    return video;
  }
}

// 3️⃣ Protection Proxy: permission check, phir hi aage jaane do
type User = { name: string; isPremium: boolean };

class PremiumProxy implements VideoService {
  private real: VideoService;
  private user: User;

  constructor(real: VideoService, user: User) {
    this.real = real;
    this.user = user;
  }

  getVideo(id: string): string {
    // Guard clause: permission nahi → aage jaane hi mat do
    if (id.startsWith("premium-") && !this.user.isPremium) {
      throw new Error(`${this.user.name}, "${id}" ke liye Premium chahiye 🔒`);
    }
    return this.real.getVideo(id);
  }
}

// 4️⃣ Client: isko nahi pata proxy hai ya asli
function watch(service: VideoService, id: string): void {
  console.log(`▶️ Play: ${id}`);
  console.log(`  ${service.getVideo(id)}\n`);
}

console.log("===== Caching Proxy =====\n");
const cached = new CachedVideoProxy(new YouTubeService());
watch(cached, "cat-video"); // server
watch(cached, "cat-video"); // cache ⚡
watch(cached, "dog-video"); // server
watch(cached, "cat-video"); // cache ⚡

console.log("===== Protection Proxy =====\n");
const rahul: User = { name: "Rahul", isPremium: false };
const priya: User = { name: "Priya", isPremium: true };

const forRahul = new PremiumProxy(new YouTubeService(), rahul);
watch(forRahul, "free-song");
try {
  watch(forRahul, "premium-movie");
} catch (e) {
  console.log("  ❌", (e as Error).message);
  console.log("");
}

const forPriya = new PremiumProxy(new YouTubeService(), priya);
watch(forPriya, "premium-movie");

// ================= Homework 1: Virtual Proxy (lazy image) 💤 =================
console.log("===== Virtual Proxy (Lazy Image) =====\n");

interface Image {
  display(): void;
}

// Real Subject: constructor mein hi heavy kaam
class HighResImage implements Image {
  private file: string;

  constructor(file: string) {
    this.file = file;
    console.log(`  💾 Disk se "${file}" load ho raha hai... (heavy, 5MB)`);
  }

  display(): void {
    console.log(`  🖼️ Showing ${this.file}`);
  }
}

// Virtual Proxy: jab tak zaroorat nahi, asli object banao hi mat
class LazyImageProxy implements Image {
  private file: string;
  private real: HighResImage | null; // 👈 shuru mein kuch nahi

  constructor(file: string) {
    this.file = file; // sirf naam yaad rakho, load NAHI
    this.real = null;
  }

  display(): void {
    if (this.real === null) {
      this.real = new HighResImage(this.file); // pehli baar: ab load karo
    }
    this.real.display(); // baad mein: wahi reuse
  }
}

const gallery: Image[] = [
  new LazyImageProxy("a.jpg"),
  new LazyImageProxy("b.jpg"),
  new LazyImageProxy("c.jpg"),
];
console.log("Gallery ready (kuch load nahi hua abhi)");
gallery[0].display(); // ab load + show
gallery[0].display(); // sirf show, dobara load nahi
console.log("(b.jpg aur c.jpg kabhi dekhe nahi, toh kabhi load bhi nahi hue 🎯)\n");

// ================= Homework 2: Proxy stack karo 🧅 =================
console.log("===== Proxy Stack: Premium → Cache → YouTube =====\n");

const priyaService = new PremiumProxy(
  new CachedVideoProxy(new YouTubeService()),
  priya,
);
watch(priyaService, "premium-movie"); // server call #1
watch(priyaService, "premium-movie"); // cache ⚡, server call nahi

const rahulService = new PremiumProxy(
  new CachedVideoProxy(new YouTubeService()),
  rahul,
);
try {
  watch(rahulService, "premium-movie");
} catch (e) {
  console.log("  ❌", (e as Error).message);
  console.log("");
}

// 🤔 Jawab:
// Priya: 2 baar dekha, server call sirf 1 baar. Doosri baar CachedVideoProxy ne roka.
// Rahul: call CACHE TAK BHI NAHI PAHUNCHI. PremiumProxy sabse bahar hai, toh
//        uske guard clause ne pehle hi throw kar diya. Na cache, na server.
// Order matter karta hai: guard (Premium) hamesha BAHAR rakho.
// Ulta lagaya (Cache bahar, Premium andar) aur cache sab users mein shared hai, toh:
//   Priya ne dekha → cache mein aa gaya → Rahul ne maanga → cache ne seedha de diya,
//   Premium check tak call pahunchi hi nahi 🚨 (free user ko premium movie mil gayi!)
