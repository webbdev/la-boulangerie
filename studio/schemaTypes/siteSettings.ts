import { defineArrayMember, defineField, defineType } from "sanity";

const time = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "object",
    options: { columns: 2 },
    fields: [
      defineField({ name: "open", type: "string", validation: (r) => r.required().regex(/^\d{2}:\d{2}$/, { name: "HH:MM" }) }),
      defineField({ name: "close", type: "string", validation: (r) => r.required().regex(/^\d{2}:\d{2}$/, { name: "HH:MM" }) }),
    ],
  });

/** Singleton: business details used in header, footer, hours and by the chat assistant. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Business name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "tagline", type: "string" }),
    defineField({ name: "address", type: "string" }),
    defineField({ name: "phone", type: "string" }),
    defineField({ name: "email", type: "string" }),
    time("weekdayHours", "Opening hours, Monday to Friday"),
    time("weekendHours", "Opening hours, Saturday and Sunday"),
    defineField({
      name: "policies",
      title: "Policies & allergen notes",
      description: "Plain text the chat assistant uses to answer questions about allergens, milk, dogs, access and pre-orders.",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "label", type: "string", options: { list: ["Instagram", "Facebook", "YouTube", "TikTok"] } }),
            defineField({ name: "url", type: "url" }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
