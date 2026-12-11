import { Body, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Text } from "@react-email/components";

export interface EmailOrder {
  number: string;
  typeLabel: string;
  name: string;
  phone: string;
  email: string | null;
  when: string | null;
  items: { name: string; quantity: number; unit: string; price: string | null }[];
  total: string | null;
  details: { label: string; value: string }[];
  images: string[];
  note: string | null;
  saved: boolean;
}

const c = {
  petal: "#F4E2E9",
  blush: "#EEAAC3",
  rose: "#D86587",
  wine: "#76172D",
  plum: "#4A202A",
  white: "#FFFFFF",
};

const font = "'Onest', 'Segoe UI', Arial, sans-serif";
const display = "Georgia, 'Times New Roman', serif";

const body = { backgroundColor: c.petal, fontFamily: font, color: c.plum, margin: 0, padding: "24px 0" };
const card = {
  backgroundColor: c.white,
  border: `1px solid ${c.rose}`,
  padding: "32px",
  maxWidth: "560px",
  margin: "0 auto",
};
const h1 = { fontFamily: display, color: c.wine, fontSize: "26px", lineHeight: "1.2", fontWeight: 400, margin: "0 0 8px" };
const p = { fontSize: "16px", lineHeight: "1.6", margin: "0 0 12px", color: c.plum };
const label = { fontSize: "13px", color: c.plum, opacity: 0.8, margin: "0" };
const value = { fontSize: "16px", lineHeight: "1.5", margin: "0 0 12px", color: c.plum };

function Row({ l, v }: { l: string; v: string }) {
  return (
    <>
      <Text style={label}>{l}</Text>
      <Text style={value}>{v}</Text>
    </>
  );
}

function Summary({ order }: { order: EmailOrder }) {
  return (
    <>
      {order.when && <Row l="Вземане / дата" v={order.when} />}
      {order.items.length > 0 && (
        <Section style={{ margin: "8px 0 12px" }}>
          <Text style={label}>Продукти</Text>
          {order.items.map((i, idx) => (
            <Text key={idx} style={{ ...value, margin: "0 0 4px" }}>
              {i.quantity} × {i.name}
              {i.price ? ` – ${i.price}` : " – цена при запитване"}
            </Text>
          ))}
          {order.total && (
            <Text style={{ ...value, fontWeight: 600, marginTop: "8px" }}>Ориентировъчно: {order.total}</Text>
          )}
        </Section>
      )}
      {order.details.map((d) => (
        <Row key={d.label} l={d.label} v={d.value} />
      ))}
      {order.note && <Row l="Бележка" v={order.note} />}
      {order.images.length > 0 && (
        <Section>
          <Text style={label}>Снимки-вдъхновение</Text>
          {order.images.map((src, i) => (
            <Link key={src} href={src} style={{ display: "inline-block", marginRight: "8px" }}>
              <Img src={src} alt={`Снимка ${i + 1}`} width="120" style={{ borderRadius: "60px 60px 0 0", border: `1px solid ${c.rose}` }} />
            </Link>
          ))}
        </Section>
      )}
    </>
  );
}

/** To the shop: a new request arrived. */
export function ShopNotificationEmail({ order }: { order: EmailOrder }) {
  return (
    <Html lang="bg">
      <Head />
      <Preview>{`${order.number} · ${order.typeLabel} · ${order.name}`}</Preview>
      <Body style={body}>
        <Container style={card}>
          <Text style={{ ...label, color: c.wine, opacity: 1, fontWeight: 600 }}>Нова заявка от сайта</Text>
          <Heading as="h1" style={h1}>
            {order.number} · {order.typeLabel}
          </Heading>
          {!order.saved && (
            <Text style={{ ...p, backgroundColor: c.petal, padding: "8px 12px", borderLeft: `4px solid ${c.wine}` }}>
              Базата не е настроена или записът не успя – заявката я има само в този имейл.
            </Text>
          )}
          <Hr style={{ borderColor: c.rose, margin: "16px 0" }} />
          <Row l="Име" v={order.name} />
          <Text style={label}>Телефон</Text>
          <Text style={value}>
            <Link href={`tel:${order.phone}`} style={{ color: c.wine }}>
              {order.phone}
            </Link>
          </Text>
          {order.email && <Row l="Имейл" v={order.email} />}
          <Summary order={order} />
          <Hr style={{ borderColor: c.rose, margin: "16px 0" }} />
          <Text style={{ ...p, fontSize: "14px" }}>Обади се на клиента, за да потвърдиш заявката.</Text>
        </Container>
      </Body>
    </Html>
  );
}

/** To the customer (only if they left an email). */
export function CustomerConfirmationEmail({ order, shopPhone }: { order: EmailOrder; shopPhone: string }) {
  return (
    <Html lang="bg">
      <Head />
      <Preview>{`Получихме заявката ти ${order.number}`}</Preview>
      <Body style={body}>
        <Container style={card}>
          <Heading as="h1" style={h1}>
            Благодарим, {order.name.split(" ")[0]}!
          </Heading>
          <Text style={p}>
            Получихме заявката ти <strong>{order.number}</strong> ({order.typeLabel.toLowerCase()}).
          </Text>
          <Text style={{ ...p, backgroundColor: c.petal, padding: "10px 14px", borderLeft: `4px solid ${c.rose}` }}>
            Заявката е потвърдена, след като ти се обадим.
          </Text>
          <Hr style={{ borderColor: c.rose, margin: "16px 0" }} />
          <Summary order={order} />
          <Hr style={{ borderColor: c.rose, margin: "16px 0" }} />
          <Text style={p}>
            Въпроси? Обади ни се на{" "}
            <Link href={`tel:${shopPhone.replace(/\s/g, "")}`} style={{ color: c.wine }}>
              {shopPhone}
            </Link>
            .
          </Text>
          <Text style={{ ...p, fontFamily: display, color: c.wine, fontSize: "18px", marginTop: "20px" }}>
            Sweet House – Розовата къща
          </Text>
          <Text style={{ ...p, fontSize: "14px" }}>гр. Стамболийски, ул. „Търговска“ 78</Text>
        </Container>
      </Body>
    </Html>
  );
}
