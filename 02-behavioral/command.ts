export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

// 🎮 Command Pattern: har kaam ek object (order slip 🧾) → undo / redo / queue

// 1️⃣ Receiver: asli kaam yahi karta hai (chef 👨‍🍳)
class Editor {
  private text: string;

  constructor() {
    this.text = "";
  }

  getText(): string {
    return this.text;
  }

  setText(s: string): void {
    this.text = s; // Homework 1 ke liye
  }

  insert(s: string): void {
    this.text += s;
  }

  deleteLast(n: number): string {
    const removed = this.text.slice(-n); // aakhri n letters
    this.text = this.text.slice(0, -n); // aakhri n hata ke baaki
    return removed; // 👈 kya hataya, wapas do (undo ke kaam aayega)
  }
}

// 2️⃣ Command interface: har kaam yeh do cheezein jaanta hai
interface Command {
  execute(): void;
  undo(): void;
  describe(): string;
}

// 3️⃣ Concrete commands (order slips 🧾)
class TypeCommand implements Command {
  private editor: Editor;
  private words: string;

  constructor(editor: Editor, words: string) {
    this.editor = editor;
    this.words = words;
  }

  execute(): void {
    this.editor.insert(this.words);
  }

  undo(): void {
    this.editor.deleteLast(this.words.length); // jitna likha, utna hatao
  }

  describe(): string {
    return `Type "${this.words}"`;
  }
}

class DeleteCommand implements Command {
  private editor: Editor;
  private count: number;
  private removed: string; // 👈 delete se pehle kya tha, yaad rakho

  constructor(editor: Editor, count: number) {
    this.editor = editor;
    this.count = count;
    this.removed = "";
  }

  execute(): void {
    this.removed = this.editor.deleteLast(this.count);
  }

  undo(): void {
    this.editor.insert(this.removed); // jo hataya tha, wapas lagao
  }

  describe(): string {
    return `Delete ${this.count} chars`;
  }
}

// 4️⃣ Invoker: commands chalata hai + history rakhta hai
class CommandManager {
  private undoStack: Command[];
  private redoStack: Command[];
  private editor: Editor;

  constructor(editor: Editor) {
    this.undoStack = [];
    this.redoStack = [];
    this.editor = editor;
  }

  run(cmd: Command): void {
    cmd.execute();
    this.undoStack.push(cmd);
    this.redoStack = []; // 👈 naya kaam kiya toh purana redo khatam
    this.show(`▶️  ${cmd.describe()}`);
  }

  undo(): void {
    const cmd = this.undoStack.pop(); // sabse upar wala (last kaam)
    if (cmd === undefined) {
      console.log("⚠️  Undo karne ko kuch nahi");
      return;
    }
    cmd.undo();
    this.redoStack.push(cmd); // redo ke liye sambhal ke rakho
    this.show(`↩️  Undo: ${cmd.describe()}`);
  }

  redo(): void {
    const cmd = this.redoStack.pop();
    if (cmd === undefined) {
      console.log("⚠️  Redo karne ko kuch nahi");
      return;
    }
    cmd.execute();
    this.undoStack.push(cmd);
    this.show(`↪️  Redo: ${cmd.describe()}`);
  }

  private show(label: string): void {
    console.log(`${label.padEnd(28)} → ${JSON.stringify(this.editor.getText())}`);
  }
}

// ---------- Use karo ----------
const editor = new Editor();
const app = new CommandManager(editor);

app.run(new TypeCommand(editor, "Hello"));
app.run(new TypeCommand(editor, " World"));
app.run(new DeleteCommand(editor, 3));
app.undo();
app.undo();
app.redo();
app.run(new TypeCommand(editor, "!!!"));
app.redo(); // naya kaam ke baad redo nahi milega
app.undo();
app.undo();
app.undo();
app.undo(); // stack khaali

// ================= Homework 1: UpperCaseCommand =================
console.log("\n===== Homework 1: UpperCase =====\n");

class UpperCaseCommand implements Command {
  private editor: Editor;
  private before: string; // 👈 badalne se pehle ka text

  constructor(editor: Editor) {
    this.editor = editor;
    this.before = "";
  }

  execute(): void {
    this.before = this.editor.getText(); // PEHLE save
    this.editor.setText(this.before.toUpperCase()); // PHIR badlo
  }

  undo(): void {
    this.editor.setText(this.before); // jo tha, hoobahoo wapas
  }

  describe(): string {
    return "UPPERCASE";
  }
}

const editor2 = new Editor();
const app2 = new CommandManager(editor2);

app2.run(new TypeCommand(editor2, "Hello World"));
app2.run(new UpperCaseCommand(editor2));
app2.undo();

// 🤔 toLowerCase() se undo kyun nahi? "Hello" → "HELLO" → lowercase = "hello" ❌
//    Original kaunse letters capital the, yeh info kho gayi. Isliye `before` save kiya.

// ================= Homework 2: MacroCommand 🎬 =================
console.log("\n===== Homework 2: MacroCommand =====\n");

class MacroCommand implements Command {
  private commands: Command[]; // 👈 Command ke andar Commands = Composite 🌳

  constructor(commands: Command[]) {
    this.commands = commands;
  }

  execute(): void {
    for (const cmd of this.commands) {
      cmd.execute(); // order mein: 1, 2, 3
    }
  }

  undo(): void {
    for (let i = this.commands.length - 1; i >= 0; i--) {
      this.commands[i].undo(); // ULTA order: 3, 2, 1 (jo last hua, woh pehle undo)
    }
  }

  describe(): string {
    return `Macro (${this.commands.length} steps)`;
  }
}

const editor3 = new Editor();
const app3 = new CommandManager(editor3);

app3.run(new TypeCommand(editor3, "Meeting kal 5 baje hai."));

const signature = new MacroCommand([
  new TypeCommand(editor3, "\n--\n"),
  new TypeCommand(editor3, "Regards, Rahul"),
]);
app3.run(signature); // dono ek saath
app3.undo(); // ek Ctrl+Z, dono gayab
app3.redo(); // dono wapas

// 🌳 Bonus: Command ke andar Command[] list, aur MacroCommand bhi Command hai
//    → Composite pattern! Macro ke andar macro bhi daal sakte ho.
