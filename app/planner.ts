import { products, type Product } from "./data";

export const rooms = [
  "Кухня",
  "Спальня",
  "Гостиная",
  "Прихожая",
  "Детская",
  "Ванная",
  "Кабинет",
  "Балкон",
  "Офис",
  "Салон",
];
export const walls = ["Верхняя", "Правая", "Нижняя", "Левая"];
export const tones = ["Светлый дуб", "Орех", "Кашемир", "Графит"];
export type Plan = {
  room: string;
  item: string;
  width: string;
  length: string;
  wall: number;
  tone: string;
  span?: number;
  corner?: boolean;
};

export function startPlan(product?: Product): Plan {
  return {
    room: product?.rooms[0] ?? rooms[0],
    item: product?.id ?? "auto",
    width: "320",
    length: "280",
    wall: 0,
    tone: tones[0],
  };
}

export const choices = (room: string) =>
  products
    .filter((p) => p.rooms.includes(room))
    .sort((a, b) => a.rooms.indexOf(room) - b.rooms.indexOf(room));

export function recommend(plan: Plan) {
  const { width, length, wall, room, item } = plan;
  const valid = [width, length].every((n) => Number.isInteger(+n) && +n >= 80 && +n <= 2000);
  const along = wall % 2 ? +length : +width;
  const across = wall % 2 ? +width : +length;
  const selection = choices(room);
  const available = selection.filter((p) => {
    const clearance = p.id === "desk" || p.id === "reception" ? 100 : 75;
    return valid && along >= p.min + 5 && across >= p.depth + clearance;
  });
  const product = item === "auto" ? available[0] : available.find((p) => p.id === item);
  if (!product) return { valid, alternative: available[0] };
  const maximum = Math.min(Math.floor((along - 5) / 5) * 5, product.max);
  const span = Math.max(product.min, Math.min(plan.span ?? maximum, maximum));
  const canTurn = product.id === "kitchen" && span >= 210 && across >= 180;
  const side = canTurn && plan.corner ? Math.min(Math.floor((across - 5) / 5) * 5, 240) : 0;
  const passage = (side ? Math.min(along, across) : across) - product.depth;
  let variant = "";
  switch (product.id) {
    case "kitchen":
      variant = side
        ? "Угловая кухня, поворот налево"
        : span < 240
          ? "Компактная кухня в один ряд"
          : "Прямая кухня с пеналом для техники";
      break;
    case "wardrobe":
      variant = passage < 105 && span >= 120 ? "Раздвижные двери" : "Распашные двери";
      break;
    case "dresser":
      variant = span < 120 ? "Один ряд ящиков по вертикали" : "Две секции с ящиками";
      break;
    case "reception":
    case "desk":
      variant = span >= 220 ? "Два рабочих места" : "Одно рабочее место";
      break;
    case "bath":
      variant = span < 140 ? "Одна раковина" : "Место для двух раковин";
      break;
    case "hall":
      variant = span < 200 ? "Узкая банкетка и крючки" : "Банкетка, зеркало и закрытый шкаф";
      break;
    default:
      variant = span < 100 ? "Узкий модуль с полками" : "Секционный стеллаж";
  }
  return { valid, result: { product, span, passage, variant, along, across, maximum, canTurn, side } };
}

export function summary(plan: Plan) {
  const { result } = recommend(plan);
  if (!result) return "";
  const { product, span, variant, side } = result;
  return [
    product.name + " · " + variant,
    plan.room + " " + plan.width + " × " + plan.length + " см",
    walls[plan.wall] + " стена на схеме",
    side
      ? "Стороны " + span + " × " + side + " см, глубина " + product.depth + " см"
      : "Ширина × глубина " + span + " × " + product.depth + " см",
    "Отделка — " + plan.tone,
  ].join("\n");
}
