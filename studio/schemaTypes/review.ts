import { defineField, defineType } from "sanity";

/** A customer review shown in the Testimonials section. Add real reviews only. */
export const review = defineType({
  name: "review",
  title: "Review",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Customer name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "quote", type: "text", rows: 3, validation: (r) => r.required().max(240) }),
  ],
  preview: { select: { title: "name", subtitle: "quote" } },
});
