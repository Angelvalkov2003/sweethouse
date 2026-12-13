import "server-only";
import { render } from "@react-email/components";
import { Resend } from "resend";
import { CustomerConfirmationEmail, ShopNotificationEmail, type EmailOrder } from "@/emails/OrderEmails";
import { ordersEmail, resendApiKey, resendFrom } from "./server-env";

let client: Resend | null = null;
function resend(): Resend | null {
  if (!resendApiKey) return null;
  client ??= new Resend(resendApiKey);
  return client;
}

/** Sends the new-order notification to ORDERS_EMAIL / CONTACT_EMAIL. Returns true on success. */
export async function sendShopNotification(order: EmailOrder, subject: string): Promise<boolean> {
  const r = resend();
  if (!r || !ordersEmail) {
    console.error("[email] Resend or ORDERS_EMAIL/CONTACT_EMAIL not configured – notification not sent");
    return false;
  }
  try {
    const element = ShopNotificationEmail({ order });
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
    const { error } = await r.emails.send({
      from: resendFrom,
      to: ordersEmail,
      subject,
      html,
      text,
      ...(order.email ? { replyTo: order.email } : {}),
    });
    if (error) {
      console.error("[email] shop notification failed", error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[email] shop notification threw", e);
    return false;
  }
}

/** Confirmation to the customer. Never throws – a failure must not fail the order. */
export async function sendCustomerConfirmation(order: EmailOrder, shopPhone: string, shopEmail: string) {
  const r = resend();
  if (!r || !order.email) return;
  try {
    const element = CustomerConfirmationEmail({ order, shopPhone });
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
    const { error } = await r.emails.send({
      from: resendFrom,
      to: order.email,
      subject: `Получихме заявката ти ${order.number} · Sweet House`,
      html,
      text,
      replyTo: shopEmail,
    });
    if (error) console.error("[email] customer confirmation failed", error);
  } catch (e) {
    console.error("[email] customer confirmation threw", e);
  }
}
