export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

interface Prototype<T> {
  clone(): T;
}

class InvitationCard implements Prototype<InvitationCard> {
  guestName: string;
  theme: { color: string; font: string };
  events: string[];
  venue: { name: string; city: string };

  constructor(
    guestName: string,
    theme: { color: string; font: string },
    events: string[],
    venue: { name: string; city: string },
  ) {
    this.guestName = guestName;
    this.theme = { ...theme };
    this.events = [...events];
    this.venue = { ...venue };
  }

  clone(): InvitationCard {
    return new InvitationCard(
      this.guestName,
      { ...this.theme }, // 👈 object ki nayi copy
      [...this.events], // 👈 array ki nayi copy
      { ...this.venue }, // 👈 venue ki nayi copy
    );
  }

  show(): void {
    console.log(`Guest: ${this.guestName}`);
    console.log(`Theme: ${this.theme.color}, ${this.theme.font}`);
    console.log(`Events: ${this.events.join(", ")}`);
    console.log(`Venue: ${this.venue.name}, ${this.venue.city}`);
    console.log("---");
  }
}

// Template ek baar banao
const template = new InvitationCard(
  "Guest",
  { color: "maroon-gold", font: "Devanagari" },
  ["Haldi", "Mehendi", "Shaadi"],
  { name: "Hotel", city: "New York" },
);

// Ab clone karo aur sirf jo badalna hai wo badlo
const card1 = template.clone();
card1.guestName = "Sharma Uncle";

const card2 = template.clone();
card2.guestName = "Priya";
card2.events.push("Reception"); // Priya ko reception ka bhi invite
card2.venue.city = "Kolkata"; // MUTATE karke test: template pe asar nahi hona chahiye

// template
template.show();
card1.show();
card2.show();
