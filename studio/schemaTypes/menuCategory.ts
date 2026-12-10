import { defineArrayMember, defineField, defineType } from "sanity";

/** A menu section (Baked goods, Drinks…) holding its items in drag-and-drop order. */
export const menuCategory = defineType({
  name: "menuCategory",
  title: "Menu category",
  type: "document",
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "order", title: "Position on the menu", type: "number", initialValue: 10 }),
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          name: "menuItem",
          title: "Menu item",
          type: "object",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "price",
              title: "Price (£)",
              type: "number",
              description: "Leave empty when the item has sizes.",
              validation: (r) => r.min(0).precision(2),
            }),
            defineField({ name: "description", type: "string" }),
            defineField({
              name: "tags",
              title: "Dietary tags",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              options: {
                list: [
                  { title: "Vegan", value: "vegan" },
                  { title: "Vegetarian", value: "vegetarian" },
                  { title: "Gluten-free", value: "gluten-free" },
                ],
                layout: "grid",
              },
            }),
            defineField({
              name: "sizes",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  fields: [
                    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
                    defineField({ name: "price", title: "Price (£)", type: "number", validation: (r) => r.required().min(0) }),
                  ],
                  preview: { select: { title: "label", price: "price" }, prepare: ({ title, price }) => ({ title, subtitle: `£${Number(price ?? 0).toFixed(2)}` }) },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "name", price: "price", description: "description" },
            prepare: ({ title, price, description }) => ({
              title,
              subtitle: [price != null ? `£${Number(price).toFixed(2)}` : "", description].filter(Boolean).join(" · "),
            }),
          },
        }),
      ],
    }),
  ],
  preview: { select: { title: "title", items: "items" }, prepare: ({ title, items }) => ({ title, subtitle: `${items?.length ?? 0} items` }) },
});
