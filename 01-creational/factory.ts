export {}; // 👈 is file ko alag "module" banata hai, taaki doosri files ke naam se clash na ho

interface Notification {
  send(to: string, message: string): void;
}

class EmailNotification implements Notification {
  send(to: string, message: string): void {
    console.log(`📧 Email to ${to}: ${message}`);
  }
}

class SMSNotification implements Notification {
  send(to: string, message: string): void {
    console.log(`Sending SMS to ${to}: ${message}`);
  }
}

class WhatsAppNotification implements Notification {
  send(to: string, message: string): void {
    console.log(`Sending WhatsApp to ${to}: ${message}`);
  }
}

type Channel = "email" | "sms" | "whatsapp";

class NotificationFactory {
  static create(channel: Channel): Notification {
    switch (channel) {
      case "email":
        return new EmailNotification();
      case "sms":
        return new SMSNotification();
      case "whatsapp":
        return new WhatsAppNotification();
      default:
        throw new Error(`Unknown channel: ${channel}`);
    }
  }
}

function orderPlaced(channel: Channel): void {
  const notification = NotificationFactory.create(channel);
  notification.send("avik", "order placed");
}

orderPlaced("email");
orderPlaced("sms");
orderPlaced("whatsapp");

// ---------- (b) Factory METHOD (GoF wala official version) ----------
//
// Parent class kehti hai: "Object kaun sa banega, wo meri subclass decide karegi."
//

abstract class Notifier {
  protected abstract createNotification(): Notification;

  notify(to: string, message: string): void {
    const notification = this.createNotification();
    notification.send(to, message);
  }
}

class EmailNotifier extends Notifier {
  protected createNotification(): Notification {
    return new EmailNotification();
  }
}

class WhatsAppNotifier extends Notifier {
  protected createNotification(): Notification {
    return new WhatsAppNotification();
  }
}

const list: Notifier[] = [new EmailNotifier(), new WhatsAppNotifier()];
for (const n of list) n.notify("amit", "OTP hai 4821");
